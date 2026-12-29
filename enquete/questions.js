// id, t: question, c: choix (absent = texte libre), m: plusieurs choix, x: choix exclusif,
// max: limite, f: facultative, aide: explication, si: condition d'affichage
const L = s => s.split("|");
const OPMN = L("Oui|Peut-être|Non|Je ne sais pas");
const prive = r => ["Oui","Peut-être"].includes(r.int_prive);
const SECTIONS = [
["Vous",[
 {id:"quartier",t:"Dans quel quartier habitez-vous ?",c:L("Messassi|Autre quartier de Yaoundé 1er|Autre quartier de Yaoundé|Autre ville")},
 {id:"profil",t:"À quel titre répondez-vous ?",c:L("Ménage|Commerce ou entreprise|Collecte ou pré-collecte|Autre")}]],
["La situation actuelle",[
 {id:"acces",t:"Un camion de collecte arrive-t-il près de chez vous ?",c:L("Oui|Difficilement|Non|Je ne sais pas")},
 {id:"distance",t:"À quelle distance se trouve le bac le plus proche ?",c:L("Moins de 100 m|100 à 500 m|Plus de 500 m|Aucun bac à proximité|Je ne sais pas")},
 {id:"frequence",t:"Ces 30 derniers jours, à quelle fréquence les ordures du point de collecte le plus proche ont-elles été enlevées ?",c:L("Tous les jours|Plusieurs fois par semaine|Environ une fois par semaine|Moins souvent|Jamais|Je ne sais pas")},
 {id:"horaires",t:"Connaissez-vous les horaires de passage du camion ?",c:L("Oui|À peu près|Non|Il n’y a pas de passage")},
 {id:"debordement",t:"Ces 30 derniers jours, le bac le plus proche a-t-il débordé ?",c:L("Jamais|Parfois|Souvent|Je ne sais pas"),si:r=>r.distance && !["Aucun bac à proximité","Je ne sais pas"].includes(r.distance)},
 {id:"evacuation",t:"Que faites-vous surtout de vos ordures ?",c:L("Je les dépose au bac|Elles sont ramassées à domicile|Je les brûle ou les enterre|Je les laisse dans un espace libre ou une rigole|Autre")},
 {id:"precollecte",t:"Quelqu’un vient-il chercher les ordures dans votre ruelle ?",c:L("Oui, régulièrement|Parfois|Non|Je ne sais pas")}]],
["Les difficultés",[
 {id:"problemes",t:"Quelles difficultés les déchets vous causent-ils ?",m:true,x:"Aucune",c:L("Santé : mauvaises odeurs|Santé : moustiques ou rats|Santé : maladies|Environnement : fumée de brûlage|Environnement : eau ou sol pollués|Infrastructure : rigoles bouchées|Infrastructure : passage encombré|Autre|Aucune")},
 {id:"priorite",t:"Laquelle faut-il régler en premier ?",c:r=>r.problemes,si:r=>(r.problemes||[]).length>1},
 {id:"depots",t:"Ces 30 derniers jours, avez-vous vu des ordures jetées hors des endroits prévus ?",c:L("Oui|Non|Je ne sais pas")}]],
["Le signalement",[
 {id:"besoin",t:"Ces 30 derniers jours, avez-vous voulu signaler un problème de déchets ?",c:L("Oui, et je l’ai signalé|Oui, mais je n’ai pas pu|Non")},
 {id:"moyen",t:"Quel moyen préféreriez-vous pour signaler un problème ?",c:L("Appel|SMS|WhatsApp|Application|Une personne relais|Aucun")},
 {id:"telephone",t:"Quel téléphone utilisez-vous ?",c:L("Smartphone|Téléphone simple|Aucun")},
 {id:"internet",t:"Avez-vous accès à Internet sur ce téléphone ?",c:L("Tous les jours|Parfois|Jamais"),si:r=>r.telephone && r.telephone!=="Aucun"},
 {id:"photo",t:"Joindriez-vous une photo à un signalement ?",c:L("Oui|Peut-être|Non"),si:r=>r.telephone==="Smartphone"}]],
["La pré-collecte",[
 {id:"emploi",t:"Sous quelle forme feriez-vous ce travail ?",aide:"Un pré-collecteur transporte les ordures des ruelles jusqu’au bac. La phase pilote n’est pas rémunérée.",m:true,x:"Aucune de ces formes",c:L("Volontariat|Stage|Activité rémunérée|Aucune de ces formes")}]],
["Les solutions intelligentes",[
 {id:"connaissance",t:"Connaissiez-vous ce principe ?",aide:"Un capteur placé dans un bac signale qu’il est presque plein.",c:L("Oui|Vaguement|Non")},
 {id:"int_collectif",t:"Des bacs collectifs à capteurs vous intéresseraient-ils ?",c:OPMN},
 {id:"int_prive",t:"Une poubelle privée à capteur vous intéresserait-elle ?",c:OPMN},
 {id:"usage",t:"Pour quel usage ?",c:L("Domestique|Commercial|Professionnel|Partagé"),si:prive},
 {id:"freq_voulue",t:"Quelle fréquence de collecte souhaiteriez-vous ?",c:L("Tous les jours|Plusieurs fois par semaine|Une fois par semaine|Quand la poubelle est pleine|Je ne sais pas"),si:prive},
 {id:"paiement",t:"Combien paieriez-vous par mois pour le capteur et la collecte ?",c:L("Rien|Moins de 1 000 FCFA|1 000 à 2 000 FCFA|2 001 à 5 000 FCFA|Plus de 5 000 FCFA|Je ne sais pas"),si:prive},
 {id:"inquietudes",t:"Quelles seraient vos inquiétudes ? (3 au maximum)",m:true,max:3,x:"Aucune",c:L("Coût|Pannes|Entretien|Réseau|Énergie|Vol ou dégradation|Données personnelles|Absence de collecteur|Autre|Aucune")},
 {id:"suggestion",t:"Vos suggestions",aide:"N’écrivez ni nom ni numéro de téléphone.",f:true}]]
];