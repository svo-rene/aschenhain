// Schreibt content/*.json aus data.js. data.js ist die einzige Quelle der Fragen, das Spiel liest content/ nicht.
// Aufruf: node tools/export-content.js          schreibt die Dateien neu
//         node tools/export-content.js --check  prüft nur, ob content/ zum Stand von data.js passt (Exit-Code 1, wenn nicht)
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const d=new Function(fs.readFileSync(path.join(root,'data.js'),'utf8')+';return {AREAS,QS,SUBS}')();
const check=process.argv.includes('--check');let diff=0;
d.AREAS.forEach((a,i)=>{
  const out={lb:a.lb,thema:a.topic,hinweis:'Erzeugt aus data.js mit tools/export-content.js. Nicht von Hand ändern.',unterthemen:d.SUBS[i],
    fragen:d.QS[i].map(q=>({q:q.q,r:q.r,f:q.f,afb:q.afb,u:q.u,thema:d.SUBS[i][q.u],m:q.m}))};
  const file=path.join(root,'content',a.lb+'.json'),txt=JSON.stringify(out,null,1)+'\n';
  if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==txt){diff++;console.log('weicht ab:',path.basename(file))}}
  else{fs.writeFileSync(file,txt);console.log(path.basename(file),out.fragen.length,'Fragen')}});
if(check){console.log(diff?diff+' Datei(en) veraltet. Bitte node tools/export-content.js ausführen.':'content/ ist aktuell.');process.exit(diff?1:0)}
