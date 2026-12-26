/* Fachpaket Mathematik, Klasse 1: Addition der Zahlen 1 bis 10. Die Aufgaben werden hier ausgerechnet statt einzeln aufgeschrieben. */
/* Klasse 1: alle Aufgaben a + b mit a und b von 1 bis 10. z: die beiden Zahlen, daraus entsteht das Punktebild */
{const sam=[],ord=[],sum=[];
  const merk=(a,b)=>{const s=a+b;return `${a} + ${b} = ${s}`+(s>10&&a<10&&b<10?`. Erst bis zur 10: ${a} + ${10-a} = 10. Dann noch ${s-10} dazu.`:s>10?a===10&&b===10?'. Zwei Zehner sind 20.':`. Denk an die Zehn: 10 und ${s-10} ist ${s}.`:s<=10?`. Starte bei der ${Math.max(a,b)} und zähle ${Math.min(a,b)} weiter: ${Array.from({length:Math.min(a,b)},(_,i)=>Math.max(a,b)+i+1).join(', ')}.`:'')};
  for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){const s=a+b,f=[s+1,s-1,s+2,s-2,s+3,s-3].filter(x=>x>0&&x<=20).slice(0,3);
    sum.push({id:'p'+a+'_'+b,q:`${a} + ${b} = ?`,r:''+s,f:f.map(String),afb:s>10?2:1,u:s>10?1:0,m:merk(a,b),z:[a,b]})}
  const paare=s=>{const P=[];for(let a=1;a<=10;a++)if(s-a>=1&&s-a<=10)P.push([a,s-a]);return P};
  for(let s=5;s<=16;s++){const f=[s-1,s+1,s+2].map((t,i)=>{const P=paare(t),[a,b]=P[(s+i*2)%P.length];return [`${a} + ${b}`,`${a} + ${b} = ${t}`]}),P=paare(s),[a,b]=P[P.length>>1];
    sam.push({id:'ps'+s,u:s>10?1:0,afb:s>10?2:1,q:`Sammle alle Aufgaben mit dem Ergebnis ${s}.`,r:P.map(([a,b])=>`${a} + ${b}`),f,m:`Viele Aufgaben haben das Ergebnis ${s}, zum Beispiel ${a} + ${b} = ${s}.`})}
  [[[1,1],[2,1],[2,3],[4,4]],[[1,2],[3,1],[3,3],[5,4]],[[2,2],[1,4],[5,2],[5,5]],[[1,3],[4,2],[2,6],[7,3]],[[3,2],[1,6],[4,5],[8,2]],
   [[5,6],[6,7],[7,8],[9,9]],[[10,1],[4,8],[9,5],[8,8]],[[3,9],[7,6],[10,5],[8,9]],[[6,6],[9,4],[8,7],[10,8]],[[2,9],[5,8],[7,9],[10,10]]].forEach((z,i)=>{const g=i>4?1:0;
    ord.push({k:'ord',id:'po'+i,u:g,afb:g+1,q:'Rechne alle Aufgaben aus. Das kleinste Ergebnis kommt zuerst.',z:z.map(([a,b])=>`${a} + ${b}`),m:'Rechne zuerst alle aus: '+z.map(([a,b])=>`${a} + ${b} = ${a+b}`).join(', ')+'.'})});
  paket({id:'mathe1',k:'Klasse 1',f:'Mathematik',d:'Plusaufgaben mit den Zahlen 1 bis 10',klein:1,leicht:1,plus:1,
    /* eigene Aufgaben im Gelände: strahl Zahlenstrahl, hol Zehnerfeld ergänzen (höchstens sechs Kristalle holen). folge: Reihenfolge an den Schreinen, schild: Boss-Schilde, paar Zahlenpaare */
    mech:{strahl:q=>!!q.z,hol:q=>!!q.z&&q.z[1]<=6,folge:['strahl','plat','hol','','strahl','sam','hol','ord'],schild:['paar','plat','paar','ord','paar','sam']},
    orte:['Zahlenwiesen','Zählwald','Zehnernebel','Rechengrotten','Pluspass','Rätselburg','Punktefeste','Würfeltiefen','Wurzelwerk'],
    bosse:['Der Zusammenzähler','Der Endloszähler','Der Zahlenverdreher','Der Zehnerfresser','Der Summenwächter','Die Zahlenhydra','Die Rechenkönigin','Der Würfelriese','Der Wurzelriese'],LB:[{n:'Addition der Zahlen 1 bis 10',subs:['Ergebnis bis 10','Ergebnis von 11 bis 20'],Q:sum,S:sam,T:ord}]})}
/* Punktebild: Zehnerreihen mit Lücke nach fünf, erste Zahl blau, zweite gelb */
function plusBild([a,b],felder=0){const n=a+b,R=n>10||felder>10?2:1;let h='';for(let i=0;i<R*10;i++)h+=`<circle cx="${14+(i%10)*24+(i%10>4?10:0)}" cy="${14+(i/10|0)*26}" r="10" class="${i<a?'a':i<n?'b':'l'}"/>`;
  return `<svg class="plus" viewBox="0 0 254 ${R*26+2}" role="img" aria-label="${a} blaue und ${b} gelbe Punkte">${h}</svg>`}
