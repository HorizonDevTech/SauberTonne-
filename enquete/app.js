const $ = id => document.getElementById(id);
const CLE = "saubertonne-brouillon-v2";
const mode = new URLSearchParams(location.search).get("mode")==="assiste" ? "assiste" : "en_ligne";
const uuid = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c/4).toString(16));
let etat = {id:uuid(), s:0, r:{}, accord:false};
try{ etat = JSON.parse(localStorage.getItem(CLE)) || etat; }catch(e){}
const garder = () => { try{ localStorage.setItem(CLE, JSON.stringify(etat)); }catch(e){} };
const echappe = t => t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const tout = SECTIONS.flatMap(s => s[1]);

// Réponses des seules questions affichées (les conditions portent sur les questions précédentes)
function visibles(){
  const r = {};
  for(const q of tout){
    if(q.si && !q.si(r)) continue;
    let v = etat.r[q.id];
    if(q.id==="priorite" && !(r.problemes||[]).includes(v)) v = undefined;
    r[q.id] = v;
  }
  return r;
}
const vide = v => !v || !v.length;

function afficher(){
  const r = visibles(), [titre, qs] = SECTIONS[etat.s], dernier = etat.s===SECTIONS.length-1;
  const restantes = tout.filter(q => q.id in r && !q.f && vide(r[q.id])).length;
  $("etape").textContent = `Partie ${etat.s+1} sur ${SECTIONS.length} : ${titre}. Environ ${restantes} questions restantes.`;
  $("barre").max = SECTIONS.length; $("barre").value = etat.s;
  $("q").innerHTML = qs.filter(q => q.id in r).map(q => {
    const c = typeof q.c==="function" ? q.c(r) : q.c, v = r[q.id];
    return `<fieldset id="f-${q.id}"><legend>${q.t}${q.f?" (facultatif)":""}</legend><div>` +
      (q.aide ? `<p>${q.aide}</p>` : "") +
      (c ? c.map((o,i) => `<label><input type="${q.m?"checkbox":"radio"}" id="${q.id}-${i}" name="${q.id}" value="${o}" ${(q.m?(v||[]).includes(o):v===o)?"checked":""}> ${o}</label>`).join("")
         : `<textarea name="${q.id}" maxlength="500" aria-label="${q.t}">${echappe(v||"")}</textarea>`) +
      `<p class="erreur" role="alert"></p></div></fieldset>`;
  }).join("");
  $("accord-zone").hidden = !dernier; $("accord").checked = etat.accord;
  $("retour").hidden = etat.s===0;
  $("suite").textContent = dernier ? "Envoyer mes réponses" : "Suivant";
}

$("f").addEventListener("input", e => {
  const el = e.target;
  if(el.id==="accord"){ etat.accord = el.checked; return garder(); }
  const q = tout.find(q => q.id===el.name);
  if(!q) return;
  if(q.m){
    let v = etat.r[q.id] || [];
    if(!el.checked) v = v.filter(o => o!==el.value);
    else if(el.value===q.x) v = [q.x];
    else v = [...v.filter(o => o!==q.x), el.value];
    if(q.max && v.length>q.max){ el.checked = false; el.closest("fieldset").querySelector(".erreur").textContent = `Choisissez ${q.max} réponses au maximum.`; return; }
    etat.r[q.id] = v;
  } else etat.r[q.id] = el.value;
  garder();
  if(el.tagName!=="TEXTAREA"){ afficher(); $(el.id)?.focus({preventScroll:true}); }
});

function aller(n){ etat.s = n; garder(); $("msg").textContent = ""; afficher(); scrollTo(0,0); }
$("retour").onclick = () => aller(etat.s-1);

$("f").addEventListener("submit", async e => {
  e.preventDefault();
  const r = visibles();
  const manquantes = SECTIONS[etat.s][1].filter(q => q.id in r && !q.f && vide(r[q.id]));
  if(manquantes.length){
    manquantes.forEach(q => $("f-"+q.id).querySelector(".erreur").textContent = "Choisissez une réponse pour continuer.");
    $("f-"+manquantes[0].id).scrollIntoView({block:"center"});
    return;
  }
  if(etat.s < SECTIONS.length-1) return aller(etat.s+1);
  const oubli = SECTIONS.findIndex(s => s[1].some(q => q.id in r && !q.f && vide(r[q.id])));
  if(oubli>=0) return aller(oubli);
  if(!etat.accord){ $("msg").textContent = "Cochez la case d’accord pour envoyer."; return; }
  if(!SUPABASE_URL.startsWith("https://")){ $("msg").textContent = "Le site n’est pas encore relié à la base de données."; return; }
  $("suite").disabled = true; $("msg").textContent = "Envoi en cours…";
  try{
    const reponses = Object.fromEntries(tout.map(q => [q.id, q.id in r ? (r[q.id] ?? "") : "Non concerné"]));
    const {error} = await supabase.createClient(SUPABASE_URL,SUPABASE_KEY).from("reponses").insert({id:etat.id, version:2, mode, reponses});
    if(error && error.code!=="23505") throw error; // 23505 : déjà enregistrée
    try{ localStorage.removeItem(CLE); }catch(e){}
    $("f").innerHTML = "<h2>Réponses envoyées</h2><p>Merci pour votre participation !</p>" + (mode==="assiste" ? '<button type="button" onclick="location.reload()">Nouvelle réponse</button>' : "");
    $("barre").value = $("barre").max; $("etape").textContent = "";
  }catch(err){
    $("suite").disabled = false;
    $("msg").textContent = "L’envoi a échoué. Vos réponses sont conservées : vérifiez la connexion puis réessayez.";
  }
});
afficher();