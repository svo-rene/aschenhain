/* Neuer Stil: weiche und geschliffene Formen statt Würfel.
   Zuerst nur für Akt 1 (Aussehen 0). Abschalten zum Vergleichen: ?alt=1 in der Adresse.
   Ein Teil ist wie in look.js [Breite, Höhe, Tiefe, Farbe, x, y, z, {…}]. Zusätzlich gibt es hier in {…}:
   f  Form: fehlt = Quader mit runden Kanten, k = Kugel, i = grob geschliffener Stein, z = Säule, r = feine Scheibe, e = Säule mit sechs Kanten, o = Kristall
   t  Breite oben im Verhältnis zu unten (0 = Spitze), b  Rundung der Kanten von 0 bis 1, s  Zufallszahl für die Form von Steinen */
const STIL=(()=>{
const AUS=/[?&]alt=1/.test(typeof location==='undefined'?'':location.search),an=a=>!AUS&&a===0;
const {mx,dk}=LOOK,rz=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
/* ---------- Grundformen: p Punkte, n Richtungen, i Dreiecke, h Richtungen für den Umriss ---------- */
const FC={};
/* Kugel aus einem Zwanzigflächner, einmal unterteilt */
const ICO_=Array.from(new THREE.IcosahedronGeometry(.5,1).attributes.position.array),ICO0=Array.from(new THREE.IcosahedronGeometry(.52,0).attributes.position.array);
function flach(P){const n=[],i=[];for(let k=0;k<P.length;k+=9){const ax=P[k+3]-P[k],ay=P[k+4]-P[k+1],az=P[k+5]-P[k+2],bx=P[k+6]-P[k],by=P[k+7]-P[k+1],bz=P[k+8]-P[k+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;for(let j=0;j<3;j++){n.push(x/l,y/l,z/l);i.push(i.length)}}return {n,i}}
function richt(P){const h=[];for(let k=0;k<P.length;k+=3){const l=Math.hypot(P[k],P[k+1],P[k+2])||1;h.push(P[k]/l,P[k+1]/l,P[k+2]/l)}return h}
function form(q){const o=q[7]||{},f=o.f||'q',t=o.t===undefined?1:o.t;
  if(f==='q')return quader(q[0],q[1],q[2],t,o.b);
  /* kleine Rundungen brauchen weniger Flächen, bei schneller Grafik auch mittlere */const kl=Math.max(q[0],q[1],q[2])<(STIL.grob&&STIL.grob()?.7:.24),s=f==='i'?(o.s||0)%7|0:0,key=f+t+'_'+s+kl;if(FC[key])return FC[key];let P=[],n,i,h;
  if(f==='k'){/* gemeinsame Punkte, damit die Kugel rund wirkt */const M={},IC=kl?ICO0:ICO_;i=[];for(let k=0;k<IC.length;k+=3){const w=[IC[k],IC[k+1],IC[k+2]],m=w.map(v=>v.toFixed(3)).join();if(M[m]===undefined){M[m]=P.length/3;P.push(...w)}i.push(M[m])}n=h=richt(P)}
  else if(f==='i'){for(let k=0;k<ICO_.length;k+=3){const x=ICO_[k],y=ICO_[k+1],z=ICO_[k+2],w=.8+.34*rz(Math.round(x*40)*1.7+Math.round(y*40)*3.1+Math.round(z*40)*5.3+s*17);P.push(x*w,Math.max(-.42,y*w),z*w)}({n,i}=flach(P));h=richt(P)}
  else if(f==='o'){const V=[[.5,0,0],[0,0,.5],[-.5,0,0],[0,0,-.5]],u=.12;for(let k=0;k<4;k++){const a=V[k],b=V[(k+1)%4];P.push(a[0],u,a[2],b[0],u,b[2],0,.5,0, b[0],-u,b[2],a[0],-u,a[2],0,-.5,0, a[0],-u,a[2],b[0],-u,b[2],b[0],u,b[2], a[0],-u,a[2],b[0],u,b[2],a[0],u,a[2])}for(let k=0;k<P.length;k+=9)umkehr(P,k);({n,i}=flach(P));h=richt(P)}
  else{const N=f==='e'?6:f==='r'?20:kl?6:9,fl=f==='e',r=.5,R=.5*t;n=[];i=[];h=[];
    const pu=(x,y,z,a,b,c)=>{P.push(x,y,z);n.push(a,b,c);const l=Math.hypot(x,y,z)||1;h.push(x/l,y/l,z/l);return P.length/3-1},sl=(1-t)*.5;
    for(let k=0;k<N;k++){const a=k/N*6.2832,b=(k+1)/N*6.2832,m=(a+b)/2,na=fl?m:a,nb=fl?m:b,l=Math.hypot(1,sl);
      const v=[pu(Math.cos(a)*r,-.5,Math.sin(a)*r,Math.cos(na)/l,sl/l,Math.sin(na)/l),pu(Math.cos(b)*r,-.5,Math.sin(b)*r,Math.cos(nb)/l,sl/l,Math.sin(nb)/l),pu(Math.cos(b)*R,.5,Math.sin(b)*R,Math.cos(nb)/l,sl/l,Math.sin(nb)/l),pu(Math.cos(a)*R,.5,Math.sin(a)*R,Math.cos(na)/l,sl/l,Math.sin(na)/l)];
      i.push(v[0],v[2],v[1]);if(t)i.push(v[0],v[3],v[2]);
      if(t)i.push(pu(0,.5,0,0,1,0),pu(Math.cos(b)*R,.5,Math.sin(b)*R,0,1,0),pu(Math.cos(a)*R,.5,Math.sin(a)*R,0,1,0));
      i.push(pu(0,-.5,0,0,-1,0),pu(Math.cos(a)*r,-.5,Math.sin(a)*r,0,-1,0),pu(Math.cos(b)*r,-.5,Math.sin(b)*r,0,-1,0))}}
  return FC[key]={p:P,n,i,h,u:1}}
function umkehr(P,k){/* Dreieck so drehen, dass es nach außen zeigt */const [a,b,c,d,e,f,g,h,j]=P.slice(k,k+9),x=(e-b)*(j-c)-(f-c)*(h-b),y=(f-c)*(g-a)-(d-a)*(j-c),z=(d-a)*(h-b)-(e-b)*(g-a);if(x*(a+d+g)+y*(b+e+h)+z*(c+f+j)<0)P.splice(k,9,a,b,c,g,h,j,d,e,f)}
/* Quader mit gebrochenen Kanten: 24 Punkte wie ein Würfel, aber jede Kante läuft weich um */
const QI=(()=>{const I=[],id=(a,s)=>a*8+s,T=(a,b,c)=>I.push(a,b,c),out=[];/* a: Achse der Fläche, s: Ecke als Bits x,y,z */
  for(let a=0;a<3;a++)for(const v of [0,1]){const b=(a+1)%3,c=(a+2)%3,e=(x,y)=>id(a,v<<a|x<<b|y<<c);out.push([e(0,0),e(1,0),e(1,1)],[e(0,0),e(1,1),e(0,1)])}
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const x of [0,1])for(const y of [0,1]){const s=x<<b|y<<c,A=id(b,s),B=id(b,s|1<<a),C=id(c,s|1<<a),D=id(c,s);out.push([A,B,C],[A,C,D])}}
  for(let s=0;s<8;s++)out.push([id(0,s),id(1,s),id(2,s)]);
  const pt=k=>{const a=k>>3,s=k&7;return [0,1,2].map(j=>(s>>j&1?1:-1)*(j===a?1:.8))};
  for(const [a,b,c] of out){const A=pt(a),B=pt(b),C=pt(c),u=B.map((v,j)=>v-A[j]),w=C.map((v,j)=>v-A[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],d=n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2]);d<0?T(a,c,b):T(a,b,c)}return I})();
