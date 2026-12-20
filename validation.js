// Enrichissement non destructif de list.js
const statusBIM=['CONFIRMÉ MAROC','PRÉSENCE PROBABLE','INTERNATIONAL','À VÉRIFIER','HISTORIQUE']
const familiesBIM='Extraits d’algues marines|Acides aminés libres|Hydrolysats protéiques|Acides humiques|Acides fulviques|Extraits végétaux|Biostimulants microbiens|Mycorhizes|Bactéries PGPR|Levures et fermentation|Chitosane et biopolymères|Oligosaccharides|Osmoprotecteurs|Bétaïnes|Métabolites microbiens|Complexes organo-minéraux|Multicomposants|Technologies émergentes'.split('|')
const tagsBIM={kelpak:[1],algarentwin:[1],phylgreen:[1],stellamaris:[1],cremalga:[1],naturaminwsp:[2],terrasorbcomplex:[2],folicist:[6,14,17],radisei:[7],bioenergyveg:[6],fylloton:[1,17]}
data.push(...bimNew.map(x=>({composition:'',description:'',cultures:'',alerte:'',forme:'',preuve_maroc:'',sous_familles:'',...x})))
for(const r of data){
 const a=r.ev=bimEvidence[r.produit_id]||{}
 const name=r.nom.toLowerCase().replace(/[^a-z0-9]/g,'')
 const intl=r.produit_id.startsWith('BIM-INT-')
 r.presence=statusBIM[intl?2:a.market?0:/catalogue historique/i.test(r.alerte)?4:a.official&&r.preuve_maroc&&!a.candidate&&!a.conflict?1:3]
 r.science=(tagsBIM[name]||a.ids||[]).map(n=>familiesBIM[n-1])
 r.originator=a.candidate?'':a.brand
 r.channel=a.market||r.distributor||''
 if(a.conflict){
  r.listedElements=r.sous_familles=r.description=''
  r.alerte='Divergence avec la source de la marque. Ancienne composition écartée. Vérifier l’étiquette marocaine.'
  r.composition=r.source_composition=''
 }
 if(a.candidate)r.alerte='Homonyme au catalogue international. Attribution locale non établie.'
 if(a.localURL)r.pieces=[['Offre marocaine vérifiée',a.localURL],...(r.pieces||[])]
 if(intl&&r.science.length)r.categorie='Biostimulants'
 if(a.sub&&!r.composition){r.composition=a.sub+' (source internationale)';r.source_composition=a.official}
 if(a.document)r.pieces=[...(r.pieces||[]),['PDF complémentaire • vérifier le marché',a.document]]
 if(a.official)r.pieces=[...(r.pieces||[]),[a.candidate?'Homonyme à contrôler':'Fiche de la marque',a.official]]
 if(a.groupSource)r.pieces=[...(r.pieces||[]),['Opération capitalistique',a.groupSource]]
}

