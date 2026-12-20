const hasProof=r=>!!(r.composition&&r.source_composition)
$('proof').onchange=()=>{period();render()}
$('scope').textContent='Index non exhaustif · '+data.filter(hasProof).length+' fiches avec composition au moins partielle et lien source sur '+data.length+'. '+data.filter(r=>r.crops.length).length+' citent une culture, dont '+data.filter(r=>r.times.length).length+' avec stade associé. Les sources externes peuvent changer ou devenir indisponibles.'
const option=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>', opts=(items,all)=>option('',all)+items.map(n=>option(n,n)).join('')
const facetsBIM={developer:['Toutes les marques',r=>r.originator],origin:['Tous les pays',r=>r.ev.country],channel:['Tous les circuits',r=>r.channel],science:['Toutes les familles',r=>r.science],action:['Toutes les fonctions',r=>r.ev.action]}
const extraBIM=['market',...Object.keys(facetsBIM)]
$('market').innerHTML=opts(statusBIM,'Maroc • hors veille internationale')+option('all','Tous les marchés')
for(const [id,[title,get]] of Object.entries(facetsBIM)){
 const values=id==='science'?familiesBIM:unique(data.map(get).filter(Boolean))
 $(id).innerHTML=option('',title)+values.map(x=>{const count=data.filter(r=>[get(r)].flat().includes(x)).length;return option(x,x+' · '+count)}).join('')
}
for(const id of extraBIM)$(id).onchange=()=>{period();render()}
function acceptsBIM(r){
 const m=$('market').value
 return (m==='all'||(m?r.presence===m:r.presence!==statusBIM[2]))&&Object.entries(facetsBIM).every(([id,[,get]])=>!$(id).value||[get(r)].flat().includes($(id).value))
}
function evidencePanel(r){
 const a=r.ev
 const fields={'Fabricant original':a.maker,'Marque / développeur':r.originator,'Groupe cité':a.group,'Pays de l’acteur':a.candidate?'':a.country,'Offre locale':a.market,'Famille documentée':r.science.join(' · '),'Composant de référence':a.sub,'Fonction déclarée':a.action,'Procédé / présentation':a.process,'Contrôle de la source V2':(a.market||a.official)?'20/12/2026':'','Preuve de marché':a.market?'Offre nominative • stock et disponibilité à reconfirmer':'','Dose locale, pH, densité, compatibilité et précautions vérifiés en V2':''}
 const near=data.filter(x=>x!==r&&x.science.some(t=>r.science.includes(t))).slice(0,6)
 return '<h3>'+esc(r.presence)+'</h3><details><summary>Traçabilité et données techniques</summary>'+Object.entries(fields).map(([k,v])=>'<p><b>'+k+'</b> · '+esc(v||'Non documentée')+'</p>').join('')+'</details>'+(near.length?'<p>Famille commune, sans équivalence agronomique</p>'+near.map(x=>'<button data-i="'+x.i+'">'+esc(x.nom)+(x.presence===statusBIM[2]?' · international':'')+'</button>').join(' '):'')
}
$('meta').textContent=data.length.toLocaleString('fr-FR')+' références  ·  '+orgNames.length+' acteurs cités'
$('limits').textContent=data.filter(r=>r.crops.length).length+' fiches avec culture citée, dont '+data.filter(r=>r.times.length).length+' avec stade associé. Les fiches incomplètes restent accessibles par référence.'
$('crop').innerHTML=opts(cropNames.filter(c=>data.some(r=>r.crops.includes(c))),'Toutes les cultures')
$('firm').innerHTML=opts(orgNames,'Toutes les entreprises')
const category=r=>({"Extraits d'algues":"Extraits d’algues","Correcteurs":"Correcteurs de carences","Amendements organiques":"Amendements organiques et sols"}[r.categorie]||r.categorie)
$('cat').innerHTML=opts(unique(data.map(category)),'Toutes les catégories')
let family='',ion='',directory=false,limit=24,rows=[],items=[],fromOrg=false
const val=id=>$(id).value,sw=(id,b)=>$(id).setAttribute('aria-pressed',String(b)),anchor=()=>$('head').scrollIntoView({block:'start'})
function period(){
 let c=val('crop'),s=val('stage')
 $('stage').innerHTML=option('','Tous les stades')+Object.entries(stages).map(([k,n])=>{
 let cnt=data.filter(r=>acceptsBIM(r)&&(!$('proof').checked||hasProof(r))&&r.use.some(x=>(!c||x[0]===c)&&x[1].includes(k))).length
 return cnt?option(k,n+' · '+cnt):''
 }).join('')
 if([...$('stage').options].some(o=>o.value===s))$('stage').value=s
 $('stage').disabled=$('stage').options.length<2
 if($('stage').disabled)$('stage').options[0].textContent='Stade non renseigné'
}
function reset(){$('proof').checked=false;fav=false;
 for(let k of ['q','crop','firm','cat','stage',...extraBIM])$(k).value=''
 $('mode').value='all';family=ion='';limit=24;fromOrg=false;period()
}
function strictSearch(q,mode){
 const z=key(q)
 if(!z)return null
 if(['all','ref'].includes(mode)&&data.some(r=>r.ref.includes(z)))return r=>r.ref.includes(z)
 if(['all','firm'].includes(mode)){
  let a=orgNames.find(n=>key(n)===z||({'CMGP-CAS':['cas','cmgp'],'UPL Maroc':['upl','epl'],'Syngenta Maroc':['syngenta'],'AST – Agro Spray Technic':['ast'],'SAPHYTO':['safito']}[n]||[]).includes(z))
  if(a)return r=>r.org.includes(a)||key(r.originator)===z||key(r.channel)===z
 }
 if(mode==='all'||mode==='crop'){
  const c=cropNames.find(c=>[key(c),key(c)+'s'].includes(z))||({myrtillier:'Myrtille',fraise:'Fraisier',framboise:'Framboisier',raisin:'Vigne',olive:'Olivier',citrus:'Agrumes',blueberry:'Myrtille'})[z]
  if(c)return r=>r.crops.includes(c)
 }
 if(mode!=='all')return null
 const sym=Object.keys(ions).find(k=>[key(k),key(ions[k]),'carence'+key(ions[k]),'carenceen'+key(ions[k])].includes(z))
 if(sym)return r=>r.ion===sym
 const fam=Object.keys(families).find(k=>key(families[k])===z)||({algue:'alg',enracineur:'root',enracineurs:'root',acideshumiques:'hum',acidesfulviques:'hum'})[z]
 if(fam)return r=>r.fams.includes(fam)
 const stage=Object.keys(stages).find(k=>key(stages[k])===z)||({plantation:'p',debourrement:'d',reprise:'e'})[z]
 if(stage)return r=>r.use.some(([c,s])=>(!val('crop')||val('crop')===c)&&s.includes(stage))
 for(let c of cropNames)for(let [i,n] of Object.entries(stages))if([key(c+n),key(n+c)].includes(z))return r=>r.use.some(x=>x[0]===c&&x[1].includes(i))
 return null
}

