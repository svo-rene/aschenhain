// Rechnet Aufgaben aus den festen Paketen wirklich nach. Aufruf: node tools/pakettest.js
//  Klasse 7/8/10: Roboter-Aufgaben (vier verschiedene Felder, kein Anstoßen, richtige Antwort stimmt)
//  Klasse 9: jede SQL-Abfrage läuft in SQLite. Klasse 10: Programme, reguläre Ausdrücke, Ordnen, Fehlersuche und Code-Aufgaben laufen in Python.
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process'),W=path.join(__dirname,'..'),c={console,TextDecoder};vm.createContext(c);
for(const f of ['data.js','pakete.js','pakete/informatik.js','pakete/mathe1.js','pakete/physik7.js','pakete/physik6.js','pakete/physik8.js','pakete/physik9.js','pakete/physik10.js','pakete/informatik7-10.js'])vm.runInContext(fs.readFileSync(path.join(W,f),'utf8'),c,{filename:f});
const {PAKETE,roboLauf,DB9,RAUM9,kreisAn}=vm.runInContext('({PAKETE,roboLauf,DB9,RAUM9,kreisAn})',c),bad=[],J={sql:[],py:[],re:[],prog:[],code:[],syn:[]},perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));let n=0;
const zahl=s=>parseFloat(String(s).replace('−','-').replace(',','.'));
/* Lösungen der Code-Aufgaben */const LOES={flaeche:'return a * b',volljaehrig:'return alter >= 18',gerade:'return zahl % 2 == 0',groesser:'return a if a > b else b',preis:'return 0 if alter < 6 else 5 if alter < 18 else 9',im_bereich:'return x >= 1 and x <= 6',summe_bis:'s = 0\n    for i in range(1, n + 1):\n        s = s + i\n    return s',zaehle_a:'n = 0\n    for z in text:\n        if z == "a":\n            n = n + 1\n    return n'};
for(const p of PAKETE)p.LB.forEach((l,i)=>{const wo=p.id+' '+i;
  for(const q of l.Q){const v=q.v;
    if(v&&v.a==='robo'){n++;const e=roboLauf(v.G,v.P),A=Object.values(v.N).map(String);if(e.stoss)bad.push(wo+' Anstoßen: '+q.q);if(new Set(A).size!==4||q.f.length!==3)bad.push(wo+' Felder: '+q.q);if(String(v.N[q.r])!==e.x+','+e.y)bad.push(wo+' falsches Ziel: '+q.q);if(A.some(a=>(v.G.w||[]).includes(a)||a.split(',').some(z=>z<0||z>=v.G.n)))bad.push(wo+' Feld ungültig: '+q.q)}
    if(v&&v.a==='bits'){n++;if(parseInt(q.r,2)!==v.Z||q.r.length!==v.n)bad.push(wo+' Bits: '+q.q)}
    if(v&&v.W){n++;if(zahl(q.r)!==v.r||!v.W.includes(v.r)||new Set(v.W).size!==6)bad.push(wo+' Versuch: '+q.q)}
    if(new Set([q.r,...q.f]).size!==4)bad.push(wo+' Antworten nicht verschieden: '+q.q);
    /* Physik: Ergebnis aus den Versuchsdaten neu ausrechnen */const R=v&&{tauch:v=>v.r,boot:v=>v.V*10,heiz:v=>4.2*v.m*v.T,ohm:v=>v.U/v.I,trafo:v=>v.N1*v.U2/v.U1,beschl:v=>v.v/v.t,fall:v=>5*v.t**2,kraft:v=>v.m*v.z,brems:v=>(v.v/10)**2,pendel:v=>(v.T/2)**2,welle:v=>v.v/v.f,grav:v=>v.r}[v.a];if(R&&Math.abs(R(v)-v.r)>1e-9)bad.push(wo+' Rechnung: '+q.q);
    /* Brechungsgesetz auf ein Grad genau, Grenzwinkel */const N={Luft:1,Wasser:1.333,Glas:1.5,Diamant:2.42},S=x=>Math.sin(x*Math.PI/180);if(v&&v.a==='brech'&&Math.abs(Math.asin(Math.min(1,N[v.o]*S(v.a1)/N[v.u]))*180/Math.PI-v.r)>1.1)bad.push(wo+' Brechung: '+q.q);if(v&&v.a==='total'&&(Math.abs(Math.asin(1/N[v.o])*180/Math.PI-v.G)>1||v.W.filter(w=>w>v.G).length!==1))bad.push(wo+' Grenzwinkel: '+q.q);
    if(v&&v.a==='kreis'){const an=new Set(v.zu),z=kreisAn(v.N,an);if([...z].sort().join()!==[...v.ziel].sort().join())bad.push(wo+' Schaltung: '+q.q)}
    if(q.sql)J.sql.push({w:q.q,s:q.sql,r:q.r,top:/ganz oben/.test(q.q),n:/Wie viele Zeilen/.test(q.q)});if(q.py)J.py.push({w:q.q,s:q.q.slice(q.q.indexOf('\n')+1),r:q.r});if(q.re)J.re.push({w:q.q,p:q.re,ja:[q.r],nein:q.f})}
  for(const s of l.S){const m=/passen ganz auf (.+)\?$/.exec(s.q);if(m)J.re.push({w:s.q,p:m[1],ja:s.r,nein:s.f.map(f=>f[0])});if(/Syntaxfehler/.test(s.q))J.syn.push({w:s.q,ja:s.r,nein:s.f.map(f=>f[0])});
    const b=/^SELECT/.test((s.q.split('liefert: ')[1]||''))&&s.q.split('liefert: ')[1];if(b)J.sql.push({w:s.q,s:b,ja:s.r,nein:s.f.map(f=>f[0])})}
  if(p.id==='inf10'||p.id==='inf9')for(const t of l.T)if(t.c&&t.test){const id=t.z.map((_,k)=>k),ok=[id,...(t.alt||[])].map(String);J.prog.push({w:t.q,t:t.test,V:t.k==='ord'?perms(id).map(o=>({s:o.map(k=>t.z[k]).join('\n'),ok:ok.includes(String(o))})):[t.z[t.x],t.r,...t.f].map(z=>({s:t.z.map((o,k)=>k===t.x?z:o).join('\n'),ok:z===t.r}))})}else if(t.c&&p.id==='inf10'&&!/<|liste/i.test(t.z.join('')))bad.push(wo+' ohne Prüfung: '+t.q);
  if(p.id==='inf10')for(const t of l.code){const f=t.f.slice(4);if(!LOES[f]){bad.push('Lösung fehlt: '+f);continue}J.code.push({w:t.f,leer:t.s,s:t.s.replace(/# dein Code\n.*\n$/,LOES[f]+'\n'),t:t.t})}});
const py=`import json,sys,sqlite3,re,io,contextlib
J=json.load(sys.stdin);bad=[]
db=sqlite3.connect(':memory:');db.execute('CREATE TABLE schueler(nr,name,klasse,punkte)');db.executemany('INSERT INTO schueler VALUES(?,?,?,?)',J['db'][1:])
class Zeit(Exception): pass
def lauf(s,t=None):
    c=[0]
    def tr(f,e,a):
        c[0]+=1
        if c[0]>3000: raise Zeit()
        return tr
    g={};o=io.StringIO()
    try:
        k=compile(s,'a','exec')
        with contextlib.redirect_stdout(o):
            sys.settrace(tr);exec(k,g)
            sys.settrace(None);a=' '.join(o.getvalue().split());g['_aus']=a
            return bool(eval(t,g)) if t else a
    except BaseException as x: return False if t else type(x).__name__
    finally: sys.settrace(None)
f=lambda x:str(int(x)) if isinstance(x,float) and x==int(x) else str(x)
for q in J['sql']:
    if 'ja' in q:
        db2=sqlite3.connect(':memory:');db2.execute('CREATE TABLE schueler(name,klasse,punkte INTEGER)');A=q['ja']+q['nein'];db2.executemany('INSERT INTO schueler VALUES(?,?,?)',[a.split(', ') for a in A])
        got=[', '.join(map(str,r)) for r in db2.execute(q['s'])]
        if sorted(got)!=sorted(q['ja']): bad.append((q['w'],got))
        continue
    R=list(db.execute(q['s']));got=str(len(R)) if q['n'] else f(R[0][0]) if q['top'] else ', '.join(f(r[0]) for r in R)
    if got!=q['r']: bad.append((q['w'],got))
for q in J['py']:
    a=lauf(q['s'])
    if a!=q['r']: bad.append((q['w'],a,q['r']))
for q in J['re']:
    for s,w in [(x,True) for x in q['ja']]+[(x,False) for x in q['nein']]:
        if bool(re.fullmatch(q['p'],s))!=w: bad.append((q['w'],s))
for q in J['syn']:
    for s,w in [(x,True) for x in q['ja']]+[(x,False) for x in q['nein']]:
        try: compile(s+('\\n    pass' if s.endswith(':') else ''),'a','exec');e=False
        except SyntaxError: e=True
        if e!=w: bad.append((q['w'],s))
for q in J['prog']:
    for v in q['V']:
        if lauf(v['s'],q['t'])!=v['ok']: bad.append((q['w'],v['s'],v['ok']))
for q in J['code']:
    t=' and '.join('(%s)==%s'%(a,b) for a,b in q['t'])
    if not lauf(q['s'],t): bad.append((q['w'],'Lösung falsch'))
    if lauf(q['leer'],t): bad.append((q['w'],'Startcode genügt schon'))
print(json.dumps(bad))`;
const out=JSON.parse(execFileSync('python3',['-c',py],{input:JSON.stringify({...J,db:DB9}),maxBuffer:1e8}));for(const b of out)bad.push(b.join(' | '));
console.log(`${n} Versuche, ${J.sql.length} Abfragen, ${J.py.length} Programme, ${J.re.length+J.syn.length} Muster, ${J.prog.length} Ordnen/Fehlersuche, ${J.code.length} Code-Aufgaben geprüft`);console.log(bad.length?'FEHLER:\n'+bad.join('\n'):'alles in Ordnung');process.exit(bad.length?1:0);