function quader(w,h,d,t,b){const e=Math.min(Math.min(w,h,d)*(b===undefined?.3:b*.5),.16),p=[],n=[],hh=[],S=[w/2,h/2,d/2],sx=(1-t)*w/2/h,sz=(1-t)*d/2/h;
  for(let a=0;a<3;a++)for(let s=0;s<8;s++){const g=[0,1,2].map(j=>(s>>j&1?1:-1)),v=g.map((k,j)=>k*(S[j]-(j===a?0:e))),k=1+(t-1)*(v[1]/h+.5);
    p.push(v[0]*k,v[1],v[2]*k);const N=[0,0,0];N[a]=g[a];if(a===0)N[1]=sx;if(a===2)N[1]=sz;const l=Math.hypot(...N);n.push(N[0]/l,N[1]/l,N[2]/l);hh.push(g[0]*.75,g[1]*.75,g[2]*.75)}
  return {p,n,i:QI,h:hh}}
/* ---------- Farben je Aussehen ---------- */
const PAL={0:{fog:0x9cc6cf,top:0x2c6fae,g:['#5f8f30','#6fa238','#527f2e','#86ad42'],leaf:[0x5fa23c,0x79b542,0x4c8f47,0x9cc04a],rock:[0x9aa0a8,0x86909c,0xaaa498],calm:[1.08,.9,1.1],weg:[1.75,1.12,.95],sonne:0xffe6b0,licht:[.66,.98],scheibe:0xfff2c0}};
/* ---------- Landschaft ---------- */
const kugel=(p,w,h,d,c,x,y,z,s,ry=0)=>p(w,h,d,c,x,y,z,0,{f:'i',s:s*7|0,ry});
function baum(p,x,y,z,A_,R){const r=(l,h)=>l+R()*(h-l),pk=l=>l[R()*l.length|0],k=R(),a0=R()*6.28,st=(w,h,yy,c,t)=>p(w,h,w,c,x,y+yy,z,0,{f:'e',t,ry:a0});
  if(k<.34){/* Tanne: Kegel, nach oben kleiner */const h=r(4.5,7.5),w=r(2.6,3.6),c=pk([0x2f7a55,0x3a8a58,0x2a6e5a]);st(.55,1.6,.6,0x6b4a34,.8);for(let i=0;i<4;i++){const q=1-i*.21;p(w*q,h*.34,w*q,mx(c,0xd8f07a,i*.07),x,y+1.1+h*.13+i*h*.19,z,0,{f:'e',t:0,ry:a0+i*.5})}return}
  if(k<.52){/* Birke: heller Stamm, schmale Krone */const h=r(3.6,5),c=pk([0xb4c948,0xcfc044,0x9cc04a]);st(.34,h,h/2-.2,0xe8e2d6,.7);for(let i=0;i<3;i++)p(.36,.07,.36,0x4a4444,x,y+.8+i*h*.22,z,0,{f:'e',ry:a0});kugel(p,1.7,2.3,1.7,c,x,y+h,z,R(),a0);kugel(p,1.25,1.7,1.25,mx(c,0xffffff,.16),x+.25,y+h+1.2,z,R(),a0+1);kugel(p,1.1,1.2,1.1,dk(c,.88),x+Math.cos(a0)*.75,y+h-.6,z+Math.sin(a0)*.75,R());return}
  /* Laubbaum: runde Krone aus geschliffenen Ballen, manche blühen */
  const h=r(2.4,3.8),s=r(2.7,3.9),blu=k>.93,c=blu?0xff8fbe:pk(A_.leaf),lt=mx(c,0xfff0a0,.22);st(.78,h+1,h/2,0x94663f,.62);for(let i=0;i<3;i++){const q=a0+i*2.1;p(.3,.8,.3,0x8a5e3e,x+Math.cos(q)*.42,y+.12,z+Math.sin(q)*.42,0,{f:'e',t:.4,ry:-q,rz:.75})}
  p(.26,1.5,.26,0x7a5236,x+Math.cos(a0)*.5,y+h*.78,z+Math.sin(a0)*.5,0,{f:'e',t:.6,ry:-a0,rz:-.8});
  kugel(p,s,s*.82,s,c,x,y+h+s*.26,z,R(),a0);kugel(p,s*.72,s*.6,s*.72,lt,x-Math.cos(a0)*s*.12,y+h+s*.66,z-Math.sin(a0)*s*.12,R(),a0+2);
  for(let i=0;i<3;i++){const q=a0+i*2.1;kugel(p,s*.6,s*.5,s*.6,i?dk(c,.9):lt,x+Math.cos(q)*s*.42,y+h+r(.05,.35)*s,z+Math.sin(q)*s*.42,R(),q)}}
