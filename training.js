(function(){
"use strict";
const KEY="pulse-workout-v1", $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const days=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const localDate=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const library={"chest":[["Développé couché guidé ou barre","Pectoraux",3,"8–10","90 s"],["Développé incliné haltères","Haut des pectoraux",3,"8–12","90 s"],["Pec deck","Pectoraux",2,"12–15","60 s"],["Écartés poulie","Pectoraux",2,"12–15","60 s"],["Développé convergent machine","Pectoraux",3,"8–12","90 s"],["Développé incliné guidé","Haut des pectoraux",3,"8–12","90 s"],["Écartés haltères","Pectoraux",2,"10–15","60 s"],["Pompes lestées ou assistées","Pectoraux",2,"8–15","60 s"],["Développé décliné haltères","Bas des pectoraux",3,"8–12","90 s"],["Écartés poulie vis-à-vis bas","Pectoraux",2,"12–15","60 s"],["Développé couché haltères","Pectoraux",3,"8–12","90 s"],["Presse poitrine convergente","Pectoraux",3,"10–12","90 s"]],"back":[["Tirage vertical poitrine","Dos",3,"8–12","90 s"],["Rowing assis poulie","Dos",3,"8–12","90 s"],["Rowing haltère un bras","Dos",2,"10–12 / côté","75 s"],["Pull-over poulie","Dos",2,"12–15","60 s"],["Tractions assistées","Dos",3,"6–10","120 s"],["Rowing poitrine appuyée","Dos",3,"8–12","90 s"],["Tirage horizontal prise neutre","Dos",3,"10–12","90 s"],["Rowing barre guidée","Dos",3,"8–12","90 s"],["Tirage bras tendus à la poulie","Dos",2,"12–15","60 s"],["Tractions prise neutre assistées","Dos",3,"6–10","120 s"],["Rowing barre buste penché","Dos",3,"8–10","120 s"],["Rowing machine unilatéral","Dos",2,"10–12 / côté","75 s"],["Pulldown prise serrée","Dos",2,"10–12","75 s"]],"shoulder":[["Développé épaules machine","Épaules",2,"8–12","90 s"],["Élévations latérales","Épaules",3,"12–20","60 s"],["Oiseau machine ou poulie","Arrière d’épaule",2,"12–15","60 s"],["Développé haltères assis","Épaules",3,"8–12","90 s"],["Élévations latérales à la poulie","Épaules",2,"12–20","60 s"],["Oiseau haltères buste penché","Arrière d’épaule",2,"12–15","60 s"],["Face pull","Arrière d’épaule",2,"12–15","60 s"],["Élévations frontales haltères","Deltoïde antérieur",2,"10–15","60 s"],["Élévations latérales machine","Deltoïde moyen",3,"12–20","60 s"],["Shrugs haltères","Trapèzes",2,"10–15","60 s"]],"biceps":[["Curl haltères","Biceps",3,"8–12","60 s"],["Curl pupitre","Biceps",2,"10–12","60 s"],["Curl marteau","Biceps / avant-bras",2,"10–12","60 s"],["Curl barre EZ","Biceps",3,"8–12","75 s"],["Curl incliné haltères","Biceps",2,"10–12","60 s"],["Curl câble derrière le corps","Biceps",2,"12–15","60 s"],["Curl marteau corde","Biceps / avant-bras",2,"10–15","60 s"],["Curl concentration","Biceps",2,"10–12 / côté","60 s"],["Curl pupitre machine","Biceps",2,"10–12","60 s"],["Curl inversé barre EZ","Brachio-radial / avant-bras",2,"10–15","60 s"]],"triceps":[["Extension triceps à la poulie","Triceps",3,"10–15","60 s"],["Extension au-dessus de la tête à la corde","Triceps",2,"10–12","60 s"],["Développé couché prise serrée","Triceps",3,"6–10","90 s"],["Barre au front EZ","Triceps",2,"8–12","75 s"],["Extension unilatérale poulie","Triceps",2,"12–15","60 s"],["Dips assistés","Triceps",2,"8–12","90 s"],["Extension triceps barre droite","Triceps",2,"10–15","60 s"],["Extension triceps poulie prise inversée","Triceps",2,"12–15","60 s"]],"legs":[["Presse à cuisses","Quadriceps / fessiers",3,"10–12","120 s"],["Squat guidé ou goblet squat","Quadriceps / fessiers",3,"8–12","120 s"],["Leg curl","Ischio-jambiers",3,"10–15","75 s"],["Leg extension","Quadriceps",2,"12–15","60 s"],["Hip thrust machine","Fessiers",2,"10–12","90 s"],["Mollets à la presse","Mollets",2,"12–20","60 s"],["Squat hack","Quadriceps / fessiers",3,"8–12","120 s"],["Soulevé de terre roumain haltères","Ischio-jambiers / fessiers",3,"8–12","120 s"],["Leg curl assis","Ischio-jambiers",2,"10–15","75 s"],["Fentes bulgares","Quadriceps / fessiers",2,"8–12 / côté","90 s"],["Abducteurs machine","Fessiers",2,"12–20","60 s"],["Mollets debout machine","Mollets",2,"12–20","60 s"],["Soulevé de terre roumain barre","Ischio-jambiers / fessiers",3,"8–10","120 s"],["Fentes marchées haltères","Quadriceps / fessiers",2,"10 / côté","90 s"],["Squat sumo haltère","Adducteurs / fessiers",3,"10–12","90 s"],["Kickback poulie","Fessiers",2,"12–15 / côté","60 s"],["Adducteurs machine","Adducteurs",2,"12–20","60 s"],["Mollets assis machine","Mollets",2,"12–20","60 s"]],"core":[["Crunch poulie","Abdominaux",2,"12–15","60 s"],["Gainage lesté","Abdominaux / stabilité",2,"30–45 s","45 s"],["Relevés de genoux suspendu","Abdominaux",2,"10–15","60 s"],["Pallof press poulie","Stabilité du tronc",2,"10–12 / côté","45 s"]]};
const basicAllowed=["Développé couché guidé ou barre","Développé couché haltères","Développé incliné haltères","Développé convergent machine","Pec deck","Écartés poulie","Rowing haltère un bras","Rowing poitrine appuyée","Tirage vertical poitrine","Rowing assis poulie","Pull-over poulie","Curl haltères","Curl incliné haltères","Curl marteau","Extension triceps à la poulie","Extension au-dessus de la tête à la corde","Élévations latérales","Élévations latérales à la poulie","Oiseau haltères buste penché","Squat guidé ou goblet squat","Presse à cuisses","Leg curl","Leg curl assis","Leg extension","Hip thrust machine","Soulevé de terre roumain haltères","Fentes bulgares","Mollets debout machine","Gainage","Dead bug"];
const homeLibrary={"chest":[["Pompes classiques","Pectoraux",3,"8–15","60 s"],["Pompes inclinées (mains sur support stable)","Pectoraux",3,"10–15","60 s"],["Pompes serrées","Pectoraux / triceps",2,"6–12","60 s"],["Pompes genoux","Pectoraux",3,"8–15","60 s"],["Développé au sol avec sac à dos","Pectoraux",3,"10–15","75 s"],["Pompes tempo lent","Pectoraux",2,"6–12","75 s"],["Pompes mains surélevées","Pectoraux",2,"10–15","60 s"]],"back":[["Rowing sous table très stable","Dos",3,"6–12","90 s"],["Superman alterné","Dos",2,"12–15","45 s"],["Y-T-W au sol","Haut du dos",2,"10–12","45 s"],["Rowing sac à dos buste penché","Dos",3,"10–15","75 s"],["Rowing un bras avec sac à dos","Dos",2,"10–12 / côté","60 s"],["Oiseau buste penché avec bouteilles","Arrière d’épaule",2,"12–15","45 s"],["W au sol","Haut du dos",2,"10–15","45 s"]],"shoulder":[["Pike push-ups adaptées","Épaules",3,"6–10","75 s"],["Élévations latérales avec bouteilles","Épaules",2,"12–20","45 s"],["Cercles de bras contrôlés","Épaules",2,"30–45 s","45 s"],["Élévations frontales avec bouteilles","Deltoïde antérieur",2,"12–15","45 s"],["Oiseau avec bouteilles","Deltoïde postérieur",2,"12–15","45 s"],["Pike push-ups mains sur support stable","Épaules",2,"6–10","75 s"]],"biceps":[["Curl avec sac à dos chargé","Biceps",3,"10–15","60 s"],["Curl isométrique avec serviette","Biceps",2,"20–30 s","45 s"],["Curl avec bouteilles","Biceps",2,"12–20","45 s"],["Curl marteau avec bouteilles","Biceps / avant-bras",2,"10–15","45 s"]],"triceps":[["Pompes serrées adaptées","Triceps",3,"8–12","60 s"],["Extension triceps au-dessus de la tête avec sac léger","Triceps",2,"10–15","60 s"],["Extension triceps un bras avec bouteille","Triceps",2,"10–15 / côté","45 s"],["Pompes prise serrée inclinées","Triceps",2,"8–12","60 s"]],"legs":[["Squat au poids du corps","Quadriceps / fessiers",3,"12–20","75 s"],["Fentes arrière alternées","Quadriceps / fessiers",3,"10–12 / côté","75 s"],["Pont fessier","Fessiers",3,"12–20","60 s"],["Soulevé de terre une jambe au poids du corps","Ischio-jambiers / équilibre",2,"10 / côté","60 s"],["Mollets debout","Mollets",3,"15–25","45 s"],["Chaise contre un mur","Quadriceps",2,"30–45 s","60 s"],["Squat sumo au poids du corps","Quadriceps / adducteurs",3,"12–20","60 s"],["Fentes latérales","Adducteurs / fessiers",2,"8–12 / côté","60 s"],["Pont fessier une jambe","Fessiers",2,"10–12 / côté","60 s"],["Step-up sur marche stable","Quadriceps / fessiers",2,"10 / côté","60 s"],["Soulevé de terre roumain avec sac","Ischio-jambiers / fessiers",2,"10–15","60 s"],["Mollets une jambe","Mollets",2,"12–20 / côté","45 s"]],"core":[["Gainage avant","Abdominaux",3,"30–45 s","45 s"],["Gainage latéral","Obliques",2,"20–40 s / côté","45 s"],["Dead bug","Stabilité du tronc",2,"10 / côté","45 s"],["Bird dog","Stabilité du tronc",2,"10 / côté","45 s"],["Crunch contrôlé","Abdominaux",2,"12–20","45 s"],["Planche avec toucher d’épaule","Stabilité du tronc",2,"10 / côté","45 s"],["Hollow hold adapté","Abdominaux",2,"15–30 s","45 s"],["Reverse crunch","Abdominaux",2,"10–15","45 s"]]};



const MEDIA_URL="https://lsugfkjtnclgqnjzfebt.supabase.co",MEDIA_KEY="sb_publishable_eB5wlDfttXFVat0uZs7-AA_gHLOjLKT";
let mediaClient=null;
function closeDemo(){document.querySelector("#exercise-demo-modal")?.remove();}
async function openDemo(slug){
 closeDemo();
 const modal=document.createElement("div");modal.id="exercise-demo-modal";modal.className="exercise-demo-backdrop";
 modal.innerHTML='<section class="exercise-demo-modal" role="dialog" aria-modal="true" aria-labelledby="exercise-demo-title"><div class="exercise-demo-head"><div><div class="eyebrow">PULSE · DÉMONSTRATION</div><h2 id="exercise-demo-title">Tirage vertical poitrine</h2></div><button type="button" class="exercise-demo-close" aria-label="Fermer">×</button></div><div id="exercise-demo-content" class="exercise-demo-content"><p class="muted">Chargement de la démonstration…</p></div></section>';
 document.body.appendChild(modal);
 modal.querySelector(".exercise-demo-close").onclick=closeDemo;
 modal.addEventListener("click",e=>{if(e.target===modal)closeDemo();});
 try{
  if(!mediaClient)mediaClient=window.supabase.createClient(MEDIA_URL,MEDIA_KEY);
  const {data,error}=await mediaClient.from("exercise_media").select("title,video_path,poster_path,active").eq("slug",slug).eq("active",true).maybeSingle();
  const host=modal.querySelector("#exercise-demo-content");
  if(error)throw error;
  if(!data?.video_path){host.innerHTML='<div class="exercise-demo-placeholder"><div class="exercise-demo-icon">3D</div><h3>Animation en préparation</h3><p>La fiche et le lecteur sont prêts. La vidéo du tirage vertical sera affichée ici dès que le fichier aura été ajouté à la bibliothèque PULSE.</p><div class="exercise-demo-steps"><b>Repères techniques</b><ol><li>Assieds-toi et bloque les cuisses sous les supports.</li><li>Saisis la barre un peu plus large que les épaules.</li><li>Tire vers le haut de la poitrine en gardant le buste stable.</li><li>Remonte lentement sans relâcher brutalement les épaules.</li></ol></div></div>';return;}
  const media=mediaClient.storage.from("exercise-media").getPublicUrl(data.video_path).data.publicUrl;
  const poster=data.poster_path?mediaClient.storage.from("exercise-media").getPublicUrl(data.poster_path).data.publicUrl:"";
  const isGif=String(data.video_path||'').toLowerCase().endsWith('.gif');
  host.innerHTML=isGif?'<img class="exercise-demo-video exercise-demo-gif" src="'+esc(media)+'" alt="Démonstration 3D du tirage vertical poitrine" loading="eager">':'<video class="exercise-demo-video" controls playsinline preload="metadata"'+(poster?' poster="'+esc(poster)+'"':'')+'><source src="'+esc(media)+'" type="'+(/\\.webm(?:$|[?#])/i.test(data.video_path)?'video/webm':'video/mp4')+'">Ton navigateur ne prend pas en charge cette vidéo.</video>';
  host.insertAdjacentHTML("beforeend",'<p class="muted">Démonstration : '+esc(data.title||"Tirage vertical poitrine")+'</p>');
 }catch(error){console.error("PULSE exercise media",error);modal.querySelector("#exercise-demo-content").innerHTML='<p class="muted">Impossible de charger la démonstration pour le moment. Réessaie dans quelques instants.</p>';}
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-exercise-demo]");if(b)openDemo(b.dataset.exerciseDemo);});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDemo();});

function exerciseSlug(name){
 return String(name||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
function exerciseTargets(name,muscle){
 const n=String(name||"").toLowerCase(),primary=muscle||"Groupe musculaire principal",secondary=[];
 if(/développé|pec|écarté|pompe/i.test(n))secondary.push("Triceps","Deltoïde antérieur");
 if(/tirage|rowing|traction|pull-over/i.test(n))secondary.push("Biceps","Avant-bras");
 if(/squat|presse|fente/i.test(n))secondary.push("Fessiers","Quadriceps");
 if(/soulevé|leg curl|ischio/i.test(n))secondary.push("Ischio-jambiers","Fessiers");
 if(/curl/i.test(n))secondary.push("Brachial","Avant-bras");
 if(/triceps|barre au front|extension.*corde/i.test(n))secondary.push("Triceps");
 if(/élévation latérale|oiseau|face pull/i.test(n))secondary.push("Deltoïde moyen","Deltoïde postérieur");
 return [...new Set([primary,...secondary.filter(x=>x.toLowerCase()!==String(primary).toLowerCase())])];
}
function exerciseInstructions(name){
 const n=String(name||"").toLowerCase();
 const rules=[
 [/développé couché|bench press/,["Allonge-toi sur le banc, pieds ancrés au sol et omoplates rapprochées.","Saisis la barre légèrement plus large que les épaules, au-dessus de la poitrine.","Descends vers le bas des pectoraux en contrôlant le mouvement.","Pousse pour remonter sans décoller les fesses ni verrouiller brutalement les coudes."]],
 [/développé incliné/,["Règle le banc sur une inclinaison modérée et garde les pieds au sol.","Place les haltères au-dessus du haut de la poitrine, poignets alignés.","Descends en contrôlant les coudes dans un angle confortable.","Pousse vers le haut sans cambrer excessivement le dos."]],
 [/développé.*épaules|shoulder press|pike push/,["Garde le buste stable et les abdominaux engagés.","Place les poignées à hauteur des épaules, coudes légèrement en avant.","Pousse au-dessus de la tête sans creuser le bas du dos.","Redescends lentement à la position de départ."]],
 [/pec deck|écartés|fly/,["Ajuste le siège pour placer les poignées à hauteur de poitrine.","Garde le dos contre le dossier et les coudes légèrement fléchis.","Rapproche les bras devant toi en contractant les pectoraux.","Reviens lentement jusqu'à un étirement confortable."]],
 [/pompe/,["Place les mains un peu plus larges que les épaules, ou rapprochées pour la variante serrée.","Garde le corps aligné, abdominaux et fessiers contractés.","Fléchis les coudes pour rapprocher la poitrine du sol ou du support.","Repousse le sol sans creuser le dos."]],
 [/tirage vertical|traction/,["Assieds-toi et bloque les cuisses sous les supports.","Saisis la barre, buste droit et épaules basses.","Tire vers le haut de la poitrine en dirigeant les coudes vers le bas.","Remonte lentement sans te balancer ni tirer derrière la nuque."]],
 [/rowing|tirage horizontal/,["Place-toi face à la poignée, assis ou buste appuyé selon la variante.","Garde le dos neutre, la poitrine ouverte et les épaules basses.","Ramène la poignée vers le ventre en conduisant avec les coudes.","Tends les bras progressivement sans arrondir le dos."]],
 [/curl/,["Tiens les haltères, la barre ou la poignée, coudes proches du corps.","Garde les épaules immobiles et les poignets alignés.","Plie les coudes pour monter la charge sans élan.","Redescends lentement jusqu'à presque tendre les bras."]],
 [/extension triceps|barre au front|dips assistés/,["Stabilise le buste et garde les épaules basses.","Place les coudes dans un angle confortable et évite de les écarter.","Tends les coudes pour éloigner la poignée ou remonter la charge.","Reviens lentement en contrôlant la flexion."]],
 [/élévation latérale/,["Tiens les charges le long du corps, coudes légèrement fléchis.","Garde le buste fixe et les épaules basses.","Écarte les bras jusqu'à environ hauteur des épaules.","Redescends lentement sans balancer le corps."]],
 [/oiseau|face pull/,["Place-toi buste penché ou face à la poulie, dos neutre.","Garde les coudes légèrement fléchis et les épaules basses.","Ouvre les bras ou tire la corde vers le visage en rapprochant les omoplates.","Reviens lentement sans utiliser l'élan."]],
 [/presse à cuisses/,["Place le dos et le bassin contre le dossier, pieds à largeur des épaules.","Descends la plateforme en contrôlant les genoux dans l'axe des pieds.","Arrête avant que le bassin s'enroule ou que le bas du dos décolle.","Pousse avec tout le pied sans verrouiller brutalement les genoux."]],
 [/squat|fentes bulgares|fentes arrière/,["Place les pieds stables et engage les abdominaux.","Envoie les hanches vers l'arrière et fléchis les genoux dans l'axe des pieds.","Descends à une amplitude contrôlée en gardant le dos neutre.","Pousse dans le sol pour remonter; pour les fentes, travaille les deux côtés."]],
 [/leg curl/,["Ajuste le rouleau juste au-dessus des talons et cale le bassin.","Garde les hanches en contact avec le siège ou le banc.","Plie les genoux pour ramener les talons vers les fessiers.","Redescends lentement sans laisser tomber la charge."]],
 [/leg extension/,["Ajuste le dossier et place le rouleau devant le bas des tibias.","Garde le dos contre le dossier et les genoux alignés avec l'axe de la machine.","Tends les genoux sans claquer l'articulation.","Redescends lentement."]],
 [/hip thrust|pont fessier/,["Place le haut du dos sur le banc, ou allonge-toi au sol pour le pont.","Garde les genoux dans l'axe des pieds et le menton légèrement rentré.","Pousse dans les talons et monte le bassin en contractant les fessiers.","Redescends sans hypercambrer le bas du dos."]],
 [/mollets/,["Place l'avant des pieds sur le support et garde les genoux souples.","Descends les talons lentement pour un étirement confortable.","Monte le plus haut possible en poussant par les gros orteils.","Marque une courte contraction puis redescends sans rebondir."]]
 ];
 const found=rules.find(([pattern])=>pattern.test(n));
 return found?found[1]:["Installe-toi de façon stable et règle le matériel pour que l'articulation travaille dans un axe naturel.","Garde le dos neutre, le tronc gainé et les épaules détendues.","Effectue l'effort lentement, sans élan ni compensation.","Reviens à la position de départ en contrôlant la charge et avec une amplitude confortable."];
}
async function openExerciseHelp(name,muscle){
 closeDemo();
 const slug=exerciseSlug(name),modal=document.createElement("div");
 modal.id="exercise-demo-modal";modal.className="exercise-demo-backdrop";
 modal.innerHTML='<section class="exercise-demo-modal exercise-help-modal" role="dialog" aria-modal="true" aria-labelledby="exercise-demo-title"><div class="exercise-demo-head"><div><div class="eyebrow">PULSE · FICHE EXERCICE</div><h2 id="exercise-demo-title">'+esc(name)+'</h2></div><button type="button" class="exercise-demo-close" aria-label="Fermer">×</button></div><div id="exercise-demo-content" class="exercise-demo-content"><p class="muted">Chargement de la fiche…</p></div></section>';
 document.body.appendChild(modal);
 modal.querySelector(".exercise-demo-close").onclick=closeDemo;
 modal.addEventListener("click",e=>{if(e.target===modal)closeDemo();});
 const targets=exerciseTargets(name,muscle),search="https://www.google.com/search?tbm=isch&q="+encodeURIComponent(name+" machine musculation");
 try{
  if(!mediaClient)mediaClient=window.supabase.createClient(MEDIA_URL,MEDIA_KEY);
  const {data,error}=await mediaClient.from("exercise_media").select("title,video_path,machine_path,active").eq("slug",slug).eq("active",true).maybeSingle();
  if(error)throw error;
  const host=modal.querySelector("#exercise-demo-content");
  let demo='<section class="exercise-help-block"><h3>Démonstration du mouvement</h3>';
  if(data?.video_path){
   const url=mediaClient.storage.from("exercise-media").getPublicUrl(data.video_path).data.publicUrl;
   const gif=/\\.gif(?:$|[?#])/i.test(data.video_path);
   demo+=gif?'<img class="exercise-demo-video exercise-demo-gif" src="'+esc(url)+'" alt="Animation de '+esc(name)+'">':'<video class="exercise-demo-video" controls playsinline preload="metadata"><source src="'+esc(url)+'"></video>';
  }else demo+='<div class="exercise-help-empty">GIF / vidéo à ajouter à la bibliothèque PULSE.</div>';
  const steps=exerciseInstructions(name);
  demo+='</section><section class="exercise-help-block"><h3>Comment réaliser le mouvement</h3><ol class="exercise-instruction-list">'+steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></section><section class="exercise-help-block"><h3>Muscles ciblés</h3><div class="exercise-target-list">'+targets.map((x,i)=>'<span class="exercise-target '+(i===0?"primary":"")+'">'+esc(x)+'</span>').join("")+'</div></section><section class="exercise-help-block"><h3>Machine / matériel</h3>';
  if(data?.machine_path){
   const machine=mediaClient.storage.from("exercise-media").getPublicUrl(data.machine_path).data.publicUrl;
   demo+='<img class="exercise-machine-image" src="'+esc(machine)+'" alt="Machine ou matériel pour '+esc(name)+'">';
  }else demo+='<div class="exercise-help-empty">Photo de la machine à ajouter.</div><a class="exercise-help-link" href="'+esc(search)+'" target="_blank" rel="noopener">Voir des photos de la machine</a>';
  demo+='</section>';
  host.innerHTML=demo;
 }catch(error){console.error("PULSE exercise help",error);modal.querySelector("#exercise-demo-content").innerHTML='<p class="muted">Impossible de charger cette fiche pour le moment.</p>';}
}
function templates(n){
 if(n<=2)return [["Full body A",[ "legs","chest","back","shoulder","biceps","triceps","core" ]],["Full body B",[ "legs","chest","back","shoulder","biceps","triceps","core" ]]].slice(0,n);
 if(n===3)return [["Push · Pectoraux / épaules / triceps",[ "chest","shoulder","triceps" ]],["Pull · Dos / arrière d’épaules / biceps",[ "back","shoulder","biceps" ]],["Legs · Jambes complètes",[ "legs","core" ]]];
 if(n===4)return [["Upper A · Pectoraux prioritaires",[ "chest","back","shoulder","biceps","triceps" ]],["Lower A · Dominante quadriceps",[ "legs","core" ]],["Upper B · Dos prioritaire",[ "back","chest","shoulder","biceps","triceps" ]],["Lower B · Chaîne postérieure",[ "legs","core" ]]];
 if(n===5)return [["Push A · Pectoraux",[ "chest","shoulder","triceps" ]],["Pull A · Largeur du dos",[ "back","shoulder","biceps" ]],["Legs · Jambes complètes",[ "legs","core" ]],["Upper · Rappel équilibré",[ "chest","back","shoulder","biceps","triceps" ]],["Lower / points faibles",[ "legs","core","chest","back","shoulder","biceps","triceps" ]]];
 return [["Push A · Pectoraux",[ "chest","shoulder","triceps" ]],["Pull A · Largeur du dos",[ "back","shoulder","biceps" ]],["Legs A · Dominante quadriceps",[ "legs","core" ]],["Push B · Épaules et angles complémentaires",[ "shoulder","chest","triceps" ]],["Pull B · Épaisseur du dos",[ "back","shoulder","biceps" ]],["Legs B · Ischios et fessiers",[ "legs","core" ]]];
}

function objectivePrescription(objective,kind,level){
 const beginner=level==="beginner",advanced=level==="advanced";
 if(objective==="strength"){
  if(kind==="compound")return {sets:beginner?3:advanced?4:4,reps:"3–6",rest:"180–240 s"};
  return {sets:beginner?2:3,reps:"6–10",rest:"90–150 s"};
 }
 if(objective==="mixed"){
  if(kind==="compound")return {sets:beginner?3:4,reps:"5–8",rest:"150–180 s"};
  return {sets:beginner?2:3,reps:"8–12",rest:"75–120 s"};
 }
 if(kind==="compound")return {sets:beginner?2:3,reps:"6–10",rest:"120–180 s"};
 return {sets:beginner?2:advanced?3:2,reps:"10–15",rest:"60–90 s"};
}
function makeProgram(settings){
 const selectedDays=Array.isArray(settings.days)&&settings.days.length?settings.days:days.slice(0,Number(settings.frequency)||3);
 const count=Math.max(2,Math.min(6,selectedDays.length)),mins=Math.max(30,Number(settings.duration)||60),level=settings.level||"beginner",objective=settings.objective||"aesthetic";
 const source=settings.equipment==="home"?homeLibrary:library,variant=settings.variant||"1",style=variant==="mix"?-1:Math.max(0,Math.min(2,Number(variant)-1));
 const cap=mins<=35?5:mins<=50?6:mins<=65?7:mins<=80?8:9,seen={};
 const pattern=name=>{
  const n=name.toLowerCase();
  if(/shrug|trapèze/i.test(n))return "traps";
  if(/oiseau|face pull|y-t-w|w au sol/i.test(n))return "rear-delt";
  if(/élévations? latérales?|cercles de bras/i.test(n))return "side-delt";
  if(/développé.*épaules|pike push/i.test(n))return "vertical-press";
  if(/pec deck|écarté/i.test(n))return "chest-fly";
  if(/développé incliné/i.test(n))return "incline-press";
  if(/développé décliné/i.test(n))return "decline-press";
  if(/développé|pompe|presse poitrine/i.test(n))return "horizontal-press";
  if(/tirage vertical|traction|pulldown/i.test(n))return "vertical-pull";
  if(/rowing|tirage horizontal/i.test(n))return "horizontal-pull";
  if(/soulevé|leg curl|hip hinge|pont fessier|hip thrust/i.test(n))return "hip-hinge";
  if(/squat|presse à cuisses|leg extension|chaise contre/i.test(n))return "knee-dominant";
  if(/fente|step-up/i.test(n))return "unilateral-leg";
  if(/mollet/i.test(n))return "calves";
  if(/curl/i.test(n))return "biceps";
  if(/au-dessus de la tête/i.test(n))return "triceps-overhead";
  if(/triceps|barre au front|dips/i.test(n))return "triceps-extension";
  if(/gainage|dead bug|bird dog|crunch|hollow/i.test(n))return "core";
  return "accessory";
 };
 const compound=p=>["horizontal-press","incline-press","decline-press","vertical-press","vertical-pull","horizontal-pull","hip-hinge","knee-dominant","unilateral-leg"].includes(p);
 const prescription=p=>{
  const main=compound(p), strength=objective==="strength", mixed=objective==="mixed";
  if(strength)return main?{sets:level==="beginner"?3:4,reps:"4–6",rest:"150–210 s"}:{sets:2,reps:"8–12",rest:"60–90 s"};
  if(mixed)return main?{sets:level==="beginner"?2:3,reps:"6–10",rest:"120–180 s"}:{sets:2,reps:"10–15",rest:"60–90 s"};
  return main?{sets:level==="beginner"?2:3,reps:"6–12",rest:"120–180 s"}:{sets:2,reps:"10–20",rest:"45–90 s"};
 };
 const plans=templates(count),sessions=[];
 const choose=(pool,roles,used,mode)=>{
  const candidates=pool.filter(e=>roles.includes(pattern(e[0]))&&!used.has(e[0]));
  candidates.sort((x,y)=>{
   const score=e=>(seen[e[0]]||0)*6+(mode===1&&/machine|poulie|pec deck/i.test(e[0])?-2:mode===2&&/haltères|barre|sac à dos|bouteilles/i.test(e[0])?-2:0);
   return score(x)-score(y);
  });
  return candidates[0];
 };
 for(let i=0;i<plans.length;i++){
  const [name,groups]=plans[i],title=name.toLowerCase(),used=new Set(),chosen=[],mode=style<0?i%3:style;
  const pools=Object.fromEntries(groups.map(g=>[g,(source[g]||[]).filter(e=>settings.equipment!=="basic"||basicAllowed.includes(e[0]))]));
  const add=(g,roles,limit=1)=>{
   const pool=pools[g]||[];
   for(let j=0;j<limit&&chosen.length<cap;j++){
    const e=choose(pool,roles,used,mode);if(!e)break;
    const p=pattern(e[0]);chosen.push({entry:e,group:g,p});used.add(e[0]);seen[e[0]]=(seen[e[0]]||0)+1;
   }
  };
  if(count===2){
   const a=i===0;
   add("legs",a?["knee-dominant"]:["hip-hinge"]);add("legs",a?["hip-hinge","unilateral-leg"]:["knee-dominant","unilateral-leg"]); 
   add("chest",a?["horizontal-press","incline-press"]:["incline-press","horizontal-press"]);
   add("back",a?["horizontal-pull"]:["vertical-pull"]);add("shoulder",a?["side-delt","vertical-press"]:["vertical-press","rear-delt"]);
   add("biceps",["biceps"]);add("triceps",["triceps-overhead","triceps-extension"]);add("core",["core"]);
  }else if(count===3){
   if(title.includes("push")){add("chest",["horizontal-press","incline-press"]);add("chest",["chest-fly","incline-press"]);add("chest",["chest-fly"]);add("shoulder",["vertical-press","side-delt"]);add("shoulder",["side-delt"]);add("triceps",["triceps-overhead","triceps-extension"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("pull")){add("back",["vertical-pull"]);add("back",["horizontal-pull"]);add("back",["horizontal-pull","vertical-pull"]);add("shoulder",["rear-delt","traps"]);add("biceps",["biceps"]);add("biceps",["biceps"]);}
   else{add("legs",["knee-dominant"]);add("legs",["knee-dominant","unilateral-leg"]);add("legs",["hip-hinge"]);add("legs",["unilateral-leg","hip-hinge"]);add("legs",["calves"]);add("core",["core"]);}
  }else if(count===4){
   if(title.includes("upper a")){add("chest",["horizontal-press"]);add("chest",["incline-press","chest-fly"]);add("back",["horizontal-pull"]);add("back",["vertical-pull"]);add("shoulder",["side-delt"]);add("triceps",["triceps-overhead"]);add("biceps",["biceps"]);}
   else if(title.includes("upper b")){add("back",["vertical-pull"]);add("back",["horizontal-pull"]);add("chest",["incline-press","horizontal-press"]);add("shoulder",["vertical-press","rear-delt"]);add("biceps",["biceps"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("lower a")){add("legs",["knee-dominant"]);add("legs",["knee-dominant","unilateral-leg"]);add("legs",["hip-hinge"]);add("legs",["hip-hinge","unilateral-leg"]);add("legs",["calves"]);add("core",["core"]);}
   else{add("legs",["hip-hinge"]);add("legs",["hip-hinge","unilateral-leg"]);add("legs",["knee-dominant"]);add("legs",["unilateral-leg","knee-dominant"]);add("legs",["calves"]);add("core",["core"]);}
  }else if(count===5){
   if(title.includes("push")){add("chest",["horizontal-press","incline-press"]);add("chest",["chest-fly","incline-press"]);add("shoulder",["vertical-press","side-delt"]);add("shoulder",["side-delt"]);add("triceps",["triceps-overhead"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("pull")){add("back",["vertical-pull"]);add("back",["horizontal-pull"]);add("back",["horizontal-pull","vertical-pull"]);add("shoulder",["rear-delt","traps"]);add("biceps",["biceps"]);add("biceps",["biceps"]);}
   else if(title.includes("legs")){add("legs",["knee-dominant"]);add("legs",["hip-hinge"]);add("legs",["unilateral-leg"]);add("legs",["calves"]);add("core",["core"]);}
   else if(title.includes("upper")){add("chest",["incline-press","chest-fly"]);add("back",["vertical-pull"]);add("back",["horizontal-pull"]);add("shoulder",["side-delt","rear-delt"]);add("biceps",["biceps"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("lower")){add("legs",["hip-hinge"]);add("legs",["hip-hinge","unilateral-leg"]);add("legs",["knee-dominant"]);add("legs",["unilateral-leg","knee-dominant"]);add("legs",["calves"]);add("core",["core"]);const priority=Object.entries(settings.weakPoints||{}).filter(([,v])=>Number(v)>0).sort((a,b)=>Number(b[1])-Number(a[1]))[0];if(priority){const map={chest:["incline-press","chest-fly"],back:["vertical-pull","horizontal-pull"],shoulder:["side-delt","rear-delt"],biceps:["biceps"],triceps:["triceps-overhead","triceps-extension"],legs:["hip-hinge","knee-dominant"],core:["core"]};add(priority[0],map[priority[0]]||["accessory"]);}}
  }else{
   if(title.includes("push a")){add("chest",["horizontal-press"]);add("chest",["incline-press"]);add("chest",["chest-fly"]);add("shoulder",["side-delt"]);add("triceps",["triceps-overhead"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("push b")){add("shoulder",["vertical-press"]);add("shoulder",["side-delt"]);add("chest",["incline-press","horizontal-press"]);add("chest",["chest-fly"]);add("triceps",["triceps-overhead"]);add("triceps",["triceps-extension"]);}
   else if(title.includes("pull a")){add("back",["vertical-pull"]);add("back",["horizontal-pull"]);add("back",["vertical-pull","horizontal-pull"]);add("shoulder",["rear-delt"]);add("biceps",["biceps"]);add("biceps",["biceps"]);}
   else if(title.includes("pull b")){add("back",["horizontal-pull"]);add("back",["horizontal-pull","vertical-pull"]);add("back",["vertical-pull"]);add("shoulder",["traps","rear-delt"]);add("biceps",["biceps"]);add("biceps",["biceps"]);}
   else if(title.includes("legs a")){add("legs",["knee-dominant"]);add("legs",["knee-dominant","unilateral-leg"]);add("legs",["unilateral-leg"]);add("legs",["hip-hinge"]);add("legs",["hip-hinge"]);add("legs",["calves"]);add("core",["core"]);}
   else{add("legs",["hip-hinge"]);add("legs",["hip-hinge"]);add("legs",["unilateral-leg","knee-dominant"]);add("legs",["knee-dominant","unilateral-leg"]);add("legs",["calves"]);add("core",["core"]);}
  }
  // Pour les séances longues, compléter les créneaux par un pattern distinct, sans répéter un exercice.
  if(mins>=65&&chosen.length<cap){
   const extras=groups.flatMap(g=>(pools[g]||[]).map(e=>({entry:e,group:g,p:pattern(e[0])}))).filter(x=>!used.has(x.entry[0])&&!chosen.some(y=>y.group===x.group&&y.p===x.p));
   extras.sort((x,y)=>(seen[x.entry[0]]||0)-(seen[y.entry[0]]||0));
   for(const x of extras){if(chosen.length>=cap)break;chosen.push(x);used.add(x.entry[0]);seen[x.entry[0]]=(seen[x.entry[0]]||0)+1;}
  }
  const exercises=chosen.map(({entry,group,p})=>{const pr=prescription(p);return {name:entry[0],muscle:entry[1],group,kind:compound(p)?"compound":"isolation",pattern:p,sets:pr.sets,reps:pr.reps,rest:pr.rest};});
  sessions.push({name,day:selectedDays[i]||days[i],exercises});
 }
 return sessions;
}
function openReplacement(data,sessionIndex,exerciseIndex){
 const session=data.sessions[sessionIndex],current=session?.exercises?.[exerciseIndex];if(!current)return;
 const source=data.settings.equipment==="home"?homeLibrary:library;
 const choices=(source[current.group]||[]).filter(e=>e[0]!==current.name&&!session.exercises.some((x,i)=>i!==exerciseIndex&&x.name===e[0])&&(data.settings.equipment!=="basic"||basicAllowed.includes(e[0]))).sort((a,b)=>{const score=e=>((String(e[1]).toLowerCase()===String(current.muscle).toLowerCase())?0:1)+(e[2]===current.sets?0:.1);return score(a)-score(b)});
 const modal=document.createElement("div");modal.className="exercise-advice-backdrop";
 modal.innerHTML='<section class="exercise-advice-modal" role="dialog" aria-modal="true"><div class="exercise-advice-head"><div><div class="eyebrow">PULSE · MODIFIER UN EXERCICE</div><h2>Remplacer '+esc(current.name)+'</h2></div><button type="button" class="exercise-advice-close">×</button></div><div class="exercise-advice-body"><p>Seul cet exercice sera remplacé. Le reste de ta séance sera conservé.</p><label for="workout-replacement-select">Nouvel exercice</label><select id="workout-replacement-select">'+choices.map((e,i)=>'<option value="'+i+'">'+esc(e[0])+' · '+esc(e[1])+'</option>').join("")+'</select><div class="form-footer"><button type="button" class="button secondary" data-replacement-cancel>Annuler</button><button type="button" class="button" data-replacement-confirm '+(choices.length?'':'disabled')+'>Remplacer</button></div>'+(choices.length?'':'<p class="muted">Aucune autre variante disponible pour ce groupe musculaire avec ce matériel.</p>')+'</div></section>';
 document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector(".exercise-advice-close").onclick=close;modal.querySelector("[data-replacement-cancel]").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close();});
 modal.querySelector("[data-replacement-confirm]")?.addEventListener("click",()=>{const candidate=choices[Number(modal.querySelector("#workout-replacement-select").value)];if(!candidate)return;const compound=/développé|squat|presse|tirage|rowing|soulevé|hip thrust|pompes|fentes|traction/i.test(candidate[0]);const prescription=objectivePrescription(data.settings.objective||"aesthetic",compound?"compound":"isolation",data.settings.level||"intermediate",candidate[3]);session.exercises[exerciseIndex]={...current,name:candidate[0],muscle:candidate[1],kind:compound?"compound":"isolation",sets:prescription.sets,reps:prescription.reps,rest:prescription.rest};save(data);close();render();if(typeof window.toast==="function")window.toast("Exercice remplacé.");});
}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}}
function sessionDraft(data,index){if(!data.inProgressBySession)data.inProgressBySession={};if(data.inProgress&&Number(data.inProgress.sessionIndex)===Number(index)){data.inProgressBySession[index]=data.inProgress;delete data.inProgress;}return data.inProgressBySession[index]||null;}
function activeId(){return $("#active-member")?.value||"default"}
function save(data){const all=load();all[activeId()]=data;localStorage.setItem(KEY,JSON.stringify(all));window.PULSE_AUTH?.persist();window.dispatchEvent(new Event("pulse-workout-update"))}
function historyFor(data,name){
 const entries=(data.history||[]).flatMap(h=>(h.exercises||[]).filter(x=>x.name===name).map(x=>({...x,date:h.date,session:h.session})));
 const draft=Object.values(data.inProgressBySession||{}).map(x=>x.exercises?.[name]).find(Boolean)||data.inProgress?.exercises?.[name];
 if(draft?.sets?.length)entries.push({...draft,date:draft.date||localDate(),session:"Séance en cours"});
 return entries.map(x=>({...x,sets:x.sets.filter(s=>s.done!==false&&!s.warmup)})).filter(x=>Array.isArray(x.sets)&&x.sets.length>0&&x.sets.every(s=>Number(s.weight)>0&&Number(s.reps)>0)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function suggestion(data,name,repsRange){
 const last=historyFor(data,name)[0];if(!last)return {weight:"",reps:parseInt(repsRange,10)||8,text:"Première séance : choisis une charge maîtrisable et garde 2 à 3 répétitions en réserve."};
 const max=repCeiling(repsRange)||10;
 const complete=last.sets.length>0&&last.sets.every(x=>Number(x.reps)>=max);
 const best=Math.max(...last.sets.map(x=>Number(x.weight)||0));
 const next=complete&&best>0?Math.round((best+Math.max(.5,best*.025))*2)/2:best;
 return {weight:next?String(next):"",reps:max,text:complete?"Toutes les séries ont atteint le haut de la fourchette : augmente légèrement la charge si la technique était propre.":"Conserve cette charge et essaie d'ajouter 1 répétition sur une ou plusieurs séries avant d'augmenter le poids."};
}
function repCeiling(range){
 const nums=String(range||"").match(/\d+/g);
 return nums?.length?Number(nums[nums.length-1]):null;
}
function progressionAdvice(data,name,repsRange){
 const logs=historyFor(data,name).filter(x=>Array.isArray(x.sets)&&x.sets.length);
 const nums=String(repsRange||"").match(/\d+/g);
 const min=nums?.length?Number(nums[0]):8;
 const max=nums?.length>1?Number(nums[nums.length-1]):min;
 if(!logs.length)return {status:"new",title:"Première séance",body:"Enregistre tes charges et répétitions pour que PULSE puisse suivre ta progression.",next:"Choisis une charge qui te permet de respecter la fourchette sur toutes les séries, avec une technique propre et environ 1 à 3 répétitions en réserve."};
 const last=logs[0],previous=logs[1];
 const valid=s=>s.sets.length>0&&s.sets.every(x=>Number(x.weight)>0&&Number(x.reps)>0);
 const allAtTop=s=>valid(s)&&s.sets.every(x=>Number(x.reps)>=max);
 const allInRange=s=>valid(s)&&s.sets.every(x=>Number(x.reps)>=min&&Number(x.reps)<=max);
 const weights=last.sets.map(x=>Number(x.weight)||0);
 const sameLoad=weights.length>0&&weights.every(x=>Math.abs(x-weights[0])<0.001);
 const current=sameLoad?weights[0]:Math.max(...weights);
 const compound=/développé couché|bench|squat|presse|tirage|rowing|soulevé|hip thrust|deadlift/i.test(name);
 const upper=/développé|bench|pompes|curl|extension|élévation|pec deck|écartés|oiseau|triceps|biceps|épaules|pull-over/i.test(name);
 const pct=compound?0.05:upper?0.02:0.05;
 const increment=current>0?(compound?Math.max(2.5,Math.round(current*pct/2.5)*2.5):Math.max(0.5,Math.round(current*pct*2)/2)):0;
 if(!valid(last)){
  return {status:"hold",title:"Données à compléter",body:"Certaines séries n'ont pas de charge ou de répétitions valides.",next:"Complète toutes les séries lors de la prochaine séance pour obtenir un conseil fiable."};
 }
 if(allAtTop(last)){
  if(previous&&allAtTop(previous)){
   const suggested=Math.round((current+increment)*2)/2;
   return {status:"increase",title:"Augmentation conseillée",body:"Tu as atteint le haut de la fourchette sur toutes les séries lors de deux séances consécutives.",next:"À la prochaine séance, essaie environ "+suggested+" kg (+"+(suggested-current).toFixed(1)+" kg), si la technique reste propre et qu'il te reste 1 à 2 répétitions en réserve."};
  }
  return {status:"confirm",title:"Très bonne progression",body:"Toutes les séries ont atteint "+max+" répétitions à la dernière séance.",next:"Garde cette charge une séance de plus. Si tu réussis à nouveau toutes les séries proprement avec 1 à 2 répétitions en réserve, augmente ensuite légèrement."};
 }
 const reps=last.sets.map(x=>Number(x.reps));
 const below=reps.filter(x=>x<min).length;
 const above=reps.filter(x=>x>max).length;
 if(below>0){
  return {status:"hold",title:"Conserve cette charge",body:below+" série(s) sur "+reps.length+" sont sous le minimum de "+min+" répétitions. Résultat : "+reps.join(" / ")+".",next:"Reste à "+current+" kg pour le moment. Essaie de gagner progressivement des répétitions sur les séries les plus faibles, sans sacrifier la technique. N'augmente pas la charge."};
 }
 if(above>0){
  return {status:"hold",title:"Garde la charge et stabilise",body:"Certaines séries dépassent la fourchette, mais toutes ne sont pas encore validées de façon homogène.",next:"Conserve "+current+" kg et vise au moins "+max+" répétitions sur chaque série avec une exécution contrôlée avant d'augmenter."};
 }
 if(allInRange(last)){
  return {status:"hold",title:"Consolide tes répétitions",body:"Toutes les séries sont dans la fourchette, mais pas encore toutes au maximum.",next:"Garde "+current+" kg et essaie d'ajouter progressivement 1 répétition aux séries qui en ont besoin. Augmente seulement après avoir atteint "+max+" répétitions sur toutes les séries lors de deux séances consécutives."};
 }
 return {status:"hold",title:"Conserve cette charge",body:"Les performances sont encore irrégulières d'une série à l'autre.",next:"Garde "+current+" kg et cherche à améliorer les séries les plus faibles avant d'augmenter."};
}
function openAdvice(data,name,repsRange){
 const a=progressionAdvice(data,name,repsRange),modal=document.createElement("div");
 modal.className="exercise-advice-backdrop";
 modal.innerHTML='<section class="exercise-advice-modal" role="dialog" aria-modal="true"><div class="exercise-advice-head"><div><div class="eyebrow">PULSE · CONSEILS EXERCICE</div><h2>'+esc(name)+'</h2></div><button type="button" class="exercise-advice-close" aria-label="Fermer">×</button></div><div class="exercise-advice-body"><span class="exercise-advice-status '+a.status+'">'+esc(a.title)+'</span><p>'+esc(a.body)+'</p><h3>Prochaine séance</h3><p>'+esc(a.next)+'</p><div class="exercise-advice-note"><b>Règle utilisée</b><p>Progression graduelle : une petite hausse de charge seulement lorsque toutes les séries sont maîtrisées. La recommandation tient compte de cet exercice et de tes deux dernières séances enregistrées.</p></div></div></section>';
 document.body.appendChild(modal);
 const close=()=>modal.remove();
 modal.querySelector(".exercise-advice-close").onclick=close;
 modal.addEventListener("click",e=>{if(e.target===modal)close();});
}
function profileWeight(){
 try{
  const state=JSON.parse(localStorage.getItem("pulse-prototype-v1")||"{}");
  const member=(state.members||[]).find(m=>m.id===state.activeId)||(state.members||[])[0];
  const weighIns=(member?.weighIns||[]).filter(x=>Number(x.weight)>0).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  return Number(weighIns.at(-1)?.weight||member?.weight)||0;
 }catch{return 0;}
}
function sessionCalories(data,session){
 const kg=profileWeight(),minutes=Number(data.settings.duration)||60;
 if(!kg||!session?.exercises?.length)return null;
 const level={beginner:0,intermediate:0.2,advanced:0.35}[data.settings.level]??0.2;
 const muscleGroups=new Set();
 let totalSets=0,compoundSets=0,repLoad=0;
 for(const ex of session.exercises){
  const sets=Number(ex.sets)||3;totalSets+=sets;
  const name=String(ex.name||"").toLowerCase();
  if(/développé|squat|presse|tirage|rowing|soulevé|hip thrust|pompes|fentes|traction|deadlift/i.test(name))compoundSets+=sets;
  const muscle=String(ex.muscle||"").toLowerCase();if(muscle)muscleGroups.add(muscle);
  const reps=(String(ex.reps||"").match(/\d+/g)||[]).map(Number);
  repLoad+=sets*(reps.length?reps.reduce((a,b)=>a+b,0)/reps.length:10);
 }
 const compoundRatio=totalSets?compoundSets/totalSets:0.35;
 const volumeFactor=Math.min(0.35,Math.max(-0.15,(totalSets-15)*0.01));
 const compoundFactor=compoundRatio*0.55;
 const groupFactor=Math.min(0.2,muscleGroups.size*0.025);
 const repFactor=Math.min(0.15,Math.max(-0.08,(repLoad/Math.max(1,totalSets)-10)*0.012));
 const met=Math.min(5.2,Math.max(3.0,3.2+level+volumeFactor+compoundFactor+groupFactor+repFactor));
 return Math.round(met*3.5*kg/200*minutes);
}

function closeWorkoutDays(){document.querySelector("#workout-days-modal")?.remove()}
function openWorkoutDays(){
 closeWorkoutDays();const form=$("#workout-settings"),current=(form.elements.days.value||"").split(",").filter(Boolean);
 const modal=document.createElement("div");modal.id="workout-days-modal";modal.className="exercise-advice-backdrop";
 modal.innerHTML='<section class="exercise-advice-modal workout-days-modal" role="dialog" aria-modal="true" aria-labelledby="workout-days-title"><div class="exercise-advice-head"><div><div class="eyebrow">PULSE · ORGANISATION</div><h2 id="workout-days-title">Quels jours veux-tu t’entraîner ?</h2></div><button type="button" class="exercise-advice-close" aria-label="Fermer">×</button></div><div class="exercise-advice-body"><p class="muted">Sélectionne les jours qui correspondent à ton rythme. Choisis entre 2 et 6 jours par semaine.</p><div class="workout-days-options">'+days.map(day=>'<label class="workout-day-option"><input type="checkbox" value="'+day+'" '+(current.includes(day)?"checked":"")+'><span>'+day+'</span></label>').join("")+'</div><p class="workout-days-count" id="workout-days-count"></p><div class="form-footer"><button type="button" class="button secondary" data-days-cancel>Annuler</button><button type="button" class="button" data-days-confirm>Valider les jours</button></div></div></section>';
 document.body.appendChild(modal);const update=()=>{const n=modal.querySelectorAll('input:checked').length;modal.querySelectorAll("input:not(:checked)").forEach(x=>x.disabled=n>=6);modal.querySelector("#workout-days-count").textContent=n+" jour(s) sélectionné(s)"+(n>=6?" · maximum atteint":"");modal.querySelector("[data-days-confirm]").disabled=n<2};modal.querySelectorAll("input").forEach(x=>x.addEventListener("change",update));update();
 const close=()=>modal.remove();modal.querySelector(".exercise-advice-close").onclick=close;modal.querySelector("[data-days-cancel]").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close()});
 modal.querySelector("[data-days-confirm]").onclick=()=>{const selected=days.filter(day=>[...modal.querySelectorAll("input:checked")].some(x=>x.value===day));form.elements.days.value=selected.join(",");form.elements.frequency.value=String(selected.length);$("#workout-days-summary").textContent=selected.length+" jour(s) : "+selected.join(", ");close()};
}
$("#workout-days-open")?.addEventListener("click",openWorkoutDays);


const weakPointLabels={chest:"Pectoraux",back:"Dos",shoulder:"Épaules",biceps:"Biceps",triceps:"Triceps",legs:"Jambes",core:"Abdominaux / gainage"};
function weakPointSummary(points){const entries=Object.entries(points||{}).filter(([,v])=>Number(v)>0);return entries.length?entries.map(([k,v])=>weakPointLabels[k]+" · "+(["","Léger","Moyen","Élevé"][Number(v)]||"")).join(" / "):"Aucune priorité sélectionnée"}
function openWeakPoints(){
 document.querySelector("#workout-weakpoints-modal")?.remove();const form=$("#workout-settings"),current=JSON.parse(form.elements.weakPoints.value||"{}");
 const modal=document.createElement("div");modal.id="workout-weakpoints-modal";modal.className="exercise-advice-backdrop";
 modal.innerHTML='<section class="exercise-advice-modal workout-days-modal" role="dialog" aria-modal="true" aria-labelledby="workout-weakpoints-title"><div class="exercise-advice-head"><div><div class="eyebrow">PULSE · PERSONNALISATION</div><h2 id="workout-weakpoints-title">Mes points à développer</h2></div><button type="button" class="exercise-advice-close" aria-label="Fermer">×</button></div><div class="exercise-advice-body"><p class="muted">Choisis les muscles que tu souhaites prioriser. Le niveau règle l’importance du volume ajouté, sans remplacer le travail des autres muscles.</p><div class="workout-weakpoint-list">'+Object.entries(weakPointLabels).map(([key,label])=>'<label class="workout-weakpoint-row"><span><input type="checkbox" data-weak="'+key+'" '+(Number(current[key])>0?"checked":"")+'><strong>'+label+'</strong></span><select data-level="'+key+'" '+(Number(current[key])>0?"":"disabled")+'><option value="1" '+(Number(current[key])===1?"selected":"")+'>Léger</option><option value="2" '+(Number(current[key])===2?"selected":"")+'>Moyen</option><option value="3" '+(Number(current[key])===3?"selected":"")+'>Élevé</option></select></label>').join("")+'</div><p class="disclaimer">Une priorité élevée ne signifie pas s’entraîner jusqu’à l’épuisement. La récupération et la progression restent prioritaires.</p><div class="form-footer"><button type="button" class="button secondary" data-weak-cancel>Annuler</button><button type="button" class="button" data-weak-confirm>Enregistrer</button></div></div></section>';
 document.body.appendChild(modal);const close=()=>modal.remove();modal.querySelector(".exercise-advice-close").onclick=close;modal.querySelector("[data-weak-cancel]").onclick=close;modal.addEventListener("click",e=>{if(e.target===modal)close()});
 modal.querySelectorAll("[data-weak]").forEach(box=>box.addEventListener("change",()=>{modal.querySelector('[data-level="'+box.dataset.weak+'"]').disabled=!box.checked}));
 modal.querySelector("[data-weak-confirm]").onclick=()=>{const points={};modal.querySelectorAll("[data-weak]:checked").forEach(box=>points[box.dataset.weak]=Number(modal.querySelector('[data-level="'+box.dataset.weak+'"]').value));form.elements.weakPoints.value=JSON.stringify(points);$("#workout-weakpoints-summary").textContent=weakPointSummary(points);close()};
}
$("#workout-weakpoints-open")?.addEventListener("click",openWeakPoints);


const muscleGroups=[
 {key:"chest",label:"Pectoraux",test:/pector|chest|poitrine/i},
 {key:"back",label:"Dos",test:/\bdos\b|dorsal|back|trapèze/i},
 {key:"shoulder",label:"Épaules",test:/épaul|deltoïde|shoulder|trapèze/i},
 {key:"biceps",label:"Biceps",test:/biceps|brachial/i},
 {key:"triceps",label:"Triceps",test:/triceps/i},
 {key:"legs",label:"Jambes",test:/jambe|quadriceps|ischio|fessier|mollet|adducteur|abducteur|leg |cuiss/i},
 {key:"core",label:"Abdominaux / gainage",test:/abdomin|oblique|gainage|tronc|core/i}
];
function exerciseGroup(ex){
 const source=String(ex.muscle||"")+" "+String(ex.name||"");
 const match=muscleGroups.find(g=>g.test.test(source));
 return match?.key||"";
}

function performanceReview(data){
 const today=new Date();today.setHours(23,59,59,999);const cutoff=new Date(today);cutoff.setDate(cutoff.getDate()-30);
 const byName=new Map();
 (data.history||[]).forEach(h=>{
  const date=new Date(String(h.date||"")+"T12:00:00");if(Number.isNaN(date.getTime())||date<cutoff||date>today)return;
  (h.exercises||[]).forEach(ex=>{
   const valid=(ex.sets||[]).filter(s=>!s.warmup&&Number(s.weight)>0&&Number(s.reps)>0);
   if(!valid.length)return;
   const best=Math.max(...valid.map(s=>Number(s.weight)*(1+Number(s.reps)/30)));
   const list=byName.get(ex.name)||[];list.push({date:h.date,best,sets:valid.length});byName.set(ex.name,list);
  });
 });
 const items=[];
 for(const [name,entries] of byName){
  entries.sort((a,b)=>a.date.localeCompare(b.date));
  if(entries.length<3)continue;
  const first=entries[0],last=entries[entries.length-1],span=(new Date(last.date+"T12:00:00")-new Date(first.date+"T12:00:00"))/86400000;
  if(span<14)continue;
  const change=first.best>0?(last.best-first.best)/first.best*100:0;
  if(change<=2)items.push({name,change,entries:entries.length,span,status:change< -2?"down":"flat"});
 }
 items.sort((a,b)=>a.change-b.change);
 const recent=(data.history||[]).filter(h=>{const d=new Date(String(h.date||"")+"T12:00:00");const w=new Date(today);w.setDate(w.getDate()-7);return !Number.isNaN(d.getTime())&&d>=w&&d<=today;});
 const recentGroups=new Set(recent.flatMap(h=>(h.exercises||[]).map(ex=>exerciseGroup(ex)).filter(Boolean)));
 const note=recent.length?recent.length+" séance(s) enregistrée(s) cette semaine, avec "+recentGroups.size+" groupe(s) musculaire(s) travaillé(s).":"Aucune séance complète enregistrée cette semaine pour le moment.";
 const flags=items.slice(0,4).map(x=>'<article class="muscle-performance-item"><div><strong>'+esc(x.name)+'</strong><span>'+x.entries+' séances · '+Math.round(x.span)+' jours</span></div><b class="'+(x.status==="down"?"negative":"neutral")+'">'+(x.change>0?"+":"")+x.change.toFixed(1)+' %</b><p>'+(x.status==="down"?"Performance estimée en baisse : vérifie la récupération, la technique et les conditions de mesure.":"Progression peu marquée sur les séances enregistrées : consolide la technique et les répétitions avant de modifier la charge.")+'</p></article>').join("");
 return '<section class="muscle-performance-panel"><div class="muscle-performance-head"><div><b>Revue hebdomadaire</b><p>'+note+'</p></div><span>7 jours</span></div><div class="muscle-performance-body"><b>Exercices à surveiller</b>'+(flags||'<p class="muted">Pas encore assez de séances comparables pour signaler une stagnation. Il faut au moins 3 enregistrements sur 14 jours.</p>')+'</div><small class="muscle-performance-foot">Comparaison indicative du meilleur 1RM estimé (charge × 1 + répétitions / 30), uniquement sur les séries avec charge et répétitions renseignées. Ce n’est pas une mesure médicale ni une preuve de stagnation musculaire. Aucun changement de programme n’est appliqué automatiquement.</small></section>';
}

function muscleAnalysis(data){
 const now=new Date();now.setHours(23,59,59,999);
 const logs=(data.history||[]).flatMap(h=>(h.exercises||[]).map(ex=>({date:h.date,session:h.session,ex}))).filter(x=>x.date&&Array.isArray(x.ex.sets));
 const daysAgo=n=>{const d=new Date(now);d.setDate(d.getDate()-n);return d};
 const within=(x,n)=>{const d=new Date(String(x.date)+"T12:00:00");return !Number.isNaN(d.getTime())&&d>=daysAgo(n)&&d<=now};
 const totals=n=>{const selected=logs.filter(x=>within(x,n));const result={};for(const g of muscleGroups){const rows=selected.filter(x=>exerciseGroup(x.ex)===g.key);result[g.key]={sets:rows.reduce((sum,x)=>sum+x.ex.sets.filter(set=>set.done!==false&&!set.warmup).length,0),sessions:new Set(rows.map(x=>x.date+"|"+x.session)).size,weighted:rows.reduce((sum,x)=>sum+x.ex.sets.reduce((s,set)=>s+(set.done!==false&&!set.warmup&&Number(set.weight)>0&&Number(set.reps)>0?Number(set.weight)*Number(set.reps):0),0),0)};}return {result,days:selected.length};};
 const p30=totals(30),p60=totals(60),p90=totals(90),prior=logs.filter(x=>{const d=new Date(String(x.date)+"T12:00:00");return d>=daysAgo(60)&&d<daysAgo(30)});
 const priorSets={};for(const g of muscleGroups)priorSets[g.key]=prior.filter(x=>exerciseGroup(x.ex)===g.key).reduce((s,x)=>s+x.ex.sets.filter(set=>set.done!==false&&!set.warmup).length,0);
 const total30=Object.values(p30.result).reduce((s,x)=>s+x.sets,0);
 const rows=muscleGroups.map(g=>{const v=p30.result[g.key],old=priorSets[g.key],delta=old?Math.round((v.sets-old)/old*100):null;return '<article class="muscle-analysis-row"><div class="muscle-analysis-row-head"><strong>'+g.label+'</strong><span>'+v.sets+' séries · '+v.sessions+' séances</span></div><div class="muscle-analysis-track"><i style="width:'+Math.min(100,total30?Math.round(v.sets/Math.max(1,...muscleGroups.map(x=>p30.result[x.key].sets))*100):0)+'%"></i></div><small>'+(delta===null?(v.sets?'Pas de comparaison sur la période précédente':'Aucune série enregistrée sur 30 jours'):((delta>0?"+":"")+delta+" % de séries vs les 30 jours précédents"))+'</small></article>'}).join("");
 const active=muscleGroups.filter(g=>p30.result[g.key].sets>0).length;
 const review=active===0?"Enregistre quelques séances pour démarrer ton analyse musculaire.":muscleGroups.filter(g=>p30.result[g.key].sets===0).map(g=>g.label);
 const reviewText=active===0?review:(review.length?"Aucun travail enregistré sur 30 jours pour : "+review.join(", ")+". Vérifie si cela correspond à ton programme.":"Tous les groupes suivis ont au moins une série enregistrée sur les 30 derniers jours.");
 return '<section class="panel muscle-analysis-panel"><div class="eyebrow">PULSE · ANALYSE MUSCULAIRE</div><h3>Évolution de ton entraînement</h3><p class="muted">Analyse basée uniquement sur les séances que tu as enregistrées. Le volume mesure les séries, pas directement la croissance musculaire.</p><div class="muscle-analysis-periods"><article><strong>'+p30.days+'</strong><span>exercices · 30 jours</span></article><article><strong>'+p60.days+'</strong><span>exercices · 60 jours</span></article><article><strong>'+p90.days+'</strong><span>exercices · 90 jours</span></article></div><div class="muscle-analysis-list">'+rows+'</div><div class="muscle-analysis-review"><b>Bilan automatique</b><p>'+reviewText+'</p><small>Les groupes sont classés à partir du nom et de la zone musculaire des exercices. Les séries sans charge restent comptées dans le volume.</small></div>'+performanceReview(data)+'</section>';
}


function startRestTimer(button){
 const seconds=Math.max(1,Math.min(600,Number(button.dataset.restSeconds)||90));
 document.querySelector("#workout-rest-timer")?.remove();
 const box=document.createElement("div");box.id="workout-rest-timer";box.className="workout-rest-timer";
 box.innerHTML='<strong>Repos</strong><output>'+seconds+'</output><button type="button" class="button secondary" data-timer-add>+15 s</button><button type="button" class="button secondary" data-timer-stop>Arrêter</button>';
 document.body.appendChild(box);let left=seconds;const out=box.querySelector("output");let interval=setInterval(()=>{left--;out.textContent=left;if(left<=0){clearInterval(interval);if(navigator.vibrate)navigator.vibrate([250,120,250]);box.classList.add("finished");box.querySelector("strong").textContent="Repos terminé";}},1000);
 box.querySelector("[data-timer-add]").onclick=()=>{left+=15;out.textContent=left;if(box.classList.contains("finished")){box.classList.remove("finished");interval=setInterval(()=>{left--;out.textContent=left;if(left<=0){clearInterval(interval);if(navigator.vibrate)navigator.vibrate([250,120,250]);box.classList.add("finished");}},1000)}};
 box.querySelector("[data-timer-stop]").onclick=()=>{clearInterval(interval);box.remove()};
}

function personalRecordsPanel(data){
 const rows=(data.history||[]).flatMap(h=>(h.exercises||[]).map(ex=>({date:h.date,name:ex.name,sets:(ex.sets||[]).filter(s=>s.done!==false&&!s.warmup&&Number(s.weight)>0&&Number(s.reps)>0)}))).filter(x=>x.sets.length);
 const grouped=new Map();
 for(const row of rows){const g=grouped.get(row.name)||[];g.push(row);grouped.set(row.name,g);}
 const goals=data.recordGoals||{};const records=[...grouped.entries()].map(([name,logs])=>{
  const bestWeight=Math.max(...logs.flatMap(x=>x.sets.map(s=>Number(s.weight)||0)));
  const bestRepSet=logs.flatMap(x=>x.sets.map(s=>({weight:Number(s.weight)||0,reps:Number(s.reps)||0,date:x.date}))).sort((a,b)=>(b.weight*(1+b.reps/30))-(a.weight*(1+a.reps/30)))[0];
  const timeline=logs.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-8).map(x=>({date:x.date,value:Math.max(...x.sets.map(s=>(Number(s.weight)||0)*(1+(Number(s.reps)||0)/30)))})).filter(x=>x.value>0);
  return {name,bestWeight,bestRepSet,timeline,count:logs.length};
 }).sort((a,b)=>b.bestWeight-a.bestWeight).slice(0,12);
 if(!records.length)return '<section class="panel workout-records"><div class="eyebrow">RECORDS PERSONNELS</div><h3>Tes records apparaîtront ici</h3><p class="muted">Enregistre des séries avec une charge et des répétitions pour suivre tes meilleures performances. Les séries d’échauffement ne comptent pas.</p></section>';
 return '<section class="panel workout-records"><div class="eyebrow">RECORDS PERSONNELS</div><h3>Meilleures performances</h3><p class="muted">Estimation basée sur la formule de Brzycki/Epley simplifiée (charge × (1 + répétitions / 30)). Ce n’est pas un test de 1RM réel.</p><div class="workout-record-list">'+records.map(r=>'<article class="workout-record-row"><div><strong>'+esc(r.name)+'</strong><small>Record de charge : '+r.bestWeight+' kg · '+r.count+' séance(s) enregistrée(s)</small><small>Meilleure estimation : '+r.bestRepSet.weight+' kg × '+r.bestRepSet.reps+' · '+new Date(r.bestRepSet.date+"T12:00:00").toLocaleDateString("fr-FR")+'</small><small>'+(goals[r.name]?'Objectif : '+esc(goals[r.name])+' kg':'Aucun objectif fixé')+'</small><button type="button" class="workout-record-goal" data-record-goal="'+esc(r.name)+'">Définir un objectif</button></div><div class="workout-mini-chart" aria-label="Progression estimée sur les dernières séances">'+r.timeline.map(x=>'<i title="'+x.date+' · '+Math.round(x.value*10)/10+' kg estimés" style="height:'+Math.max(8,Math.round(x.value/Math.max(...r.timeline.map(y=>y.value))*42))+'px"></i>').join("")+'</div></article>').join("")+'</div></section>';
}

let selectedWorkoutDay=null,workoutElapsedInterval=null;
function elapsedLabel(startedAt){const start=Date.parse(startedAt||"");if(!Number.isFinite(start))return "00:00";const seconds=Math.max(0,Math.floor((Date.now()-start)/1000)),h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),sec=seconds%60;return h?String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0"):String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");}
function durationLabel(seconds){const total=Math.max(0,Math.floor(Number(seconds)||0)),h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;return h?String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
function workoutProgressMarkup(data,session,index){
 const draft=sessionDraft(data,index),saved=Object.keys(draft?.exercises||{}).filter(name=>session.exercises.some(ex=>ex.name===name)).length,total=session.exercises.length,pct=total?Math.round(saved/total*100):0;
 return '<section class="workout-live-panel" data-live-session="'+index+'"><div class="workout-live-top"><div><div class="eyebrow">'+(draft?'SÉANCE EN COURS':'PRÊT À COMMENCER')+'</div><strong>'+(draft?'Ta séance est sauvegardée':'Ton entraînement')+'</strong></div></div><div class="workout-live-progress"><div class="workout-live-progress-copy"><span>Exercices enregistrés</span><b data-live-count>'+saved+' / '+total+'</b></div><div class="workout-live-track"><i data-live-bar style="width:'+pct+'%"></i></div></div><p class="muted" data-live-hint>'+(draft?'Tu peux reprendre cette séance : tes exercices enregistrés sont conservés.':'Ouvre un exercice, renseigne tes séries puis enregistre-le pour suivre ton avancement.')+'</p></section>';
}
function startWorkoutClock(){
 if(workoutElapsedInterval)clearInterval(workoutElapsedInterval);
 const update=()=>{const data=load()[activeId()],index=data?.sessions?.findIndex(x=>x.day===selectedWorkoutDay)??-1,draft=index>=0?sessionDraft(data,index):null,clock=document.querySelector("[data-live-clock]");if(clock&&draft?.startedAt)clock.textContent=elapsedLabel(draft.startedAt);};
 workoutElapsedInterval=setInterval(update,1000);
}
function render(){
 const all=load(),host=$("#workout-program"),form=$("#workout-settings");if(!host||!form)return;
 let data=all[activeId()];
 if(!data){const settings={frequency:"6",days:days.slice(0,6),duration:"120",level:"intermediate",equipment:"gym",objective:"aesthetic",variant:"1",weakPoints:{}};data={settings,sessions:makeProgram(settings),history:[]};save(data);}
 data.history=data.history||[];
 if(!data.sessions.some(session=>session.day===selectedWorkoutDay))selectedWorkoutDay=data.sessions[0]?.day||null;
 data.settings.days=Array.isArray(data.settings.days)&&data.settings.days.length?data.settings.days:days.slice(0,Math.max(1,Math.min(6,Number(data.settings.frequency)||6)));data.settings.frequency=String(data.settings.days.length);form.elements.frequency.value=data.settings.frequency;form.elements.days.value=data.settings.days.join(",");$("#workout-days-summary").textContent=data.settings.days.length+" jour(s) : "+data.settings.days.join(", ");form.elements.duration.value=data.settings.duration;form.elements.level.value=data.settings.level;form.elements.equipment.value=data.settings.equipment;form.elements.objective.value=data.settings.objective||"aesthetic";form.elements.variant.value=data.settings.variant||"1";data.settings.weakPoints=data.settings.weakPoints||{};form.elements.weakPoints.value=JSON.stringify(data.settings.weakPoints);$("#workout-weakpoints-summary").textContent=weakPointSummary(data.settings.weakPoints);
 host.innerHTML='<div class="workout-program-head"><div><div class="eyebrow">PROGRAMME PERSONNALISÉ</div><h3>'+data.sessions.length+' séances par semaine · '+data.settings.duration+' min / séance</h3></div><button class="button secondary" type="button" id="workout-regenerate">Régénérer</button></div><div class="panel workout-calendar"><div class="eyebrow">CALENDRIER DES SÉANCES</div><div class="workout-calendar-grid">'+days.map(day=>{const planned=data.sessions.find(x=>x.day===day),done=(data.history||[]).filter(h=>{const d=new Date(String(h.date||"")+"T12:00:00");return !Number.isNaN(d.getTime())&&d>=new Date(Date.now()-6*86400000)&&d<=new Date()&&days[d.getDay()===0?6:d.getDay()-1]===day;}).length;return '<button type="button" class="workout-calendar-day '+(planned?'planned':'rest')+(selectedWorkoutDay===day?' selected':'')+'" data-calendar-day="'+day+'" aria-pressed="'+(selectedWorkoutDay===day)+'"><b>'+day.slice(0,3)+'</b><span>'+(planned?(done?'Séance enregistrée':'Prévue'):'Récupération')+'</span></button>'}).join("")+'</div><small>Les séances enregistrées sont repérées par leur jour. Les jours passés sans séance ne sont pas automatiquement considérés comme manqués.</small></div><div class="workout-session-grid">'+data.sessions.map((s,sessionIndex)=>({s,sessionIndex})).filter(item=>item.s.day===selectedWorkoutDay).map(({s,sessionIndex})=>'<article class="panel workout-session"><div class="eyebrow">'+s.day.toUpperCase()+'</div><h3>'+esc(s.name)+'</h3><div class="workout-calories">🔥 '+(sessionCalories(data,s)!==null?'Environ '+sessionCalories(data,s)+' kcal':'Renseigne ton poids dans ton profil pour estimer les calories')+'</div>'+workoutProgressMarkup(data,s,sessionIndex)+'<form class="workout-log-form" data-session="'+sessionIndex+'"><div class="workout-exercise-summary">'+s.exercises.map(e=>'<div class="workout-summary-row"><div class="workout-summary-main"><strong>'+esc(e.name)+'</strong><span>'+esc(e.sets)+' séries × '+esc(e.reps)+' reps</span></div><div class="workout-row-actions"><button type="button" class="workout-advice-button" data-advice-name="'+esc(e.name)+'" data-advice-reps="'+esc(e.reps)+'">Conseils</button><button type="button" class="workout-help-button" data-help-name="'+esc(e.name)+'" data-help-muscle="'+esc(e.muscle)+'">Aide</button><button type="button" class="workout-replace-button" data-session-index="'+sessionIndex+'" data-exercise-index="'+s.exercises.indexOf(e)+'">Remplacer</button></div></div>').join("")+'</div><button type="button" class="button secondary workout-complete-toggle" aria-expanded="false">Compléter ma séance</button><div class="workout-exercises" hidden>'+s.exercises.map((e,j)=>{const sets=Number(e.sets)||3,rec=suggestion(data,e.name,e.reps),draft=sessionDraft(data,sessionIndex)?.exercises?.[e.name];return '<section class="workout-track-exercise" data-exercise-index="'+j+'"><div class="workout-track-title"><div><strong>'+esc(e.name)+'</strong><small>'+esc(e.muscle)+' · cible '+esc(e.reps)+' reps · repos '+esc(e.rest)+'</small></div>'+(e.name==="Tirage vertical poitrine"?'<button type="button" class="workout-help-button" data-exercise-demo="tirage-vertical-poitrine">Voir la démonstration 3D</button>':'')+'<span class="workout-advice">'+esc(rec.text)+'</span></div><div class="workout-set-head"><span>Série</span><span>Charge (kg)</span><span>Répétitions</span></div>'+Array.from({length:sets},(_,k)=>'<div class="workout-set-row" data-set-row="1"><b>'+(k+1)+'</b><input type="number" inputmode="decimal" min="0" step="0.5" name="w-'+j+'-'+k+'" value="'+esc(draft?.sets?.[k]?.weight??rec.weight)+'" placeholder="kg" aria-label="Charge '+(k+1)+' pour '+esc(e.name)+'"><input type="number" inputmode="numeric" min="0" step="1" name="r-'+j+'-'+k+'" value="'+(draft?.sets?.[k]?.reps??rec.reps)+'" aria-label="Répétitions '+(k+1)+' pour '+esc(e.name)+'"><div class="workout-set-controls"><label class="workout-set-done"><input type="checkbox" name="done-'+j+'-'+k+'" '+(draft?.sets?.[k]?.done?'checked':'')+'><span>Faite</span></label><div class="workout-rir-control"><div class="workout-rir-heading"><label for="rir-'+j+'-'+k+'">RIR</label><details class="workout-rir-info"><summary aria-label="Comprendre le RIR">?</summary><div><strong>RIR = répétitions en réserve</strong><p>Estime combien de répétitions supplémentaires tu aurais pu faire avant l’échec musculaire, avec une technique correcte.</p><ul><li><b>RIR 0 :</b> aucune répétition possible en plus.</li><li><b>RIR 1 :</b> encore 1 répétition possible.</li><li><b>RIR 2 :</b> encore 2 répétitions possibles.</li><li><b>RIR 3 :</b> encore 3 répétitions possibles.</li><li><b>RIR 4–5 :</b> série plutôt facile, 4 à 5 répétitions possibles.</li></ul></div></details></div><select id="rir-'+j+'-'+k+'" name="rir-'+j+'-'+k+'" aria-label="Répétitions en réserve pour la série '+(k+1)+'"><option value="">Non renseigné</option>'+[0,1,2,3,4,5].map(v=>'<option value="'+v+'" '+(String(draft?.sets?.[k]?.rir??"")===String(v)?'selected':'')+'>'+v+' répétition'+(v>1?'s':'')+' en réserve</option>').join('')+'</select></div><button type="button" class="workout-rest-start" data-rest-seconds="'+(parseInt(e.rest,10)||90)+'">Repos</button></div>').join("")+'</section><button type="button" class="button secondary workout-save-exercise" data-exercise-save="'+j+'">Enregistrer cet exercice</button>'}).join("")+'</div><button class="button workout-save" type="submit">Enregistrer cette séance</button></form></article>').join("")+'</div><section class="panel workout-history"><div class="eyebrow">SUIVI DE PROGRESSION</div><h3>Historique des séances</h3>'+(data.history.length?'<div class="workout-history-list">'+data.history.slice().reverse().slice(0,12).map((h,index)=>'<article class="workout-history-entry"><div class="workout-history-item"><div class="workout-history-details"><b>'+esc(h.session)+'</b><span>'+new Date(h.date+"T12:00:00").toLocaleDateString("fr-FR")+'</span><small>'+h.exercises.length+' exercices · '+h.exercises.reduce((n,x)=>n+(x.sets||[]).filter(set=>set.done!==false).length,0)+' séries terminées'+(Number.isFinite(Number(h.durationSeconds))?' · '+durationLabel(h.durationSeconds):'')+'</small></div><button type="button" class="workout-history-delete" data-history-index="'+(data.history.length-1-index)+'" aria-label="Supprimer la séance du '+new Date(h.date+"T12:00:00").toLocaleDateString("fr-FR")+'">Supprimer</button></div><details class="workout-history-detail"><summary>Voir le détail de la séance</summary><div class="workout-history-exercises">'+h.exercises.map(ex=>'<section class="workout-history-exercise"><b>'+esc(ex.name)+'</b><div class="workout-history-set-head"><span>Série</span><span>Poids</span><span>Répétitions</span></div>'+((ex.sets||[]).map((set,k)=>'<div class="workout-history-set"><span>'+(k+1)+(set.done?' ✓':'')+'</span><strong>'+(Number(set.weight)>0?esc(set.weight)+' kg':'—')+'</strong><strong>'+(Number(set.reps)>0?esc(set.reps):'—')+'</strong></div>').join('')||'<small>Aucune série détaillée.</small>')+'</section>').join('')+'</div></details></article>').join("")+'</div>':'<p class="muted">Tes séances enregistrées et tes progrès apparaîtront ici.</p>')+'</section>'+personalRecordsPanel(data)+muscleAnalysis(data)+'<div class="panel workout-guidance"><h3>La surcharge progressive</h3><ul><li>Atteins progressivement le haut de la fourchette de répétitions sur toutes les séries.</li><li>Quand tu y arrives avec une technique stable et 1 à 3 répétitions en réserve, augmente la charge du plus petit incrément disponible.</li><li>Si tu n’atteins pas encore les répétitions visées, garde la même charge et cherche à faire un peu mieux la prochaine fois.</li><li>Ne force pas une augmentation si tu es fatigué, si la technique se dégrade ou si une douleur apparaît.</li></ul><p class="disclaimer">Les suggestions sont indicatives. Les charges doivent être adaptées à chaque exercice, au matériel, à la technique et à la récupération.</p></div>';
 host.querySelectorAll("[data-calendar-day]").forEach(button=>button.addEventListener("click",()=>{selectedWorkoutDay=button.dataset.calendarDay;render();}));
 host.querySelectorAll(".workout-log-form").forEach(workoutForm=>{
  const summaryRows=[...workoutForm.querySelectorAll(".workout-exercise-summary .workout-summary-row")];
  const details=workoutForm.querySelector(".workout-exercises");
  if(!details)return;
  const sections=[...details.querySelectorAll(".workout-track-exercise")];
  const saveButtons=[...details.querySelectorAll(".workout-save-exercise")];
  summaryRows.forEach((row,index)=>{
   const main=row.querySelector(".workout-summary-main"),section=sections[index],saveButton=saveButtons[index];
   if(!main||!section)return;
   const panel=document.createElement("div");panel.className="workout-exercise-entry";panel.hidden=true;
   panel.appendChild(section);if(saveButton)panel.appendChild(saveButton);
   row.after(panel);
   main.setAttribute("role","button");main.setAttribute("tabindex","0");main.setAttribute("aria-expanded","false");
   const toggle=()=>{const open=panel.hidden;panel.hidden=!open;main.setAttribute("aria-expanded",String(open));row.classList.toggle("is-expanded",open);};
   main.addEventListener("click",toggle);
   main.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();toggle();}});
  });
  details.remove();
  workoutForm.querySelector(".workout-complete-toggle")?.remove();
 });
 startWorkoutClock();
 $("#workout-regenerate").onclick=()=>form.requestSubmit();
 host.querySelectorAll(".workout-record-goal").forEach(button=>button.addEventListener("click",()=>{const name=button.dataset.recordGoal,current=Number(data.recordGoals?.[name])||0,value=window.prompt("Objectif de charge pour "+name+" (kg) :",current||"");if(value===null)return;const goal=Number(value);if(!Number.isFinite(goal)||goal<=0||goal>1000){if(typeof window.toast==="function")window.toast("Entre un objectif de charge valide.");return;}data.recordGoals=data.recordGoals||{};data.recordGoals[name]=goal;save(data);render();}));
 host.querySelectorAll(".workout-history-delete").forEach(button=>button.addEventListener("click",()=>{
  const index=Number(button.dataset.historyIndex);
  if(!Number.isInteger(index)||index<0||index>=data.history.length)return;
  const entry=data.history[index],label=entry.session+" · "+new Date(entry.date+"T12:00:00").toLocaleDateString("fr-FR");
  if(!window.confirm("Supprimer cette séance de l'historique ?\n\n"+label+"\n\nCette action est définitive."))return;
  data.history.splice(index,1);save(data);render();
  if(typeof window.toast==="function")window.toast("Séance supprimée de l'historique.");
 }));
 host.querySelectorAll(".workout-help-button").forEach(b=>b.addEventListener("click",()=>openExerciseHelp(b.dataset.helpName,b.dataset.helpMuscle)));
 host.querySelectorAll(".workout-advice-button").forEach(b=>b.addEventListener("click",()=>openAdvice(data,b.dataset.adviceName,b.dataset.adviceReps)));
 host.querySelectorAll(".workout-replace-button").forEach(b=>b.addEventListener("click",()=>openReplacement(data,Number(b.dataset.sessionIndex),Number(b.dataset.exerciseIndex))));
 host.querySelectorAll(".workout-rest-start").forEach(b=>b.addEventListener("click",()=>startRestTimer(b)));
 host.querySelectorAll(".workout-complete-toggle").forEach(b=>b.addEventListener("click",()=>{const details=b.nextElementSibling,open=details.hidden;details.hidden=!open;b.setAttribute("aria-expanded",String(open));b.textContent=open?"Masquer les détails":"Compléter ma séance";}));
 host.querySelectorAll(".workout-log-form").forEach(f=>{
  const index=Number(f.dataset.session),session=data.sessions[index];
  f.querySelectorAll(".workout-save-exercise").forEach(button=>button.addEventListener("click",()=>{
   const section=button.parentElement.querySelector(".workout-track-exercise"),j=Number(button.dataset.exerciseSave),ex=session.exercises[j];
   const sets=Array.from(section.querySelectorAll(".workout-set-row")).map(row=>({weight:Number(row.querySelector('input[name^="w-"]').value)||0,reps:Number(row.querySelector('input[name^="r-"]').value)||0,done:!!row.querySelector('input[name^="done-"]')?.checked,warmup:!!row.querySelector('input[name^="warm-"]')?.checked,rir:row.querySelector('select[name^="rir-"]')?.value===""?null:Number(row.querySelector('select[name^="rir-"]')?.value)}));
   const draft=sessionDraft(data,index)||{sessionIndex:index,date:localDate(),startedAt:new Date().toISOString(),exercises:{}};
   draft.exercises=draft.exercises||{};if(sets.some(set=>set.weight>0||set.reps>0||set.done||set.warmup||set.rir!==null))draft.exercises[ex.name]={sets,savedAt:new Date().toISOString()};else delete draft.exercises[ex.name];
   draft.updatedAt=new Date().toISOString();data.inProgressBySession[index]=draft;
   save(data);
   const live=f.closest(".workout-session")?.querySelector(".workout-live-panel"),count=Object.keys(draft.exercises).filter(name=>session.exercises.some(item=>item.name===name)).length,total=session.exercises.length,pct=total?Math.round(count/total*100):0;
   if(live){live.querySelector("[data-live-count]").textContent=count+" / "+total;live.querySelector("[data-live-bar]").style.width=pct+"%";live.querySelector(".eyebrow").textContent="SÉANCE EN COURS";live.querySelector(".workout-live-top strong").textContent="Ta séance est sauvegardée";live.querySelector("[data-live-hint]").textContent="Tu peux reprendre cette séance : tes exercices enregistrés sont conservés.";}
   button.textContent="Exercice enregistré ✓";button.classList.add("is-saved");
   if(typeof window.toast==="function")window.toast(ex.name+" enregistré.");
  }));
  f.addEventListener("change",()=>{
   const draft=sessionDraft(data,index)||{sessionIndex:index,date:localDate(),startedAt:new Date().toISOString(),exercises:{}};
   draft.exercises=draft.exercises||{};
   session.exercises.forEach((ex,j)=>{
    const rows=[...f.querySelectorAll(".workout-track-exercise[data-exercise-index=\""+j+"\"] .workout-set-row")];
    if(!rows.length)return;
    const entered=rows.map(row=>({weight:Number(row.querySelector('input[name^="w-"]').value)||0,reps:Number(row.querySelector('input[name^="r-"]').value)||0,done:!!row.querySelector('input[name^="done-"]')?.checked,warmup:!!row.querySelector('input[name^="warm-"]')?.checked,rir:row.querySelector('select[name^="rir-"]')?.value===""?null:Number(row.querySelector('select[name^="rir-"]')?.value)}));
     if(entered.some(set=>set.weight>0||set.reps>0||set.done||set.warmup||set.rir!==null))draft.exercises[ex.name]={sets:entered,savedAt:new Date().toISOString()};else delete draft.exercises[ex.name];
   });
   draft.updatedAt=new Date().toISOString();data.inProgressBySession[index]=draft;save(data);
  });
  f.addEventListener("submit",e=>{
   e.preventDefault();const fd=new FormData(f);
   const draft=sessionDraft(data,index);
   const logged=session.exercises.map((ex,j)=>{
    const saved=draft?.exercises?.[ex.name];
    const sets=Array.from({length:Number(ex.sets)||3},(_,k)=>({weight:Number(fd.get("w-"+j+"-"+k)??saved?.sets?.[k]?.weight)||0,reps:Number(fd.get("r-"+j+"-"+k)??saved?.sets?.[k]?.reps)||0,done:fd.has("done-"+j+"-"+k),warmup:fd.has("warm-"+j+"-"+k)?fd.get("warm-"+j+"-"+k)==="on":!!saved?.sets?.[k]?.warmup,rir:fd.get("rir-"+j+"-"+k)!==null&&fd.get("rir-"+j+"-"+k)!==""?Number(fd.get("rir-"+j+"-"+k)):saved?.sets?.[k]?.rir??null}));
    return {name:ex.name,sets};
   });
   const completionKey=session.day+"|"+session.name+"|"+(draft?.date||localDate());
   if(data.history.some(h=>h.completionKey===completionKey||(h.date===(draft?.date||localDate())&&h.session===session.day+" · "+session.name))){if(typeof window.toast==="function")window.toast("Cette séance est déjà enregistrée.");return;}
   const durationSeconds=draft?.startedAt?Math.max(0,Math.floor((Date.now()-Date.parse(draft.startedAt))/1000)):null;
   data.history.push({date:draft?.date||localDate(),session:session.day+" · "+session.name,completionKey,exercises:logged,durationSeconds});
   delete data.inProgressBySession[index];
   save(data);render();if(typeof window.toast==="function")window.toast("Séance complète enregistrée dans ton suivi.");
  });
 });
}
$("#workout-settings")?.addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget,settings={frequency:String((f.elements.days.value||"").split(",").filter(Boolean).length),days:(f.elements.days.value||"").split(",").filter(Boolean),duration:f.elements.duration.value,level:f.elements.level.value,equipment:f.elements.equipment.value,objective:f.elements.objective.value||"aesthetic",variant:f.elements.variant.value||"1",weakPoints:JSON.parse(f.elements.weakPoints.value||"{}")},sessions=makeProgram(settings);const previous=load()[activeId()]||{};save({settings,sessions,history:previous.history||[],inProgressBySession:previous.inProgressBySession||{},inProgress:previous.inProgress,recordGoals:previous.recordGoals||{},updatedAt:new Date().toISOString()});render();if(typeof window.toast==="function")window.toast("Programme de musculation généré.");});
$("#active-member")?.addEventListener("change",render);
document.addEventListener("click",e=>{const b=e.target.closest('[data-view="workouts"]');if(b)render()});
render();
window.addEventListener("pulse-data-ready",render);
})();