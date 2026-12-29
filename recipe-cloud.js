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
        '<details class="recipe-details"><summary>Ingrédients et préparation</summary><h4>Ingrédients</h4>'+(r.ingredients||[]).map(i=>'<div class="recipe-ingredient"><span>'+safe(i.name)+' · '+fmt(i.quantity)+' '+safe(i.unit)+'</span><b>'+fmt(number(i.calories_per_100g)*number(i.grams)/100)+' kcal</b></div>').join("")+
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
  $("#recipe-search-button").addEventListener("click",searchIngredient);
  $("#recipe-results").addEventListener("click",e=>{
    const b=e.target.closest("[data-cloud-result]"); if(!b)return;
    selected=searchResults[Number(b.dataset.cloudResult)]; if(!selected)return;
    $("#recipe-selected").textContent=selected.name+" · "+fmt(selected.kcal)+" kcal / 100 g";
    $("#recipe-add-item").disabled=false;
    $("#recipe-results").querySelectorAll(".food-result").forEach(x=>x.classList.toggle("selected",x===b));
  });
  $("#recipe-add-item").addEventListener("click",()=>{
    if(!selected)return;
    const quantity=number($("#recipe-portion").value),unit=$("#recipe-unit").value;
    if(quantity<=0){notify("Indique une quantité valide.");return;}
    const grams=unit==="g"?quantity:unit==="ml"?quantity:unit==="piece"?quantity*50:unit==="tbsp"?quantity*15:quantity*5;
    draft.push({...selected,quantity,unit,grams});
    selected=null;$("#recipe-portion").value="";$("#recipe-selected").textContent="Ingrédient ajouté. Tu peux continuer.";
    $("#recipe-add-item").disabled=true;renderDraft();
  });
  $("#recipe-pending").addEventListener("click",e=>{const b=e.target.closest("[data-cloud-remove]");if(!b)return;draft.splice(Number(b.dataset.cloudRemove),1);renderDraft()});
  $("#recipe-name").addEventListener("input",renderDraft);
  $("#recipe-steps").addEventListener("input",renderDraft);
  $("#recipe-servings").addEventListener("input",renderDraft);
  $("#recipe-form").addEventListener("submit",saveRecipe);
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
  window.renderRecipes = function(){ renderLibrary(); };
  client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;authUI();loadFavorites().then(loadRecipes)});
  (async()=>{const {data}=await client.auth.getSession();user=data.session?.user||null;authUI();await loadFavorites();await loadRecipes();})();
})();