function score(r,query,mode){
 if(!query)return 1
 const term=key(query),words=clean(query).split(' ')
 if(!term)return 0
 if(mode==='ref'||mode==='all'){
 if(r.ref.includes(term))return 10
 if(r.ref.some(t=>t.startsWith(term)))return 8
 if(r.ref.some(t=>t.includes(term)))return 6
 if(mode==='ref')return 0
 }
 if(mode==='firm')return r.firm.includes(term)?5:0
 if(mode==='crop')return key(r.crop).includes(term)?5:0
 if(mode==='comp')return r.comp.includes(term)?5:0
 if(r.firm.includes(term))return 5
 if(r.comp.includes(term))return 4
 return words.every(w=>r.search.includes(w)||r.firm.includes(w)||r.comp.includes(w))?2:0
}
function chips(id,set,chosen,base,test){
 $(id).innerHTML=Object.entries(set).map(([k,n])=>{
 let count=base.filter(r=>test(r,k)).length
 if(id==='families')return '<button class="folder" data-k="'+k+'" aria-pressed="'+(chosen===k)+'" '+(!count&&chosen!==k?'disabled':'')+'><span class="square">'+icon(k)+'</span><span>'+count+' réf.</span><strong>'+n+'</strong></button>'
 return '<button data-k="'+k+'" aria-pressed="'+(chosen===k)+'" '+(!count&&chosen!==k?'disabled':'')+'>'+(chosen===k?'✓ ':'')+(id==='ions'&&k!=='Mix'?'<b>'+k+'</b>':'')+n+'<span>'+count+'</span></button>'
 }).join('')
}
function render(){
 limit=24
 const c=val('crop'),s=val('stage'),a=val('firm'),cat=val('cat'),q=val('q').trim(),mode=val('mode')
 const strict=strictSearch(q,mode)
 const base=data.filter(r=>acceptsBIM(r)&&(!$('proof').checked||hasProof(r))&&(!fav||saved.has(r.produit_id))&&(!a||r.org.includes(a))&&(!cat||(cat==='Extraits d’algues'?r.fams.includes('alg'):cat===category(r)))&&(!(c||s)||r.use.some(x=>(!c||x[0]===c)&&(!s||x[1].includes(s))))&&(r.rank=strict?Number(strict(r)):score(r,q,mode)))
 const isF=r=>!family||r.fams.includes(family),isI=r=>!ion||r.ion===ion
 chips('families',families,family,base.filter(isI),(r,k)=>r.fams.includes(k))
 chips('ions',ions,ion,base.filter(isF),(r,k)=>r.ion===k)
 rows=base.filter(r=>isF(r)&&isI(r)).sort((a,b)=>Number(b.presence===statusBIM[0])-Number(a.presence===statusBIM[0])||b.rank-a.rank||Number(a.hint)-Number(b.hint)||coll(a.nom,b.nom))
 $('balance').textContent=rows.filter(r=>r.presence===statusBIM[0]).length+' offres marocaines confirmées sur '+rows.length+' résultats. Confirmation commerciale uniquement. Les catégories héritées restent à qualifier. Pour les gammes étrangères, choisissez INTERNATIONAL.'
 let groups=new Map()
 if(directory){
 for(let r of rows)for(let n of r.org){if(a&&a!==n)continue;if(!groups.has(n))groups.set(n,[]);groups.get(n).push(r)}
 let names=[...groups.keys()].sort(coll),direct=names.filter(n=>orgText(n).includes(key(q)))
 if(direct.length&&['all','firm'].includes(mode))names=direct
 items=names.map(n=>[n,groups.get(n)])
 }else items=rows
 $('jump').textContent='Voir '+items.length+' '+(directory?'entreprise':'référence')+(items.length===1?'':'s')+' ↓'
 sw('companies',directory);sw('products',!directory)
 $('back').hidden=!fromOrg||directory
 $('active').innerHTML=Object.entries({crop:c,stage:stages[s],firm:a,cat,family:families[family],ion:ions[ion]}).filter(x=>x[1]).map(([k,n])=>'<button data-remove="'+k+'">'+esc(n)+' ×</button>').join('')
 $('count').textContent=(fav?'Favoris · ':'')+(!directory&&a?a+' · ':'')+items.length+' '+(directory?'entreprise':'référence')+(items.length===1?'':'s')
 draw()
}
const tags=r=>'<div class="tags">'+[...r.fams.map(k=>families[k]),r.elements.length?(r.elements.length>1?'Mix · ':'')+r.elements.join(' + ')+(r.hint?' ?':''):''].filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'
function draw(){
 const c=val('crop'),s=val('stage')
 $('list').innerHTML=items.slice(0,directory||val('firm')?items.length:limit).map(it=>{
 if(directory){let [n,rr]=it;return '<button class="card org" data-firm="'+esc(n)+'"><div class="line">'+logo(n)+rr.length+' réf.<span class="arrow">↗</span></div><strong>'+esc(n)+'</strong><small>'+esc(rr.slice(0,4).map(r=>r.nom).join(' · '))+(rr.length>4?' …':'')+'</small><span class="end">Voir les références →</span></button>'}
 let r=it,x=r.use.find(v=>(!c||v[0]===c)&&(!s||v[1].includes(s)))
 return '<article><button class="card" data-i="'+r.i+'"><div class="line">'+logo(r.org[0])+esc(r.acteurs||'Origine à confirmer')+'<span class="arrow">↗</span></div><strong>'+esc(r.nom)+'</strong><small>'+esc(r.presence)+'</small><small>'+esc(r.categorie)+(key(r.nom)==='molymax'?' · '+esc(r.forme):'')+'</small><small class="review">'+(r.alerte?'À vérifier':!r.composition?'Composition non renseignée':'')+'</small>'+tags(r)+(x&&(c||s)?'<div class="tags"><span class="stage">'+esc(x[0])+' · '+(s?stages[s]:[...x[1]].map(k=>stages[k]).join(', ')||'Stade non précisé')+'</span></div>':'')+(r.hint?'<small>Élément indiqué par le nom, à vérifier</small>':'')+'<span class="end">'+esc(r.produit_id)+'</span></button>'+actions(r)+'</article>'
 }).join('')||( fav&&!saved.size?'<div class="empty">Gardez vos produits ici avec le bouton ♡. Les favoris restent dans ce navigateur. <button data-reset="1">Explorer les produits</button></div>':'<div class="empty"><strong>Aucune correspondance documentée</strong><p>'+(c||s?'Les fiches sans culture ou stade précis sont exclues de ce filtre. ':'')+'Essayez une autre sélection ou recherchez la référence seule.</p>'+(s?'<button data-remove="stage">Retirer le stade</button>':'')+(c?'<button data-remove="crop">Retirer la culture</button>':'')+'<button data-reset="1">Tout effacer</button></div>')
 update();$('more').hidden=directory||!!val('firm')||limit>=items.length
}
const link=(u,n)=>/^https?:\/\//i.test(u)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(n)+' ↗</a>':''
function show(r){
 let m=$('modal'),links=new Map();m.classList.remove('wide')
 for(let [n,u] of [['Référence Maroc',r.preuve_maroc],['Composition',r.source_composition],['Documents',r.guide],['Document PDF',r.pdf],...(r.pieces||[])])if(u&&!links.has(u))links.set(u,n)
 const use=r.use.slice().sort((a,b)=>Number(b[0]===val('crop'))-Number(a[0]===val('crop'))||coll(a[0],b[0]))
 m.innerHTML='<div class="line">'+esc(r.produit_id)+'<button data-close="1">Fermer ×</button></div><h2>'+esc(r.nom)+'</h2>'+evidencePanel(r)+tags(r)+(r.alerte?'<p class="audit">'+esc(r.alerte)+'</p>':'')+'<p>'+esc(r.categorie)+'</p>'+r.org.map(n=>'<button data-firm="'+esc(n)+'">'+esc(n)+' →</button>').join('')+actions(r)+'<h3>Culture et stade cités</h3>'+(use.map(([c,s,u])=>'<div class="row"><b>'+esc(c)+'</b>'+([...s].map(k=>stages[k]).join(' · ')||'Stade non précisé')+' '+link(u,'Source')+'</div>').join('')||'<p>Culture et stade non documentés.</p>')+(r.cultures?'<p class="muted">'+esc(r.cultures)+'</p>':'')+'<h3>Composition renseignée</h3><p>'+esc(r.composition||'Non documentée').replaceAll(' | ','<br>')+'</p>'+(r.hint?'<p>Classement provisoire d’après le nom commercial.</p>':'')+Object.entries({description:'Description',manufacturer:'Attribution initiale à vérifier',marque:'Marque citée',distributor:'Distribution',forme:'Formulation',conditionnement:'Format'}).filter(([k])=>r[k]).map(([k,n])=>'<h3>'+n+'</h3>'+esc(r[k])).join('')+'<h3>Documents</h3>'+[...links].map(([u,n])=>link(u,n)).join(' · ')+'<p class="muted">Vérifiez les conditions et la période exacte dans la fiche d’origine.</p>'
 if(!m.open)m.showModal();m.scrollTop=0;update()
}
function org(n){reset();$('market').value='all';directory=false;fromOrg=true;$('firm').value=n;render();anchor()}
$('companies').onclick=$('back').onclick=()=>{reset();directory=true;render()}
$('products').onclick=()=>{directory=false;render()}
$('clear').onclick=()=>{reset();render()}
$('jump').onclick=anchor; $('q').oninput=render
for(const id of ['stage','firm','cat','mode','crop'])$(id).onchange=()=>{if(id==='cat'&&val('cat')==='Extraits d’algues'){$('cat').value='';family='alg'}if(id==='crop'){const old=val('stage');period();if(old&&!val('stage'))$('stage').options[0].textContent='Stade précédent non cité'};if(id==='firm')directory=false;render()}
$('q').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();anchor()}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const x=b.dataset
 if(x.close||x.firm)$('modal').close()
 if(x.firm)return org(x.firm)
 if(x.i!==undefined)return show(data[+x.i])
 if(x.reset){reset();render();return}
 if(x.remove){if(x.remove==='family')family='';else if(x.remove==='ion')ion='';else $(x.remove).value='';if(x.remove==='crop')period();if(x.remove==='firm')fromOrg=false;render()}
 if(x.k){if(b.parentElement.id==='ions')ion=ion===x.k?'':x.k;else family=family===x.k?'':x.k;render()}
})
$('more').onclick=()=>{limit+=36;draw()}

