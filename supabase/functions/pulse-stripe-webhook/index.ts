import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@^22";

const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const stripe = stripeKey ? new Stripe(stripeKey) : null;
const cryptoProvider = Stripe.createSubtleCryptoProvider();

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

async function db(path: string, init: RequestInit = {}) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`Supabase REST ${response.status}: ${raw.slice(0, 500)}`);
  return raw ? JSON.parse(raw) : null;
}

function idOf(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value) return String((value as {id: unknown}).id);
  return null;
}

async function findUserId(subscription: any, customerId: string | null, trustedUserId: string | null = null): Promise<string | null> {
  if (typeof trustedUserId === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(trustedUserId)) return trustedUserId;
  const metadataUser = subscription?.metadata?.user_id;
  if (typeof metadataUser === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(metadataUser)) {
    return metadataUser;
  }
  const subscriptionId = subscription?.id;
  const filters = subscriptionId
    ? `stripe_subscription_id=eq.${encodeURIComponent(subscriptionId)}&select=user_id&limit=1`
    : customerId
      ? `stripe_customer_id=eq.${encodeURIComponent(customerId)}&select=user_id&limit=1`
      : null;
  if (!filters) return null;
  const rows = await db(`pulse_subscriptions?${filters}`);
  return rows?.[0]?.user_id ?? null;
}

async function syncSubscription(subscription: any, trustedUserId: string | null = null) {
  const customerId = idOf(subscription.customer);
  const userId = await findUserId(subscription, customerId, trustedUserId);
  if (!userId) throw new Error("No trusted PULSE user_id is associated with this Stripe subscription.");

  const priceId = subscription.items?.data?.[0]?.price?.id ?? null;
  const status = String(subscription.status ?? "inactive");
  const periodStart = subscription.current_period_start
    ? new Date(subscription.current_period_start * 1000).toISOString()
    : null;
  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end * 1000).toISOString()
    : null;
  const active = status === "active" || status === "trialing";

  await db("pulse_subscriptions?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      status,
      current_period_start: periodStart,
      current_period_end: periodEnd,
      cancel_at_period_end: Boolean(subscription.cancel_at_period_end),
      updated_at: new Date().toISOString(),
    }),
  });

  // Keep the existing NEXA entitlement gate in sync with the paid PULSE subscription.
  await db("pulse_ai_entitlements?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: userId,
      status: active ? (status === "trialing" ? "trial" : "active") : "inactive",
      plan: active ? "premium" : "free",
      current_period_start: periodStart,
      current_period_end: periodEnd,
      updated_at: new Date().toISOString(),
    }),
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!stripe || !webhookSecret || !supabaseUrl || !serviceKey) {
    console.error("Missing Stripe/Supabase webhook configuration.");
    return json({ error: "Webhook is not configured." }, 503);
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return json({ error: "Missing Stripe-Signature header." }, 400);

  // Stripe signature verification requires the untouched raw request body.
  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      rawBody,
      signature,
      webhookSecret,
      undefined,
      cryptoProvider,
    );
  } catch (error) {
    console.error("Stripe signature verification failed:", error);
    return json({ error: "Invalid Stripe signature." }, 400);
  }

  // Record event IDs to make Stripe retries idempotent. Failed processing removes
  // the reservation so Stripe can safely retry the delivery.
  const inserted = await fetch(`${supabaseUrl}/rest/v1/pulse_stripe_events`, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=representation",
    },
    body: JSON.stringify({ event_id: event.id, event_type: event.type }),
  });
  if (!inserted.ok) {
    console.error("Could not reserve Stripe event:", await inserted.text());
    return json({ error: "Event persistence failed." }, 500);
  }
  const insertedRows = await inserted.json().catch(() => []);
  if (!Array.isArray(insertedRows) || insertedRows.length === 0) {
    return json({ received: true, duplicate: true });
  }

  try {
    let subscription: any = null;

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const subscriptionId = idOf(session.subscription);
      if (subscriptionId) subscription = await stripe.subscriptions.retrieve(subscriptionId);
    } else if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      subscription = event.data.object as Stripe.Subscription;
    } else if (event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = idOf((invoice as any).subscription);
      if (subscriptionId) subscription = await stripe.subscriptions.retrieve(subscriptionId);
    } else {
      await db(`pulse_stripe_events?event_id=eq.${encodeURIComponent(event.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ processed_at: new Date().toISOString() }),
      });
      return json({ received: true, ignored: true });
    }

    if (subscription) await syncSubscription(subscription, event.type === "checkout.session.completed" ? (event.data.object as Stripe.Checkout.Session).client_reference_id : null);

    await db(`pulse_stripe_events?event_id=eq.${encodeURIComponent(event.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ processed_at: new Date().toISOString() }),
    });
    return json({ received: true });
  } catch (error) {
    console.error("Stripe event processing failed:", event.id, error);
    await db(`pulse_stripe_events?event_id=eq.${encodeURIComponent(event.id)}`, {
      method: "DELETE",
    }).catch((cleanupError) => console.error("Could not release event reservation:", cleanupError));
    return json({ error: "Event processing failed; Stripe may retry." }, 500);
  }
});
