/* Weltkarte im neuen Stil: neun Inseln auf dem Meer, jede mit der Landschaft ihres Akts.
   KARTE(offen, A, C, DEC, P, weg): offen = letzter erreichter Akt, A = Akte mit Farben, C = Mittelpunkte, DEC = was dort steht, P(a,z) = Orte, weg = Länder unter Wolken.
   Gezeichnet wird einmal in 1000 × 600 Einheiten (doppelt so fein), das Ergebnis ist ein Bild. */
const KARTE=(()=>{const W=1000,H=600,S=2;
const rgb=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)):[c>>16,c>>8&255,c&255],css=(a,o=1)=>`rgba(${a.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join()},${o})`,
  mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),
  /* kräftiger und heller: die Bodenfarben der Akte sind für das 3D-Licht gemacht */
  frisch=(c,h,s)=>{const m=(c[0]+c[1]+c[2])/3;return c.map(v=>(m+(v-m)*s)*h)};
const WS=[255,255,255],SW=[20,16,40];
return (offen,A,C,DEC,P)=>{const cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;const g=cv.getContext('2d');g.scale(S,S);g.lineJoin=g.lineCap='round';
  let sd=11;const rn=()=>{sd=sd*16807%2147483647;return sd/2147483647},poly=(p,f)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(f){g.fillStyle=f;g.fill()}};
  /* Meer mit ein paar hellen Wellen */
  const m=g.createRadialGradient(500,280,60,500,300,640);m.addColorStop(0,'#4fb4cf');m.addColorStop(.6,'#2f86b0');m.addColorStop(1,'#1f5c8a');g.fillStyle=m;g.fillRect(0,0,W,H);
  g.strokeStyle='#ffffff38';g.lineWidth=2;for(let i=0;i<90;i++){const x=rn()*W,y=rn()*H,w=6+rn()*10;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y-3,x+w,y);g.stroke()}
  /* Umrisse */
  const I=C.map(([cx,cy])=>{const n=30,r=[...Array(n)].map(()=>.93+rn()*.13),p=[...Array(n).keys()].map(i=>{const a=i/n*Math.PI*2,q=r[i]*.6+(r[(i+1)%n]+r[(i+n-1)%n])*.2;return [cx+Math.cos(a)*158*q,cy-6+Math.sin(a)*82*q]});return p}),ver=(p,dy,k=1,c)=>p.map(([x,y])=>c?[c[0]+(x-c[0])*k,c[1]+(y-c[1])*k+dy]:[x,y+dy]);
  const drin=(p,x,y)=>{let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)o=!o}return o};
  /* Pflanzen, Steine und Gebäude: immer links hell, rechts dunkel */
  const D={
    tanne:(x,y,s,F)=>{g.fillStyle='#6b4a30';g.fillRect(x-1.6*s,y-4*s,3.2*s,4*s);for(let i=0;i<3;i++){const b=y-(3+i*6)*s,w=(8-i*2)*s,h=10*s;poly([[x,b-h],[x-w,b],[x,b]],css(mix(F.l,WS,.16)));poly([[x,b-h],[x+w,b],[x,b]],css(mix(F.l,SW,.24)))}},
    baum:(x,y,s,F)=>{g.fillStyle='#6b4a30';g.fillRect(x-1.6*s,y-7*s,3.2*s,7*s);for(const [a,b,r] of [[-4,-10,5.5],[4,-11,5.5],[0,-16,6]]){const p=[...Array(7).keys()].map(i=>[x+(a+Math.cos(i*.9)*r)*s,y+(b+Math.sin(i*.9)*r)*s]);poly(p,css(mix(F.l,SW,a>0?.2:.05)));poly([p[3],p[4],p[5],[x+a*s,y+b*s]],css(mix(F.l,WS,.28)))}},
    berg:(x,y,s,F)=>{const h=30*s,w=22*s;poly([[x,y-h],[x-w,y],[x+2*s,y]],css(mix(F.r,WS,.3)));poly([[x,y-h],[x+w,y],[x+2*s,y]],css(mix(F.r,SW,.25)));poly([[x,y-h],[x-w*.36,y-h*.64],[x-w*.12,y-h*.7],[x+1*s,y-h*.58]],'#fff');poly([[x,y-h],[x+w*.36,y-h*.64],[x+w*.14,y-h*.7],[x+1*s,y-h*.58]],'#cfdcf0')},
    fels:(x,y,s,F)=>{poly([[x-8*s,y],[x-5*s,y-7*s],[x+1*s,y-9*s],[x+2*s,y]],css(mix(F.r,WS,.3)));poly([[x+1*s,y-9*s],[x+7*s,y-5*s],[x+8*s,y],[x+2*s,y]],css(mix(F.r,SW,.2)))},
    kristall:(x,y,s,F)=>{for(const [d,h] of [[-5,11],[5,13],[0,20]]){poly([[x+d*s,y-h*s],[x+(d-3.6)*s,y-h*.6*s],[x+d*s,y]],css(mix(F.c,WS,.45)));poly([[x+d*s,y-h*s],[x+(d+3.6)*s,y-h*.6*s],[x+d*s,y]],css(F.c))}},
    burg:(x,y,s,F)=>{const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a*s,y-(b+h)*s,w*s,h*s)},l=css(mix(F.r,WS,.4)),d=css(mix(F.r,SW,.1));R(-14,0,28,15,l);R(4,0,10,15,d);for(const t of [-16,8])R(t,0,8,24,t<0?l:d);for(const t of [-12,12])poly([[x+t*s,y-36*s],[x+(t-6)*s,y-24*s],[x+(t+6)*s,y-24*s]],css(mix(F.c,[210,70,80],.45)));for(let i=0;i<4;i++)R(-8+i*5,15,3,3,l);R(-3,0,7,9,'#2a2038')},
    hoehle:(x,y,s,F)=>{poly([[x-17*s,y],[x-13*s,y-13*s],[x-2*s,y-19*s],[x+3*s,y]],css(mix(F.r,WS,.25)));poly([[x-2*s,y-19*s],[x+11*s,y-14*s],[x+17*s,y],[x+3*s,y]],css(mix(F.r,SW,.2)));g.fillStyle='#171226';g.beginPath();g.ellipse(x,y,7*s,10*s,0,Math.PI,0);g.fill()},
    /* Ruine: Bogen aus Steinen */
    grab:(x,y,s,F)=>{const l=css(mix(F.r,WS,.4)),d=css(mix(F.r,WS,.05));g.fillStyle=l;g.fillRect(x-7*s,y-13*s,4*s,13*s);g.fillStyle=d;g.fillRect(x+3*s,y-9*s,4*s,9*s);g.fillStyle=l;g.fillRect(x-9*s,y-16*s,12*s,3.4*s)},
    kaktus:(x,y,s)=>{g.strokeStyle='#4f9a4a';g.lineWidth=4*s;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-16*s);g.moveTo(x,y-6*s);g.lineTo(x-6*s,y-7*s);g.lineTo(x-6*s,y-12*s);g.moveTo(x,y-8*s);g.lineTo(x+6*s,y-9*s);g.lineTo(x+6*s,y-14*s);g.stroke()},
    saeule:(x,y,s)=>{g.fillStyle='#f0e4cc';g.fillRect(x-3*s,y-18*s,3*s,18*s);g.fillStyle='#c9b48e';g.fillRect(x,y-18*s,3*s,18*s);g.fillStyle='#fff3dc';g.fillRect(x-5*s,y-20*s,10*s,3*s);g.fillRect(x-5*s,y-2*s,10*s,3*s)},
    pilz:(x,y,s,F)=>{g.fillStyle='#f4ead8';g.fillRect(x-1.8*s,y-8*s,3.6*s,8*s);g.fillStyle=css(mix(F.l,WS,.2));g.beginPath();g.ellipse(x,y-7*s,8*s,7*s,0,Math.PI,0);g.fill();g.fillStyle='#ffffffc0';for(const [a,b] of [[-3,-10],[2,-11],[4,-8.5]]){g.beginPath();g.arc(x+a*s,y+b*s,1.2*s,0,7);g.fill()}},
    gras:(x,y,s,F)=>{g.strokeStyle=css(mix(F.l,WS,.35),.9);g.lineWidth=1.3*s;g.beginPath();for(const a of [-2.4,0,2.4]){g.moveTo(x+a*.5*s,y);g.lineTo(x+a*s,y-5*s)}g.stroke()}};
  const VIEL={baum:.5,tanne:.5,gras:.7,fels:.45,berg:.32,burg:.5,hoehle:.5,kristall:.45,grab:.3,kaktus:.45,saeule:.4,pilz:.4};
  C.map((c,i)=>i).sort((a,b)=>C[a][1]-C[b][1]).forEach(i=>{const c=C[i],p=I[i],a=A[i],zu=i>offen,b=a.g.map(q=>frisch(rgb(q),1.75,1.25)),F={l:frisch(rgb(a.leaf[0]),1.7,1.2),r:frisch(rgb(a.rock[0]),1.5,1),c:rgb(a.cry)};
    /* Schaum, Steilküste, Strand, Wiese */
    g.lineWidth=26;g.strokeStyle='#ffffff1c';poly(ver(p,14));g.stroke();g.lineWidth=12;g.strokeStyle='#ffffff4a';poly(ver(p,14));g.stroke();
    poly(ver(p,15),css(mix(F.r,SW,.45)));poly(ver(p,8),css(mix(F.r,SW,.15)));poly(p,css(mix(b[1],[255,232,180],.62)));const q=ver(p,-1,.955,[c[0],c[1]-6]);poly(q,css(b[1]));
    g.save();poly(q);g.clip();for(let k=0;k<46;k++){const x=c[0]+(rn()-.5)*320,y=c[1]-6+(rn()-.5)*170,r=16+rn()*26,w=rn()*6;poly([0,1,2].map(j=>[x+Math.cos(w+j*2.1)*r*1.5,y+Math.sin(w+j*2.1)*r*.8]),css(mix(b[k%4],WS,rn()*.12),.42))}g.restore();
    /* Bewuchs abseits von Weg und Schild */
    const pts=[0,1,2,3,4,5].map(z=>P(i,z)),put=[];for(const [k,n] of DEC[i])for(let j=0,t=0,z=Math.round(n*VIEL[k]);j<z&&t<z*14;t++){const x=c[0]+(rn()-.5)*300,y=c[1]+(rn()-.5)*165,gr=k==='berg'||k==='burg'?26:k==='gras'?4:14;
      if(!drin(q,x-gr*.7,y+2)||!drin(q,x+gr*.7,y+2)||pts.some(o=>Math.abs(o.x-x)<17+gr*.6&&y>o.y-20&&y-gr<o.y+20)||Math.abs(x-c[0])<100+gr*.5&&y>c[1]-70&&y-gr<c[1]-24)continue;put.push([y,x,k,.8+rn()*.45]);j++}
    put.sort((u,v)=>u[0]-v[0]).forEach(([y,x,k,s])=>{if(k!=='gras'){g.fillStyle='#1410283a';g.beginPath();g.ellipse(x+2,y,9*s,3*s,0,0,7);g.fill()}const L=frisch(rgb(a.leaf[Math.floor(rn()*a.leaf.length)]),1.7,1.2);D[k](x,y,s,{...F,l:L})});
    /* Noch nicht erreicht: im Dunst, mit Wolken am Rand */
    if(zu){g.save();poly(ver(p,15));g.clip();poly(p);g.restore();for(const o of [ver(p,15),p]){poly(o,'rgba(62,74,120,.44)')}
      for(let k=0;k<7;k++){const w=k/7*Math.PI*2+rn(),x=c[0]+Math.cos(w)*135,y=c[1]-4+Math.sin(w)*66;g.fillStyle='rgba(214,224,246,.5)';for(const [u,v,r] of [[-13,2,9],[0,-3,13],[14,2,9]]){g.beginPath();g.ellipse(x+u,y+v,r*1.25,r*.8,0,0,7);g.fill()}}}});
  return cv.toDataURL('image/jpeg',.9)}})();
