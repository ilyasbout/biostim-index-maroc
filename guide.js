const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const clean=s=>String(s||'').replace(/ستولار|ستولير|ستولر/g,'Stoller').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),key=s=>clean(s).replaceAll(' ','')
const stages={p:'Plantation / repiquage',e:'Levée et reprise',d:'Débourrement / réveil végétatif',c:'Croissance végétative',l:'Tallage',j:'Premier nœud',b:'Préfloraison',f:'Floraison',a:'Post-floraison',n:'Nouaison',t:'Développement du fruit',g:'Grossissement',u:'Tubérisation',v:'Véraison',m:'Maturation',r:'Avant récolte',h:'Après récolte'}
const families={alg:'Algues',root:'Enracinement',aa:'Acides aminés',hum:'Humiques et fulviques',stress:'Anti-stress',micro:'Micro-organismes',npk:'NPK',pdf:'Fiches PDF'}
const ions={Fe:'Fer',Zn:'Zinc',Mn:'Manganèse',B:'Bore',Ca:'Calcium',Mg:'Magnésium',Cu:'Cuivre',Mo:'Molybdène',Si:'Silicium',Mix:'Mélanges'}
const patterns={Fe:/\b(?:fer|fe|ferreux|ferrique|iron|hierro|fe2o3)\b/,Zn:/\b(?:zinc|zn|zno)\b/,Mn:/\b(?:manganese|mn|mno|manganeso)\b/,B:/\b(?:bore|boron|b|borique|boro|b2o3)\b/,Ca:/\b(?:calcium|ca|cao)\b/,Mg:/\b(?:magnesium|mg[o]|magnesie|magnesio|mg(?! [lk]))\b/,Cu:/\b(?:cuivre|cu|cuo|copper)\b/,Mo:/\b(?:molybdene|molybdenum|molybdate|mo)\b/,Si:/\b(?:silicium|sio2|silicique|silice|silicon)\b/}
const alternate={'Stoller':'stolar stoller europe ستولار','Cali Maroc':'calimaroc cali protectagri','Phyto Sidid':'phytosidid fitosidid','CMGP-CAS':'cas cmgp casa','UPL Maroc':'epl goemar npp','Syngenta Maroc':'valagro singenta','SAPHYTO':'safito','Groupe SAOAS':'sawas','Philea / Phileval':'philea phileval'}
const syn={'Multi-cultures':'multi cultures','Myrtille':'myrtillier blueberry myrtilles','Framboisier':'framboise raspberry','Fraisier':'fraise strawberry','Fruits rouges':'petits fruits berries','Vigne':'raisin raisin de table viticulture','Agrumes':'agrumes citrus','Pommier':'pomme pommier','Olivier':'olive olivier','Blé':'ble wheat','Maraîchage':'cultures maraicheres maraichage','Fruits à noyau':'fruits a noyaux','Arboriculture':'arbres fruitiers arboriculture fruitiere','Pêcher':'peche','Poirier':'poire'}
const coll=(a,b)=>a.localeCompare(b,'fr',{numeric:true}),unique=a=>[...new Set(a.filter(Boolean))].sort(coll)
const orgNames=unique(data.flatMap(r=>r.acteurs.split(' · '))),orgText=n=>key(n+' '+(alternate[n]||''))
const cropNames=unique([...Object.keys(syn),...data.flatMap(r=>(r.uses||[]).map(x=>x[0])),...'Riz,Blé,Orge,Céréales,Amandier,Noisetier,Bananier,Avocatier,Grandes cultures,Cultures industrielles,Toutes cultures,Pépinières,Palmier dattier,Tomate,Haricot,Pois,Fruits à pépins'.split(',')])
const matches=(s,w)=>(' '+s+' ').includes(' '+w+' ')||(' '+s+' ').includes(' '+w+'s ')
for(const [i,r] of data.entries()){
 r.i=i;r.org=r.acteurs?r.acteurs.split(' · '):[];r.firm=key([...r.org.map(orgText),r.originator,r.ev.group,r.channel,r.manufacturer,r.distributor,r.marque].join(' '))
 r.ref=[r.nom,r.produit_id,r.oldid,r.variantes,r.cle].map(key).filter(Boolean)
 r.use=[...(r.uses||[])]
 let c=clean(r.cultures).replaceAll('pomme de terre','tuberculepdt').replaceAll('fruits a noyaux','fruits a noyau')
 for(let crop of cropNames){
 let words=[clean(crop),...({'Fruits rouges':['petits fruits'],'Arboriculture':['fruitiers'],'Vigne':['raisin'],'Maraîchage':['maraicheres'],'Pomme de terre':['tuberculepdt'],'Fraisier':['fraise'],'Framboisier':['framboise']}[crop]||[])]
 if(words.some(w=>matches(c,w))&&!r.use.some(x=>x[0]===crop))r.use.push([crop,'',r.guide||r.preuve_maroc])
 }
 r.crops=unique(r.use.map(x=>x[0]));r.crop=clean([r.cultures,...r.crops.map(n=>n+' '+(syn[n]||''))].join(' '));r.times=unique(r.use.flatMap(x=>[...x[1]]))
 const s=clean([r.composition,r.ev.sub,r.sous_familles,r.categorie,r.description].join(' ')),chem=clean((r.listedElements||r.composition).replace(/\bmg\s*[\/.]\s*(l|kg)\b/gi,'').replace(/vitamine\s*b/gi,'').replace(/\bM\.?O\.?\s*[:=]/g,'').replace(/\bMO\b/g,''))
 r.fams=Object.entries({alg:r.algae||/algues?|ascophyll|ecklonia|laminari|kelp|seaweed|alginate|alginique/.test(s),root:r.root||/enracin|rhizogen|stimul.{0,18}racin|developpement (?:du systeme racinaire|des racines)/.test(s),aa:/acides? amin|aminoacid|hydrolysat.{0,10}prote|peptide/.test(s),hum:/humiq|fulviq|leonardite|humate|fulvate/.test(s),stress:/stress|osmoprotect|glycine betaine/.test(s),micro:/mycorhiz|bacteri[e]|bacillus|trichoderma|micro organisme|azotobacter|azospirillum/.test(s),npk:/\bnpk\b/.test(s+' '+clean(r.nom))}).filter(x=>x[1]).map(x=>x[0])
 if(r.pdf||[r.source_composition,r.preuve_maroc,r.guide].some(u=>u&&u.toLowerCase().includes('.pdf')))r.fams.push('pdf');r.elements=Object.keys(patterns).filter(k=>patterns[k].test(chem))
 r.hint=false
 r.ion=r.elements.length>1||r.listedElements?.startsWith("Mélange")?'Mix':r.elements[0]||''
 r.comp=key([r.composition,r.ev.sub,r.sous_familles,...r.elements.map(k=>k+' '+ions[k])].join(' '))
 r.search=clean([r.nom,r.variantes,r.categorie,r.description,r.composition,r.ev.sub,r.sous_familles,r.acteurs,r.cultures,r.crop,...r.fams.map(k=>families[k]),...r.times.map(k=>stages[k])].join(' '))
}
