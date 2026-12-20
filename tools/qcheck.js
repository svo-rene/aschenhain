// Prüft Fragen: Längen, Dubletten, Unterthemen. Aufruf: node qcheck.js [-v]
const fs=require('fs');const d=new Function(fs.readFileSync(require('path').join(__dirname,'..','data.js'),'utf8')+';return {QS,SUBS}')();
let n=0,st=0,tie=0,bad=[];const seen={};
d.QS.forEach((a,i)=>{const c=[0,0,0];a.forEach((q,j)=>{n++;const L=q.r.length,m=Math.max(...q.f.map(x=>x.length));if(L>m){st++;if(process.argv[2])console.log(i+'.'+j,L,m,q.r)}else if(L===m)tie++;
 if(q.f.length!==3||new Set([q.r,...q.f]).size!==4)bad.push('Antworten '+i+'.'+j);if(seen[q.q])bad.push('Dublette '+i+'.'+j);seen[q.q]=1;if(!(q.u>=0&&q.u<d.SUBS[i].length))bad.push('u '+i+'.'+j);else c[q.u]++;if(!q.m||!q.afb)bad.push('m/afb '+i+'.'+j)});console.log('LB'+i,a.length,'Unterthemen',c.join('/'))});
console.log('Fragen',n,'richtige Antwort allein am längsten:',st,(st/n*100).toFixed(1)+'%','gleich lang:',tie,'Fehler:',bad);
