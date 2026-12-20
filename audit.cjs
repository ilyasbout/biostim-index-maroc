// Exécuter avec node audit.cjs depuis la racine du dépôt
const fs=require('node:fs'),assert=require('node:assert/strict')
const {data,bimEvidence,statusBIM}=require('node:vm').runInNewContext(['list.js','evidence.js','validation.js'].map(n=>fs.readFileSync(n,'utf8')).join(';\n')+';({data,bimEvidence,statusBIM})')
const ids=new Set(data.map(x=>x.produit_id))
assert.equal(ids.size,data.length)
for(const id of Object.keys(bimEvidence))assert(ids.has(id),id)
for(const r of data){
 assert([r.preuve_maroc,r.source_composition,r.pdf,r.guide,...(r.pieces||[]).map(x=>x[1])].some(u=>/^https?:/.test(u)),r.nom)
 if(r.presence===statusBIM[0])assert(r.ev.market&&(r.ev.localURL||r.preuve_maroc))
 if(r.presence===statusBIM[2])assert(!r.preuve_maroc&&r.ev.official)
 if(r.ev.conflict)assert(!r.composition.includes('glutamique')&&!r.composition.includes('35%'))
}
console.log(data.length,statusBIM.map(s=>[s,data.filter(r=>r.presence===s).length]),data.filter(r=>r.science.length).length+' profils',new Set(data.filter(r=>r.ev.market).map(r=>r.ev.market)).size+' offres par acteur distinct',new Set(data.map(r=>r.ev.document).filter(Boolean)).size+' PDF')

