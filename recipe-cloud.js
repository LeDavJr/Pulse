(() => {
  const SUPABASE_URL = "https://lsugfkjtnclgqnjzfebt.supabase.co";
  const SUPABASE_KEY = "sb_publishable_eB5wlDfttXFVat0uZs7-AA_gHLOjLKT";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const $ = (s) => document.querySelector(s);
  const safe = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const number = (v) => Number(v || 0);
  const fmt = (v) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(number(v));
  let user = null, authMode = "login", source = "all", recipes = [], favorites = new Set(), draft = [], selected = null, searchResults = [];

  const staples = [
    ["Riz blanc cru",360,7.1,80,0.7,1],["Riz blanc cuit",130,2.7,28,0.3,0.4],
    ["Pâtes crues",350,12,72,1.5,3],["Pâtes cuites",150,5.5,30,0.9,1.8],
    ["Poulet cuit",165,31,0,3.6,0],["Tofu nature",144,17,2.8,8.7,2.3],
    ["Lentilles cuites",116,9,20,0.4,7.9],["Pois chiches cuits",164,8.9,27.4,2.6,7.6],
    ["Banane",89,1.1,22.8,0.3,2.6],["Œuf entier",143,12.6,0.7,9.5,0],
    ["Flocons d'avoine",370,13.5,58.7,7,10],["Saumon cuit",206,22,0,12,0],
    ["Brocoli cuit",35,2.4,7.2,0.4,3.3],["Tomate",18,0.9,3.9,0.2,1.2],
    ["Avocat",160,2,8.5,14.7,6.7],["Yaourt grec nature",97,9,3.6,5,0],
    ["Pomme",52,0.3,13.8,0.2,2.4],["Patate douce cuite",90,2,20.7,0.2,3.3]
  ].map(x => ({ name:x[0], kcal:x[1], protein:x[2], carbs:x[3], fat:x[4], fiber:x[5], brand:"Valeur moyenne indicative" }));

  function notify(message) {
    const toast = $("#toast");
    if (toast) { toast.textContent = message; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2800); }
  }
  function authUI() {
    $("#recipe-auth-form").hidden = !!user;
    $("#recipe-account").hidden = !user;
    $("#recipe-auth-title").textContent = user ? "Compte connecté" : (authMode === "login" ? "Connecte-toi pour publier" : "Créer ton compte PULSE");
    $("#recipe-auth-copy").textContent = user ? "Tes recettes et favoris sont associés à ton compte et accessibles sur tes appareils." : "La consultation est ouverte. Un compte est nécessaire pour publier et gérer tes recettes.";
    $("#recipe-auth-submit").textContent = authMode === "login" ? "Se connecter" : "Créer mon compte";
    $("#recipe-auth-toggle").textContent = authMode === "login" ? "Créer un compte" : "J'ai déjà un compte";
    $("#recipe-account-email").textContent = user?.email || "";
    $("#recipe-save").disabled = !user || !draft.length || !$("#recipe-name").value.trim();
  }
  async function loadFavorites() {
    favorites.clear();
    if (!user) return;
    const { data, error } = await client.from("recipe_favorites").select("recipe_id").eq("user_id", user.id);
    if (!error) (data || []).forEach(x => favorites.add(x.recipe_id));
  }
  async function loadRecipes() {
    const list = $("#recipe-list");
    list.innerHTML = '<div class="empty-note">Chargement de la bibliothèque…</div>';
    let q = client.from("recipes").select("*").eq("status", "published").order("published_at", { ascending:false, nullsFirst:false }).order("created_at", { ascending:false });
    if (source === "official" || source === "community") q = q.eq("source_type", source);
    if (source === "mine") {
      if (!user) { list.innerHTML = '<div class="empty-note">Connecte-toi pour consulter tes recettes.</div>'; recipes=[]; return; }
      q = client.from("recipes").select("*").eq("author_id", user.id).order("created_at", {ascending:false});
    }
    const { data, error } = await q.limit(100);
    if (error) { list.innerHTML = '<div class="empty-note">Impossible de charger les recettes. Vérifie la connexion puis réessaie.</div>'; console.error(error); return; }
    const rows = data || [];
    if (!rows.length) { recipes=[]; renderLibrary(); return; }
    const ids = rows.map(x => x.id);
    const [ing, steps] = await Promise.all([
      client.from("recipe_ingredients").select("*").in("recipe_id", ids).order("position"),
      client.from("recipe_steps").select("*").in("recipe_id", ids).order("position")
    ]);
    if (ing.error || steps.error) { list.innerHTML = '<div class="empty-note">Les détails des recettes n’ont pas pu être chargés.</div>'; return; }
    recipes = rows.map(r => ({ ...r, ingredients:(ing.data||[]).filter(x=>x.recipe_id===r.id), steps:(steps.data||[]).filter(x=>x.recipe_id===r.id) }));
    renderLibrary();
  }
  function ingredientDisplayGrams(i, factor=1) {
    const grams = number(i.grams) * factor;
    const isEgg = /^(?:œufs?|oeufs?)\b/i.test(String(i.name || "").trim());
    return isEgg && grams > 0 ? Math.ceil(grams / 50) * 50 : grams;
  }
  function ingredientAmount(i, factor=1) {
    const grams = number(i.grams) * factor;
    const isEgg = /^(?:œufs?|oeufs?)\b/i.test(String(i.name || "").trim());
    if (isEgg && grams > 0) {
      const count = Math.ceil(grams / 50);
      return count + (count === 1 ? " œuf" : " œufs");
    }
    return fmt(grams) + " g";
  }
  function adjustedRecipeNutrition(recipe, factor=1) {
    return (recipe.ingredients || []).reduce((total, ing) => {
      const grams = ingredientDisplayGrams(ing, factor) / 100;
      total.kcal += grams * number(ing.calories_per_100g);
      total.protein += grams * number(ing.protein_per_100g);
      total.carbs += grams * number(ing.carbs_per_100g);
      total.fat += grams * number(ing.fat_per_100g);
      total.fiber += grams * number(ing.fiber_per_100g);
      return total;
    }, {kcal:0,protein:0,carbs:0,fat:0,fiber:0});
  }
  function adjustedRecipeCalories(recipe, factor=1) {
    return adjustedRecipeNutrition(recipe, factor).kcal;
  }
  function renderLibrary() {
    const q = ($("#recipe-filter-search").value || "").trim().toLocaleLowerCase("fr");
    const diet = $("#recipe-filter-diet").value, meal = $("#recipe-filter-meal").value, goal = $("#recipe-filter-goal").value;
    const filtered = recipes.filter(r => {
      const hay = [r.title,r.description,...(r.ingredients||[]).map(x=>x.name)].join(" ").toLocaleLowerCase("fr");
      return (!q || hay.includes(q)) && (!diet || r.diet_type===diet) && (!meal || r.meal_type===meal) && (!goal || (r.goal_tags||[]).includes(goal));
    });
    $("#recipe-list").innerHTML = filtered.length ? filtered.map(r => {
      const own = user && r.author_id === user.id;
      const isFav = favorites.has(r.id);
      const dietLabel = ({omnivore:"Omnivore",vegetarian:"Végétarien",vegan:"Végan",pescatarian:"Pescétarien"})[r.diet_type] || r.diet_type;
      const mealLabel = ({breakfast:"Petit-déjeuner",lunch:"Déjeuner",dinner:"Dîner",snack:"Collation",dessert:"Dessert",other:"Autre"})[r.meal_type] || "Autre";
      return '<article class="recipe-card cloud-recipe" data-recipe-card="'+r.id+'">'+
        '<div class="recipe-card-head"><div><span class="recipe-source '+(r.source_type==="official"?"official":"community")+'">'+(r.source_type==="official"?"✦ PULSE officiel":"Communauté PULSE")+'</span><h3>'+safe(r.title)+'</h3></div>'+
        '<button type="button" class="recipe-favorite '+(isFav?"is-favorite":"")+'" data-favorite="'+r.id+'" aria-label="Ajouter aux favoris">'+(isFav?"♥":"♡")+'</button></div>'+
        '<p class="muted">'+safe(r.description)+'</p><div class="recipe-tags"><span>'+dietLabel+'</span><span>'+mealLabel+'</span><span>'+fmt(r.servings)+' portion(s)</span><span>'+fmt(number(r.prep_minutes)+number(r.cook_minutes))+' min</span></div>'+
        '<div class="recipe-macro-grid"><div><b>'+fmt(r.calories)+'</b><small>kcal / recette</small></div><div><b>'+fmt(number(r.calories)/Math.max(1,number(r.servings)))+'</b><small>kcal / portion</small></div><div><b>'+fmt(r.protein_g)+'</b><small>protéines (g)</small></div><div><b>'+fmt(r.carbs_g)+'</b><small>glucides (g)</small></div><div><b>'+fmt(r.fat_g)+'</b><small>lipides (g)</small></div></div>'+
        '<details class="recipe-details"><summary>Ingrédients et préparation</summary><h4>Ingrédients</h4>'+(r.ingredients||[]).map(i=>'<div class="recipe-ingredient"><span>'+safe(i.name)+' · '+ingredientAmount(i)+'</span><b>'+fmt(number(i.calories_per_100g)*number(i.grams)/100)+' kcal</b></div>').join("")+
        '<h4>Préparation</h4><ol>'+(r.steps||[]).map(s=>'<li>'+safe(s.instruction)+(s.duration_minutes?' <small>('+fmt(s.duration_minutes)+' min)</small>':'')+'</li>').join("")+'</ol>'+
        (r.allergen_tags?.length?'<p class="muted">Allergènes : '+r.allergen_tags.map(safe).join(", ")+'</p>':'')+'</details>'+
        '<div class="recipe-card-foot"><small>'+(own?"Ta recette":"")+'</small>'+(own?'<button type="button" class="text-button" data-delete-cloud-recipe="'+r.id+'">Supprimer</button>':'')+'</div></article>';
    }).join("") : '<div class="empty-note">Aucune recette ne correspond à ces filtres pour le moment.</div>';
  }
  function renderDraft() {
    const total = draft.reduce((s,x)=>s+x.kcal* x.grams/100,0);
    const macro = key => draft.reduce((s,x)=>s+x[key]*x.grams/100,0);
    $("#recipe-pending").innerHTML = draft.length ? draft.map((x,i)=>'<div class="pending-food"><span><strong>'+safe(x.name)+'</strong><small>'+fmt(x.quantity)+' '+safe(x.unit)+' · '+fmt(x.grams)+' g estimés · '+fmt(x.kcal*x.grams/100)+' kcal</small></span><button type="button" class="delete-activity" data-cloud-remove="'+i+'">×</button></div>').join("") : '<p class="muted">Aucun ingrédient ajouté.</p>';
    $("#recipe-total").textContent = fmt(total)+" kcal au total · "+fmt(total/Math.max(1,number($("#recipe-servings").value)))+" kcal / portion · P "+fmt(macro("protein"))+" g · G "+fmt(macro("carbs"))+" g · L "+fmt(macro("fat"))+" g";
    $("#recipe-save").disabled = !user || !draft.length || !$("#recipe-name").value.trim() || !$("#recipe-steps").value.trim();
  }
  async function searchIngredient() {
    const term = $("#recipe-search").value.trim();
    if (!term) { notify("Entre un ingrédient à rechercher."); return; }
    $("#recipe-results").innerHTML = '<p class="muted">Recherche nutritionnelle en cours…</p>';
    $("#recipe-add-item").disabled = true; selected = null;
    const norm = x => x.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
    const local = staples.filter(x => norm(x.name).includes(norm(term)) || norm(term).includes(norm(x.name.split(" ")[0])));
    let products = [];
    try {
      const url = "https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(term)+"&search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments";
      const response = await fetch(url, {headers:{Accept:"application/json"}});
      if (!response.ok) throw new Error("Open Food Facts indisponible");
      const data = await response.json();
      products = (data.products||[]).map(p => {
        const n = p.nutriments || {};
        return {name:p.product_name||"",brand:p.brands||"Open Food Facts",kcal:number(n["energy-kcal_100g"] ?? n["energy-kcal_value"]),protein:number(n.proteins_100g),carbs:number(n.carbohydrates_100g),fat:number(n.fat_100g),fiber:number(n.fiber_100g)};
      }).filter(p=>p.name && p.kcal>0);
    } catch(e) { console.warn(e); }
    searchResults = [...local,...products].slice(0,20);
    $("#recipe-results").innerHTML = searchResults.length ? searchResults.map((p,i)=>'<button type="button" class="food-result" data-cloud-result="'+i+'"><strong>'+safe(p.name)+'</strong><small>'+safe(p.brand||"Valeur moyenne")+' · '+fmt(p.kcal)+' kcal / 100 g · P '+fmt(p.protein)+' g · G '+fmt(p.carbs)+' g · L '+fmt(p.fat)+' g</small></button>').join("") : '<p class="muted">Aucun résultat trouvé. Essaie un autre nom.</p>';
  }
  async function saveRecipe(e) {
    e.preventDefault();
    if (!user) { notify("Connecte-toi pour publier une recette."); return; }
    if (!draft.length) { notify("Ajoute au moins un ingrédient."); return; }
    const title=$("#recipe-name").value.trim(), servings=Math.max(1,number($("#recipe-servings").value));
    const steps=$("#recipe-steps").value.split(/\n+/).map(s=>s.replace(/^\s*\d+[.)-]\s*/,"").trim()).filter(Boolean);
    if (!title || !steps.length) { notify("Ajoute un nom et au moins une étape."); return; }
    const total = draft.reduce((s,x)=>s+x.kcal*x.grams/100,0);
    const macro = key => draft.reduce((s,x)=>s+x[key]*x.grams/100,0);
    const payload = {
      title, description:$("#recipe-description").value.trim(), author_id:user.id,
      source_type:"community", status:"published", meal_type:$("#recipe-meal").value,
      diet_type:$("#recipe-diet").value, goal_tags:[$("#recipe-goal").value],
      allergen_tags:$("#recipe-allergens").value.split(",").map(x=>x.trim()).filter(Boolean),
      prep_minutes:number($("#recipe-prep").value), cook_minutes:number($("#recipe-cook").value),
      difficulty:$("#recipe-difficulty").value, servings, calories:Math.round(total),
      protein_g:Number(macro("protein").toFixed(2)), carbs_g:Number(macro("carbs").toFixed(2)),
      fat_g:Number(macro("fat").toFixed(2)), fiber_g:Number(macro("fiber").toFixed(2)),
      published_at:new Date().toISOString()
    };
    $("#recipe-save").disabled=true; $("#recipe-save").textContent="Publication…";
    const {data:recipe,error} = await client.from("recipes").insert(payload).select("id").single();
    if (error) { console.error(error); notify("Publication impossible : "+error.message); $("#recipe-save").textContent="Publier ma recette"; renderDraft(); return; }
    const ingredients = draft.map((x,i)=>({
      recipe_id:recipe.id, position:i, name:x.name, quantity:x.quantity, unit:x.unit, grams:x.grams,
      calories_per_100g:x.kcal, protein_per_100g:x.protein, carbs_per_100g:x.carbs,
      fat_per_100g:x.fat, fiber_per_100g:x.fiber, nutrition_source:x.brand||"Valeur moyenne"
    }));
    const ingredientResult = await client.from("recipe_ingredients").insert(ingredients);
    const stepRows = steps.map((instruction,i)=>({recipe_id:recipe.id,position:i+1,instruction}));
    const stepResult = await client.from("recipe_steps").insert(stepRows);
    if (ingredientResult.error || stepResult.error) {
      console.error(ingredientResult.error || stepResult.error);
      await client.from("recipes").delete().eq("id",recipe.id);
      notify("La recette n'a pas pu être finalisée. Réessaie.");
    } else {
      notify("Ta recette est publiée dans la communauté PULSE.");
      e.target.reset(); $("#recipe-servings").value=2; draft=[]; selected=null; renderDraft(); await loadRecipes();
    }
    $("#recipe-save").textContent="Publier ma recette"; renderDraft();
  }
  async function toggleFavorite(id) {
    if (!user) { notify("Connecte-toi pour enregistrer tes favoris."); return; }
    if (favorites.has(id)) {
      const {error}=await client.from("recipe_favorites").delete().eq("recipe_id",id).eq("user_id",user.id);
      if (error) notify("Impossible de retirer ce favori."); else favorites.delete(id);
    } else {
      const {error}=await client.from("recipe_favorites").insert({recipe_id:id,user_id:user.id});
      if (error) notify("Impossible d'ajouter ce favori."); else favorites.add(id);
    }
    renderLibrary();
  }
  async function deleteRecipe(id) {
    if (!confirm("Supprimer définitivement cette recette ?")) return;
    const {error}=await client.from("recipes").delete().eq("id",id);
    if (error) { notify("Suppression impossible : "+error.message); return; }
    notify("Recette supprimée."); await loadRecipes();
  }


  const PLAN_KEY="pulse-week-plan-v1", mealLabels={breakfast:"Petit-déjeuner",lunch:"Déjeuner",dinner:"Dîner",snack:"Collation"}, mealOrder=["breakfast","lunch","dinner","snack"];
  let plannerPrefs={diet:"omnivore",goal:"maintain",meals:[...mealOrder]};
  const profileId=()=>$("#active-member")?.value||"default";
  const mondayOf=v=>{const d=new Date(v+"T12:00:00");d.setDate(d.getDate()-(d.getDay()+6)%7);return d.toISOString().slice(0,10)};
  const shiftDate=(v,n)=>{const d=new Date(v+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
  const dateLabel=v=>new Date(v+"T12:00:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
  const weekNow=()=>mondayOf(new Date().toISOString().slice(0,10));
  const readPlans=()=>{try{return JSON.parse(localStorage.getItem(PLAN_KEY+":"+profileId())||"{}")}catch(e){return {}}};
  const currentPlan=()=>{const selected=localStorage.getItem(PLAN_KEY+":selected:"+profileId())||weekNow();return readPlans()[selected]||null};
  function savePlan(p){const all=readPlans();all[p.weekStart]=p;localStorage.setItem(PLAN_KEY+":"+profileId(),JSON.stringify(all));localStorage.setItem(PLAN_KEY+":selected:"+profileId(),p.weekStart);renderPlan(p)}
  function showPlannerModal(){
    $("#planner-modal-backdrop")?.remove();
    const modal=document.createElement("div");modal.id="planner-modal-backdrop";modal.className="planner-modal-backdrop";
    modal.innerHTML='<form class="planner-modal" id="planner-preferences-form"><div class="eyebrow">PULSE · PLANIFICATION</div><h2>Prépare ta semaine</h2><p class="muted">Choisis tes préférences. PULSE sélectionnera des recettes différentes pour chaque repas, selon la bibliothèque disponible.</p><div class="planner-modal-grid"><label>Régime alimentaire<select name="diet"><option value="omnivore">Omnivore</option><option value="vegetarian">Végétarien</option><option value="vegan">Végan</option><option value="pescatarian">Pescétarien</option></select></label><label>Objectif<select name="goal"><option value="loss">Perte de poids</option><option value="maintain">Maintien</option><option value="gain">Prise de masse</option></select></label><label>Début de la semaine<input name="weekStart" type="date" required></label><label class="planner-wide">Allergies et intolérances<textarea name="allergies" rows="2" placeholder="Ex. arachides, lait, crustacés…"></textarea></label><label class="planner-wide">Aliments que tu n’aimes pas<textarea name="dislikes" rows="2" placeholder="Ex. champignons, brocoli, olives…"></textarea></label><div><div class="eyebrow">REPAS À PLANIFIER</div><div class="planner-checks">'+mealOrder.map(m=>'<label><input type="checkbox" name="meals" value="'+m+'" checked> '+mealLabels[m]+'</label>').join("")+'</div></div></div><p class="disclaimer">Pour un profil de moins de 18 ans, ces propositions restent des idées de repas : aucun déficit calorique n’est calculé automatiquement.</p><div class="planner-modal-actions"><button type="button" class="button secondary" id="planner-cancel">Annuler</button><button type="submit" class="button">Sélectionner automatiquement mes recettes</button></div></form>';
    document.body.appendChild(modal);
    const f=$("#planner-preferences-form"),saved=currentPlan(),safety=readFoodPreferences();
    f.elements.diet.value=saved?.diet||$("#recipe-filter-diet").value||"omnivore";f.elements.goal.value=saved?.goal||$("#recipe-filter-goal").value||"maintain";f.elements.weekStart.value=saved?.weekStart||weekNow();
    f.elements.allergies.value=safety.allergies.join(", ");f.elements.dislikes.value=safety.dislikes.join(", ");
    if(saved?.meals){f.querySelectorAll('input[name="meals"]').forEach(x=>x.checked=saved.meals.includes(x.value))}
    f.addEventListener("submit",e=>{e.preventDefault();const meals=[...f.querySelectorAll('input[name="meals"]:checked')].map(x=>x.value);if(!meals.length){notify("Choisis au moins un type de repas.");return;}const allergies=parseFoodList(f.elements.allergies.value),dislikes=parseFoodList(f.elements.dislikes.value);saveFoodPreferences({allergies,dislikes});plannerPrefs={diet:f.elements.diet.value,goal:f.elements.goal.value,meals};const weekStart=mondayOf(f.elements.weekStart.value);const plan=buildPlan(weekStart,plannerPrefs);savePlan(plan);modal.remove();document.querySelector('[data-view="planning"]').click();notify("Ton planning de la semaine est prêt.");});
    $("#planner-cancel").onclick=()=>modal.remove();modal.addEventListener("click",e=>{if(e.target===modal)modal.remove()});
  }
  function parseFoodList(value){return [...new Set(String(value||"").split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean))]}
  function readFoodPreferences(){
    try{const data=JSON.parse(localStorage.getItem("pulse-prototype-v1")||"{}");const m=(data.members||[]).find(x=>x.id===profileId())||(data.members||[])[0]||{};return {allergies:Array.isArray(m.foodAllergies)?m.foodAllergies:[],dislikes:Array.isArray(m.foodDislikes)?m.foodDislikes:[]}}catch{return {allergies:[],dislikes:[]}}
  }
  function saveFoodPreferences(prefs){
    try{const key="pulse-prototype-v1",data=JSON.parse(localStorage.getItem(key)||"{}");const m=(data.members||[]).find(x=>x.id===profileId())||(data.members||[])[0];if(!m)return;m.foodAllergies=prefs.allergies;m.foodDislikes=prefs.dislikes;localStorage.setItem(key,JSON.stringify(data));window.PULSE_AUTH?.persist()}catch(error){console.error("PULSE food preferences:",error)}
  }
  function normalizedFood(value){return String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("fr").replace(/[^a-z0-9]+/g," ").trim()}
  function foodTermsMatch(term,text){
    const needle=normalizedFood(term),hay=normalizedFood(text);
    if(!needle||!hay)return false;
    const words=hay.split(" "),wanted=needle.split(" ");
    for(let i=0;i<=words.length-wanted.length;i++){
      const matched=wanted.every((part,j)=>{
        const word=words[i+j];
        return word===part||word===part+"s"||word===part+"x"||(part.endsWith("e")&&(word===part.slice(0,-1)+"es"||word===part.slice(0,-1)+"ee"));
      });
      if(matched)return true;
    }
    return false;
  }
  function recipeMatchesExclusions(recipe,prefs=readFoodPreferences()){
    const searchable=[recipe.title,recipe.description,...(recipe.ingredients||[]).flatMap(x=>[x.name,x.ingredient_name,x.title].filter(Boolean)),...(recipe.category_tags||[])].join(" ");
    const tags=Array.isArray(recipe.allergen_tags)?recipe.allergen_tags.join(" "):"";
    const has=(terms,source)=>(terms||[]).some(term=>foodTermsMatch(term,source));
    return !has(prefs.allergies,searchable)&&!has(prefs.allergies,tags)&&!has(prefs.dislikes,searchable);
  }
  const MEAL_CALORIE_RESERVE=0.08;
  const plannedMealCalories=target=>target*(1-MEAL_CALORIE_RESERVE);
  function macroNeeds(profile){
    if(!profile||!profile.target||!profile.weight||!profile.age||profile.age<18)return null;
    const m=profile.member||{},training=(m.activities||[]).some(x=>x.date===new Date().toISOString().slice(0,10)&&["Musculation","Course","Vélo","Natation","Corde à sauter"].includes(x.type));
    const rate=profile.age>=65?1.2:m.goal==="lose"?1.8:m.goal==="gain"?1.6:training?1.4:number(m.activity||1.2)<=1.2?.83:1.2;
    const protein=profile.weight*rate,fat=profile.target*.30/9,carbs=Math.max(0,(profile.target-protein*4-fat*9)/4);
    return {protein,carbs,fat};
  }
  function buildPlan(weekStart,prefs){
    const used=new Set(),days=[],profile=activeProfileNeeds(),dailyMacros=macroNeeds(profile);
    const mealTotal=prefs.meals.reduce((n,m)=>n+(mealWeights[m]||0),0)||1;
    for(let i=0;i<7;i++){const date=shiftDate(weekStart,i),slots=[];
      for(const meal of prefs.meals){
        const exclusions=readFoodPreferences();
        let candidates=recipes.filter(r=>r.meal_type===meal&&recipeMatchesExclusions(r,exclusions)&&(prefs.diet==="omnivore"||r.diet_type===prefs.diet)&&(r.goal_tags||[]).includes(prefs.goal));
        if(!candidates.length)candidates=recipes.filter(r=>r.meal_type===meal&&recipeMatchesExclusions(r,exclusions)&&(prefs.diet==="omnivore"||r.diet_type===prefs.diet));
        if(!candidates.length)candidates=recipes.filter(r=>r.meal_type===meal&&recipeMatchesExclusions(r,exclusions));
        const fresh=candidates.filter(r=>!used.has(r.id)),pool=fresh.length?fresh:candidates;
        const share=(mealWeights[meal]||0)/mealTotal,budget=profile?.target?plannedMealCalories(profile.target)*share:0;
        const targets=dailyMacros?{protein:dailyMacros.protein*(1-MEAL_CALORIE_RESERVE)*share,carbs:dailyMacros.carbs*(1-MEAL_CALORIE_RESERVE)*share,fat:dailyMacros.fat*(1-MEAL_CALORIE_RESERVE)*share}:null;
        const scored=pool.map(recipe=>{
          const kcal=number(recipe.calories),factor=budget>0&&kcal>0?budget/kcal:1;
          const nutrition=adjustedRecipeNutrition(recipe,factor);
          const calorieError=budget>0?Math.abs(nutrition.kcal-budget)/Math.max(1,budget):0;
          const macroError=targets?(
            Math.abs(nutrition.protein-targets.protein)/Math.max(8,targets.protein)*1.5+
            Math.abs(nutrition.carbs-targets.carbs)/Math.max(8,targets.carbs)+
            Math.abs(nutrition.fat-targets.fat)/Math.max(4,targets.fat)
          ):0;
          return {recipe,score:macroError+calorieError*.65};
        });
        const ranked=scored.sort((a,b)=>a.score-b.score);
        const shortlist=ranked.slice(0,Math.min(3,ranked.length));
        const chosen=shortlist.length?shortlist[Math.floor(Math.random()*shortlist.length)].recipe:null;
        if(chosen)used.add(chosen.id);slots.push({meal,recipeId:chosen?.id||null});
      }days.push({date,slots});
    }return{weekStart,diet:prefs.diet,goal:prefs.goal,meals:prefs.meals,days,updatedAt:new Date().toISOString(),macroBalanced:true};
  }
  function activeProfileNeeds(){
    try{
      const data=JSON.parse(localStorage.getItem("pulse-prototype-v1")||"{}");
      const m=(data.members||[]).find(x=>x.id===($("#active-member")?.value||data.activeId))||(data.members||[])[0];
      if(!m)return null;
      const age=(()=>{if(!m.birthDate)return null;const b=new Date(m.birthDate),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;return a})();
      const weight=number((m.weighIns||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.weight||m.weight);
      const height=number(m.height),activity=number(m.activity||1.2);
      if(age===null||!weight||!height||!m.sex)return {member:m,age,weight,target:null,maintenance:null,reason:"Complète la date de naissance, le sexe, la taille et le poids dans le profil."};
      if(age<18)return {member:m,age,weight,target:null,maintenance:null,reason:"Pour les moins de 18 ans, PULSE n'ajuste pas automatiquement les portions à un objectif calorique."};
      const bmr=10*weight+6.25*height-5*age+(m.sex==="male"?5:-161),maintenance=Math.round(bmr*activity);
      let target=maintenance;
      if(m.goal==="lose"){
        const requested=Math.max(0,number(m.monthlyRate||1))*7700/30;
        const maxDeficit=Math.min(maintenance*.2,weight*.04*7700/30);
        target=maintenance-Math.round(Math.min(requested,maxDeficit));
      }else if(m.goal==="gain")target=maintenance+200;
      if(m.customCalories)target=number(m.customCalories);
      return {member:m,age,weight,target,maintenance,reason:""};
    }catch(e){return null}
  }
  const mealWeights={breakfast:.25,lunch:.35,dinner:.30,snack:.10};
  function renderPlan(plan=currentPlan()){
    const host=$("#weekly-meal-plan");if(!host)return;
    const profile=activeProfileNeeds();
    if(!plan){$("#planner-week-title").textContent="Aucun planning créé";$("#planner-week-copy").textContent="Ouvre « Planning recettes » depuis la bibliothèque pour composer ta semaine.";host.innerHTML='<div class="empty-note">Ton planning apparaîtra ici après sa création.</div>';return;}
    $("#planner-week-title").textContent="Du "+dateLabel(plan.weekStart)+" au "+dateLabel(shiftDate(plan.weekStart,6));
    $("#planner-week-copy").textContent="Profil : "+(profile?.member?.firstName||"Profil actif")+" · Régime : "+plan.diet+" · Objectif : "+({loss:"perte de poids",maintain:"maintien",gain:"prise de masse"}[plan.goal]||plan.goal);
    const validMeals=plan.meals||mealOrder,weightTotal=validMeals.reduce((n,m)=>n+(mealWeights[m]||0),0)||1;
    const dayHtml=plan.days.map(day=>{
      const slots=day.slots.filter(slot=>slot.recipeId).map(slot=>({slot,recipe:recipes.find(x=>x.id===slot.recipeId)})).filter(x=>x.recipe);
      const baseTotal=slots.reduce((n,x)=>n+number(x.recipe.calories),0);
      const dayLabel=dateLabel(day.date),mealCount=day.slots.filter(slot=>slot.recipeId&&recipes.some(x=>x.id===slot.recipeId)).length;
      return '<details class="planner-day"><summary class="planner-day-summary"><span class="planner-day-title">'+safe(dayLabel)+'</span><span class="planner-day-meta">'+mealCount+' repas prévu(s) <span class="planner-day-chevron">⌄</span></span></summary><div class="planner-day-content">'+
        (profile?.target?'<p class="planner-target">Apport prévu pour cette journée : calculé automatiquement selon ton profil.</p>':'<p class="planner-target">'+safe(profile?.reason||"Complète ton profil pour calculer les portions.")+'</p>')+
        '<div class="planner-meals">'+day.slots.map(slot=>{
          const exclusions=readFoodPreferences(),r=recipes.find(x=>x.id===slot.recipeId&&recipeMatchesExclusions(x,exclusions)),choices=recipes.filter(x=>x.meal_type===slot.meal&&recipeMatchesExclusions(x,exclusions)&&(plan.diet==="omnivore"||x.diet_type===plan.diet));
          const base=r?number(r.calories):0;
          const budget=profile?.target?(plannedMealCalories(profile.target)*(mealWeights[slot.meal]||0)/weightTotal):0;
          const requestedFactor=profile?.target&&base>0?budget/base:1;
          const factor=profile?.target&&base>0?requestedFactor:1;
          const preparedServings=r?number(r.servings)*factor:0;
          const nutrition=r?adjustedRecipeNutrition(r,factor):null;
          return '<div class="planner-meal"><div class="planner-meal-head"><span>'+mealLabels[slot.meal]+'</span><span>'+(r?fmt(adjustedRecipeCalories(r,factor))+' kcal prévues':'À compléter')+'</span></div>'+(r?'<label class="planner-eaten"><input type="checkbox" data-plan-eaten="1" data-plan-date="'+day.date+'" data-plan-meal="'+slot.meal+'" data-plan-kcal="'+adjustedRecipeCalories(r,factor)+'" data-plan-protein="'+(nutrition?.protein||0)+'" data-plan-carbs="'+(nutrition?.carbs||0)+'" data-plan-fat="'+(nutrition?.fat||0)+'" data-plan-fiber="'+(nutrition?.fiber||0)+'" '+(slot.eaten?'checked':'')+'> J’ai mangé ce repas</label>':'')+'<strong>'+safe(r?.title||"Aucune recette compatible")+'</strong>'+(nutrition?'<small class="planner-macros">Protéines '+fmt(nutrition.protein)+' g · Glucides '+fmt(nutrition.carbs)+' g · Lipides '+fmt(nutrition.fat)+' g · Fibres '+fmt(nutrition.fiber)+' g</small>':'')+'<small>'+(r&&profile?.target?'Quantité calculée : '+fmt(preparedServings)+' portion(s) de recette':r?fmt(base)+' kcal pour la recette standard':'Aucune recette compatible avec tes exclusions pour ce repas.')+'</small>'+(r?'<details class="planner-recipe-details"><summary>Voir les ingrédients et la préparation</summary><h4>Ingrédients · quantités adaptées</h4>'+(r.ingredients||[]).map(ing=>'<div class="recipe-ingredient"><span>'+safe(ing.name)+'</span><b>'+ingredientAmount(ing,factor)+'</b></div>').join("")+'<h4>Étapes de préparation</h4>'+(r.steps?.length?'<ol class="planner-steps">'+r.steps.map(step=>'<li>'+safe(step.instruction)+(step.duration_minutes?' <small>('+fmt(step.duration_minutes)+' min)</small>':'')+'</li>').join("")+'</ol>':'<p class="muted">Aucune étape de préparation renseignée.</p>')+'</details>':'<p class="disclaimer">PULSE ne remplace pas cette recette par un aliment exclu.</p>')+(choices.length?'<select data-plan-date="'+day.date+'" data-plan-meal="'+slot.meal+'"><option value="">Choisir une autre recette sûre…</option>'+choices.map(x=>'<option value="'+x.id+'" '+(x.id===slot.recipeId?"selected":"")+'>'+safe(x.title)+'</option>').join("")+'</select>':'')+'</div>';
        }).join("")+'</div></div></details>';
    }).join("");
    host.innerHTML=(profile?.target?'<div class="panel planner-calorie-card"><div class="eyebrow">BESOINS DU PROFIL ACTIF</div><strong>'+fmt(profile.target)+' kcal / jour</strong><p class="muted">Maintien estimé : '+fmt(profile.maintenance)+' kcal/jour · poids utilisé : '+fmt(profile.weight)+' kg. Portions calculées pour '+safe(profile.member.firstName||"ce profil")+'.</p><p class="disclaimer">Les repas planifiés visent environ 92 % de l’objectif calorique, en gardant une réserve indicative de 8 % pour les shakers et collations. Le besoin du profil intègre déjà son niveau d’activité habituel ; les séances supplémentaires restent à considérer séparément. Les quantités sont ajustées à partir des calories estimées des recettes, pas une prescription nutritionnelle.</p></div>':'<div class="panel planner-calorie-card"><strong>Personnalisation calorique indisponible</strong><p class="muted">'+safe(profile?.reason||"Profil introuvable.")+'</p></div>')+dayHtml;
  }
  function shoppingItemsForDays(days){
    const shopping={};
    const plan=currentPlan(),profile=activeProfileNeeds(),meals=plan?.meals||mealOrder;
    const weightTotal=meals.reduce((n,m)=>n+(mealWeights[m]||0),0)||1;
    (days||[]).forEach(day=>(day.slots||[]).forEach(slot=>{
      const r=recipes.find(x=>x.id===slot.recipeId);if(!r)return;
      const base=number(r.calories),budget=profile?.target?(plannedMealCalories(profile.target)*(mealWeights[slot.meal]||0)/weightTotal):0;
      const factor=profile?.target&&base>0?budget/base:1;
      (r.ingredients||[]).forEach(ing=>{
        const grams=number(ing.grams)*factor,name=String(ing.name||"Ingrédient").trim();
        const isEgg=/^(?:œufs?|oeufs?)\b/i.test(name);
        const key=isEgg?"__oeufs__":name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr").replace(/[’']/g,"'").replace(/\s+/g," ").trim();
        if(grams>0){if(!shopping[key])shopping[key]={name:isEgg?"Œufs":name,grams:0,isEgg};shopping[key].grams+=grams;}
      });
    }));
    return Object.values(shopping).sort((a,b)=>a.name.localeCompare(b.name,"fr"));
  }
  function shoppingQuantity(item){return item.isEgg?fmt(Math.ceil(item.grams/50))+(Math.ceil(item.grams/50)===1?" œuf":" œufs"):fmt(item.grams)+" g";}
  function openShoppingListModal(){
    const plan=currentPlan();if(!plan){notify("Crée d'abord ton planning de repas.");return;}
    document.getElementById("shopping-list-modal")?.remove();
    const modal=document.createElement("div");modal.id="shopping-list-modal";modal.className="planner-modal-backdrop";
    modal.innerHTML='<section class="shopping-export-modal" role="dialog" aria-modal="true" aria-labelledby="shopping-export-title"><div class="eyebrow">PULSE · LISTE DE COURSES</div><h2 id="shopping-export-title">Préparer ma liste de courses</h2><p class="muted">Choisis une journée ou regroupe les ingrédients de toute ta semaine.</p><label for="shopping-export-day">Période à exporter</label><select id="shopping-export-day"><option value="week">Toute la semaine</option>'+plan.days.map((d,i)=>'<option value="'+i+'">'+safe(dateLabel(d.date))+'</option>').join("")+'</select><div class="shopping-export-preview" id="shopping-export-preview"></div><div class="planner-modal-actions"><button type="button" class="button secondary" id="shopping-export-cancel">Annuler</button><button type="button" class="button" id="shopping-export-pdf">Générer le PDF</button></div><p class="disclaimer">Dans la fenêtre d’impression, choisis « Enregistrer au format PDF ».</p></section>';
    document.body.appendChild(modal);
    const select=modal.querySelector("#shopping-export-day"),preview=modal.querySelector("#shopping-export-preview");
    const renderPreview=()=>{const days=select.value==="week"?plan.days:[plan.days[Number(select.value)]].filter(Boolean),items=shoppingItemsForDays(days);preview.innerHTML=items.length?'<strong>'+items.length+' ingrédients</strong><div>'+items.slice(0,6).map(x=>'<span>'+safe(x.name)+' · '+shoppingQuantity(x)+'</span>').join("")+(items.length>6?'<small>+ '+(items.length-6)+' autres ingrédients</small>':'')+'</div>':'<span class="muted">Aucun ingrédient prévu pour cette période.</span>';};
    select.addEventListener("change",renderPreview);renderPreview();
    modal.querySelector("#shopping-export-cancel").onclick=()=>modal.remove();
    modal.addEventListener("click",e=>{if(e.target===modal)modal.remove();});
    modal.querySelector("#shopping-export-pdf").onclick=()=>{
      const days=select.value==="week"?plan.days:[plan.days[Number(select.value)]].filter(Boolean),items=shoppingItemsForDays(days);
      if(!items.length){notify("Aucun ingrédient à exporter pour cette période.");return;}
      const title=select.value==="week"?"Liste de courses · Toute la semaine":"Liste de courses · "+dateLabel(days[0].date);
      const person=activeProfileNeeds()?.member?.firstName||"Profil actif";
      const rows=items.map(x=>'<tr><td><span class="check"></span>'+safe(x.name)+'</td><td>'+shoppingQuantity(x)+'</td></tr>').join("");
      const w=window.open("","_blank");if(!w){notify("Autorise les fenêtres pop-up pour générer le PDF.");return;}
      w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+safe(title)+'</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#172019;margin:36px}header{border-bottom:3px solid #8ab95a;padding-bottom:18px;margin-bottom:24px}h1{font-size:25px;margin:0 0 7px}p{color:#657064;margin:0;font-size:12px}.tag{display:inline-block;margin-top:12px;background:#edf5e7;color:#41612f;padding:7px 10px;border-radius:20px;font-size:11px;font-weight:bold}table{width:100%;border-collapse:collapse}td{padding:13px 10px;border-bottom:1px solid #e3e9e1;font-size:13px}td:last-child{text-align:right;font-weight:bold;color:#385c2a;width:110px}.check{display:inline-block;width:13px;height:13px;border:1.5px solid #8a9885;border-radius:3px;margin-right:11px;vertical-align:-2px}.foot{margin-top:24px;font-size:10px;color:#7a8578}@media print{body{margin:18mm}tr{break-inside:avoid}}</style></head><body><header><h1>'+safe(title)+'</h1><p>Préparée pour '+safe(person)+' · '+days.length+' jour(s)</p><span class="tag">PULSE · ORGANISATION & NUTRITION</span></header><table><tbody>'+rows+'</tbody></table><div class="foot">Liste générée à partir des recettes prévues dans ton planning PULSE.</div></body></html>');
      w.onload=()=>w.print();w.document.close();modal.remove();
    };
  }
  function updatePlanChoice(date,meal,id){const p=currentPlan();if(!p)return;const d=p.days.find(x=>x.date===date),s=d?.slots.find(x=>x.meal===meal);if(s){const chosen=recipes.find(x=>x.id===id);if(chosen&&!recipeMatchesExclusions(chosen,readFoodPreferences())){notify("Cette recette contient un aliment exclu de tes préférences.");renderPlan(p);return;}s.recipeId=id||null;savePlan(p);notify("Repas mis à jour.");}}
  $("#open-shopping-list")?.addEventListener("click",openShoppingListModal);
  $("#open-meal-planner").addEventListener("click",showPlannerModal);$("#edit-meal-plan").addEventListener("click",showPlannerModal);$("#planner-generate-again").addEventListener("click",showPlannerModal);
  $("#weekly-meal-plan").addEventListener("change",e=>{const eaten=e.target.closest("[data-plan-eaten]");if(eaten){const p=currentPlan(),d=p?.days.find(x=>x.date===eaten.dataset.planDate),slot=d?.slots.find(x=>x.meal===eaten.dataset.planMeal);if(slot){slot.eaten=eaten.checked;slot.eatenCalories=eaten.checked?number(eaten.dataset.planKcal):0;const storeKey="pulse-prototype-v1";try{const state=JSON.parse(localStorage.getItem(storeKey)||"{}"),member=(state.members||[]).find(x=>x.id===profileId());if(member){member.foods=member.foods||[];const planEntryId="plan:"+profileId()+":"+eaten.dataset.planDate+":"+eaten.dataset.planMeal;member.foods=member.foods.filter(x=>x.planEntryId!==planEntryId);if(eaten.checked){const recipe=recipes.find(x=>x.id===slot.recipeId);if(recipe){const mealName=({breakfast:"Petit-déjeuner",lunch:"Déjeuner",dinner:"Dîner",snack:"Collation"})[slot.meal]||"Autre";member.foods.push({name:recipe.title,meal:mealName,portion:"1 repas planifié",calories:slot.eatenCalories,protein:Number(eaten.dataset.planProtein)||0,carbs:Number(eaten.dataset.planCarbs)||0,fat:Number(eaten.dataset.planFat)||0,fiber:Number(eaten.dataset.planFiber)||0,date:eaten.dataset.planDate,groupId:planEntryId,planEntryId});} }localStorage.setItem(storeKey,JSON.stringify(state));}}catch(err){console.error("Synchronisation nutrition impossible",err);notify("Le planning est enregistré, mais la synchronisation Nutrition a échoué.");}savePlan(p);window.dispatchEvent(new Event("pulse-calorie-update"));}return;}const s=e.target.closest("[data-plan-date]");if(s)updatePlanChoice(s.dataset.planDate,s.dataset.planMeal,s.value)});
  $("#active-member").addEventListener("change",()=>renderPlan());

  $("#recipe-auth-toggle").addEventListener("click",()=>{authMode=authMode==="login"?"signup":"login";authUI()});
  $("#recipe-auth-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const email=$("#recipe-auth-email").value.trim(),password=$("#recipe-auth-password").value;
    const result=authMode==="login" ? await client.auth.signInWithPassword({email,password}) : await client.auth.signUp({email,password});
    if(result.error){notify(result.error.message);return;}
    if(authMode==="signup" && !result.data.session) notify("Compte créé. Vérifie ta boîte mail pour confirmer ton adresse, puis connecte-toi.");
    else notify(authMode==="login"?"Connexion réussie.":"Compte PULSE créé.");
    user=result.data.user||null; authUI(); await loadFavorites(); await loadRecipes();
  });
  $("#recipe-signout").addEventListener("click",async()=>{await client.auth.signOut();user=null;authUI();await loadFavorites();await loadRecipes();notify("Déconnexion effectuée.")});
  $("#recipe-search-button").onclick = searchIngredient;
  $("#recipe-results").addEventListener("click",e=>{
    const b=e.target.closest("[data-cloud-result]"); if(!b)return;
    selected=searchResults[Number(b.dataset.cloudResult)]; if(!selected)return;
    $("#recipe-selected").textContent=selected.name+" · "+fmt(selected.kcal)+" kcal / 100 g";
    $("#recipe-add-item").disabled=false;
    $("#recipe-results").querySelectorAll(".food-result").forEach(x=>x.classList.toggle("selected",x===b));
  });
  $("#recipe-add-item").onclick = ()=>{
    if(!selected)return;
    const quantity=number($("#recipe-portion").value),unit=$("#recipe-unit").value;
    if(quantity<=0){notify("Indique une quantité valide.");return;}
    const grams=unit==="g"?quantity:unit==="ml"?quantity:unit==="piece"?quantity*50:unit==="tbsp"?quantity*15:quantity*5;
    draft.push({...selected,quantity,unit,grams});
    selected=null;$("#recipe-portion").value="";$("#recipe-selected").textContent="Ingrédient ajouté. Tu peux continuer.";
    $("#recipe-add-item").disabled=true;renderDraft();
  };
  $("#recipe-pending").addEventListener("click",e=>{const b=e.target.closest("[data-cloud-remove]");if(!b)return;draft.splice(Number(b.dataset.cloudRemove),1);renderDraft()});
  $("#recipe-name").addEventListener("input",renderDraft);
  $("#recipe-steps").addEventListener("input",renderDraft);
  $("#recipe-servings").addEventListener("input",renderDraft);
  $("#recipe-form").onsubmit = saveRecipe;
  $("#recipe-list").addEventListener("click",e=>{
    const fav=e.target.closest("[data-favorite]"); if(fav){toggleFavorite(fav.dataset.favorite);return;}
    const del=e.target.closest("[data-delete-cloud-recipe]"); if(del)deleteRecipe(del.dataset.deleteCloudRecipe);
  });
  document.querySelectorAll("[data-recipe-source]").forEach(b=>b.addEventListener("click",()=>{
    source=b.dataset.recipeSource;
    document.querySelectorAll("[data-recipe-source]").forEach(x=>x.classList.toggle("active",x===b));
    loadRecipes();
  }));
  ["#recipe-filter-search","#recipe-filter-diet","#recipe-filter-meal","#recipe-filter-goal"].forEach(s=>$(s).addEventListener("input",renderLibrary));
  window.renderRecipes = function(){ renderLibrary(); renderPlan(); };
  client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;authUI();loadFavorites().then(loadRecipes)});
  (async()=>{const {data}=await client.auth.getSession();user=data.session?.user||null;authUI();await loadFavorites();await loadRecipes();renderPlan();})();
})();