function readSet(name){try{return new Set(JSON.parse(localStorage.getItem('bio8-'+name)||'[]').filter(id=>data.some(r=>r.produit_id===id)))}catch{return new Set()}}
const saved=readSet('saved'),cmp=readSet('cmp')
let fav=false,timer
function notice(t){$('notice').textContent=t;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,3200)}
function update(){
 $('ns').textContent=saved.size;$('nc').textContent=cmp.size;sw('saved',fav)
 for(let b of document.querySelectorAll('[data-save],[data-compare]')){
  let save=b.hasAttribute('data-save'),on=(save?saved:cmp).has(b.dataset.save||b.dataset.compare)
  b.setAttribute('aria-pressed',String(on));b.textContent=save?(on?'♥':'♡'):(on?'✓ Sélectionné':'+ Comparer')
 }
}
function actions(r){
 return '<div class="actions"><button data-save="'+esc(r.produit_id)+'" aria-label="Favori '+esc(r.nom)+'">♡</button><button data-compare="'+esc(r.produit_id)+'">+ Comparer</button></div>'
}
function compare(){
 let rs=Array.from(cmp,id=>data.find(r=>r.produit_id===id)),m=$('modal')
 let fields=[['Marché',r=>r.presence],['Famille documentée',r=>r.science.join(', ')],['Fonction',r=>r.ev.action||'Non documentée'],['Entreprise',r=>r.acteurs],['Catégorie',category],['Composition',r=>r.composition],['Éléments',r=>r.elements.join(' + ')+(r.hint?' (à vérifier)':'')],['Familles',r=>r.fams.map(k=>families[k]).join(', ')],['Cultures citées',r=>r.crops.join(', ')],['Stades par culture',r=>r.use.filter(x=>x[1]).map(x=>x[0]+' — '+[...x[1]].map(k=>stages[k]).join(', ')).join(' / ')],['Forme',r=>r.forme],['Conditionnement',r=>r.conditionnement],['À vérifier',r=>r.alerte]]
 m.classList.add('wide')
 m.innerHTML='<div class="line"><h2>Comparatif</h2><button data-close="1">Fermer ×</button></div><p>Choisissez jusqu’à 3 fiches avec « + Comparer ». Une proximité de composition ne garantit pas une équivalence agronomique. Les teneurs peuvent être exprimées dans des unités différentes.</p>'+(rs.length?'<label><input id="diff" type="checkbox"> Différences uniquement</label><div class="scroller"><table><thead><tr><th>Critère</th>'+rs.map(r=>'<th>'+esc(r.nom)+'<br><button data-drop="'+r.produit_id+'">Retirer ×</button></th>').join('')+'</tr></thead><tbody>'+fields.map(([n,f])=>'<tr class="'+(rs.length>1&&new Set(rs.map(f)).size===1?'same':'')+'"><th>'+n+'</th>'+rs.map(r=>'<td>'+esc(f(r)||'Non renseigné')+'</td>').join('')+'</tr>').join('')+'<tr><th>Sources</th>'+rs.map(r=>'<td>'+link(r.preuve_maroc,'Catalogue')+link(r.source_composition,'Composition')+'</td>').join('')+'</tr></tbody></table></div>':'<p class="empty">Aucune fiche sélectionnée.</p>')
 if(!m.open)m.showModal();m.scrollTop=0
}
$('modal').onclose=()=>$('modal').classList.remove('wide')
$('saved').onclick=()=>{let next=!fav;reset();directory=false;fav=next;$('market').value='all';render();anchor()}
$('openCmp').onclick=compare
$('go').onclick=anchor
document.addEventListener('click',ev=>{
 let b=ev.target.closest('button');if(!b)return
 let {save,compare:pick,drop}=b.dataset,id=save||pick||drop;if(!id)return
 let set=save?saved:cmp
 if(set.has(id))set.delete(id)
 else if(!save&&set.size>=3){compare();return}
 else set.add(id)
 try{localStorage.setItem('bio8-'+(save?'saved':'cmp'),JSON.stringify([...set]))}catch{notice('Enregistrement limité à cette page')}
 if(drop)compare()
 if(save&&fav)render()
 update()
})

period();render()
