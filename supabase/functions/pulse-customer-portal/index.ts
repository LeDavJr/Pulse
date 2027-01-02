import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Stripe from "npm:stripe@^22";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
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
  if (!SUPABASE_URL || !SERVICE_KEY || !stripe) {
    console.error("Missing Supabase/Stripe customer portal configuration.");
    return json({ error: "La gestion de l'abonnement n'est pas encore configurée." }, 503, origin);
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token || token === authHeader) return json({ error: "Connecte-toi avant de gérer ton abonnement." }, 401, origin);

  try {
    const authResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` },
    });
    if (!authResponse.ok) return json({ error: "Session invalide ou expirée. Reconnecte-toi." }, 401, origin);
    const user = await authResponse.json();
    if (!user?.id) return json({ error: "Compte utilisateur incomplet." }, 401, origin);

    const subscriptionResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/pulse_subscriptions?select=stripe_customer_id&user_id=eq.${encodeURIComponent(user.id)}&limit=1`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } },
    );
    if (!subscriptionResponse.ok) throw new Error("Unable to load subscription customer.");
    const rows = await subscriptionResponse.json();
    const customer = rows?.[0]?.stripe_customer_id;
    if (!customer) return json({ error: "Aucun client Stripe associé à cet abonnement. Si tu viens de payer, attends quelques secondes puis réessaie." }, 404, origin);

    const session = await stripe.billingPortal.sessions.create({
      customer,
      return_url: "https://ledavjr.github.io/Pulse/?billing=portal-return",
    });
    return json({ url: session.url }, 200, origin);
  } catch (error) {
    console.error("PULSE customer portal creation failed:", error);
    return json({ error: "Impossible d'ouvrir la gestion de l'abonnement pour le moment." }, 502, origin);
  }
});