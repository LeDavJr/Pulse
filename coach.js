(()=>{"use strict";
const $=s=>document.querySelector(s),fn="pulse-coach",messages=[];
let busy=false,usage=null,accessReady=false;
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function addMessage(role,content){messages.push({role,content});const host=$("#coach-messages");if(!host)return;host.querySelector(".coach-welcome")?.remove();const el=document.createElement("div");el.className="coach-message "+role;el.innerHTML="<small>"+(role==="user"?"TOI":"NEXA")+"</small>"+escapeHtml(content);host.appendChild(el);host.scrollTop=host.scrollHeight}
function setStatus(text){const e=$("#coach-access-note");if(e)e.textContent=text}
function syncControls(){const locked=!accessReady||busy;$("#coach-send").disabled=locked;$("#coach-input").disabled=locked;$("#coach-kind").disabled=locked;}
function setQuota(data){const previousLimit=usage?.limits?.requests;usage=data;const box=$("#coach-quota");if(!box)return;const u=data.usage||{},configured=!!data.ai_configured,requestLimit=Number(data.limits?.requests??previousLimit??(data.entitlement?.status==="trial"?50:300));box.innerHTML="<strong>"+(u.requests_used??0)+" / "+requestLimit+" demandes</strong><small>"+(u.analyses_used??0)+" / 20 analyses approfondies</small><small>"+Number(u.input_tokens||0).toLocaleString("fr-FR")+" tokens entrants · "+Number(u.output_tokens||0).toLocaleString("fr-FR")+" sortants</small>";accessReady=!!data.entitlement?.active&&configured;syncControls();if(!configured)setStatus("Mode préparation : "+(data.api_key_configured?"Clé API présente. ":"Clé API absente. ")+(data.model_configured?"Modèle configuré. ":"Modèle non configuré. ")+"Aucun appel IA ne sera effectué tant que la configuration ne sera pas complète.");else if(data.entitlement?.active)setStatus("Accès Premium actif · quota renouvelé selon ta période d'abonnement.");else setStatus("Accès Premium non activé. Le Coach est préparé, mais il restera verrouillé jusqu'à l'activation d'un abonnement ou d'un accès bêta.");}
async function invoke(body){const auth=window.PULSE_AUTH;if(!auth?.ready||!auth.user)throw new Error("Connecte-toi pour utiliser NEXA.");const {data,error}=await auth.client.functions.invoke(fn,{body});if(error){let detail=error.message||"Erreur du Coach IA.";try{const payload=await error.context?.json();if(payload?.error)detail=payload.error;}catch{}throw new Error(detail)}if(data?.error)throw new Error(data.error);return data}
async function refresh(){try{const d=await invoke({action:"usage"});setQuota(d)}catch(e){accessReady=false;syncControls();setStatus(e.message||"Impossible de charger le quota.")}}
async function context(){
 if(!$("#coach-share-data")?.checked)return null;
 try{
  const app=JSON.parse(localStorage.getItem("pulse-prototype-v1")||"{}");
  const all=JSON.parse(localStorage.getItem("pulse-workout-v1")||"{}");
  const m=(app.members||[]).find(x=>x.id===app.activeId);if(!m)return null;
  const w=all[m.id]||{};
  const history=(Array.isArray(w.history)?w.history:[]).map(h=>({date:h.date,session:h.session,exercises:(Array.isArray(h.exercises)?h.exercises:[]).map(ex=>({name:ex.name,muscle:ex.muscle||null,sets:(Array.isArray(ex.sets)?ex.sets:[]).map(set=>({weight:Number(set.weight)||0,reps:Number(set.reps)||0,warmup:!!set.warmup,rir:set.rir===null||set.rir===undefined?null:Number(set.rir)}))}))}));
  const sessions=(Array.isArray(w.sessions)?w.sessions:[]).map(s=>({day:s.day,name:s.name,exercises:(Array.isArray(s.exercises)?s.exercises:[]).map(ex=>({name:ex.name,muscle:ex.muscle,group:ex.group,sets:ex.sets,reps:ex.reps,rest:ex.rest}))}));
  const today=new Date();const date=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
  const foods=(Array.isArray(m.foods)?m.foods:[]).filter(x=>x.date>=date.slice(0,7)+"-01").map(x=>({date:x.date,meal:x.meal,name:x.name,portion:x.portion,calories:x.calories,protein:x.protein}));
  const waterLog=m.waterLog&&typeof m.waterLog==="object"?m.waterLog:{};
  const profileId=m.id||app.activeId||"default";
  let plans={};try{plans=JSON.parse(localStorage.getItem("pulse-week-plan-v1:"+profileId)||"{}")}catch{}
  const todayPlan=Object.values(plans).find(p=>(p.days||[]).some(d=>d.date===date))||null;
  const todayMeals=(todayPlan?.days||[]).filter(d=>d.date===date).flatMap(d=>(d.slots||[]).map(s=>({meal:s.meal,recipeId:s.recipeId})));
  let plannedRecipes=[];
  const ids=[...new Set(todayMeals.map(x=>x.recipeId).filter(Boolean))];
  const auth=window.PULSE_AUTH;
  if(ids.length&&auth?.client){
   try{
    const {data:rows,error}=await auth.client.from("recipes").select("id,title,description,meal_type,diet_type,servings,calories,protein_g,carbs_g,fat_g,prep_minutes,cook_minutes").in("id",ids);
    if(!error&&rows?.length){
     const [ing,steps]=await Promise.all([
      auth.client.from("recipe_ingredients").select("recipe_id,name,grams,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g").in("recipe_id",ids).order("position"),
      auth.client.from("recipe_steps").select("recipe_id,position,instruction").in("recipe_id",ids).order("position")
     ]);
     plannedRecipes=rows.map(r=>({...r,ingredients:(ing.data||[]).filter(x=>x.recipe_id===r.id),steps:(steps.data||[]).filter(x=>x.recipe_id===r.id)}));
    }
   }catch{}
  }
  return {
   profile:{height:m.height,weight:m.weight,goal:m.goal,goalWeight:m.goalWeight,activity:m.activity,sex:m.sex,birthDate:m.birthDate,foodPreferences:m.foodPreferences||m.diet||null,allergies:m.allergies||null},
   workoutPage:{settings:w.settings?{days:w.settings.days,frequency:w.settings.frequency,duration:w.settings.duration,level:w.settings.level,equipment:w.settings.equipment,variant:w.settings.variant,weakPoints:w.settings.weakPoints}:null,generatedProgram:sessions,completedWorkoutCount:history.length,completedWorkouts:history,inProgress:w.inProgress||null},
   nutritionPage:{foodsThisMonth:foods,waterLog,shakerConfig:m.shakerConfig||null},
   planningPage:{today:date,weekStart:todayPlan?.weekStart||null,preferences:todayPlan?{diet:todayPlan.diet,goal:todayPlan.goal,meals:todayPlan.meals}:null,todayMeals,plannedRecipes},
   weighIns:(m.weighIns||[]).slice(-12).map(x=>({date:x.date,weight:x.weight})),
   activities:(m.activities||[]).slice(-20).map(x=>({type:x.type,date:x.date,duration:x.duration,steps:x.steps,distance:x.distance,intensity:x.intensity,weight:x.weight,calories:x.calories}))
  };
 }catch{return null}
}
async function submit(e){e?.preventDefault();if(busy)return;const input=$("#coach-input"),text=input.value.trim(),kind=$("#coach-kind").value;if(!text)return;if(!accessReady){setStatus("NEXA est verrouillé : vérifie ton accès Premium et la configuration du service.");syncControls();return}if(!window.PULSE_AUTH?.ready){setStatus("Connexion requise.");return}busy=true;syncControls();addMessage("user",text);input.value="";const pending=document.createElement("div");pending.className="coach-message assistant";pending.textContent="NEXA réfléchit…";$("#coach-messages").appendChild(pending);try{const outgoing=[...messages].slice(-10);const result=await invoke({action:"chat",kind,messages:outgoing,context:await context()});pending.remove();addMessage("assistant",result.answer||"Je n'ai pas pu formuler de réponse.");if(result.usage)setQuota({usage:result.usage,entitlement:{active:true},ai_configured:true});if(result.usage_tracking_warning)addMessage("assistant","⚠️ "+(result.warning||"La réponse a été générée, mais le suivi du quota rencontre un problème temporaire."))}catch(err){pending.remove();addMessage("assistant","Je n'ai pas pu traiter ta demande : "+(err.message||"erreur inconnue"));}finally{busy=false;syncControls();if(accessReady)input.focus();refresh()}}
document.addEventListener("DOMContentLoaded",()=>{const form=$("#coach-form");if(!form)return;form.addEventListener("submit",submit);$("#coach-clear").addEventListener("click",()=>{messages.length=0;$("#coach-messages").innerHTML='<div class="coach-welcome"><strong>Nouvelle discussion.</strong><p>Quelle est ta question aujourd’hui ?</p></div>'});document.addEventListener("click",e=>{const b=e.target.closest("[data-coach-prompt]");if(!b)return;$("#coach-input").value=b.dataset.coachPrompt;$("#coach-input").focus()});document.querySelectorAll('[data-view="coach"]').forEach(b=>b.addEventListener("click",refresh));window.addEventListener("pulse-data-ready",refresh);if(window.PULSE_AUTH?.ready)refresh()});
})();