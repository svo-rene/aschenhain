/* Aussehen: Baupläne für Gegner und Landschaft aus Blöcken.
   Ein Block ist [Breite, Höhe, Tiefe, Farbe, x, y, z, {g: Leuchten 0–1, rx, ry, rz: Drehung}].
   Das Spiel verschmilzt alle Blöcke eines Körperteils zu einem Modell und benutzt es für alle gleichen Gegner.
   Mehr Blöcke machen Gegner also schöner, ohne dass die Grafikkarte öfter angesprochen wird. */
const LOOK=(()=>{
const ch=(c,i)=>c>>i&255,mk=(r,g,b)=>(Math.max(0,Math.min(255,r))|0)<<16|(Math.max(0,Math.min(255,g))|0)<<8|(Math.max(0,Math.min(255,b))|0);
const dk=(c,k)=>mk(ch(c,16)*k,ch(c,8)*k,ch(c,0)*k),mx=(a,b,k)=>mk(ch(a,16)+(ch(b,16)-ch(a,16))*k,ch(a,8)+(ch(b,8)-ch(a,8))*k,ch(a,0)+(ch(b,0)-ch(a,0))*k);
/* Je Akt: Farbstich der Haut und Kleidung (bewusst andere Farben als der Boden, damit sich Gegner abheben; imp, br, zo: eigene Hautfarbe), Stoffe (cl), Schmuck- und Leuchtfarbe */
const TH=[
 {t:0x5a7a3a,k:.05,cl:[0x3f5fae,0x8a4a26,0x6a3f8a,0xa03a3a],a:0x4f8a35,m:0x8a8278,g:0x5ff2e6},
 {t:0x4a7a8a,k:.12,cl:[0x2a5a9a,0x2f7a6a,0x5a4aa0,0x9a9aa8],a:0xd8782a,m:0x9aa0a8,g:0xffb35a,imp:0x7a3ac0},
 {t:0x9a8a4a,k:.1,cl:[0x8a3a2a,0x5a3a7a,0xa8742a,0x3a4a8a],a:0x5a3e26,m:0x8a8a80,g:0x7dff7a,zo:0xa8a050},
 {t:0x8a94b0,k:.05,cl:[0x9a2430,0x1f4a9a,0x2f7a4a,0x6a3a9a],a:0xc9ced8,m:0xb8bdca,g:0xffd86a},
 {t:0xb08a5a,k:.1,cl:[0xb05a2a,0x8a2f3a,0xb8903a,0xb0a890],a:0x5ad8ff,m:0x8a8a92,g:0x5ad8ff},
 {t:0x5a6a8a,k:.12,cl:[0x2a4a9a,0xa02a2a,0x1f6a5a,0x5a2f7a],a:0xf2f6fc,m:0x6a7488,g:0x7aa2ff},
 {t:0x4a9a8a,k:.12,cl:[0x2a7a7a,0x5a7a3a,0x3a5a9a,0xb8a878],a:0xff3b6a,m:0x8a8a9a,g:0xff3b6a,imp:0xd8922a,br:0x5a8a80},
 {t:0x4a5a7a,k:.12,cl:[0x7a2a3a,0x1f4a8a,0x2a6a5a,0x5a3a7a],a:0xe8c04a,m:0x6a6e80,g:0xf2c14e,imp:0xb8222a},
 {t:0x7ab04a,k:.1,cl:[0xc8962a,0x2a8a7a,0xb84a2a,0x7a9a3a],a:0xff7ae0,m:0xa8a090,g:0xff7ae0,imp:0xe07a1a,br:0x6a9a5a}];
/* Drehung um die Hand: Teile, die ein Gegner hält, hängen am rechten Arm (y = -0,75 ist die Hand) */
function mob(type,area,v,o={}){
  const T=TH[area]||TH[0],D=o.D,B=[],L=[[],[]],A=[[],[]],eye=o.eye,brute=type==='brute',thin=type==='skel',bw=brute?1.1:.75,lw=thin?.2:brute?.4:.3,aw=thin?.17:brute?.36:.27;
  const skin=mx({imp:T.imp,brute:T.br,zombie:T.zo}[type]||D.skin,T.t,T.k),cloth=mx(D.body,T.cl[v%4],type==='zombie'?.9:.6),leg=mx(D.leg,dk(T.cl[(v+1)%4],.6),.4),sd=dk(skin,.72),b=(...a)=>B.push(a);
  const eyes=(y,z,w=.13,h=.1,dx=.13)=>{for(const s of [-1,1]){b(w+.05,h+.05,.03,dk(skin,.35),s*dx,y,z);b(w,h,.05,eye,s*dx,y,z+.01,{g:1})}};
  // Beine und Arme: Gelenk oben, y nach unten
  L.forEach((l,i)=>{if(thin){l.push([lw*.8,.4,lw*.8,skin,0,-.2,0],[lw*1.1,.12,lw*1.1,sd,0,-.42,0],[lw*.7,.36,lw*.7,skin,0,-.6,0],[lw*1.2,.08,.32,sd,0,-.76,.07])}
    else{const bare=type==='imp'?skin:leg;l.push([lw,.48,lw,bare,0,-.22,0],[lw*.86,.3,lw*.86,type==='zombie'&&v===1&&i?skin:dk(bare,.85),0,-.55,0],[lw*1.12,.16,lw*1.5,type==='imp'?0x2a1410:0x2c2420,0,-.72,.06])}});
  A.forEach((a,i)=>{if(thin)a.push([aw*.9,.34,aw*.9,skin,0,-.17,0],[aw*1.2,.1,aw*1.2,sd,0,-.36,0],[aw*.75,.32,aw*.75,skin,0,-.54,0],[aw*1.2,.12,aw*1.2,sd,0,-.73,0]);
    else{const sl=type==='hexer'?cloth:brute||type==='imp'?skin:cloth;a.push([aw*1.12,.34,aw*1.12,sl,0,-.14,0],[aw*.92,.32,aw*.92,type==='hexer'?dk(cloth,.8):skin,0,-.45,0],[aw*(brute?1.45:1.15),brute?.3:.18,aw*(brute?1.45:1.15),brute?sd:skin,0,-.69,0]);
      if(type==='hexer')a.push([aw*1.6,.16,aw*1.6,cloth,0,-.52,0])}});
  const hold=(...a)=>A[1].push(a);
  if(type==='zombie'){
    b(.75,.5,.43,cloth,0,1.4,0);b(.7,.36,.4,dk(cloth,.82),0,.98,0);b(.78,.07,.46,0x2a2018,0,.83,0);b(.12,.1,.04,T.m,0,.83,.24);b(.3,.12,.3,sd,0,1.66,.02);
    b(.55,.5,.52,skin,0,1.93,.02);b(.42,.12,.46,sd,0,1.7,.06);b(.32,.07,.05,0x2a1212,0,1.78,.28);b(.07,.07,.05,0xe8e0c8,-.08,1.8,.3);b(.07,.06,.05,0xe8e0c8,.07,1.77,.3);b(.09,.1,.08,sd,0,1.89,.3);
    b(.07,.14,.12,sd,-.3,1.92,0);b(.07,.14,.12,sd,.3,1.92,0);eyes(1.99,.27);
    b(.24,.2,.03,sd,.17,1.05,.21);b(.2,.03,.02,0xc9bfa5,.17,1.09,.23);b(.2,.03,.02,0xc9bfa5,.17,1.01,.23); // Loch im Hemd mit Rippen
    if(v===0){const h=[0x3a2a1a,0x6a3a1a,0x222028][area%3];b(.6,.14,.56,h,0,2.2,0);b(.58,.3,.12,h,0,2.02,-.26);b(.16,.12,.14,h,-.18,2.29,.12,{rz:.3});b(.14,.1,.12,h,.14,2.28,.05,{rz:-.3});b(.1,.4,.05,dk(cloth,1.3),-.2,1.42,.22)}
    if(v===1){b(.4,.1,.36,0xd87a8a,.06,2.2,0);b(.1,.06,.3,0xb85a6a,.06,2.26,0);b(.58,.1,.55,0xd8cfb8,0,2.1,.01,{rz:.12});A[0].push([.33,.2,.33,0xd8cfb8,0,-.4,0])}
    if(v===2){b(.64,.6,.3,dk(cloth,1.1),0,1.95,-.17);b(.66,.14,.56,dk(cloth,1.1),0,2.22,-.02);b(.6,.62,.24,T.cl[(area+1)%4],0,1.28,-.32);b(.4,.24,.1,dk(T.cl[(area+1)%4],.75),0,1.16,-.47);b(.09,.5,.05,dk(T.cl[(area+1)%4],.75),-.24,1.4,.22);b(.09,.5,.05,dk(T.cl[(area+1)%4],.75),.24,1.4,.22)}
    if(v===3){b(.62,.2,.6,0xd8a02a,0,2.2,0);b(.7,.05,.72,0xb8821a,0,2.1,.04);b(.16,.14,.08,0x3a3a3a,0,2.2,.32);b(.12,.1,.05,T.g,0,2.2,.36,{g:1});hold(.07,.7,.07,0x6b4a2a,0,-.75,.3,{rx:1.57});hold(.5,.1,.08,0x8a8a92,0,-.7,.62,{rx:.2,ry:1.57})}
  }
  if(type==='skel'){
    b(.13,.75,.13,sd,0,1.2,-.05);for(let i=0;i<4;i++){const w=.6-i*.05,y=1.55-i*.15;b(w,.07,.36,skin,0,y,.02);b(w-.1,.075,.3,0x15121a,0,y-.005,.04)}b(.1,.52,.05,skin,0,1.33,.21);b(.46,.14,.26,skin,0,.86,0);b(.7,.09,.2,skin,0,1.62,-.02);
    b(.52,.4,.5,skin,0,2,.0);b(.36,.17,.38,sd,0,1.74,.07);b(.34,.05,.03,0x15121a,0,1.79,.27);for(let i=-1;i<2;i++)b(.05,.07,.03,skin,i*.1,1.8,.275);b(.08,.09,.04,0x15121a,0,1.89,.25);eyes(2,.245,.11,.11);
    const M=mx(T.m,0x7a5a3a,.2);
    if(v===0){hold(.06,.05,.95,0xc9ced8,0,-.75,.55);hold(.24,.07,.07,M,0,-.75,.12);hold(.07,.07,.2,0x4a2e1c,0,-.75,0);b(.58,.17,.56,M,0,2.2,0);b(.09,.3,.05,M,0,2.02,.27)}
    if(v===1){hold(.07,.07,1.5,0x6b4a2a,0,-.75,.35);hold(.13,.05,.3,0xc9ced8,0,-.75,1.2);b(.8,.5,.06,T.cl[area%4],0,1.4,-.17);b(.7,.4,.05,dk(T.cl[area%4],.8),0,1,-.2,{rx:.15});b(.56,.09,.54,T.cl[area%4],0,2.12,0)}
    if(v===2){A[0].push([.08,.62,.5,0x6b4a2a,-.12,-.55,.05],[.09,.16,.16,M,-.15,-.55,.05],[.085,.05,.52,M,-.13,-.3,.05],[.085,.05,.52,M,-.13,-.8,.05]);hold(.08,.08,.55,0x6b4a2a,0,-.75,.25);hold(.2,.2,.22,0x77777f,0,-.75,.58,{rz:.78})}
    if(v===3){b(.3,.62,.2,0x5a3a22,.12,1.4,-.25,{rz:-.3});for(const x of [-.04,.04,.12])b(.03,.24,.03,0xe8dcc0,x+.2,1.82,-.25,{rz:-.3});b(.62,.42,.24,dk(T.cl[(area+2)%4],.8),0,2.02,-.2);b(.62,.12,.6,dk(T.cl[(area+2)%4],.8),0,2.24,-.02);A[1].push([.05,.95,.05,0x8a5a32,0,-.75,.18,{rx:-.2}],[.06,.3,.06,0x8a5a32,0,-.33,.06,{rx:-.7}],[.06,.3,.06,0x8a5a32,0,-1.2,.2,{rx:.45}])}
  }
  if(type==='imp'){
    const hot=mx(skin,0xffb04a,.35);b(.66,.44,.44,skin,0,1.42,0);b(.74,.42,.52,mx(skin,cloth,.4),0,1.02,.03);b(.5,.4,.1,hot,0,1.1,.26);
    b(.62,.5,.54,skin,0,1.93,.02);b(.5,.1,.06,0x2a0a0a,0,1.77,.29);for(const x of [-.17,-.06,.06,.17])b(.05,.07,.04,0xfff0d0,x,1.79,.32);b(.12,.12,.12,sd,0,1.9,.32);eyes(2.02,.28,.15,.12,.15);b(.2,.05,.06,sd,-.16,2.12,.29,{rz:-.35});b(.2,.05,.06,sd,.16,2.12,.29,{rz:.35});
    for(const s of [-1,1]){b(.34,.18,.06,skin,s*.42,1.98,-.02,{rz:s*.4});b(.62,.5,.05,mx(cloth,T.g,.15),s*.6,1.6,-.3,{ry:s*.5,rz:s*.35});b(.4,.34,.05,dk(cloth,.8),s*.98,1.72,-.44,{ry:s*.5,rz:s*.6});b(.06,.72,.07,dk(skin,.6),s*.36,1.66,-.26,{rz:s*-.6})}
    b(.12,.12,.4,skin,0,.9,-.4,{rx:.4});b(.1,.1,.36,skin,0,1.1,-.68,{rx:.9});b(.24,.2,.08,dk(skin,.6),0,1.32,-.78,{rz:.78});
    const H=dk(0x3a2418,1+area*.05);
    if(v!==2)for(const s of [-1,1]){b(.13,.24,.13,H,s*.2,2.26,.02,{rz:-s*.35});b(.09,.24,.09,H,s*.31,2.44,.02,{rz:s*.15})}
    if(v===0)b(.12,.3,.4,T.g,0,2.26,-.05,{g:.75});
    if(v===1){hold(.05,.05,1.3,0x4a3020,0,-.72,.2);hold(.4,.05,.06,T.m,0,-.72,.84);for(const x of [-.17,0,.17])hold(.05,.05,.26,T.m,x,-.72,.98)}
    if(v===2){b(.16,.5,.16,H,0,2.38,.1,{rx:.3});b(.66,.12,.58,0x4a3a2a,0,2.05,.01);for(const s of [-1,1]){b(.24,.22,.08,T.m,s*.16,2.03,.32);b(.17,.15,.05,eye,s*.16,2.03,.36,{g:1})}}
    if(v===3){for(let i=0;i<5;i++)b(.08,.14+.05*(2-Math.abs(i-2)),.1,T.a,0,2.3-i*.17,-.12-i*.07,{rx:-.4-i*.15});b(.72,.12,.5,T.cl[area%4],0,1.63,0);b(.22,.4,.06,T.cl[area%4],.18,1.42,.27)}
  }
  if(type==='hexer'){
    const g=T.g,tr=mx(cloth,g,.35);b(.74,.5,.46,cloth,0,1.4,0);b(.8,.38,.6,cloth,0,1.02,0);b(.92,.34,.72,dk(cloth,.88),0,.68,0);b(1.02,.3,.82,dk(cloth,.76),0,.38,0);b(1.05,.05,.85,tr,0,.25,0);b(.12,.95,.05,tr,0,.85,.34,{rx:-.2});b(.8,.08,.5,0x6a4a2a,0,1.16,0);b(.14,.14,.06,g,0,1.16,.27,{g:.9});
    b(.5,.46,.46,dk(skin,.55),0,1.92,.02);eyes(1.97,.25,.12,.08);b(1,.16,.56,dk(cloth,1.15),0,1.64,0);
    if(v===0||v===3){b(.66,.6,.2,cloth,0,1.95,-.24);b(.1,.58,.5,cloth,-.3,1.95,0);b(.1,.58,.5,cloth,.3,1.95,0);b(.68,.14,.62,cloth,0,2.24,-.02);b(.4,.2,.34,cloth,0,2.36,-.14,{rx:-.3});b(.22,.22,.24,cloth,0,2.44,-.32,{rx:-.7})}
    if(v===3)for(const s of [-1,1]){b(.07,.45,.07,0xd8cdb0,s*.26,2.5,0,{rz:-s*.5});b(.06,.26,.06,0xd8cdb0,s*.42,2.62,0,{rz:s*.3});b(.06,.24,.06,0xd8cdb0,s*.46,2.5,.03,{rz:-s*1.1})}
    if(v===1){b(1.06,.07,1.06,cloth,0,2.16,0);b(.58,.24,.58,cloth,0,2.3,0);b(.6,.08,.6,tr,0,2.22,0);b(.4,.26,.4,cloth,0,2.52,-.03,{rx:-.12});b(.22,.26,.22,cloth,.04,2.74,-.12,{rx:-.4});b(.38,.36,.1,0xd8d2c4,0,1.66,.27);b(.24,.2,.09,0xd8d2c4,0,1.42,.28)}
    if(v===2){b(.2,.16,.44,0xe0d8c0,0,1.86,.42,{rx:.25});b(.12,.1,.24,0xc8bc9c,0,1.79,.66,{rx:.4});b(.72,.1,.72,0x201820,0,2.16,0);b(.46,.34,.46,0x201820,0,2.36,0);b(.48,.07,.48,g,0,2.24,0,{g:.6})}
    // Stab in der Hand, gegen den Arm gedreht, damit er senkrecht steht
    hold(.07,1.9,.07,0x5a3a22,0,-.75,.05,{rx:.9});hold(.24,.24,.24,eye,0,-.08,.86,{g:1,rx:.9,ry:.6});for(const s of [-1,1])hold(.05,.34,.05,0x5a3a22,s*.17,-.12,.82,{rx:.9});
    A[0].push([.36,.1,.44,T.cl[(v+1)%4],0,-.8,.08,{rx:.9}],[.3,.05,.4,0xf0e8d0,0,-.75,.13,{rx:.9}]);
  }
  if(brute){
    const M=mx(T.m,0x55505a,.25),stone=v===1,sk=stone?mx(M,skin,.3):skin;
    if(stone){L.forEach(l=>l.forEach(q=>q[3]=dk(sk,.85)));A.forEach(l=>l.forEach(q=>q[3]=mx(q[3],sk,.8)))}
    b(1.14,.56,.62,sk,0,1.42,0);b(1,.46,.66,stone?dk(sk,.85):mx(skin,0xffffff,.08),0,1.02,.04);b(.48,.05,.05,dk(sk,.6),-.26,1.3,.32);b(.48,.05,.05,dk(sk,.6),.26,1.3,.32);b(1.08,.16,.7,0x33261c,0,.82,0);b(.26,.22,.08,M,0,.82,.36);b(.5,.34,.06,dk(cloth,.8),0,.62,.33);b(.5,.34,.06,dk(cloth,.8),0,.62,-.3);
    b(.6,.36,.4,sk,0,1.72,-.12);b(.54,.44,.5,sk,0,1.94,.08);b(.48,.17,.3,dk(sk,.8),0,1.76,.26);b(.56,.09,.12,dk(sk,.65),0,2.09,.32);eyes(2,.33,.12,.08);for(const s of [-1,1])b(.08,.2,.08,0xf0e6c8,s*.17,1.88,.4,{rz:-s*.15});
    if(v===0||v===2)for(const s of [-1,1]){b(.52,.26,.56,M,s*.68,1.66,0,{rz:-s*.25});b(.54,.07,.58,dk(M,.7),s*.7,1.55,0,{rz:-s*.25});for(const z of [-.14,.14])b(.09,.26,.09,0xe8dcc0,s*.74,1.86,z,{rz:-s*.35})}
    if(v===0){hold(.13,.13,.8,0x5a3a22,0,-.72,.4);hold(.36,.36,.55,0x4a2e1a,0,-.72,1);for(const [x,y] of [[.2,0],[-.2,0],[0,.2],[0,-.2]])hold(.1,.1,.1,M,x,-.72+y,1.05,{rz:.78});b(.12,.9,.05,0x5a3a22,.1,1.3,.34,{rz:.75})}
    if(stone){for(const [x,y,w,h,r] of [[-.3,1.45,.06,.4,.5],[-.18,1.2,.05,.3,-.5],[.34,1.32,.06,.5,-.3],[.2,1.02,.05,.26,.7]])b(w,h,.03,T.g,x,y,.36,{g:.9,rz:r});for(const s of [-1,1]){b(.5,.4,.5,dk(sk,.9),s*.66,1.72,-.02,{ry:.4});b(.24,.24,.24,sk,s*.8,1.98,-.1,{ry:.7})}A.forEach(a=>a.push([.04,.3,.42,T.g,0,-.45,0,{g:.8}]))}
    if(v===2){b(.6,.28,.6,M,0,2.18,.04);b(.1,.4,.08,M,0,2.02,.36);b(.62,.08,.62,dk(M,.7),0,2.06,.04);for(const s of [-1,1]){b(.2,.13,.13,0xe8dcc0,s*.4,2.24,.04);b(.11,.26,.11,0xe8dcc0,s*.5,2.38,.04)}b(.9,.5,.08,M,0,1.42,.32);b(.14,.5,.04,dk(M,.7),0,1.42,.37);A.forEach(a=>a.push([.44,.2,.44,M,0,-.42,0]))}
    if(v===3){for(const [x,y,z,w] of [[-.35,1.7,-.3,.5],[.3,1.74,-.32,.6],[0,1.5,-.4,.8],[.55,1.68,.05,.36],[-.56,1.7,.02,.4]])b(w,.3,.36,T.a===0xff3b6a?0x4a1a2a:mx(T.a,0x3a4a2a,.35),x,y,z,{rz:x*.3});b(.62,.2,.5,0x3a2a1c,0,2.18,-.02);b(.5,.4,.12,0x3a2a1c,0,1.6,.36);A[1].push([.5,.44,.5,M,0,-.8,.05,{ry:.5}])}
  }
  // Schmuck des Akts: je nach Variante auf dem Kopf, den Schultern oder am Rücken
  const hy=type==='hexer'?2.4:brute?2.2:type==='skel'?2.24:2.24,sx=bw/2+.12,on=(v+area)%3,sh=(...a)=>{b(-1*0+a[0],a[1],a[2],a[3],-sx+a[4],1.68+a[5],a[6],a[7]);b(a[0],a[1],a[2],a[3],sx-a[4],1.68+a[5],a[6],a[7]&&{...a[7],rz:-(a[7].rz||0)})};
  if(!o.boss||o.boss==='mini'){
    if(area===0){if(on===0){b(.5,.1,.46,0x4f8a35,.03,hy,0);b(.05,.2,.05,0x3f7a2a,.12,hy+.14,.08);b(.16,.08,.16,0xffd23b,.12,hy+.25,.08);b(.07,.1,.07,0xff7ab8,.12,hy+.27,.08)}else if(on===1)sh(.32,.12,.4,0x4f8a35,0,.02,0);else{b(.5,.6,.08,0x1f4a3a,0,1.32,-.28);for(const [x,y,w,h] of [[-.12,1.42,.04,.3],[.02,1.3,.3,.04],[.14,1.2,.04,.24]])b(w,h,.03,T.g,x,y,-.33,{g:1})}}
    if(area===1){if(on!==1){b(.7,.12,.58,0xc8622a,0,1.68,0);b(.18,.5,.07,0xc8622a,-.2,1.42,-.3,{rz:.15})}if(on)for(const [x,z,r] of [[-.16,.1,.4],[.12,-.08,-.5],[.02,.16,1]])b(.24,.05,.18,[0xd8782a,0xe8a83a,0xa83a1a][(x*50+50|0)%3],x,hy+.04,z,{ry:r,rz:.25*r})}
    if(area===2){if(on===0)for(const [x,z,k] of [[-.13,0,1],[.14,.06,.7],[.04,-.16,.5]]){b(.08*k,.24*k,.08*k,0xe8dcc0,x,hy+.1*k,z);b(.3*k,.12*k,.3*k,0x3fc07a,x,hy+.26*k,z);b(.1*k,.03,.1*k,T.g,x,hy+.33*k,z,{g:1})}else if(on===1){b(.08,1.05,.06,0x5a3e26,-.14,1.25,.26*(brute?1.5:1),{rz:.5});b(.08,1.05,.06,0x4a3220,.16,1.25,.26*(brute?1.5:1),{rz:-.45});L[0].push([lw*1.15,.08,lw*1.15,0x5a3e26,0,-.35,0,{rz:.3}])}else sh(.1,.4,.1,0x5a3e26,0,.18,-.05,{rz:.4})}
    if(area===3){if(on===0){sh(.4,.2,.46,0xc9ced8,.02,.02,0,{rz:.2});sh(.42,.05,.48,0xd8b04a,.02,-.08,0,{rz:.2})}else if(on===1&&type!=='hexer'){b(.62,.2,.6,0xb8bdca,0,hy-.02,0);b(.08,.26,.6,[0xc83a3a,0x3a5ac8,0xd8b04a,0x7a3ac8][v],0,hy+.16,-.04)}else{b(.66,.95,.05,[0xc83a3a,0x3a5ac8,0xd8b04a,0x7a3ac8][v],0,1.2,-.33*(brute?1.3:1),{rx:.1});b(.2,.2,.04,0xffd86a,0,1.32,-.37*(brute?1.3:1),{rz:.78})}}
    if(area===4){for(const [x,y,h,r] of on===0?[[-.2,1.55,.5,.5],[.05,1.62,.7,.1],[.26,1.5,.45,-.5]]:on===1?[[-sx,1.78,.36,.3],[sx,1.8,.42,-.3]]:[[-.12,hy+.05,.3,.3],[.12,hy+.08,.4,-.2]])b(.14,h,.14,T.g,x,y+h*.2,on===0?-.3:0,{g:.7,rz:r,rx:on===0?-.5:0,ry:.6})}
    if(area===5){if(on===0||on===2){b(.62,.11,.6,0xf2f6fc,0,hy,0);b(.4,.08,.36,0xffffff,-.04,hy+.08,0)}if(on)b(.72,.14,.6,[0xc83a3a,0x3a6ac8,0x3a9a6a,0xe8a83a][v],0,1.68,.01),b(.17,.5,.06,[0xc83a3a,0x3a6ac8,0x3a9a6a,0xe8a83a][v],.18,1.42,.28*(brute?1.4:1));sh(.3,.07,.36,0xf2f6fc,0,.08,0)}
    if(area===6){const z=type==='skel'?.25:brute?.39:type==='hexer'?.26:.24;if(on===0){b(.05,.4,.03,T.g,0,1.38,z,{g:1});b(.26,.05,.03,T.g,0,1.46,z,{g:1});b(.16,.05,.03,T.g,.04,1.26,z,{g:1,rz:.6})}else if(on===1){for(let i=0;i<6;i++)b(.13,.08,.07,0x8a8a96,-.33+i*.13,1.6-i*.12,z,{rz:-.7+(i%2)*1.4})}else sh(.1,.42,.1,0x2a1a24,0,.2,0,{rz:.5})}
    if(area===7){if(on===0&&type!=='hexer'){b(.64,.14,.62,0xe8c04a,0,hy-.02,0);for(const s of [-1,1])for(let i=0;i<4;i++)b(.13,.13,.4,i%2?0x2a5a9a:0xe8c04a,s*.34,hy-.14-i*.13,-.03);b(.08,.2,.08,0xe8c04a,0,hy+.08,.32)}else if(on===1){for(let i=0;i<4;i++)b(bw+.05,.07,brute?.72:.48,0xe0d0a4,0,.95+i*.19,0,{rz:.14*(i%2?1:-1)})}else{b(bw+.12,.12,.56,0xe8c04a,0,1.66,0);b(bw,.08,.5,0x2a5a9a,0,1.58,.03)}}
    if(area===8){for(const [x,y,z,r] of on===0?[[-.16,hy,0,.35],[.16,hy,0,-.35],[0,hy,-.14,0]]:on===1?[[-sx,1.72,0,.4],[sx,1.72,0,-.4]]:[[-.2,1.5,-.3,.9],[.2,1.5,-.3,-.9]]){b(.05,.42,.05,0x8a5ad0,x-Math.sin(r)*.2,y+.2,z,{rz:r});b(.15,.15,.15,(x+y)*10%2>1?0x7ad8ff:T.g,x-Math.sin(r)*.44,y+.42,z,{g:1,ry:.7})}}
  }
  // Seltene Gegner tragen eine leuchtende Krone, goldene zusätzlich einen Umhang
  if(o.elite&&!o.boss){const y=hy+(type==='hexer'?.34:.22);b(.6,.09,.6,eye,0,y,0,{g:.9});for(const [x,z] of [[-.25,.25],[.25,.25],[-.25,-.25],[.25,-.25],[0,.27]])b(.1,.24,.1,eye,x,y+.15,z,{g:.9});sh(.12,.36,.12,eye,0,.2,-.05,{g:.7,rz:.45});
    if(o.elite===2)b(bw+.1,1.2,.06,0x7a1a2a,0,1.08,-.42*(brute?1.2:1),{rx:.14}),b(bw+.14,.1,.07,0xffd23b,0,.5,-.52*(brute?1.2:1),{g:.6})}
  if(o.boss)boss(o,area,B,A,L,T,b,hold,eye);
  if(o.xmas)for(const l of [B,...L,...A])for(const q of l)if(!(q[7]&&q[7].g)&&q[3]!==0xff8a2a)q[3]=mx(q[3],0xf4faff,.78);
  return {B,L,A,s:sx}}
/* Besondere Gegnerart je Akt: eigene Umrisse statt der üblichen Figur. sei: linke oder rechte Klammer. Gelenke: Beine (±0,2 | 0,8), Arme (±s | 1,6) */
function art(type,area,sei,o){const T=TH[area]||TH[0],B=[],L=[[],[]],A=[[],[]],b=(...a)=>B.push(a),D=o.D,g=T.g,eye=o.eye,sk=D.skin,cl=D.body;let s=.7;
  const auge=(y,z,dx=.16,w=.15,h=.17)=>{for(const q of [-1,1]){b(w+.07,h+.07,.04,dk(sk,.3),q*dx,y,z);b(w,h,.06,eye,q*dx,y,z+.02,{g:1})}},fuss=(c,h=.5,w=.24)=>L.forEach(l=>l.push([w,h,w,dk(c,.7),0,-h/2+.02,0],[w*1.3,.15,w*1.7,0x2a2430,0,-.72,.07]));
  if(type==='kippbit'){b(1.05,1,.95,sk,0,1.3,0);b(.84,.74,.06,0x0c1626,0,1.32,.48);auge(1.42,.52,.19);b(.36,.07,.05,eye,0,1.13,.52,{g:1});for(const q of [-1,1]){for(let i=0;i<3;i++)b(.16,.09,.12,0xd8b04a,q*.6,1+i*.3,-.1);b(.1,.1,.97,cl,q*.5,1.79,0)}b(.6,.12,.6,cl,0,1.85,0);b(.12,.34,.12,0xd8b04a,0,2.03,0);b(.2,.2,.2,g,0,2.26,0,{g:1});fuss(cl);A.forEach(a=>a.push([.2,.42,.22,cl,0,-.42,0],[.26,.2,.28,dk(sk,.8),0,-.7,.04]));s=.74}
  if(type==='schleifling'){const n=14,r=.82;for(let i=0;i<n;i++){const q=i/n*6.283,h=i%7===0;b(.5,.4,.26,h?g:i%2?sk:dk(sk,.8),0,Math.cos(q)*r,Math.sin(q)*r,{rx:q,g:h?.9:0});if(i%2)b(.3,.2,.2,0xf0e0c0,0,Math.cos(q)*(r+.2),Math.sin(q)*(r+.2),{rx:q})}for(let i=0;i<3;i++)b(.16,1.4,.14,cl,0,0,0,{rx:i*1.047});b(.62,.42,.42,cl,0,0,0);for(const q of [-1,1]){b(.05,.3,.3,0x1a1420,q*.32,0,0);b(.06,.2,.2,eye,q*.34,0,0,{g:1})}}
  if(type==='synapsling'){for(const q of [-1,1]){b(.56,.72,.95,sk,q*.29,1.6,0);b(.5,.5,.74,mx(sk,0xffffff,.14),q*.27,1.86,-.02);b(.3,.4,.6,dk(sk,.85),q*.52,1.55,-.04);for(let i=0;i<3;i++)b(.44,.06,.05,dk(sk,.55),q*.29,1.9-i*.2,.46-(i?0:.09),{rz:q*(i%2?.4:-.35)})}b(.06,.8,.98,dk(sk,.5),0,1.66,0);auge(1.5,.5,.2,.17,.2);for(let i=0;i<5;i++){const q=i/5*6.283;b(.09,.6,.09,dk(sk,.7),Math.sin(q)*.26,1,Math.cos(q)*.26,{rx:-Math.cos(q)*.3,rz:Math.sin(q)*.3});b(.15,.15,.15,g,Math.sin(q)*.36,.68,Math.cos(q)*.36,{g:1,ry:.7})}A.forEach((a,i)=>a.push([.1,.7,.1,dk(sk,.7),0,-.3,0],[.18,.18,.18,g,0,-.7,0,{g:1,rz:.7}]));s=.62}
  if(type==='klammerling'){const q=sei?1:-1,n=9;for(let i=0;i<n;i++){const t=i/(n-1)*2-1,x=q*(.42*(1-t*t)-.2);b(.36,.32,.42,i%2?sk:mx(sk,0xffffff,.1),x,1.62+t*.98,0,{rz:q*t*.75});if(i===0||i===n-1)b(.4,.2,.46,g,x-q*.1,1.62+t*1.06,0,{rz:q*t*.75,g:.8})}auge(1.78,.24,.1,.12,.17);B.slice(-4).forEach(w=>w[4]+=q*.2);b(.24,.06,.05,0x1a1020,q*.2,1.55,.23);fuss(cl);A.forEach((a,i)=>a.push([.15,.5,.15,cl,0,-.3,0],[.22,.2,.22,sk,0,-.6,.04]));s=.46}
  if(type==='huepfpaket'){b(1.15,.95,1,sk,0,1.3,0);b(1.17,.97,.2,0xe8dcc0,0,1.3,0);b(.2,.97,1.02,0xe8dcc0,0,1.3,0);b(1.2,.07,1.05,dk(sk,.7),0,.83,0);auge(1.42,.52,.24);b(.3,.08,.05,0x2a1a10,0,1.14,.52);b(.38,.26,.05,0xf6f2e8,-.34,1.06,.5);b(.26,.04,.02,0x2a3a6a,-.34,1.1,.54);b(.26,.04,.02,0x2a3a6a,-.34,1.02,.54);for(const q of [-1,1]){b(.52,.05,.7,mx(sk,0xffffff,.12),q*.5,1.92,0,{rz:q*.7})}b(.06,.5,.06,0x4a5468,.3,2.05,-.2);b(.16,.16,.16,g,.3,2.34,-.2,{g:1});fuss(cl);A.forEach(a=>a.push([.16,.4,.16,cl,0,-.4,0]));s=.68}
  if(type==='koeder'){const G=0xe8c04a;b(1.5,.62,1,sk,0,.4,0);for(const x of [-.6,0,.6])b(.13,.66,1.04,G,x,.4,0);b(1.54,.09,1.04,G,0,.68,0);b(1.3,.06,.8,0x3a0a1a,0,.71,0);for(let i=0;i<6;i++)b(.11,.17,.08,0xfff4d8,-.55+i*.22,.79,.42);A[0].push([1.5,.34,1,mx(sk,0xffffff,.06),0,.17,.42],[1.38,.16,.84,sk,0,.4,.42],[1.54,.09,1.04,G,0,.04,.42]);for(const x of [-.6,0,.6])A[0].push([.13,.42,1.03,G,x,.2,.42]);A[0].push([.3,.32,.1,G,0,.02,.95],[.12,.14,.06,0x3a2a10,0,.0,1.01]);for(const x of [-.3,.3])A[0].push([.24,.2,.08,eye,x,-.06,.6,{g:1}]);for(let i=0;i<5;i++)A[0].push([.1,.14,.08,0xfff4d8,-.44+i*.22,-.07,.86]);s=.01}
  if(type==='konstruktor'){b(1.9,.34,1.6,0x5a5e6c,0,.17,0);b(1.5,1.3,1.2,sk,0,.98,0);b(1.6,.16,1.3,cl,0,1.66,0);b(1.2,.4,.9,mx(sk,0xffffff,.1),0,1.92,0);b(.74,.84,.1,0x140e1c,0,.78,.6);b(.6,.12,.06,g,0,1.26,.64,{g:1});for(const q of [-1,1])b(.1,.86,.14,g,q*.42,.78,.6,{g:.7});auge(1.94,.46,.25,.2,.18);b(.26,.7,.26,0x5a5e6c,-.42,2.36,-.2);b(.34,.12,.34,0x3a3e4a,-.42,2.74,-.2);b(.5,.1,.08,0xf2c14e,.2,1.44,.62);A.forEach((a,i)=>{for(let k=0;k<8;k++){const q=k/8*6.283;a.push([.16,.24,.22,0xd8b04a,0,-.55+Math.cos(q)*.42,Math.sin(q)*.42,{rx:q}])}a.push([.12,.72,.72,0xa88430,0,-.55,0],[.2,.22,.22,0x3a3e4a,0,-.55,0])});s=.86}
  if(type==='dublette'){b(1.3,1.14,1.2,sk,0,.66,0);for(const y of [.4,.76,1.1])b(1.33,.05,1.23,g,0,y,0,{g:.55});for(const x of [-.32,.32])b(.05,1.16,1.22,g,x,.66,0,{g:.55});b(1.33,.2,1.23,cl,0,1.2,0);auge(.86,.62,.24,.2,.24);b(.4,.09,.05,0x1a1020,0,.5,.62);s=.7}
  if(type==='stapler'){b(1.25,.36,1.15,sk,0,.8,0);b(1.4,.12,1.3,g,0,.98,0,{g:.35});auge(.82,.6,.26,.2,.16);for(const q of [-1,1])b(.1,2.1,.1,0x6a5a7a,q*.62,1.95,-.5);b(1.34,.1,.1,0x6a5a7a,0,2.98,-.5);fuss(cl,.55,.3);A.forEach((a,i)=>a.push([.2,.5,.2,cl,0,-.7,.1,{rx:-.4}],[.34,.14,.5,dk(sk,.8),0,-.95,.3]));s=.78}
  return {B,L,A,s}}
/* Bosse: jeder Akt-Boss ist an seinem Aufbau zu erkennen */
function boss(o,a,B,A,L,T,b,hold,eye){
  const G=T.g,arc=(n,r,y,z,w,c,f,t0=0,t1=Math.PI*2)=>{for(let i=0;i<n;i++){const q=t0+(t1-t0)*(i/(t1-t0>6?n:n-1));b(w,w*1.7,w,c,Math.cos(q)*r,y+Math.sin(q)*r,z,{g:f,rz:q})}};
  if(o.xmas){b(.12,.12,.55,0xff8a2a,0,1.94,.55);b(.9,.08,.9,0x1a1a22,0,2.24,.02);b(.6,.5,.6,0x1a1a22,0,2.5,.02);b(.64,.12,.64,0xc83a3a,0,2.32,.02);for(const y of [1.5,1.25,1])b(.12,.12,.08,0x1a1a22,0,y,.38);return}
  if(o.boss==='mini'){b(.66,.2,.62,0x2a3a6a,0,2.22,.04);b(.7,.05,.3,0x1a1a24,0,2.13,.42);b(.18,.16,.06,G,0,2.24,.37,{g:1});hold(.1,.1,2.3,0x5a3a22,0,-.72,.3);hold(.1,.5,.45,0xc9ced8,0,-.6,1.3);hold(.09,.09,.4,0xe8ecf4,0,-.72,1.62);b(.86,.95,.06,0x2a3a6a,0,1.15,-.4,{rx:.1});for(let i=0;i<3;i++)b(.05,.2,.05,0xd8b04a,-.42+i*.09,.68,.36,{rz:(i-1)*.25});return}
  if(a===0){for(const s of [-1,1]){b(.16,.7,.14,G,s*.85,2.2,0,{g:.9});b(.6,.16,.14,G,s*.85,2.2,0,{g:.9});b(.46,.3,.5,0x1f4a3a,s*.7,1.72,0)}b(.8,.6,.1,0x1f4a3a,0,1.35,.34);for(const [x,y,w,h] of [[-.25,1.4,.05,.4],[.25,1.4,.05,.4],[0,1.58,.5,.05],[0,1.22,.5,.05],[0,1.4,.16,.16]])b(w,h,.05,G,x,y,.4,{g:1});b(.62,.24,.6,0x2f6a52,0,2.24,.05);for(const x of [-.2,0,.2])b(.05,.3,.05,0xd8b04a,x,2.46,.05)}
  if(a===1){arc(22,1.15,1.65,-.5,.17,G,.85);arc(16,.78,1.65,-.5,.11,0xd8782a,0);b(.3,.34,.2,G,1.15,1.65,-.5,{g:1,rz:.78});b(.62,.2,.6,0x8a3a1a,0,2.22,.05);for(const s of [-1,1])b(.12,.5,.12,0xffc86a,s*.3,2.46,.05,{rz:-s*.6})}
  if(a===2){for(const s of [-1,1]){b(.15,.7,.15,0x5a3e26,s*.3,2.45,0,{rz:-s*.5});b(.11,.5,.11,0x5a3e26,s*.62,2.7,0,{rz:-s*1});b(.1,.46,.1,0x5a3e26,s*.42,2.86,0,{rz:s*.25});b(.4,.28,.4,0x3a7a3a,s*.86,2.9,0);b(.34,.26,.34,0x4a8a3a,s*.38,3.12,0);b(.14,1.3,.12,0x4a3220,s*.36,1.2,.36,{rz:s*.35})}b(.3,.3,.1,G,0,1.4,.38,{g:1,rz:.78});for(const q of L)q.push([.62,.12,.12,0x5a3e26,0,-.72,.2,{ry:.6}],[.62,.12,.12,0x5a3e26,0,-.72,-.1,{ry:-.6}])}
  if(a===3){b(.66,.16,.62,0xe8c04a,0,2.24,.05);for(const [x,z] of [[-.28,.3],[0,.32],[.28,.3],[-.28,-.2],[.28,-.2]])b(.12,.32,.1,0xe8c04a,x,2.44,z);b(.12,.12,.08,0xff4a5a,0,2.26,.38,{g:1});b(1.5,1.75,.08,0x8a1f2f,0,1.05,-.48,{rx:.12});b(1.55,.14,.1,0xf4f0e8,0,.2,-.6);b(1.3,.2,.7,0xf4f0e8,0,1.74,-.05);b(.9,.6,.1,0xc9ced8,0,1.4,.33);b(.3,.3,.05,0xffd86a,0,1.42,.4,{rz:.78,g:.6});hold(.12,.12,1.6,0xe8c04a,0,-.72,.4);hold(.34,.34,.34,0xffd86a,0,-.72,1.3,{g:.8,rz:.78})}
  if(a===4){arc(20,1.02,2.05,-.42,.12,G,.8);arc(24,1.28,2.05,-.42,.12,G,.8);for(const s of [-1,1])for(let i=0;i<3;i++)b(.16,.7-i*.14,.16,0x3aa8d8,s*(.55+i*.18),1.9-i*.1,-.1,{rz:-s*(.25+i*.3),ry:.5,g:.35});b(.5,.5,.08,0x1a3a5a,0,1.38,.34);b(.34,.05,.05,G,0,1.38,.4,{g:1});b(.12,.14,.05,G,.16,1.38,.4,{g:1,rz:.78})}
  if(a===5){for(const s of [-1,1]){b(.5,1.3,.5,0x8a94a8,s*.88,2.05,-.12);b(.62,.16,.62,0x6a7488,s*.88,2.75,-.12);b(.56,.12,.56,0xf4f8ff,s*.88,2.86,-.12);for(let i=0;i<3;i++)b(.3,.08,.05,i===1?0x7dffb8:G,s*.88,2.4-i*.24,.15,{g:1})}b(1.5,.2,.4,0x6a7488,0,2.62,-.2);for(let i=-2;i<3;i++)b(.05,.5,.05,0x4a5468,i*.22,2.35,-.2);b(.62,.14,.6,0xf4f8ff,0,2.2,.05)}
  if(a===6){for(const [x,y,z,r] of [[-.52,2.12,.04,.5],[.52,2.12,.04,-.5],[-.86,1.8,.14,.95],[.86,1.8,.14,-.95]]){const c=0x7a2a42;b(.2,.6,.22,dk(c,.8),x*.72,y-.22,z-.08,{rz:r});b(.4,.34,.42,c,x,y+.18,z+.1);b(.32,.12,.3,dk(c,.7),x,y+.02,z+.26);for(const s of [-1,1]){b(.09,.07,.05,G,x+s*.1,y+.23,z+.33,{g:1});b(.05,.13,.05,0xfff0d8,x+s*.1,y-.02,z+.42)}b(.08,.2,.2,G,x,y+.42,z,{g:.6})}b(.1,.3,.4,G,0,2.3,0,{g:.6})}
  if(a===7){for(const [i,c] of [0xe8c04a,0x2a5a9a,0xe8c04a].entries())b(1.3-i*.28,.14,.72,c,0,1.72+i*.05,0);b(.72,.2,.64,0xe8c04a,0,2.2,.02);for(const s of [-1,1])for(let i=0;i<5;i++)b(.16,.13,.44,i%2?0x2a5a9a:0xe8c04a,s*.38,2.1-i*.13,-.02);b(.12,.34,.12,0xe8c04a,0,2.4,.3);for(let y=0;y<3;y++)for(let x=0;x<3;x++)b(.26,.17,.05,(x+y)%2?0xe8d8a8:0xb8863a,(x-1)*.29,1.46-y*.2,.36);for(const s of [-1,1]){b(.12,1.7,.12,G,s*.3,1.75,-.55,{g:.6,rz:s*.75})}}
  if(a===8){const N=[[-.7,2.5],[-.25,2.85],[.3,2.78],[.75,2.45],[-.95,1.95],[.95,1.9],[0,3.25]];for(const [i,[x,y]] of N.entries()){b(.24,.24,.24,i%2?0x7ad8ff:G,x,y,-.12,{g:1,ry:.6,rx:.4});const [x2,y2]=i===6?N[1]:i<3?N[i+1]:[0,2.1],l=Math.hypot(x2-x,y2-y);b(.05,l,.05,0xb07bff,(x+x2)/2,(y+y2)/2,-.12,{g:.5,rz:-Math.atan2(x2-x,y2-y)})}b(.66,.3,.6,0xd87ab8,0,2.24,.03);b(.1,.34,.62,0xa84a88,0,2.26,.03);for(const y of [1.55,1.38,1.2])b(.7,.05,.04,G,0,y,.36,{g:.8,rz:(y*50%3-1)*.2})}
}
/* ---------- Landschaft ----------
   p(w,h,d,Farbe,x,y,z,leuchtet,Drehung) setzt einen Block. Fußpunkt ist (x,y,z). */
function tree(a,p,x,y,z,A_,R){const r=(l,h)=>l+R()*(h-l),pk=l=>l[R()*l.length|0],h=r(2.6,5),s=r(2.4,3.8),lc=pk(A_.leaf),lt=mx(lc,0xffffff,.12),t=(w,hh,yy,c)=>p(w,hh,w,c,x,y+yy,z),a0=R()*6.28;
  if(a===5){t(.6,1.6,.5,0x4a3426);for(let i=0;i<4;i++){const w=s*(1.05-i*.24),yy=1.5+i*h*.27;p(w,h*.22,w,lc===0xe6ecf2?0x2f5252:lc,x,y+yy,z,0,{ry:i*.4+a0});p(w*.92,.14,w*.92,0xeef4fb,x,y+yy+h*.12,z,0,{ry:i*.4+a0})}return}
  if(a===7){if(R()<.45){t(.75,h*.8,h*.35,0x5a7a3a);for(const s_ of R()<.7?[-1,1]:[1]){const y2=r(.9,h*.45);p(.8,.45,.5,0x4f6e34,x+s_*.6,y+y2,z);p(.45,1.1,.45,0x5a7a3a,x+s_*.95,y+y2+.5,z)}p(.3,.2,.3,0xff7ab8,x,y+h*.76,z);return}
    for(let i=0;i<4;i++)p(.5,h*.3,.5,i%2?0x8a6a42:0x7a5c38,x+Math.cos(a0)*i*.18,y+h*.13+i*h*.27,z+Math.sin(a0)*i*.18,0,{rz:.05*i});const tx=x+Math.cos(a0)*.65,tz=z+Math.sin(a0)*.65,ty=y+h*1.1;for(let i=0;i<7;i++){const q=i/7*6.28+a0;p(1.7,.1,.5,i%2?lc:lt,tx+Math.cos(q)*.85,ty+.05,tz+Math.sin(q)*.85,0,{ry:-q,rz:-.3});p(.9,.09,.4,lc,tx+Math.cos(q)*1.9,ty-.42,tz+Math.sin(q)*1.9,0,{ry:-q,rz:-.75})}return}
  if(a===6){const c=0x3a2832;t(.7,h,h*.45,c);p(1.1,.35,1.1,c,x,y+.1,z,0,{ry:.6});for(let i=0;i<5;i++){const q=a0+i*1.3,l=r(1,1.9),yy=h*(.55+i*.1);p(.22,l,.22,c,x+Math.cos(q)*l*.38,y+yy+l*.25,z+Math.sin(q)*l*.38,0,{ry:-q,rz:-.95});p(.13,l*.7,.13,c,x+Math.cos(q)*l*.85,y+yy+l*.75,z+Math.sin(q)*l*.85,0,{ry:-q,rz:-.35})}if(R()<.5)for(let i=0;i<3;i++)p(s*.4,s*.22,s*.4,lc,x+Math.cos(a0+i*2)*s*.35,y+h*.95+i*.2,z+Math.sin(a0+i*2)*s*.35);return}
  if(a===4||a===2&&R()<.4){const cap=a===4?pk([0x2a7a9a,0x3a5aa8,0x2a8a8a]):pk([0x3a9a6a,0x8a5a3a,0x5a8a3a]),cs=s*1.05;p(.7,h*.9,.7,a===4?0x9ab8c8:0xd0c4a0,x,y+h*.4,z);p(cs*.7,.16,cs*.7,a===4?0x7adcf0:0xe8dcc0,x,y+h*.84,z);p(cs,h*.16,cs,cap,x,y+h*.94,z);p(cs*.72,h*.13,cs*.72,mx(cap,0xffffff,.12),x,y+h*1.06,z);for(let i=0;i<5;i++){const q=a0+i*1.26;p(.3,.12,.3,A_.cry,x+Math.cos(q)*cs*.36,y+h*1.02+.04,z+Math.sin(q)*cs*.36,1)}return}
  if(a===8){const c=0x4a3a72,ns=[];t(.55,h,h*.45,c);p(1,.3,1,c,x,y+.1,z,0,{ry:.7});for(let i=0;i<5;i++){const q=a0+i*1.26,l=r(1,1.8),yy=h*(.6+.09*i);p(.16,l,.16,c,x+Math.cos(q)*l*.42,y+yy+l*.3,z+Math.sin(q)*l*.42,0,{ry:-q,rz:-.9});p(.55,.55,.55,pk(A_.leaf),x+Math.cos(q)*l*.85,y+yy+l*.62,z+Math.sin(q)*l*.85,0,{ry:q,rx:.5});if(i%2)p(.24,.24,.24,A_.cry,x+Math.cos(q)*l*.85,y+yy+l*.62+.4,z+Math.sin(q)*l*.85,1)}p(s*.5,s*.42,s*.5,lc,x,y+h+.3,z,0,{ry:.4});return}
  // Laubbaum mit Wurzeln, Ästen und Krone aus mehreren verdrehten Blöcken
  t(.8,h+.6,h/2-.3,a===2?0x3e3222:0x4a3426);for(let i=0;i<4;i++){const q=a0+i*1.57;p(.7,.35,.3,a===2?0x3e3222:0x4a3426,x+Math.cos(q)*.55,y+.08,z+Math.sin(q)*.55,0,{ry:-q,rz:-.35})}
  p(.3,1.3,.3,0x4a3426,x+Math.cos(a0)*.6,y+h*.72,z+Math.sin(a0)*.6,0,{ry:-a0,rz:-.8});p(s,s*.7,s,lc,x,y+h+s*.22,z,0,{ry:a0});p(s*.68,s*.5,s*.68,pk(A_.leaf),x,y+h+s*.78,z,0,{ry:a0+.6});p(s*.36,s*.3,s*.36,lt,x,y+h+s*1.12,z,0,{ry:a0+.2});
  for(let k=0;k<4;k++){const q=a0+k*1.6,d=s*.5;p(s*.45,s*.4,s*.45,k%2?lt:pk(A_.leaf),x+Math.cos(q)*d,y+h+r(-.15,.5),z+Math.sin(q)*d,0,{ry:q})}
  if(a===3&&R()<.5)for(let i=0;i<3;i++)p(.22,.22,.22,0xe85a4a,x+Math.cos(a0+i*2)*s*.52,y+h+.1,z+Math.sin(a0+i*2)*s*.52);
  if(a===2)for(let i=0;i<3;i++)p(.09,1.5,.09,0x4a7a3a,x+Math.cos(a0+i*2.2)*s*.5,y+h-.7,z+Math.sin(a0+i*2.2)*s*.5);
  if(R()<.25)p(.22,.22,.22,A_.cry,x+Math.cos(a0)*1.1,y+h-.3,z+Math.sin(a0)*1.1,1)}
function rock(a,p,x,y,z,s,A_,R){const pk=l=>l[R()*l.length|0],c=pk(A_.rock),c2=pk(A_.rock),lt=mx(c,0xffffff,.1),q=R()*6.28,k=R();
  if(a===6&&k<.55){p(1,.22,.7,c2,x,y+.05,z,0,{ry:q});p(.75,1.3,.24,c,x,y+.65,z,0,{ry:q,rz:.08});p(.55,.3,.24,lt,x,y+1.35,z,0,{ry:q,rz:.08});p(.4,.08,.27,dk(c,.6),x,y+.95,z,0,{ry:q});p(.08,.36,.27,A_.cry,x,y+.6,z,1,{ry:q});return}
  if((a===3||a===7)&&k<.5){const h=1.2+R()*2.4,w=Math.min(s*.75,1.3);p(w*1.5,.35,w*1.5,c2,x,y+.12,z);for(let i=0;i<h;i++)p(w,.96,w,i%2?c:lt,x,y+.8+i,z,0,{ry:i*.12});if(k<.25)p(w*1.4,.3,w*1.4,c2,x,y+h+.7,z);else p(w*.6,.6,w*.7,c,x+w*.9,y+.25,z+.2,0,{rz:1.1,ry:q});if(a===3&&k<.12)p(w*.8,1.3,.06,[0xa83a3a,0x3a5ab8][R()*2|0],x,y+h*.6+.4,z+w*.56);return}
  if((a===4||a===8||a===5)&&k<.5){p(s*.9,s*.35,s*.9,c,x,y+s*.1,z,0,{ry:q});for(let i=0;i<5;i++){const b=q+i*1.3,h=s*(.5+R()*.8);p(s*.2,h,s*.2,a===5?0xbfe0ff:mx(A_.cry,A_.rock[0],.45),x+Math.cos(b)*s*.24,y+h*.45,z+Math.sin(b)*s*.24,0,{ry:-b,rz:-.35})}p(s*.13,s*.8,s*.13,A_.cry,x,y+s*.5,z,1,{rz:.1,ry:q});return}
  p(s,s*.72,s*1.1,c,x,y+s*.28,z,0,{ry:q,rz:.08});p(s*.65,s*.5,s*.6,c2,x+Math.cos(q)*s*.3,y+s*.68,z-Math.sin(q)*s*.2,0,{ry:q+.5});p(s*.4,s*.35,s*.45,lt,x-Math.cos(q)*s*.55,y+s*.12,z+Math.sin(q)*s*.5,0,{ry:q+.9});p(s*.7,.1,s*.7,a===5?0xf2f6fc:a===0||a===2?0x4f7a35:lt,x,y+s*.65,z,0,{ry:q,rz:.08});
  if(R()<.4){p(.22,.7,.22,A_.cry,x-s*.45,y+s*.45,z+s*.3,1,{rz:.3});p(.15,.45,.15,A_.cry,x-s*.3,y+s*.4,z+s*.5,1,{rz:-.35})}}
/* Kleinkram ohne Kollision: höchstens kniehoch */
function deco(a,p,x,y,z,A_,R){const k=R(),q=R()*6.28,pk=l=>l[R()*l.length|0];
  if(k<.3){for(let i=0;i<3;i++){const s=.12+R()*.24;p(s,s*.6,s*1.2,pk(A_.rock),x+(R()-.5)*.9,y+s*.15,z+(R()-.5)*.9,0,{ry:R()*6})}return}
  if(a===0){if(k<.65){const c=pk(A_.leaf);for(let i=0;i<4;i++)p(.4+R()*.3,.34+R()*.2,.4+R()*.3,i%2?c:mx(c,0xffffff,.14),x+(R()-.5)*.7,y+.16,z+(R()-.5)*.7,0,{ry:R()*6});if(R()<.4)p(.1,.1,.1,0xff7ab8,x,y+.46,z)}else if(k<.85){p(1.1,.07,.7,0x1f4a3a,x,y+.05,z,0,{ry:q});p(.3,.1,.3,0x1a1a22,x,y+.1,z,0,{ry:q});p(.9,.03,.05,A_.cry,x,y+.1,z+.0,1,{ry:q})}else for(let i=0;i<3;i++){const h=.25+i*.08;p(.04,h,.04,0x4f8a35,x+i*.16,y+h/2,z+i%2*.2);p(.15,.09,.15,[0xffd23b,0xffffff,0xff7ab8][i],x+i*.16,y+h,z+i%2*.2)}return}
  if(a===1){if(k<.75)for(let i=0;i<7;i++)p(.24,.03,.18,pk([0xd8782a,0xe8a83a,0xa83a1a,0xc8622a]),x+(R()-.5)*1.8,y+.05,z+(R()-.5)*1.8,0,{ry:R()*6});else{p(.7,.42,.7,0x5a3a26,x,y+.16,z,0,{ry:q});p(.56,.04,.56,0xc89a62,x,y+.38,z,0,{ry:q});p(.26,.05,.26,0x9a6a3a,x,y+.39,z,0,{ry:q})}return}
  if(a===2||a===4){if(k<.7)for(let i=0;i<4;i++){const s=.5+R()*.7,mxx=x+(R()-.5)*.9,mz=z+(R()-.5)*.9;p(.09*s,.36*s,.09*s,0xe0d8c0,mxx,y+.15*s,mz);p(.36*s,.13*s,.36*s,a===2?pk([0x3fa06a,0xb85a3a]):0x3a8ab8,mxx,y+.36*s,mz,0,{ry:R()*6});p(.1*s,.05,.1*s,A_.cry,mxx,y+.44*s,mz,1)}else if(a===2)p(2+R(),.22,.26,0x3e3222,x,y+.06,z,0,{ry:q,rz:.08});else p(.2,.6,.2,A_.cry,x,y+.2,z,1,{rz:.4,ry:q});return}
  if(a===3){if(k<.7)for(let i=0;i<3;i++)p(.75,.1,.75,pk(A_.rock),x+i*.8*Math.cos(q),y-.01,z+i*.8*Math.sin(q),0,{ry:R()*.4});else{p(.5,.44,.5,0x7a5a36,x,y+.2,z,0,{ry:q});p(.54,.07,.54,0x4a3422,x,y+.12,z,0,{ry:q});p(.54,.07,.54,0x4a3422,x,y+.34,z,0,{ry:q})}return}
  if(a===5){if(k<.75){p(1.5,.24,1.2,0xf4f8ff,x,y+.04,z,0,{ry:q});p(.8,.22,.7,0xffffff,x+.2,y+.18,z,0,{ry:q+.5})}else{p(.07,.5,.07,0x3a4456,x,y+.24,z);p(.3,.2,.2,0x3a4456,x,y+.5,z,0,{ry:q});p(.1,.07,.22,A_.cry,x,y+.51,z,1,{ry:q})}return}
  if(a===6){if(k<.6){p(.34,.3,.34,0xd8d0bc,x,y+.13,z,0,{ry:q});p(.08,.08,.36,0x1a1216,x-Math.cos(q)*.08,y+.17,z+Math.sin(q)*.08,0,{ry:q});p(.08,.08,.36,0x1a1216,x+Math.cos(q)*.08,y+.17,z-Math.sin(q)*.08,0,{ry:q});p(.6,.07,.08,0xd8d0bc,x+.4,y+.04,z+.1,0,{ry:q+1})}else for(let i=0;i<3;i++){const h=.16+R()*.2;p(.12,h,.12,0xe8dcc8,x+i*.2,y+h/2,z+(i%2)*.18);p(.06,.12,.06,0xffa04a,x+i*.2,y+h+.06,z+(i%2)*.18,1)}return}
  if(a===7){if(k<.7){p(2+R()*1.5,.14,.7,mx(0xc8a868,0xffffff,.14),x,y+.02,z,0,{ry:q})}else{p(.34,.36,.34,0xb8683a,x,y+.17,z,0,{ry:q});p(.2,.14,.2,0xb8683a,x,y+.42,z);p(.28,.07,.28,0x8a4a2a,x,y+.5,z);p(.36,.06,.36,0x2a5a9a,x,y+.22,z,0,{ry:q})}return}
  for(let i=0;i<3;i++){const h=.3+R()*.5,xx=x+(R()-.5),zz=z+(R()-.5);p(.05,h,.05,0x6a4a9a,xx,y+h/2,zz,0,{rz:(R()-.5)*.4});p(.16,.16,.16,pk([A_.cry,0x7ad8ff,0xb07bff]),xx,y+h+.05,zz,1,{ry:.7})}}
/* Gras je Akt: Höhe, Anteil Blüten, Blütenfarben */
const GR=[[1.25,.06,[0xffd23b,0xff7ab8,0xffffff]],[1.1,.1,[0xd8782a,0xe8a83a,0xa83a1a]],[1.35,.05,[0x7dff7a,0xd0f0c0]],[.9,.05,[0xffffff,0xffd86a,0x7a9aff]],[1.1,.08,[0x5ad8ff,0x9ab8ff]],[.6,.02,[0xffffff,0xbfe0ff]],[.95,.05,[0xff3b6a,0x8a2a4a]],[.8,.02,[0xe8d088,0xff9a5a]],[1.3,.09,[0xff7ae0,0x7ad8ff,0xb07bff]]];
/* Je Akt: Farbkraft und Helligkeit der Umgebung, Helligkeit der Gegner */
const CALM=[[.72,.9,1.3],[.68,.85,1.3],[.68,.85,1.35],[.8,.88,1.2],[.72,.86,1.4],[.8,.92,1.05],[.64,.82,1.45],[.7,.9,1.1],[.64,.82,1.45]];
return {mob,art,tree,rock,deco,GR,CALM,mx,dk}})();