function fels(p,x,y,z,s,A_,R){const pk=l=>l[R()*l.length|0],c=pk(A_.rock),q=R()*6.28;
  p(s*1.25,s*(.9+R()*.5),s*1.15,c,x,y+s*.3,z,0,{f:'i',s:R()*7|0,ry:q,mo:R()<.7?0x6f9f3a:0});kugel(p,s*.7,s*.6,s*.75,mx(c,0xffffff,.12),x+Math.cos(q)*s*.55,y+s*.15,z+Math.sin(q)*s*.5,R(),q+1);if(R()<.7)kugel(p,s*.42,s*.34,s*.42,dk(c,.9),x-Math.cos(q)*s*.62,y+s*.08,z-Math.sin(q)*s*.55,R(),q+2);
  if(R()<.3)for(const [dx,h,r] of [[-.5,1,.28],[-.32,.65,-.3],[-.62,.5,.6]])p(.26,h,.26,A_.cry,x+dx*s,y+h*.42,z+s*.42,1,{f:'o',rz:r})}
function klein(p,x,y,z,A_,R){const k=R(),q=R()*6.28,pk=l=>l[R()*l.length|0],r=(l,h)=>l+R()*(h-l);
  if(k<.2){for(let i=0;i<3;i++){const s=r(.16,.42);kugel(p,s*1.2,s*.8,s,pk(A_.rock),x+r(-.5,.5),y+s*.2,z+r(-.5,.5),R(),R()*6)}return}
  if(k<.45){/* Busch */const c=pk(A_.leaf);for(let i=0;i<3;i++){const s=r(.55,.95);kugel(p,s,s*.8,s,i%2?mx(c,0xfff0a0,.2):c,x+r(-.4,.4),y+s*.28,z+r(-.4,.4),R(),R()*6)}if(R()<.5)for(let i=0;i<4;i++)p(.11,.11,.11,pk([0xff6a7a,0xffffff,0xffd23b]),x+r(-.45,.45),y+r(.45,.65),z+r(-.45,.45),0,{f:'k'});return}
  if(k<.8){/* Blumen */const c=pk([0xffd23b,0xffffff,0xff7ab8,0xb08af0]);for(let i=0;i<4;i++){const h=r(.28,.5),xx=x+r(-.5,.5),zz=z+r(-.5,.5);p(.05,h,.05,0x5a9a3a,xx,y+h/2,zz,0,{f:'e'});p(.27,.1,.27,c,xx,y+h,zz,0,{f:'k'});p(.12,.1,.12,c===0xffd23b?0xc8742a:0xf2a93b,xx,y+h+.04,zz,0,{f:'k'})}return}
  if(k<.92){/* Pilze */for(let i=0;i<3;i++){const s=r(.5,1),xx=x+r(-.4,.4),zz=z+r(-.4,.4);p(.13*s,.4*s,.13*s,0xf4ead6,xx,y+.17*s,zz,0,{f:'z',t:.8});p(.48*s,.34*s,.48*s,pk([0xd8503a,0xe08a3a]),xx,y+.42*s,zz,0,{f:'k'})}return}
  /* Baumstamm */const l=r(1.6,2.4);p(.42,l,.42,0x7a5236,x,y+.16,z,0,{f:'e',rz:1.57,ry:q});p(.34,l+.04,.34,0xd8b07a,x,y+.16,z,0,{f:'e',rz:1.57,ry:q});p(.7,.1,.4,0x7da544,x,y+.36,z,0,{f:'k',ry:q})}
/* Rand: Felswand mit Tannen dahinter */
function rand_(p,x,y,z,A_,R){const r=(l,h)=>l+R()*(h-l),h=r(2.6,5.4),c=A_.rock[R()*A_.rock.length|0],w=r(2.6,3.7);p(w,h*1.5,w,c,x,y+h*.28,z,0,{f:'i',s:R()*7|0,ry:R()*6,mo:0x6f9f3a});
  if(R()<.3){const k=Math.hypot(x,z)||1,a=x/k*3.2,b=z/k*3.2,H_=r(6,10),v=r(3,4.4),q=R()*6;for(let i=0;i<3;i++)p(v*(1-i*.26),H_*.42,v*(1-i*.26),mx(0x2f7a55,0xa8d070,i*.08),x+a,y+H_*.3+i*H_*.22,z+b,0,{f:'e',t:0,ry:q+i})}}
/* Ferne: Berge mit Schneekappen und runde Wolken. mix(a,b,k) wie im Spiel */
function ferne(F,A_,hor,mix,R){const r=(l,h)=>l+R()*(h-l);
  for(let i=0;i<34;i++){const a=i/34*6.2832+r(-.06,.06),d=r(105,150),h=r(26,60),w=h*r(1.1,1.6),c=mix(i%3?0x5f86b8:0x6a92a8,hor,.2+d/360).getHex(),x=Math.cos(a)*d,z=Math.sin(a)*d,q=R()*6;F.push([w,h,w,c,x,h/2-3,z,{f:'e',t:0,ry:q}]);if(h>40)F.push([w*.34,h*.34,w*.34,mix(0xffffff,hor,.05).getHex(),x,h*.83-2.9,z,{f:'e',t:0,ry:q}])}
  for(let i=0;i<46;i++){const a=R()*6.2832,d=r(74,100),s=r(9,18);F.push([s*1.6,s*.9,s*1.6,mix([0x5f9a4a,0x4c8a52,0x7aa84a][i%3],hor,.2+d/360).getHex(),Math.cos(a)*d,-1,Math.sin(a)*d,{f:'i',s:i,ry:a}])}
  for(let i=0;i<15;i++){const a=R()*6.2832,d=r(120,195),x=Math.cos(a)*d,z=Math.sin(a)*d,y=r(46,86),w=r(12,22),q=a+1.57;for(const [k,g,u] of [[0,1,.12],[-.62,.72,0],[.66,.78,.02],[-1.15,.45,-.06],[1.2,.5,-.05],[.25,.7,.3]])F.push([w*g,w*g*.62,w*g*.8,0xffffff,x+Math.cos(q)*k*w*.72,y+u*w,z+Math.sin(q)*k*w*.72,{f:'k',wo:1}])}}
/* ---------- Gegner ----------
   Gelenke wie in look.js: Beine (±0,2 | 0,8), Arme (±s | 1,6), Hand bei y = -0,75 */
