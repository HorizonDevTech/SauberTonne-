const zone = document.getElementById("q");
const barre = document.getElementById("barre");
barre.max = Q.filter(q=>q[2]).length;
Q.forEach(([id,titre,choix,multi],i)=>{
  const fs = document.createElement("fieldset");
  fs.innerHTML = `<legend>${i+1}. ${titre}</legend>` + (choix
    ? choix.map(c=>`<label><input type="${multi?"checkbox":"radio"}" name="${id}" value="${c}" ${multi?"":"required"}> ${c}</label>`).join("")
    : `<textarea name="${id}" maxlength="500" aria-label="${titre}"></textarea>`);
  zone.append(fs);
});

const f = document.getElementById("f"), msg = document.getElementById("msg");
// "Aucun" exclut les autres problèmes
f.addEventListener("change",e=>{
  if(e.target.name==="problemes" && e.target.checked)
    f.querySelectorAll('[name="problemes"]').forEach(b=>{ if(b!==e.target && (b.value==="Aucun"||e.target.value==="Aucun")) b.checked=false; });
  const d = new FormData(f);
  barre.value = Q.filter(q=>q[2]).filter(q=>d.get(q[0])).length;
});

f.addEventListener("submit",async e=>{
  e.preventDefault();
  const d = new FormData(f);
  const r = Object.fromEntries(Q.map(([id,,,multi])=>[id, multi ? d.getAll(id) : (d.get(id)||"")]));
  if(!r.problemes.length){ msg.textContent="Choisissez au moins une réponse à la question 10."; return; }
  if(!SUPABASE_URL.startsWith("https://")){ msg.textContent="Le site n’est pas encore relié à la base de données."; return; }
  const bouton = f.querySelector("button");
  bouton.disabled = true; msg.textContent = "Envoi en cours…";
  try{
    const {error} = await supabase.createClient(SUPABASE_URL,SUPABASE_KEY).from("reponses").insert({reponses:r});
    if(error) throw error;
    f.innerHTML = "<p id='msg'>Réponses envoyées. Merci pour votre participation !</p>";
    barre.value = barre.max;
  }catch(err){
    bouton.disabled = false;
    msg.textContent = "L’envoi a échoué. Vérifiez votre connexion puis réessayez.";
  }
});
