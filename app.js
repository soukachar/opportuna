const statuses=['À postuler','Envoyée','Réponse reçue','Entretien','En cours','Refusée','Terminée','Acceptée'], priorities=['Haute','Moyenne','Basse'],types=['Stage','Freelance']
function day(n=0){let d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')}
function fmt(s){return s?new Date(s+'T12:00').toLocaleDateString('fr',{day:'numeric',month:'short',year:'numeric'}):'—'}
const templates=[{title:'Candidature spontanée en stage',body:'Bonjour [Nom],\n\nJe recherche un stage à distance en développement web. J’ai réalisé une application de gestion de rendez-vous avec Spring Boot et Angular. Votre travail sur [projet] m’intéresse particulièrement. Acceptez-vous des stagiaires à distance ?\n\nMon portfolio : [lien]\nBien cordialement,\nSoukaina'},{title:'Proposition freelance',body:'Bonjour [Nom],\n\nPour votre projet [projet], je vous propose [livrables] avec [technologie]. Je prévois un délai de [durée] pour un budget de [montant]. Seriez-vous disponible pour préciser vos priorités ?\n\nBien cordialement,\nSoukaina'},{title:'Relance après candidature',body:'Bonjour [Nom],\n\nJe reviens vers vous au sujet de ma candidature du [date] pour [poste]. Avez-vous eu le temps de l’étudier ? Je reste disponible pour un échange.\n\nBien cordialement,\nSoukaina'}]
function examples(){return [
['Développeuse Full Stack','Capgemini','LinkedIn','Java, Angular',1,0,0,0],
['Site vitrine sur mesure','Studio Nova','Malt','WordPress',2,1,1,1],
['Développeuse Backend','Orange','Indeed','Spring Boot',3,0,0,2],
['Boutique e-commerce','Maison Nacre','Freelancer.ma','WooCommerce',4,1,0,8],
['Développeuse Frontend','Sopra Steria','LinkedIn','React',1,0,1,-1],
['Application de gestion','Atlas Digital','Upwork','Laravel',5,1,2,null],
['Stage développement web','DXC Technology','Indeed','Java',1,0,1,4],
['Refonte de site','Pixel Studio','Malt','WordPress',4,1,1,null],
['Intégration web','Weblab','Upwork','HTML, CSS',5,1,2,null],
['Développement mobile','Inwi','LinkedIn','Angular',1,0,0,0],
['Portail client','Nexa','Malt','React',1,1,1,6],
['Stage Java','CGI','Indeed','Java',1,0,1,7]
].map(([title,company,platform,tech,s,t,p,f],i)=>({title,company,platform,tech,status:statuses[s],type:types[t],priority:priorities[p],follow:f===null?'':day(f),date:day(-[1,2,3,5,7,8,9,12,13,15,18,21][i]),amount:t?'6500 MAD':''}))}
const colors=['#1579ce','#702ac1','#ff7400','#1c344c','#e84430','#148479']
const split=(s='')=>s.split(',').map(x=>x.trim()).filter(Boolean)
const $=s=>document.querySelector(s),I=icons,h=(x='')=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let data,rev,page=0,tab=0,filters={},expanded=false,metric=-1,busy=false
const active=r=>r.follow&&!['Refusée','Terminée'].includes(r.status),due=r=>active(r)&&r.follow<=day()
const tests=[r=>r.status!==statuses[0],r=>statuses.indexOf(r.status)>=2,r=>r.status==='Refusée',r=>r.type==='Freelance'&&r.status==='En cours']
const metrics=['Candidatures envoyées','Réponses reçues','Refus','Missions en cours']
async function read(){
try{let result=await (await fetch('/api/data',{cache:'no-store'})).json()
if(busy||$('dialog').open||result.rev===rev)return
data=result.data?JSON.parse(result.data):{demo:true,rows:examples(),templates}
rev=result.rev;render()
}catch(err){console.error(err);if(!data)$('main').textContent='Chargement impossible. Actualisez la page.'}}
async function save(next){
if(busy)return
busy=true
try{let r=await fetch('/api/data',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data:next})})
if(!r.ok)throw Error(r.status===409?'Modifications sur un autre appareil. Actualisez avant de réessayer.':'Enregistrement impossible.')
data=next;rev++;$('dialog').close();go(page===2?2:0)
}catch(e){alert(e.message)}finally{busy=false}}
function go(n){page=n;tab=0;filters={};expanded=false;metric=-1;render()}
function select(k,label,opts,val=''){return `<span class="select"><select name="${k}" aria-label="${label}">${opts.map(v=>`<option value="${h(v)}" ${v===val?'selected':''}>${h(v||label)}</option>`).join('')}</select>${I.ChevronDown}</span>`}
function render(){
let rows=data.rows,count=rows.filter(due).length
$('nav').innerHTML=`<strong><i>${I.Layers}</i>Opportuna</strong><section>${['Tableau de bord','Relances','Modèles'].map((name,i)=>`<button class="${page===i?'current':''}" onclick="go(${i})">${[I.LayoutDashboard,I.Bell,I.Files][i]}${name}${i===1&&count?'<b>'+count+'</b>':''}</button>`).join('')}</section><span class="avatar" title="Soukaina Charkani">SC</span>`
$('main').innerHTML=`<div class="heading"><div><h1>${['Tableau de bord','Mes relances','Mes modèles'][page]}</h1><span class="muted">${I.CalendarDays}${new Date().toLocaleDateString('fr',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></div><button class="primary" onclick="edit()">${I.Plus}${page===2?'Nouveau modèle':'Ajouter une opportunité'}</button></div>`
if(page===2){$('main').innerHTML+=`<div class="models">${data.templates.map((t,i)=>`<article><h2>${h(t.title)}</h2><p>${h(t.body)}</p><button onclick="edit(${i})">Modifier</button> <button onclick="copyText(${i},this)">${I.Copy}Copier</button></article>`).join('')||'Créez votre premier modèle.'}</div>`;return}
if(!page)$('main').innerHTML+='<div class="stats">'+metrics.map((name,i)=>{
let arr=rows.filter(tests[i]),points=Array.from({length:22},(_,j)=>100*j/21+','+(38-34*arr.filter(r=>r.date&&r.date<=day(j-21)).length/Math.max(1,arr.length))).join(' ')
return `<button class="stat c${i} ${metric===i?'chosen':''}" onclick="metric=metric===${i}?-1:${i};render()"><span><i>${[I.Send,I.MessageCircle,I.CircleX,I.BriefcaseBusiness][i]}</i>${name}</span><strong>${arr.length}</strong><svg class="chart" viewBox="0 0 100 42"><title>Cumul par date de candidature sur 22 jours</title><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon points="0,42 ${points} 100,42" fill="url(#g${i})"/><polyline points="${points}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" fill="none"/></svg></button>`}).join('')+'</div>'
$('main').innerHTML+=`<article><div class="bar"><h2>${page?'Suivis planifiés':'Mes opportunités'} <small></small></h2>${data.demo?'<button class="demo" onclick="save({...data,rows:[],demo:false})">Masquer les exemples '+I.X+'</button>':''}</div>
<div class="bar tools"><div class="tabs">${['Toutes','Stages','Freelance'].map((x,i)=>`<button class="${tab===i?'on':''}" onclick="tab=${i};render()">${x}</button>`).join('')}</div><label class="search">${I.Search}<input type="search" placeholder="Rechercher…" value="${h(filters.q)}" oninput="filters.q=this.value;list()"></label><button class="${expanded?'on':''}" onclick="expanded=!expanded;render()">${I.SlidersHorizontal}Filtres</button></div>
<div class="filters">${metric>=0?metrics[metric]:''}${expanded?Object.entries({status:['Statut',statuses],priority:['Priorité',priorities],tech:['Technologie',rows.flatMap(r=>split(r.tech))],platform:['Plateforme',rows.map(r=>r.platform)]}).map(([k,[label,values]])=>select(k,label,['',...new Set(values.filter(Boolean))],filters[k])).join(''):''}${expanded||metric>=0||Object.entries(filters).some(([k,v])=>k!=='q'&&v)?'<button onclick="go(page)">Réinitialiser</button>':''}</div>
<div class="row head">${['Opportunité','Type','Plateforme','Date d’envoi','Statut','Relance',''].map(x=>'<span>'+x+'</span>').join('')}</div><div id="records"></div></article>`
$('.filters').onchange=e=>{filters[e.target.name]=e.target.value;list()};list()}
function list(){
let matched=data.rows.map((r,i)=>({...r,i})).filter(r=>(!page||active(r))&&(!tab||r.type===types[tab-1])&&(metric<0||tests[metric](r))&&Object.entries(filters).every(([k,v])=>!v||(k==='q'?Object.values(r).join(' ').toLowerCase().includes(v.toLowerCase()):k==='tech'?split(r.tech).includes(v):r[k]===v)))
if(page)matched.sort((a,b)=>a.follow.localeCompare(b.follow))
$('small').textContent=matched.length
$('#records').innerHTML=matched.map(r=>`<div class="row record" onclick="edit(${r.i})"><div class="company"><i style="background:${data.demo?colors[r.i%6]:colors[r.company.length%6]}">${h(r.company[0]?.toUpperCase())}</i><div><strong>${h(r.title)}</strong><span>${h(r.company)}${r.link&&/^https?:\/\//i.test(r.link)?`<a href="${h(r.link)}" aria-label="Voir l’offre" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">${I.ExternalLink}</a>`:''}</span></div></div><span class="type ${r.type==='Stage'?'stage':''}">${h(r.type)}</span><span>${h(r.platform)||'—'}</span><span>${fmt(r.date)}</span><span class="badge s${statuses.indexOf(r.status)}">${h(r.status)}</span><span class="${due(r)?r.follow<day()?'late':'now':''}">${active(r)?I.Clock3+(r.follow===day()?'Aujourd’hui':r.follow<day()?'En retard':r.follow===day(1)?'Demain':fmt(r.follow).split(' ').slice(0,2).join(' ')):'—'}</span><button aria-label="Ouvrir ${h(r.title)}">${I.Ellipsis}</button></div>`).join('')||'<p class="empty">'+(data.rows.length?'Aucun résultat pour cette vue.':'Ajoutez une opportunité pour commencer.')+'</p>'}
async function copyText(i,b){try{await navigator.clipboard.writeText(data.templates[i].body);b.innerHTML=I.Check+'Copié';setTimeout(()=>b.innerHTML=I.Copy+'Copier',1800)}catch{edit(i);$('textarea').select()}}
function edit(i=-1){
const model=page===2,key=model?'templates':'rows',example=data.demo&&!model,dlg=$('dialog')
const item=data[key][i]||{date:day(),status:'Envoyée',priority:'Moyenne',type:tab===2?'Freelance':'Stage'}
let fields=model?[['title','Titre'],['body','Message']]:[['title','Opportunité'],['company','Entreprise ou client'],['type','Type',types],['platform','Plateforme'],['link','Lien','url'],['date','Date de candidature','date'],['status','Statut',statuses],['priority','Priorité',priorities],['follow','Date de relance','date'],['amount','Montant proposé (avec devise)'],['tech','Technologies (séparées par des virgules)'],['notes','Notes']]
dlg.innerHTML=`<form><div class="bar"><h2>${model?'Modèle de message':i<0?'Nouvelle opportunité':example?'Exemple à personnaliser':'Modifier l’opportunité'}</h2><button type="button" aria-label="Fermer" onclick="this.closest('dialog').close()">${I.X}</button></div>
${fields.map(([k,l,v])=>{let req=['title','company','body'].includes(k)
return `<label class="${model||['tech','notes'].includes(k)?'wide':''}">${l}${req?' *':''}${Array.isArray(v)?select(k,l,v,item[k]):['notes','body'].includes(k)?`<textarea name="${k}" rows="${model?10:3}" ${req?'required':''}>${h(item[k])}</textarea>`:`<input name="${k}" type="${v||'text'}" value="${h(item[k])}" ${req?'required pattern=".*\\S.*"':''} ${v==='url'?'placeholder="https://…" pattern="https?://.+"':''}>`}</label>`}).join('')}
${example?'<aside>Votre première fiche remplacera les exemples.</aside>':''}
<footer>${i>=0&&!example?'<button type="button" id="del">'+I.Trash2+'Supprimer</button>':''}<button class="primary">Enregistrer</button></footer></form>`
function update(remove){let list=example?[]:[...data[key]],obj=Object.fromEntries(new FormData($('form')))
if(remove)list.splice(i,1);else if(i<0||example)list.unshift(obj);else list[i]=obj
save({...data,[key]:list,demo:model?data.demo:false})}
$('form').onsubmit=e=>{e.preventDefault();update(false)}
if($('#del'))$('#del').onclick=()=>{if(confirm('Supprimer définitivement cette fiche ?'))update(true)}
dlg.showModal()}
window.addEventListener('focus',read);read()