function gegner(type,v,o){const D=o.D,B=[],L=[[],[]],A=[[],[]],eye=o.eye,b=(...a)=>B.push(a),K=(w,h,d,c,x,y,z,m)=>b(w,h,d,c,x,y,z,{f:'k',...m}),Z=(l,w,h,d,c,x,y,z,m)=>l.push([w,h,d,c,x,y,z,{f:'z',...m}]);let s=.55;
  const auge=(y,z,dx,w=.17,h=.2,wut=0)=>{for(const q of [-1,1]){K(w*1.5,h*1.45,.1,0x1a1626,q*dx,y,z);K(w,h,.12,eye,q*dx,y,z+.025,{g:1});K(w*.3,h*.3,.05,0xffffff,q*dx+w*.18,y+h*.2,z+.09,{g:1});if(wut)b(w*1.7,.07,.1,wut,q*dx,y+h*.72,z+.03,{rz:q*.34})}};
  const blatt=(l,c,x,y,z,h,rz,rx=0,w=.2)=>l.push([w,h,.07,c,x,y,z,{f:'o',rz,rx}]);
  if(type==='zombie'){/* Moosling: dicker Waldgeist mit kleinem Kopf, langen Armen und Blättern im Haar */
    const M=[0x6fae4a,0x4fa07a,0x8fb03e,0x5a9ab0][v%4],d=dk(M,.72),bauch=mx(M,0xfff2c0,.5),hut=[0xd8503a,0xe08a3a,0x8a5ad0,0x3a8ad8][v%4];s=.6;
    K(1.22,1.25,1.02,M,0,1.12,0);K(.86,.86,.4,bauch,0,1.02,.36);K(.98,.72,.86,mx(M,0xffffff,.07),0,1.72,.03);auge(1.82,.4,.2,.19,.23);b(.34,.07,.08,0x24301e,0,1.52,.44,{b:.9});K(.1,.12,.08,0xfff4dc,-.1,1.52,.46);K(.1,.12,.08,0xfff4dc,.1,1.52,.46);
    for(const q of [-1,1])K(.3,.26,.26,d,q*.45,1.5,.1);
    if(v===0||v===3){b(.16,.34,.16,0xf4ead6,0,2.12,-.02,{f:'z'});K(.92,.5,.92,hut,0,2.32,-.02);for(const [x,z] of [[.2,.28],[-.26,.2],[0,-.3],[.3,-.12]])K(.17,.1,.17,0xfff4dc,x,2.48-Math.abs(x)*.2,z)}
    else{for(let i=0;i<5;i++)blatt(B,i%2?0x9cc04a:0x5fa23c,(i-2)*.13,2.2-Math.abs(i-2)*.05,-.02,.52-Math.abs(i-2)*.07,-(i-2)*.42);if(v===2)K(.2,.2,.2,0xff7ab8,.2,2.16,.16)}
    if(v===1)for(let i=0;i<4;i++)K(.24,.2,.24,0x9cc04a,-.36+i*.24,1.5+(i%2)*.12,-.42);
    L.forEach(l=>{Z(l,.36,.55,.36,d,0,-.4,0,{t:1.15});l.push([.44,.22,.56,dk(M,.55),0,-.69,.07,{f:'k'}])});
    A.forEach(a=>{Z(a,.26,.5,.26,M,0,-.22,0,{t:1.25});a.push([.42,.46,.42,mx(M,0xffffff,.05),0,-.58,0,{f:'k'}]);for(const q of [-1,0,1])a.push([.13,.2,.13,d,q*.12,-.8,.05,{f:'z',t:1.5}])})}
  if(type==='skel'){/* Hölzling: schlanke Holzfigur mit heller Maske */
    const H=[0x9a6a42,0x7a5a4a,0xa87a4a,0x6a5a52][v%4],d=dk(H,.7),mk=0xf4ead6,tu=[0xd8503a,0x3a7ad8,0xe0a83a,0x4aa06a][v%4];s=.44;
    b(.5,.62,.34,H,0,1.38,0,{t:1.35});b(.4,.26,.3,d,0,.92,0,{f:'z',t:1.2});for(let i=0;i<3;i++)b(.56-i*.07,.05,.38-i*.03,d,0,1.56-i*.17,.0,{b:1});K(.16,.16,.1,eye,0,1.42,.2,{g:1});
    b(.16,.2,.16,d,0,1.76,0,{f:'z'});K(.66,.74,.6,H,0,2.08,-.03);K(.58,.68,.3,mk,0,2.06,.2);auge(2.1,.32,.13,.13,.17);b(.05,.2,.05,tu,0,2.33,.32,{b:1});for(const q of [-1,1])b(.05,.16,.04,tu,q*.17,1.9,.32,{rz:q*.4,b:1});
    if(v!==2)for(const q of [-1,1]){b(.12,.5,.12,d,q*.3,2.5,-.05,{f:'e',t:.4,rz:-q*.45});b(.09,.3,.09,d,q*.5,2.6,-.05,{f:'e',t:.2,rz:-q*1.1});blatt(B,0x7fb544,q*.42,2.78,-.05,.3,-q*.2,0,.18)}
    else for(let i=0;i<6;i++)blatt(B,i%2?0x7fb544:0x9cc04a,Math.cos(i*1.05)*.2,2.42,Math.sin(i*1.05)*.2-.05,.4,-Math.cos(i*1.05)*.6,Math.sin(i*1.05)*.6,.2);
    b(.72,.14,.44,tu,0,1.68,0,{b:1});b(.18,.5,.06,tu,-.22,1.4,-.26,{rx:.25,b:1});
    L.forEach(l=>{Z(l,.17,.36,.17,H,0,-.18,0);l.push([.2,.18,.2,d,0,-.38,0,{f:'k'}]);Z(l,.13,.34,.13,H,0,-.56,0,{t:1.3});l.push([.22,.12,.36,d,0,-.74,.06,{b:.8}])});
    A.forEach(a=>{a.push([.24,.24,.24,d,0,-.04,0,{f:'k'}]);Z(a,.14,.34,.14,H,0,-.2,0);a.push([.17,.16,.17,d,0,-.38,0,{f:'k'}]);Z(a,.11,.32,.11,H,0,-.55,0,{t:1.3});a.push([.2,.2,.2,d,0,-.74,0,{f:'k'}])});
    const hold=(...a)=>A[1].push(a);if(v===0||v===3){hold(.09,.2,.09,0x5a3a26,0,-.74,.02,{f:'z',rx:1.57});hold(.34,.07,.1,0xe0b04a,0,-.74,.15,{b:1});hold(.16,.8,.05,0xdfe8f2,0,-.74,.58,{f:'o',rx:1.57})}
    if(v===1){hold(.07,1.7,.07,0x8a5a36,0,-.74,.3,{f:'z',rx:1.57});hold(.2,.46,.07,0xdfe8f2,0,-.74,1.32,{f:'o',rx:1.57})}
    if(v===2){A[0].push([.62,.12,.62,0x8a5a36,-.12,-.55,.05,{f:'z',rz:1.57}],[.3,.16,.3,0xe0b04a,-.18,-.55,.05,{f:'k'}],[.66,.06,.66,0xe0b04a,-.1,-.55,.05,{f:'z',rz:1.57}]);hold(.09,.5,.09,0x8a5a36,0,-.74,.2,{f:'z',rx:1.57});hold(.34,.34,.3,0x8a8f9a,0,-.74,.52,{f:'i'})}}
  if(type==='imp'){/* Flatterling: runder Kobold, fast nur Kopf, mit großen Ohren und Flügeln */
    const F=[0xe0584a,0xd87a2a,0xb04ad0,0x3a9ac8][v%4],d=dk(F,.68),h=mx(F,0xffe0a0,.45);s=.5;
    K(1.2,1.1,1.06,F,0,1.72,0);K(.74,.6,.3,h,0,1.52,.4);auge(1.86,.42,.25,.24,.28,d);b(.44,.11,.1,0x3a1220,0,1.46,.53,{b:1});for(const q of [-1,1]){b(.09,.14,.07,0xffffff,q*.13,1.44,.56,{f:'e',t:.2,rx:Math.PI});
      b(.3,.72,.12,F,q*.72,2.06,-.05,{f:'e',t:.1,rz:-q*1});b(.17,.5,.06,h,q*.7,2.05,.03,{f:'e',t:.1,rz:-q*1});b(.2,.42,.2,0xfff0d0,q*.3,2.36,.06,{f:'e',t:0,rz:-q*.35});
      b(.62,.95,.06,mx(F,0x2a1a4a,.35),q*.82,1.55,-.42,{f:'o',rz:-q*.95,ry:q*.4});b(.5,.7,.06,mx(F,0x2a1a4a,.2),q*.92,1.2,-.4,{f:'o',rz:-q*1.7,ry:q*.4})}
    K(.62,.72,.56,d,0,.98,0);for(let i=0;i<4;i++)K(.17-i*.02,.17-i*.02,.24,d,0,.95+i*i*.05,-.32-i*.17);b(.24,.3,.08,h,0,1.52,-.92,{f:'o',rx:.6});
    L.forEach(l=>{Z(l,.2,.62,.2,d,0,-.26,0);l.push([.28,.16,.42,dk(F,.5),0,-.7,.08,{f:'k'}])});A.forEach(a=>{Z(a,.15,.5,.15,d,0,-.3,0);a.push([.28,.28,.28,F,0,-.64,0,{f:'k'}])});
    if(v===1){A[1].push([.06,1.3,.06,0x6b4a34,0,-.66,.25,{f:'z',rx:1.57}]);for(const x of [-.15,0,.15])A[1].push([.08,.36,.06,0xdfe8f2,x,-.66,1.05,{f:'o',rx:1.57}])}}
  if(type==='hexer'){/* Kapuzenmagier: Glockenmantel und schwebende Kugel */
    const C_=[0x4a4a9a,0x2f7a8a,0x7a3f8a,0x3f5fae][v%4],lt=mx(C_,0xffffff,.22),g=0xffd86a;s=.52;
    b(1.3,1.25,1.2,C_,0,.72,0,{f:'z',t:.52});b(1.34,.12,1.24,g,0,.16,0,{f:'z'});b(.8,.6,.62,C_,0,1.52,0,{t:.8});K(.94,.3,.8,lt,0,1.74,0);K(.86,.92,.86,C_,0,2.06,-.05);b(.5,.7,.5,C_,0,2.55,-.24,{f:'z',t:.05,rx:-.55});K(.6,.62,.4,0x16122a,0,2.02,.26);auge(2.06,.4,.14,.15,.12);b(.16,.95,.06,lt,0,.75,.55,{rx:-.23,b:1});b(.24,.24,.1,g,0,1.68,.4,{f:'o'});
    A.forEach(a=>{Z(a,.52,.66,.52,C_,0,-.34,0,{t:.5});a.push([.56,.08,.56,g,0,-.66,0,{f:'z'}],[.24,.24,.24,0x8a7a9a,0,-.76,0,{f:'k'}])});
    A[1].push([.09,2,.09,0x7a5236,0,-.75,.05,{f:'z',rx:.9}],[.34,.44,.34,eye,0,-.02,.95,{f:'o',g:1,rx:.9}]);for(const q of [-1,1])A[1].push([.08,.46,.08,0x7a5236,q*.2,-.12,.84,{f:'e',t:.4,rx:.9,rz:-q*.4}])}
  if(type==='brute'){/* Felsriese: Körper aus Steinen, Moos auf den Schultern, Leuchten in den Fugen */
    const S_=[0x8f8b92,0x7f8a96,0x9a8a7a,0x858f86][v%4],d=dk(S_,.72),l_=mx(S_,0xffffff,.14),g=0x5ff2e6;s=.86;
    const st=(l,w,h,t,c,x,y,z,m)=>l.push([w,h,t,c,x,y,z,{f:'i',...m}]);
    st(B,1.62,1.2,1.12,S_,0,1.52,0,{s:v});st(B,1.1,.75,.9,d,0,.92,0,{s:v+1});K(.42,.42,.3,g,0,1.45,.46,{g:1});for(const [x,y,h,r] of [[-.32,1.62,.3,.8],[.34,1.3,.32,.7],[.28,1.72,.24,-.7],[-.26,1.2,.24,-.6]])b(.07,h,.06,g,x,y,.5,{g:.9,rz:r,b:1});
    st(B,.74,.66,.72,l_,0,2.16,.12,{s:v+3});b(.7,.14,.2,d,0,2.3,.42,{b:.8});auge(2.16,.45,.17,.16,.13);b(.48,.18,.28,d,0,1.94,.36,{b:.6});
    for(const q of [-1,1]){st(B,.78,.66,.8,l_,q*.8,1.92,-.02,{s:v+q+2});K(.62,.22,.62,0x7da544,q*.8,2.2,-.02);for(let i=0;i<2;i++)blatt(B,0x9cc04a,q*(.7+i*.2),2.4,-.05,.34,-q*(.1+i*.5),0,.16)}
    L.forEach(l=>{st(l,.52,.5,.52,d,0,-.22,0,{s:1});st(l,.6,.46,.66,S_,0,-.6,.05,{s:4})});
    A.forEach(a=>{st(a,.46,.56,.46,S_,0,-.2,0,{s:2});a.push([.34,.12,.34,g,0,-.46,0,{f:'z',g:.8}]);st(a,.72,.66,.72,l_,0,-.74,.02,{s:5})});
    if(v===2)for(const q of [-1,1])b(.2,.62,.2,0xf4ead6,q*.34,2.56,.05,{f:'e',t:0,rz:-q*.5});if(v===3)for(const [x,h,r] of [[-.4,.9,.4],[0,1.15,0],[.4,.8,-.4]])b(.3,h,.3,g,x,2,-.5,{f:'o',g:.6,rz:r,rx:-.35})}
  if(type==='kippbit'){/* Schalterling: runder Roboter, dessen Gesicht ein Bildschirm ist */
    const c=0x4a78d0,h=0xeef2fa,d=dk(c,.6);s=.72;b(1.16,1.06,1.02,h,0,1.34,0,{b:.95});b(1.2,.34,1.06,c,0,1.06,0,{b:.9});b(.9,.7,.1,0x101a30,0,1.46,.48,{b:.9});auge(1.52,.51,.2,.2,.24);b(.3,.06,.06,eye,0,1.26,.54,{g:1,b:1});
    for(const q of [-1,1]){b(.36,.18,.36,c,q*.6,1.5,0,{f:'z',rz:1.57});K(.2,.2,.2,0xffc84a,q*.7,1.5,0)}b(.34,.12,.34,c,0,1.92,0,{f:'z'});b(.08,.4,.08,0x8a94a8,.05,2.12,0,{f:'z',rz:-.35});K(.24,.24,.24,0x5ff2e6,.12,2.34,0,{g:1});
    L.forEach(l=>{Z(l,.2,.4,.2,0x8a94a8,0,-.3,0);l.push([.46,.3,.56,c,0,-.64,.05,{b:.9}])});A.forEach(a=>{Z(a,.16,.4,.16,0x8a94a8,0,-.38,0);a.push([.34,.34,.34,c,0,-.66,0,{f:'k'}])})}
  if(!B.length)return null;
  const hy={zombie:2.3,skel:2.4,imp:2.36,hexer:2.6,brute:2.5}[type]||2.3;
  if(o.elite&&!o.boss){/* seltene Gegner: leuchtende Krone */b(.78,.14,.78,eye,0,hy,0,{f:'z',g:.7});for(let i=0;i<6;i++){const q=i*1.047;b(.16,.38,.12,eye,Math.cos(q)*.34,hy+.2,Math.sin(q)*.34,{f:'o',g:.9})}if(o.elite===2)for(const q of [-1,1])b(.3,.7,.14,0xffd23b,q*(s+.12),1.95,-.1,{f:'o',g:.6,rz:-q*.5})}
  if(o.boss==='mini'){/* Wächter: Helm mit Busch und Hellebarde */K(.95,.62,.92,0x3a5ab8,0,hy-.1,0);b(1.04,.1,1,0xe0b04a,0,hy-.24,0,{f:'z'});b(.14,.44,.7,0xd8503a,0,hy+.3,-.06,{b:1});b(1.1,1.15,.09,0xd8503a,0,1.2,-.62,{rx:.14,t:.75,b:.6});A[1].push([.1,2.5,.1,0x8a5a36,0,-.74,.3,{f:'z',rx:1.57}],[.5,.6,.08,0xdfe8f2,0,-.55,1.3,{f:'o'}],[.2,.7,.08,0xf4f8ff,0,-.74,1.75,{f:'o',rx:1.57}])}
  if(o.boss==='act'){/* Boss von Akt 1: Felsriese mit Kristallkrone, großen Fäusten und Kristallen auf dem Rücken */const g=0x5ff2e6;
    for(let i=0;i<5;i++){const q=(i-2)*.42;b(.24,.62+.3*(2-Math.abs(i-2))*.5,.22,g,Math.sin(q)*.42,2.68-Math.abs(i-2)*.07,.08,{f:'o',g:.85,rz:-q})}b(.92,.2,.84,0xe0b04a,0,2.42,.1,{f:'e'});
    for(const [x,y,h,r] of [[-.62,2.3,1.5,.5],[-.24,2.55,1.9,.16],[.24,2.55,1.8,-.16],[.62,2.3,1.4,-.5]])b(.42,h,.4,i_(g,x),x,y,-.62,{f:'o',g:.45,rz:r,rx:-.4});
    b(1.3,.24,1,0xe0b04a,0,1.02,.02,{f:'e'});K(.3,.3,.2,g,0,1.02,.5,{g:1});A.forEach(a=>a.push([.98,.86,.98,0x8f8b92,0,-.8,.02,{f:'i',s:3}],[.8,.16,.8,0xe0b04a,0,-.44,0,{f:'e'}],...[-1,0,1].map(q=>[.2,.42,.2,g,q*.26,-.95,.46,{f:'o',g:.8,rx:1.3}])))}
  return {B,L,A,s:s+.02}}
