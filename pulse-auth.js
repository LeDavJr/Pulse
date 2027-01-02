(()=>{"use strict";const URL="https://lsugfkjtnclgqnjzfebt.supabase.co",KEY="sb_publishable_eB5wlDfttXFVat0uZs7-AA_gHLOjLKT",client=window.supabase.createClient(URL,KEY),APP="pulse-prototype-v1",WORK="pulse-workout-v1";let user=null,mode="login",ready=false,writing=Promise.resolve();const $=s=>document.querySelector(s),msg=(s,b=false)=>{let e=$("#pulse-auth-message");e.textContent=s;e.classList.toggle("error",b)},gate=v=>{$("#pulse-auth-gate").hidden=!v;document.body.classList.toggle("authenticated",!v)};function modeSet(m){mode=m;$("#pulse-auth-title").textContent=m==="login"?"Bienvenue sur PULSE":"Créer ton compte PULSE";$("#pulse-auth-copy").textContent=m==="login"?"Connecte-toi pour retrouver ton suivi sportif et nutritionnel.":"Crée ton espace personnel. Tes données resteront privées.";$("#pulse-auth-submit").textContent=m==="login"?"Se connecter":"Créer mon compte";$("#pulse-auth-toggle").textContent=m==="login"?"Créer un compte":"J'ai déjà un compte";$("#pulse-auth-password").autocomplete=m==="login"?"current-password":"new-password";msg("")}async function hydrate(u){
 user=u;ready=false;
 // Ne jamais afficher un espace privé tant que son chargement n'est pas terminé.
 gate(true);modeSet("login");msg("Vérification de ta session…");
 let {data,error}=await client.from("pulse_user_data").select("app_data,workout_data").eq("user_id",u.id).maybeSingle();
 if(error){user=null;ready=false;await client.auth.signOut();gate(true);msg("Session non validée. Reconnecte-toi.",true);return}
 let blank={members:[{id:"me",firstName:"Mon",lastName:"profil",activity:"1.2",goal:"maintain",monthlyRate:"1",weighIns:[],activities:[]}],activeId:"me"};
 localStorage.setItem(APP,JSON.stringify(data?.app_data&&Object.keys(data.app_data).length?data.app_data:blank));
 localStorage.setItem(WORK,JSON.stringify(data?.workout_data||{}));
 ready=true;$("#pulse-account-email").textContent=u.email||"";document.body.classList.add("billing-required");gate(false);await refreshBilling();
 window.dispatchEvent(new CustomEvent("pulse-data-ready",{detail:{user:u}}))
}async function persist(){if(!ready||!user)return;let app={},work={};try{app=JSON.parse(localStorage.getItem(APP)||"{}")}catch{}try{work=JSON.parse(localStorage.getItem(WORK)||"{}")}catch{}let uid=user.id;writing=writing.catch(()=>{}).then(async()=>{let {error}=await client.from("pulse_user_data").upsert({user_id:uid,app_data:app,workout_data:work,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(error)console.error("PULSE cloud save:",error)});return writing}$("#pulse-auth-toggle").addEventListener("click",()=>modeSet(mode==="login"?"signup":"login"));$("#pulse-auth-form").addEventListener("submit",async e=>{e.preventDefault();let email=$("#pulse-auth-email").value.trim(),password=$("#pulse-auth-password").value;$("#pulse-auth-submit").disabled=true;msg(mode==="login"?"Connexion…":"Création du compte…");try{if(mode==="login"){let {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;await hydrate(data.user)}else{let {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;if(data.session&&data.user)await hydrate(data.user);else msg("Compte créé. Confirme ton adresse e-mail avec le lien reçu, puis connecte-toi.")}}catch(err){msg(err.message||"Une erreur est survenue.",true)}finally{$("#pulse-auth-submit").disabled=false}});async function refreshBilling(){
 const status=$("#pulse-subscription-status"),upgrade=$("#pulse-upgrade"),manage=$("#pulse-manage-billing");
 if(!user||!ready)return false;
 status.textContent="Vérification de ton abonnement…";
 const host=$("#pulse-pricing-table-host");
 if(host&&!host.querySelector("stripe-pricing-table")){
  const table=document.createElement("stripe-pricing-table");
  table.setAttribute("pricing-table-id","prctbl_1UtX48AkkeqYWzUVDRGPGQAw");
  table.setAttribute("publishable-key","pk_test_51Ut9K5AkkeqYWzUV5ZdYmYHzgb41mM0LgirtR2kXE3cks3BJSK3343GgOe6zYqDbITF2b3e2QeZlDJrErsNFB8t000EVMwB5yq");
  table.setAttribute("client-reference-id",user.id);
  if(user.email)table.setAttribute("customer-email",user.email);
  host.appendChild(table);
 }
 const billingEmail=$("#pulse-billing-email");if(billingEmail)billingEmail.textContent=user.email||"";
 const {data,error}=await client.from("pulse_subscriptions").select("status,stripe_customer_id").eq("user_id",user.id).maybeSingle();
 if(error){status.textContent="Impossible de vérifier l’abonnement pour le moment.";$("#pulse-billing-gate-message").textContent="La vérification de ton abonnement a échoué. L’accès reste bloqué par sécurité. Réessaie dans un instant.";$("#pulse-billing-gate").hidden=false;document.body.classList.add("billing-required");return false}
 const active=!!data&&["active","trialing"].includes(data.status);
 status.textContent=active?(data.status==="trialing"?"Essai Premium actif.":"Abonnement Premium actif."):"Aucun abonnement actif.";
 upgrade.hidden=active;manage.hidden=!data?.stripe_customer_id;
 $("#pulse-billing-gate").hidden=active;
 document.body.classList.toggle("billing-required",!active);
 if(active)$("#pulse-billing-gate-message").textContent="";
 else $("#pulse-billing-gate-message").textContent="Démarre ton essai gratuit de 7 jours pour accéder à PULSE.";
 return active;
}
async function billingAction(button,fnName){
 const message=$("#pulse-billing-message");if(!ready||!user){message.textContent="Connecte-toi pour continuer.";return}
 button.disabled=true;message.textContent="Connexion sécurisée à Stripe…";
 try{
  const {data,error}=await client.functions.invoke(fnName);
  if(error)throw new Error(error.message||"Impossible de contacter Stripe.");
  if(!data?.url)throw new Error(data?.error||"Stripe n’a pas retourné de lien.");
  location.assign(data.url);
 }catch(error){message.textContent=error.message||"Une erreur est survenue.";button.disabled=false}
}
$("#pulse-upgrade").addEventListener("click",()=>billingAction($("#pulse-upgrade"),"pulse-create-checkout"));
$("#pulse-temporary-access").addEventListener("click",()=>{$("#pulse-billing-gate").hidden=true;document.body.classList.remove("billing-required");$("#pulse-billing-gate-message").textContent="Accès temporaire de test activé sur cet appareil. Aucun abonnement n’a été créé.";});
$("#pulse-billing-refresh").addEventListener("click",async()=>{const b=$("#pulse-billing-refresh");b.disabled=true;$("#pulse-billing-gate-message").textContent="Vérification en cours…";try{const active=await refreshBilling();if(!active)$("#pulse-billing-gate-message").textContent="L’essai ou l’abonnement n’est pas encore confirmé par Stripe. Patiente quelques secondes puis réessaie."}finally{b.disabled=false}});
$("#pulse-billing-signout").addEventListener("click",async()=>{await client.auth.signOut();user=null;ready=false;localStorage.removeItem(APP);localStorage.removeItem(WORK);$("#pulse-billing-gate").hidden=true;document.body.classList.remove("billing-required");gate(true);modeSet("login");msg("Tu es déconnecté.")});
$("#pulse-manage-billing").addEventListener("click",()=>billingAction($("#pulse-manage-billing"),"pulse-customer-portal"));
$("#pulse-signout").addEventListener("click",async()=>{await persist();await client.auth.signOut();user=null;ready=false;document.body.classList.remove("billing-required");$("#pulse-billing-gate").hidden=true;localStorage.removeItem(APP);localStorage.removeItem(WORK);gate(true);modeSet("login");msg("Tu es déconnecté.")});window.PULSE_AUTH={client,persist,get user(){return user},get ready(){return ready}};client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){user=null;ready=false;document.body.classList.remove("billing-required");$("#pulse-billing-gate").hidden=true;localStorage.removeItem(APP);localStorage.removeItem(WORK);gate(true);modeSet("login");msg("Tu es déconnecté.")}});(async()=>{let {data,error}=await client.auth.getSession();if(error){gate(true);msg(error.message,true)}else if(data.session)await hydrate(data.session.user);else{user=null;ready=false;document.body.classList.remove("billing-required");$("#pulse-billing-gate").hidden=true;localStorage.removeItem(APP);localStorage.removeItem(WORK);gate(true);modeSet("login") }})()})();