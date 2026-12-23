/* ================= Bild der großen Atlas-Karte =================
   Zeichnet nur: Lage der Orte (mx, my), Gelände, Nebel und Symbole. Kamera, Auswahl und Regeln stehen in game.js.
   Karteneinheiten: 2880 × 2000 um den Mittelpunkt 0/0. Eine Zelle des Geländes sind 4 Einheiten, eine des Nebels 10. */
const AtlasBild=(()=>{
  const C=4,W=720,H=500,BX=-1440,BY=-1000,FC=10,FW=520,FH=360,FX=-2200,FY=-1700;
  let sd=11;const rn=()=>{sd=sd*16807%2147483647;return sd/2147483647};
  const NZ=new Float32Array(65536);for(let i=0;i<65536;i++)NZ[i]=rn();
  const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i&255,b=i+1&255,c=(j&255)<<8,d=(j+1&255)<<8,p=NZ[c|a],q=NZ[d|a],r=p+(NZ[c|b]-p)*u;return r+(q+(NZ[d|b]-q)*u-r)*v};
  const fbm=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let k=0;k<o;k++){s+=a*vn(x+k*17.3,y+k*9.1);t+=a;a*=.5;x*=2;y*=2}return s/t};
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  /* Weiches Rauschen nur an jedem st-ten Punkt rechnen und dazwischen glätten */
  const feld=(f,st)=>{const w=Math.ceil(W/st)+2,h=Math.ceil(H/st)+2,G=new Float32Array(w*h),O=new Float32Array(W*H);for(let y=0;y<h;y++)for(let x=0;x<w;x++)G[y*w+x]=f(x*st,y*st);
    for(let y=0;y<H;y++){const j=y/st|0,v=y/st-j;for(let x=0;x<W;x++){const i=x/st|0,u=x/st-i,k=j*w+i,a=G[k]+(G[k+1]-G[k])*u,b=G[k+w]+(G[k+w+1]-G[k+w])*u;O[y*W+x]=a+(b-a)*v}}return O};
  /* Aus dem Ring wird Gelände: Arme schlängeln sich, zu nahe Orte rücken auseinander */
  function layout(N,E){const L=Object.values(N);
    for(const n of L){const rad=Math.hypot(n.x,n.y),z=n.z,r=n.r,a0=z<0?0:z/9*Math.PI*2,a=/* Arm gespiegelt, damit die Querwege benachbarte Orte verbinden */2*a0-Math.atan2(n.x,-n.y)+(r?.17*Math.sin(r*1.6+z*2.3):0),q=rad*(1+.07*Math.sin(z*2.9+r*1.3));n.mx=n.ax=Math.sin(a)*q*4.05;n.my=n.ay=-Math.cos(a)*q*2.75}
    for(let k=0;k<160;k++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];let dx=q.mx-p.mx,dy=(q.my-p.my)*1.25;const d=Math.hypot(dx,dy)||1,w=p.r===6||q.r===6||!p.r||!q.r?165:128;if(d<w){const f=(w-d)/d*.25;if(p.r){p.mx-=dx*f;p.my-=dy*f}if(q.r){q.mx+=dx*f;q.my+=dy*f}}}
      /* Orte rücken auch von fremden Wegen ab */
      for(const [a,b] of E){const p=N[a],q=N[b],ux=q.mx-p.mx,uy=q.my-p.my,l=ux*ux+uy*uy||1;for(const n of L){if(n===p||n===q||!n.r)continue;const t=((n.mx-p.mx)*ux+(n.my-p.my)*uy)/l;if(t<=0||t>=1)continue;const dx=n.mx-p.mx-ux*t,dy=n.my-p.my-uy*t,d=Math.hypot(dx,dy)||1;if(d<62){n.mx+=dx/d*(62-d)*.3;n.my+=dy/d*(62-d)*.3}}}
      for(const n of L)if(n.r){n.mx+=(n.ax-n.mx)*.03;n.my+=(n.ay-n.my)*.03;n.mx=clamp(n.mx,-1240,1240);n.my=clamp(n.my,-830,840)}}}
  /* Weg zwischen zwei Orten: leicht gebogen, immer gleich */
  function bend(p,q){const s=((p.mx*13+q.my*7+q.mx*3)|0)%2?1:-1,dx=q.mx-p.mx,dy=q.my-p.my;return {x:(p.mx+q.mx)/2-dy*.13*s,y:(p.my+q.my)/2+dx*.13*s}}
  const weg=(p,q)=>{const b=bend(p,q);return `M${p.mx|0} ${p.my|0}Q${b.x|0} ${b.y|0} ${q.mx|0} ${q.my|0}`};
  const rgb=s=>typeof s==='number'?[s>>16,s>>8&255,s&255]:rgb(parseInt(s.slice(1),16));
  /* Pixelbild auf eine Fläche malen */
  const farb=(A,l)=>({l,L:l.map(v=>Math.min(255,v*1.28+14)),t:[74,50,34],r:rgb(A.rock[1]),R:rgb(A.rock[0]).map(v=>v*1.12),w:[230,236,242],c:rgb(A.cry),d:[14,10,20],g:[242,193,78],f:[126,58,52],F:[92,40,42],h:[255,226,150]});
  let bild=null;
  function terrain(N,E,AREAS,MSPR,MDEC){if(bild)return bild;const L=Object.values(N),n=AREAS.length,cv=mk(W,H),g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data;
    const reg=new Int8Array(W*H).fill(-2),hh=new Float32Array(W*H),zd=new Float32Array(n+1);
    const col=AREAS.map(a=>a.g.map(rgb)),mitte=[[84,76,66],[96,88,74],[72,64,58],[104,96,80]],relief=AREAS.map((a,z)=>{const m=MDEC[z].map(d=>d[0]);return m.includes('berg')?1.7:m.includes('burg')||m.includes('hoehle')?1.35:m.includes('kaktus')?.75:1});
    const block=new Uint8Array(W*H),road=new Uint8Array(W*H),dot=(M,x,y,rx,ry)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){if(i*i/(rx*rx+.1)+j*j/(ry*ry+.1)>1)continue;const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H)M[Y*W+X]=1}},cx=x=>Math.round((x-BX)/C),cy=y=>Math.round((y-BY)/C);
    for(const [a,b] of E){const p=N[a],q=N[b],m=bend(p,q),k=Math.ceil(Math.hypot(q.mx-p.mx,q.my-p.my)/3);for(let i=0;i<=k;i++){const t=i/k,u=1-t,x=u*u*p.mx+2*u*t*m.x+t*t*q.mx,y=u*u*p.my+2*u*t*m.y+t*t*q.my;dot(road,cx(x),cy(y),1,1);dot(block,cx(x),cy(y),5,4)}}
    for(const p of L)dot(block,cx(p.mx),cy(p.my),p.r===6||!p.r?17:12,p.r===6||!p.r?13:10);
    const wX=feld((x,y)=>fbm(x/34,y/34,3),4),wY=feld((x,y)=>fbm(x/34+40,y/34+80,3),4),ku=feld((x,y)=>fbm(x/20,y/20,3),2),LX=Float64Array.from(L,p=>p.mx),LY=Float64Array.from(L,p=>p.my),LZ=Int8Array.from(L,p=>p.z<0?n:p.z),m=L.length;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,wx=BX+x*C+(wX[i]-.5)*170,wy=BY+y*C+(wY[i]-.5)*150;zd.fill(1e9);
      for(let p=0;p<m;p++){const dx=wx-LX[p],dy=(wy-LY[p])*1.15,d=dx*dx+dy*dy,z=LZ[p];if(d<zd[z])zd[z]=d}
      let b=0,b2=-1;for(let z=1;z<=n;z++)if(zd[z]<zd[b])b=z;for(let z=0;z<=n;z++)if(z!==b&&(b2<0||zd[z]<zd[b2]))b2=z;const d1=Math.sqrt(zd[b]),gap=Math.sqrt(zd[b2])-d1,kn=172+(ku[i]-.5)*130;if(d1>kn+20)continue;const h=fbm(x/46+7,y/46+3,5);hh[i]=h;if(d1>kn)continue;
      const fluss=b<n&&b2<n&&gap<13+7*vn(x/9,y/9)&&vn(x/60+90,y/60)>.34,see=h<.3&&d1>58;
      reg[i]=!road[i]&&(fluss||see)?-1:gap<24&&NZ[(y>>1)*131+(x>>1)*7&65535]>.5+gap/48?b2:b}
    /* Land, Wasser und Relief: Licht kommt von links oben */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=reg[i],k=NZ[((y>>1)*97+(x>>1)*13)&65535];let c,f=1;
      if(r<0){const at=(a,b)=>{const X=x+a,Y=y+b;return X>=0&&Y>=0&&X<W&&Y<H?reg[Y*W+X]:-2};let o=9;for(const q of [1,2,3,5,8])if(at(q,0)>=0||at(-q,0)>=0||at(0,q)>=0||at(0,-q)>=0){o=q;break}
        c=o<=1?[106,160,170]:o<=2?[62,116,138]:o<=5?[42,86,112]:[29,62,88];if(o>5&&vn(x/5,y/1.7)>.86)f=1.25;if(at(0,-1)>=0&&at(0,1)<0&&at(0,2)<0)c=[24,20,30]}
      else{c=r===n?mitte[k<.45?0:k<.78?1:k<.92?2:3]:col[r][k<.45?0:k<.78?1:k<.92?2:3];const q=(r===n?1:relief[r])*9,s=(hh[i]-hh[Math.min(H-1,y+2)*W+Math.min(W-1,x+2)])*q;f=.96+Math.round(clamp(s,-.42,.42)*9)/9+(hh[i]-.5)*.55;
        if(road[i]){c=c.map((v,j)=>v*.45+[150,126,92][j]*.55);f=.8+f*.25}}
      D[i*4]=c[0]*f;D[i*4+1]=c[1]*f;D[i*4+2]=c[2]*f;D[i*4+3]=255}
    /* Wälder, Berge und Steine stehen in Gruppen, nie auf Wegen oder Orten */
    const px=(x,y,c,a=1)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;D[i]+=(c[0]-D[i])*a;D[i+1]+=(c[1]-D[i+1])*a;D[i+2]+=(c[2]-D[i+2])*a},put=[];
    MDEC.forEach((list,z)=>{const A=AREAS[z];list.forEach(([k,m],li)=>{const s=MSPR[k],w=s[0].length,h=s.length;for(let j=0,t=0;j<m*7&&t<m*420;t++){const x=4+rn()*(W-8)|0,y=8+rn()*(H-12)|0;if(reg[y*W+x]!==z||vn(x/15+li*31+z*7,y/15)<(k==='gras'?.2:k==='berg'?.5:.46))continue;
      let ok=1;for(let a=-(w>>1);a<=w>>1&&ok;a++)for(let b=0;b<h;b+=2){const q=(y-b)*W+x+a;if(block[q]||!(reg[q]>=0)){ok=0;break}}if(!ok)continue;put.push({x,y,s,z,l:rgb(A.leaf[rn()*A.leaf.length|0])});j++}})});
    put.sort((a,b)=>a.y-b.y);for(const o of put){const F=farb(AREAS[o.z],o.l),w=o.s[0].length,h=o.s.length;for(let a=0;a<w+1;a++)px(o.x-(w>>1)+a+1,o.y,[0,0,0],.38);o.s.forEach((row,j)=>[...row].forEach((ch,k)=>{if(ch!=='.')px(o.x-(w>>1)+k,o.y-h+j,F[ch]||F.r)}))}
    g.putImageData(im,0,0);
    /* Platz für den Namen jedes Landes: möglichst weit weg von Orten */
    const lab=AREAS.map((a,z)=>{let best=[0,0,-1e9];const Z=L.filter(p=>p.z===z),mx=Z.reduce((s,p)=>s+p.mx,0)/Z.length,my=Z.reduce((s,p)=>s+p.my,0)/Z.length;for(let y=-900;y<=920;y+=20)for(let x=-1200;x<=1200;x+=20){if(reg[cy(y)*W+cx(x)]!==z)continue;let m=1e9;for(const p of L){const ex=Math.max(0,Math.abs(p.mx-x)-105),ey=Math.max(0,Math.abs(p.my+12-y)-24);m=Math.min(m,Math.hypot(ex,ey*1.4))}const v=Math.min(m,46)-Math.hypot(x-mx,y-my)*.09;if(v>best[2])best=[x,y,v]}return {x:best[0],y:best[1]}});
    return bild={cv,lab}}
  /* Nebel: 1 = zugezogen. Um geschaffte Orte lichtet er sich weit, um erreichbare etwas */
  let warp=null;
  function nebel(N,done,open){const L=Object.values(N),M=new Float32Array(FW*FH),S=L.filter(n=>done(n.id)||open(n.id)).map(n=>[n.mx,n.my,done(n.id)?235:120]);
    if(!warp){warp=new Float32Array(FW*FH);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++)warp[y*FW+x]=(fbm(x/13,y/13,4)-.5)*150}
    for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const wx=FX+x*FC,wy=FY+y*FC,w=warp[y*FW+x];let a=1;for(const s of S){const dx=wx-s[0],dy=(wy-s[1])*1.12;if(dx>420||dx<-420||dy>420||dy<-420)continue;const v=sm(s[2]-75,s[2]+45,Math.sqrt(dx*dx+dy*dy)+w);if(v<a)a=v}
      const e=Math.max(sm(1290,1420,Math.abs(wx)+w*.4),sm(860,985,Math.abs(wy)+w*.4));M[y*FW+x]=Math.max(a,e)}
    return M}
  let wolke=null;
  function wolken(){if(wolke)return wolke;const w=FW+80,h=FH+20,cv=mk(w,h),g=cv.getContext('2d'),im=g.createImageData(w,h),D=im.data,F=(x,y)=>fbm(x/30,y/20,5);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=F(x,y),s=clamp((v-F(x+2,y+3))*7,-.5,.5),q=Math.round((sm(.25,.75,v)*.62+s+.2)*9)/9,i=(y*w+x)*4;D[i]=30+62*q;D[i+1]=25+54*q;D[i+2]=44+76*q;D[i+3]=255}
    g.putImageData(im,0,0);return wolke=cv}
  const maske=()=>{const cv=mk(FW,FH),g=cv.getContext('2d'),im=g.createImageData(FW,FH);cv.setz=(M,O,t)=>{const D=im.data;for(let i=0;i<M.length;i++){const v=O?O[i]+(M[i]-O[i])*t:M[i],x=i%FW,y=i/FW|0,r=Math.min(1,Math.min(x,y,FW-1-x,FH-1-y)/40);/* ganz außen laufen die Wolken in die Grundfarbe aus */D[i*4+3]=Math.round(v*8)/8*240*r}g.putImageData(im,0,0)};return cv};
  /* Symbole der Orte */
  const SY={zitadelle:['......c.......','......cc......','......R.......','.R.R.RRR.R.R..','.RRR.RRR.RRR..','.RrR.RdR.RrR..','.RdRRRRRRRdR..','.RrRrRRRrRrR..','.RRRRRRRRRRRr.','.RrRRfffRRrRr.','.RRRfdddfRRRr.','.RrRfdddfRrRr.','.RRRfdddfRRRr.'],
    schreine:['.....g.....','....ggg....','.....g.....','....fff....','...fffFF...','...RhhRr...','.f.RhhRr.f.','fffRRRRrfFF','RhRRccRrRhr','RhRRccRrRhr','RRRRddRrRRr','RRRRddRrRRr'],
    code:['....c....','....c....','..ccccc..','..cdddc..','..cdcdc..','..cdddc..','..RRRRr..','...RRr...','...RRr...','...RdRr..','..RRRRr..','..RRdRr..','.RRRdRRr.'],
    pionier:['.....gg.....','...gggggg...','.gggggggggF.','.RRRRRRRRRr.','..Rr.Rr.Rr..','..Rr.Rr.Rr..','..Rr.dd.Rr..','..Rr.dd.Rr..','.RRRRRRRRRr.','RRRRRRRRRRRr'],
    home:['......h......','.....fff.....','....fffFF....','...fffffFF...','.f.RRhhRRr.f.','fffRRhhRRrffF','RhRRRRRRRrRhr','RhRRRddRRrRhr','RRRRRddRRrRRr','RRRRRddRRrRRr'],
    kammer:['....g....','...gcg...','..gcccg..','.RRRRRRr.','RRddddRRr','RdddcddRr','RddcccdRr','RdddcddRr','RddddddRr']};
  const NORM={},cache={};
  /* s: Umriss für unerreichte Zitadellen */
  function symbol(k,A,MSPR,s){const id=k+(A?A.n:'')+(s?'s':'');if(cache[id])return cache[id];const R=SY[k]||MSPR[k],w=R[0].length+2,h=R.length+2,cv=mk(w,h),g=cv.getContext('2d'),F=farb(A||{rock:[0xa89a84,0x74685c],cry:0xffd86a},A?rgb(A.leaf[0]).map(v=>v*1.15):[90,120,70]),on=(x,y)=>R[y]&&R[y][x]&&R[y][x]!=='.';if(SY[k]){F.R=F.R.map(v=>v*.6+90);F.r=F.r.map(v=>v*.7+34)}
    for(let y=-1;y<=R.length;y++)for(let x=-1;x<w-1;x++){let c=on(x,y)?s?[34,20,40]:F[R[y][x]]||F.r:on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-1)?s?[255,90,70]:[12,8,18]:0;if(!c)continue;g.fillStyle=`rgb(${c.map(v=>Math.min(255,v)|0).join()})`;g.fillRect(x+1,y+1,1,1)}
    return cache[id]={u:cv.toDataURL(),w,h}}
  return {layout,weg,terrain,nebel,wolken,maske,symbol,BX,BY,BW:W*C,BH:H*C,FX,FY,FC,FW,FH}})();