const i_=(g,x)=>Math.abs(x)>.4?0x3fc8d8:g;
/* ---------- Waffen und Beutestücke: Teile um den Mittelpunkt, Griff bei y = 0 ---------- */
const HO=0x8a5a36,GO_=0xe8b84a,ST=0xc8d2e0,HE=0xf4f8ff;
const klinge=(l,w,c=ST)=>[[w,l*.84,w*.26,c,0,.03+l*.42,0,{t:.78,b:.9}],[w*.8,w*2.6,w*.26,c,0,.03+l*.84,0,{f:'o'}],[w*.2,l*.74,w*.32,0xf4f8ff,0,.05+l*.38,0,{t:.6,b:1,g:.3}]];
const WAF={
  schwert:()=>[[.06,.2,.06,0x5a3426,0,-.11,0,{f:'z'}],[.1,.1,.1,GO_,0,-.23,0,{f:'k'}],[.3,.06,.09,GO_,0,.01,0,{b:1}],[.08,.08,.11,0x5fd0ff,0,.01,0,{f:'k',g:.6}],...klinge(.86,.15)],
  zweihand:()=>[[.07,.42,.07,0x5a3426,0,-.16,0,{f:'z'}],[.13,.13,.13,GO_,0,-.4,0,{f:'k'}],[.46,.08,.12,GO_,0,.08,0,{b:1}],[.12,.12,.15,0xff6a4a,0,.08,0,{f:'k',g:.6}],...klinge(1.3,.22).map(q=>(q[5]+=.06,q))],
  hand:()=>[[.16,.3,.16,0x5a4a9a,0,-.18,0,{f:'z',t:.8}],[.2,.05,.2,GO_,0,-.03,0,{f:'z'}],[.14,.15,.12,0xe8b898,0,.05,0,{f:'k'}],...[-1,0,1].map(i=>[.035,.11,.035,0xe8b898,i*.045,.14,0,{f:'z',rz:-i*.2}])],
  stab:()=>[[.065,1.05,.065,HO,0,-.05,0,{f:'z',t:.8}],[.1,.08,.1,GO_,0,.32,0,{f:'z'}],...[0,1,2].map(i=>[.05,.3,.05,GO_,Math.cos(i*2.09)*.1,.48,Math.sin(i*2.09)*.1,{f:'e',t:.4,rz:-Math.cos(i*2.09)*.35,rx:Math.sin(i*2.09)*.35}])],
  zauberstab:()=>[[.05,.42,.05,0x4a3040,0,-.02,0,{f:'z',t:.7}],[.075,.1,.075,GO_,0,-.2,0,{f:'z'}],[.08,.05,.08,GO_,0,.18,0,{f:'z',t:1.4}]],
  schild:()=>[[.62,.05,.62,GO_,0,0,-.012,{f:'r',rx:1.57}],[.54,.08,.54,0x2f5fc0,0,0,.012,{f:'r',rx:1.57}],[.4,.09,.4,0x3f78e0,0,0,.016,{f:'r',rx:1.57}],[.13,.13,.1,GO_,0,0,.06,{f:'k'}],...[0,1,2,3].map(i=>[.07,.18,.05,HE,Math.sin(i*1.57)*.15,Math.cos(i*1.57)*.15,.05,{f:'o',rz:-i*1.57}])],
  koecher:()=>[[.17,.46,.17,HO,0,0,0,{f:'z',t:1.15}],[.21,.05,.21,GO_,0,.2,0,{f:'z'}],...[[-.04,.02],[.04,-.02],[0,.05]].flatMap(([x,z])=>[[.014,.2,.014,0xd8b07a,x,.3,z,{f:'z'}],[.05,.12,.014,0x9dff8a,x,.4,z,{f:'o',g:.6}]])],
  bogen:()=>[[.06,.24,.08,0x5a3426,0,0,0,{f:'z'}],...[1,-1].flatMap(s=>[[.05,.46,.06,HO,0,.31*s,-.06,{f:'z',rx:.28*s}],[.04,.18,.05,GO_,0,.55*s,-.17,{f:'e',rx:.65*s}]])],
  armbrust:()=>[[.09,.62,.1,HO,0,0,0,{b:.7,rx:1.57}],[.07,.16,.1,0x5a3426,0,-.09,.2,{b:.8,rx:-.3}],[.12,.1,.06,GO_,0,.02,-.29,{b:.8}],...[1,-1].map(s=>[.05,.38,.06,ST,.18*s,.02,-.25,{f:'e',t:.6,rz:-s*1.57,ry:s*.25}])],
  helm:()=>[[.5,.48,.5,ST,0,.05,0,{f:'k'}],[.54,.08,.54,GO_,0,-.04,0,{f:'z'}],[.07,.24,.06,GO_,0,-.08,.25,{b:.8}],[.08,.24,.4,0xd8503a,0,.3,-.02,{b:1}]],
  chest:()=>[[.5,.5,.28,ST,0,0,0,{t:1.25}],[.24,.2,.3,GO_,0,.06,.02,{f:'o'}],[.22,.16,.28,ST,-.33,.22,0,{f:'k'}],[.22,.16,.28,ST,.33,.22,0,{f:'k'}],[.5,.07,.3,GO_,0,-.24,0,{b:.8}]],
  boots:()=>[-1,1].flatMap(s=>[[.17,.32,.19,HO,s*.14,.06,-.04,{f:'z',t:1.15}],[.19,.14,.34,dk(HO,.8),s*.14,-.12,.05,{b:.9}],[.21,.06,.23,GO_,s*.14,.2,-.04,{f:'z'}]]),
  legs:()=>[[.42,.16,.26,GO_,0,.22,0,{b:.7}],[.19,.44,.22,ST,-.12,-.06,0,{t:1.1}],[.19,.44,.22,ST,.12,-.06,0,{t:1.1}],[.14,.14,.1,GO_,-.12,-.04,.1,{f:'k'}],[.14,.14,.1,GO_,.12,-.04,.1,{f:'k'}]],
  gloves:()=>[[.26,.26,.17,ST,0,-.02,0,{f:'k'}],[.3,.14,.24,GO_,0,-.2,0,{f:'z',t:.8}],...[-1.5,-.5,.5,1.5].map(i=>[.065,.2,.08,ST,i*.07,.15,0,{b:1}]),[.07,.18,.08,ST,.17,.02,0,{rz:-.8,b:1}]],
  ring:()=>[...[...Array(10).keys()].map(i=>[.1,.15,.09,GO_,Math.cos(i*.628)*.19,Math.sin(i*.628)*.19-.05,0,{b:1,rz:i*.628}]),[.2,.26,.2,0x5fd0ff,0,.24,0,{f:'o',g:.7}]],
  amulet:()=>[...[...Array(9).keys()].map(i=>{const q=-.4+i*.49;return [.06,.12,.05,GO_,Math.cos(q)*.21,Math.sin(q)*.2+.12,0,{b:1,rz:q}]}),[.2,.3,.12,0xff6a8a,0,-.2,0,{f:'o',g:.6}],[.24,.07,.13,GO_,0,-.1,0,{b:1}]]};
