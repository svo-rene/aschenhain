/* Aschenhain – Vorlesen mit der Sprachausgabe des Browsers (Web Speech API).
   Das Spiel liefert über SPR.api.text() [Kennung, Text] zu dem, was gerade zu lesen ist. Ändert sich die Kennung und ist Vorlesen an, wird gelesen.
   Es wird eine deutsche Stimme benutzt, die auf dem Gerät liegt. Nur wenn es keine gibt, eine Stimme des Browser-Anbieters aus dem Netz. */
const SPR={api:null,da:'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,v:null,sig:'',neu:0,laut:false,q:[],halt:[]};
function sprStimme(){if(!SPR.da)return;const V=speechSynthesis.getVoices(),D=V.filter(v=>/^de([-_]|$)/i.test(v.lang)),gut=v=>(v.localService?4:0)+(/^de[-_]DE/i.test(v.lang)?2:0)+(/natural|premium|enhanced|erweitert/i.test(v.name)?1:0);
  SPR.v=D.sort((a,b)=>gut(b)-gut(a))[0]||null;/* Stimmen sind da, aber keine deutsche: lieber gar nicht als mit falscher Aussprache */SPR.stumm=V.length>0&&!D.length}
if(SPR.da){sprStimme();speechSynthesis.addEventListener?.('voiceschanged',sprStimme)}
const sprOk=()=>SPR.da&&!SPR.stumm;
/* Zeichen, die eine Stimme falsch oder gar nicht liest, in Wörter übersetzen */
const SPRZ=[[/(\d)\s*[-−–]\s*(?=\d)/g,'$1 minus '],[/\s*\+\s*(?=[\d?])/g,' plus '],[/\s*[·×]\s*(?=\d)/g,' mal '],[/(\d)\s*:\s*(?=\d)/g,'$1 geteilt durch '],[/=\s*\?/g,'gleich wie viel?'],[/\s*≤\s*/g,' kleiner oder gleich '],[/\s*≥\s*/g,' größer oder gleich '],[/\s+<\s+/g,' kleiner als '],[/\s+>\s+/g,' größer als '],[/\s*≠\s*/g,' ungleich '],[/\s*=\s*/g,' gleich '],
  [/¬\s*/g,'nicht '],[/\s*∧\s*/g,' und '],[/\s*∨\s*/g,' oder '],[/\s*⊕\s*/g,' entweder oder '],[/\s*→\s*/g,', dann '],[/\s*↔\s*/g,' genau dann wenn '],[/−(?=\d)/g,'minus '],[/(\d)\s*%/g,'$1 Prozent'],[/\s·\s/g,', '],[/___+/g,' Lücke '],[/\bz\. ?B\./g,'zum Beispiel'],[/\bd\. ?h\./g,'das heißt'],[/\bca\./g,'ungefähr'],[/\bs\b(?= |$)/g,'s']];
function sprText(t){t=String(t||'');for(const [a,b] of SPRZ)t=t.replace(a,b);
  /* Symbole und Emojis nicht vorlesen */return t.replace(/[\u2190-\u2BFF\uFE0F\u200D]|[\u{1F000}-\u{1FAFF}]/gu,' ').replace(/[„“”"{}[\]#|]/g,' ').replace(/[ \t]+/g,' ').replace(/ ([.,!?])/g,'$1').replace(/([.!?:,])[.,]+(?=\s|$)/g,'$1').trim()}
/* in Sätze teilen: Manche Browser brechen lange Texte nach etwa 15 Sekunden ab */
const sprTeile=t=>sprText(t).split(/\n+|(?<=[.!?:])\s+(?=[A-ZÄÖÜ0-9])/).map(s=>s.trim()).filter(s=>/[\p{L}\d]/u.test(s));
function sprStop(){SPR.halt.length=0;SPR.laut=false;if(SPR.da)speechSynthesis.cancel()}
function sprSag(t){if(!sprOk())return;sprStop();const L=sprTeile(t).slice(0,40);if(!L.length)return;SPR.laut=true;const k=SPR.api&&SPR.api.klein();
  L.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s);u.lang='de-DE';if(SPR.v)u.voice=SPR.v;u.rate=k?.85:.98;u.onend=u.onerror=()=>{const j=SPR.halt.indexOf(u);if(j>=0)SPR.halt.splice(j,1);if(j>=0&&!SPR.halt.length)SPR.laut=false};SPR.halt.push(u);/* halt: sonst räumt Chrome die Sätze vor dem Ende weg */speechSynthesis.speak(u)})}
/* Knopf oder Taste: liest vor, was gerade da steht. Läuft schon etwas, hört es auf. */
function sprKnopf(){if(!sprOk())return;if(SPR.laut)return sprStop();const x=SPR.api&&SPR.api.text();if(x&&x[1]){SPR.sig=x[0];sprSag(x[1])}}
setInterval(()=>{if(!SPR.api||!sprOk())return;const x=SPR.api.text(),s=x?x[0]:'';if(s===SPR.sig){if(s&&SPR.neu&&performance.now()>SPR.neu){SPR.neu=0;if(SPR.api.an())sprSag(x[1])}return}
  const alt=SPR.sig;SPR.sig=s;/* Fenster zu oder neuer Text: das Alte nicht weiterlesen. Ein Hinweis im Gelände darf zu Ende gesprochen werden. */if(alt&&(s||alt[0]!=='h'))sprStop();SPR.neu=s?performance.now()+250:0},120);
addEventListener('pagehide',sprStop);document.addEventListener('visibilitychange',()=>{if(document.hidden)sprStop()});
