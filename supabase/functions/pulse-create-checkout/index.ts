import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@^22";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const STRIPE_PRICE_ID = Deno.env.get("STRIPE_PRICE_ID") ?? "";
const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;
const allowedOrigins = new Set(["https://ledavjr.github.io"]);

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://ledavjr.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origine non autorisée." }, 403, origin);
  if (!SUPABASE_URL || !SERVICE_KEY || !stripe || !STRIPE_PRICE_ID) {
    console.error("Missing Supabase/Stripe checkout configuration.");
    return json({ error: "Le paiement PULSE n'est pas encore configuré." }, 503, origin);
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token || token === authHeader) return json({ error: "Connecte-toi avant de souscrire à Premium." }, 401, origin);

  let user: any;
  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return json({ error: "Session invalide ou expirée. Reconnecte-toi." }, 401, origin);
    user = await response.json();
  } catch {
    return json({ error: "Impossible de vérifier ta session." }, 401, origin);
  }
  if (!user?.id || !user?.email) return json({ error: "Compte utilisateur incomplet." }, 401, origin);

  try {
    const existing = await fetch(
      `${SUPABASE_URL}/rest/v1/pulse_subscriptions?select=status&user_id=eq.${encodeURIComponent(user.id)}&limit=1`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } },
    );
    if (existing.ok) {
      const rows = await existing.json();
      if (rows?.[0] && ["active", "trialing"].includes(rows[0].status)) {
        return json({ error: "Ton compte possède déjà un abonnement Premium actif." }, 409, origin);
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: STRIPE_PRICE_ID, quantity: 1 }],
      customer_email: user.email,
      client_reference_id: user.id,
      metadata: { user_id: user.id, product: "pulse_premium" },
      subscription_data: { trial_period_days: 7, metadata: { user_id: user.id, product: "pulse_premium" } },
      payment_method_collection: "always",
      success_url: "https://ledavjr.github.io/Pulse/?billing=success",
      cancel_url: "https://ledavjr.github.io/Pulse/?billing=cancel",
      allow_promotion_codes: true,
    });
    if (!session.url) return json({ error: "Stripe n'a pas retourné de lien de paiement." }, 502, origin);
    return json({ url: session.url }, 200, origin);
  } catch (error) {
    console.error("PULSE Checkout creation failed:", error);
    return json({ error: "Impossible de créer le paiement pour le moment." }, 502, origin);
  }
});
