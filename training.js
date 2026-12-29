(function(){
"use strict";
const KEY="pulse-workout-v1", $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const days=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
const library={
 chest:[["Développé couché guidé ou barre","Pectoraux",3,"8–10","90 s"],["Développé incliné haltères","Haut des pectoraux",3,"8–12","90 s"],["Pec deck","Pectoraux",2,"12–15","60 s"],["Écartés poulie","Pectoraux",2,"12–15","60 s"]],
 back:[["Tirage vertical poitrine","Dos",3,"8–12","90 s"],["Rowing assis poulie","Dos",3,"8–12","90 s"],["Rowing haltère un bras","Dos",2,"10–12 / côté","75 s"],["Pull-over poulie","Dos",2,"12–15","60 s"]],
 shoulder:[["Développé épaules machine","Épaules",2,"8–12","90 s"],["Élévations latérales","Épaules",3,"12–20","60 s"],["Oiseau machine ou poulie","Arrière d’épaule",2,"12–15","60 s"]],
 biceps:[["Curl haltères","Biceps",3,"8–12","60 s"],["Curl pupitre","Biceps",2,"10–12","60 s"],["Curl marteau","Biceps / avant-bras",2,"10–12","60 s"]],
 triceps:[["Extension triceps à la poulie","Triceps",3,"10–15","60 s"],["Extension au-dessus de la tête à la corde","Triceps",2,"10–12","60 s"]],
 legs:[["Presse à cuisses","Quadriceps / fessiers",3,"10–12","120 s"],["Squat guidé ou goblet squat","Quadriceps / fessiers",3,"8–12","120 s"],["Leg curl","Ischio-jambiers",3,"10–15","75 s"],["Leg extension","Quadriceps",2,"12–15","60 s"],["Hip thrust machine","Fessiers",2,"10–12","90 s"],["Mollets à la presse","Mollets",2,"12–20","60 s"]],
 core:[["Gainage","Abdominaux",2,"30–45 s","45 s"],["Dead bug","Stabilité du tronc",2,"10 / côté","45 s"]]
};
const basicAllowed=["Développé couché guidé ou barre","Développé incliné haltères","Rowing haltère un bras","Curl haltères","Curl marteau","Extension triceps à la poulie","Élévations latérales","Squat guidé ou goblet squat","Presse à cuisses","Leg curl","Hip thrust machine","Gainage","Dead bug"];
function templates(n){
 if(n===2)return [["Full body A",["chest","back","legs","shoulder","triceps","core"]],["Full body B",["legs","back","chest","biceps","shoulder","core"]]];
 if(n===3)return [["Full body A",["legs","chest","back","shoulder","triceps","core"]],["Full body B",["legs","back","chest","biceps","shoulder","core"]],["Full body C",["legs","chest","back","biceps","triceps","core"]]];
 if(n===4)return [["Haut du corps A",["chest","back","shoulder","triceps","biceps"]],["Bas du corps A",["legs","core"]],["Haut du corps B",["back","chest","shoulder","biceps","triceps"]],["Bas du corps B",["legs","core"]]];
 if(n===5)return [["Pectoraux / épaules / triceps",["chest","shoulder","triceps"]],["Dos / biceps",["back","biceps","core"]],["Jambes",["legs","core"]],["Haut du corps",["chest","back","shoulder","biceps","triceps"]],["Bas du corps",["legs","core"]]];
 return [["Pectoraux / épaules / triceps",["chest","shoulder","triceps"]],["Dos / biceps",["back","biceps","core"]],["Jambes",["legs","core"]],["Pectoraux / épaules / triceps",["chest","shoulder","triceps"]],["Dos / biceps",["back","biceps","core"]],["Jambes",["legs","core"]]];
}
function makeProgram(settings){
 const count=Number(settings.frequency),mins=Number(settings.duration),level=settings.level,types=templates(count);
 const maxExercises=mins<=30?4:mins<=45?5:mins<=60?6:mins<=75?7:mins<=90?8:9;
 const factor=level==="beginner"?-1:level==="intermediate"?0:1;
 return types.map(([name,groups],idx)=>{
  const byGroup=groups.map(group=>(library[group]||[]).filter(e=>settings.equipment!=="basic"||basicAllowed.includes(e[0])));
  let picked=byGroup.map(list=>list[0]).filter(Boolean);
  // Add a second movement to larger sessions, distributing volume across muscle groups.
  for(let round=1;picked.length<maxExercises;round++){
   let added=false;
   for(const list of byGroup){if(list[round]&&picked.length<maxExercises){picked.push(list[round]);added=true;}}
   if(!added)break;
  }
  const exercises=picked.map(e=>({name:e[0],muscle:e[1],sets:Math.max(2,Math.min(4,e[2]+factor)),reps:e[3],rest:e[4]}));
  return {name,day:days[idx],exercises};
 });
}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}}
function activeId(){return $("#active-member")?.value||"default"}
function save(data){const all=load();all[activeId()]=data;localStorage.setItem(KEY,JSON.stringify(all))}
function render(){
 const all=load(),host=$("#workout-program"),form=$("#workout-settings");if(!host||!form)return;
 let data=all[activeId()];
 if(!data){const settings={frequency:"6",duration:"120",level:"intermediate",equipment:"gym"};data={settings,sessions:makeProgram(settings),updatedAt:new Date().toISOString()};save(data);}
 if(data){form.elements.frequency.value=data.settings.frequency;form.elements.duration.value=data.settings.duration;form.elements.level.value=data.settings.level;form.elements.equipment.value=data.settings.equipment;
  host.innerHTML='<div class="workout-program-head"><div><div class="eyebrow">PROGRAMME PERSONNALISÉ</div><h3>'+data.sessions.length+' séances par semaine · '+data.settings.duration+' min / séance</h3></div><button class="button secondary" type="button" id="workout-regenerate">Régénérer</button></div><div class="workout-session-grid">'+data.sessions.map((s,i)=>'<article class="panel workout-session"><div class="eyebrow">'+s.day.toUpperCase()+'</div><h3>'+esc(s.name)+'</h3><div class="workout-exercises">'+s.exercises.map((e,j)=>'<div class="workout-exercise"><div><strong>'+esc(e.name)+'</strong><small>'+esc(e.muscle)+'</small></div><div class="workout-dose"><b>'+e.sets+' × '+e.reps+'</b><small>Repos '+e.rest+'</small></div></div>').join("")+'</div><p class="muted workout-count">'+s.exercises.length+' exercices · commence par 5 à 10 min d’échauffement progressif.</p></article>').join("")+'</div><div class="panel workout-guidance"><h3>Comment progresser</h3><ul><li>Commence avec une charge qui te permet de garder environ 2 à 3 répétitions en réserve.</li><li>Quand tu atteins le haut de la fourchette sur toutes les séries avec une bonne technique, augmente légèrement la charge.</li><li>Garde les temps de repos indiqués et privilégie une exécution contrôlée.</li><li>Garde au moins un jour de récupération hebdomadaire et évite de travailler intensément le même muscle deux jours de suite.</li></ul><p class="disclaimer">Programme général à adapter à ton expérience, ta récupération et toute douleur ou blessure. Si tu reprends après une longue pause, commence léger. Une douleur persistante justifie un avis professionnel.</p></div>';
  $("#workout-regenerate").onclick=()=>form.requestSubmit();
 }else host.innerHTML='<div class="empty-note">Configure tes séances puis génère ton programme personnalisé.</div>';
}
$("#workout-settings")?.addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,settings={frequency:f.elements.frequency.value,duration:f.elements.duration.value,level:f.elements.level.value,equipment:f.elements.equipment.value},sessions=makeProgram(settings);save({settings,sessions,updatedAt:new Date().toISOString()});render();if(typeof window.toast==="function")window.toast("Programme de musculation généré.");});
$("#active-member")?.addEventListener("change",render);
document.addEventListener("click",e=>{const b=e.target.closest('[data-view="workouts"]');if(b)render()});
render();
})();