/* ---------- Symbole für Ausrüstung: weiche Zeichnung statt Bildpunkte. a Grundfarbe, b Farbe der Seltenheit ---------- */
const S1='stroke="#0008" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"',W_='<path fill="#fff" fill-opacity=".35" d="',ln=(d,c,w)=>`<path d="${d}" fill="none" stroke="#0008" stroke-width="${w+2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,fl=(d,c)=>`<path d="${d}" fill="${c}" ${S1}/>`;
const SYM={
  schwert:(a,b)=>fl('M39 5l4 4-3 7-19 19-8-8L32 8z',a)+W_+'M39 5L17 31l-4-4L32 8z"/>'+fl('M10 24l3-2 13 13-2 3-4-2-8-8z',b)+ln('M15 33l-6 6',b,3.4)+`<circle cx="8" cy="40" r="3.4" fill="${b}" ${S1}/>`,
  zweihand:(a,b)=>fl('M41 3l4 4-3 9-19 19-10-10L32 6z',a)+W_+'M41 3L18 30l-5-5L32 6z"/>'+fl('M6 22l4-3 19 19-3 4-6-4-10-10z',b)+ln('M16 32l-8 8',b,4.4)+`<circle cx="7" cy="41" r="4" fill="${b}" ${S1}/>`,
  stab:(a,b)=>ln('M10 43L31 17',a,4)+ln('M27 16c-3-7 3-13 9-11M36 21c6 1 10-5 8-11',a,2.6)+fl('M36 6l6 7-6 8-6-8z',b)+W_+'M36 6v15l-6-8z"/>',
  zauberstab:(a,b)=>ln('M10 40L30 20',a,4.4)+ln('M12 38l4-4',b,4.6)+fl('M35 5l2.6 6.4L44 14l-6.4 2.6L35 23l-2.6-6.4L26 14l6.4-2.6z',b)+`<circle cx="22" cy="9" r="2" fill="${b}"/><circle cx="41" cy="27" r="2" fill="${b}"/>`,
  bogen:(a,b)=>`<path d="M13 5L13 43" stroke="${b}" stroke-width="1.6"/>`+ln('M13 5c18 3 24 12 20 19-4 7-8 12-20 19',a,4)+ln('M7 24h30',b,2.2)+fl('M35 19l9 5-9 5z',b),
  armbrust:(a,b)=>ln('M24 10v31',a,6)+ln('M5 20c6-9 13-10 19-10s13 1 19 10',b,4)+`<path d="M5 20l19 8 19-8" fill="none" stroke="${b}" stroke-width="1.6"/>`+ln('M24 6v17',a,2.2),
  schild:(a,b)=>fl('M24 4c6 4 11 5 17 5 0 17-4 28-17 35C11 37 7 26 7 9c6 0 11-1 17-5z',a)+W_+'M24 4v40C11 37 7 26 7 9c6 0 11-1 17-5z"/>'+fl('M24 13l4 7 7 2-5 5 1 8-7-4-7 4 1-8-5-5 7-2z',b),
  koecher:(a,b)=>ln('M20 20L16 5M26 19V4M32 21l4-14',a,2)+fl('M13 6l3-3 4 4-1 5zM23 4l3-3 3 3-1 6h-4zM33 8l3-4 4 3-3 5z',b)+fl('M13 17h23l-3 25c-4 3-13 3-17 0z',a)+fl('M12 16h25v6H12z',b)+W_+'M14 23h6l1 20c-2 0-4-1-5-1z"/>',
  helm:(a,b)=>fl('M8 27C8 13 15 7 24 7s16 6 16 20v11l-8 4V29H16v13l-8-4z',a)+W_+'M8 27C8 13 15 7 24 7c-7 4-10 11-10 20v14l-6-3z"/>'+fl('M7 25h34v5H7z',b)+fl('M22 25h4v13h-4z',b)+fl('M24 8c-2-5 3-7 8-5 5 2 8 7 8 12-4-5-9-7-16-7z',b),
  chest:(a,b)=>fl('M13 6l7 4c3 2 5 2 8 0l7-4 9 8-5 9-3-2v21H12V21l-3 2-5-9z',a)+W_+'M13 6l7 4-3 32h-5V21l-3 2-5-9z"/>'+fl('M24 14l7 6-3 10h-8l-3-10z',b)+fl('M12 37h24v5H12z',b),
  boots:(a,b)=>fl('M7 6h13v20l3 7v8H7z',a)+fl('M27 6h13v18c0 5 5 6 5 11v6H27z',a)+W_+'M7 6h5v35H7zM27 6h5v35h-5z"/>'+fl('M6 6h15v6H6zM26 6h15v6H26z',b)+fl('M6 38h18v5H6zM26 38h20v5H26z',b),
  legs:(a,b)=>fl('M10 6h28l3 37H28l-4-22-4 22H7z',a)+W_+'M10 6h7l-3 37H7z"/>'+fl('M9 5h30l1 8H8z',b)+fl('M13 26l5-3 1 7-4 3zM35 26l-5-3-1 7 4 3z',b),
  gloves:(a,b)=>fl('M12 40V26l-6-8c-1-3 2-5 5-2l4 4V9c0-4 5-4 5 0V6c0-4 6-4 6 0v3c0-4 5-4 5 0v3c1-3 5-2 5 1v17l-4 10z',a)+`<path d="M20 9v11M26 9v11M31 12v9" stroke="#0006" stroke-width="1.6" stroke-linecap="round"/>`+fl('M10 35h24v8H10z',b),
  ring:(a,b)=>`<circle cx="24" cy="30" r="12" fill="none" stroke="#0008" stroke-width="8.4"/><circle cx="24" cy="30" r="12" fill="none" stroke="${a}" stroke-width="5.6"/><path d="M14 24a12 12 0 0 1 6-5" fill="none" stroke="#fff8" stroke-width="2" stroke-linecap="round"/>`+fl('M17 5h14l5 6-12 12L12 11z',b)+W_+'M17 5h7v18L12 11z"/>',
  amulet:(a,b)=>ln('M9 4c0 14 6 20 15 22 9-2 15-8 15-22',a,3)+fl('M24 22l9 9-9 14-9-14z',b)+W_+'M24 22v23l-9-14z"/>'+fl('M19 20h10v5H19z',a)};
return {an,AUS,form,PAL,baum,fels,klein,rand:rand_,ferne,gegner,WAF,SYM,mx,dk}})();
