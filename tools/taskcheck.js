// Prüft die Aufgaben zum Anfassen (TASKS in data.js): Form, Unterthemen und bei Programmen auch die Wirkung.
// Jede andere Reihenfolge und jede falsche Reparatur wird in Python (oder SQLite) wirklich ausgeführt und muss scheitern. Aufruf: node tools/taskcheck.js
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const {TASKS,SUBS}=new Function(fs.readFileSync(path.join(__dirname,'..','data.js'),'utf8')+';return {TASKS,SUBS}')();
/* Prüfausdrücke je Aufgabe: Ausdruck, erwarteter Wert */
const PRE='class K:\n def __init__(s,w,l=None,r=None): s.wert,s.links,s.rechts=w,l,r\ndef tree(f):\n L=[]\n f(K(4,K(2,K(1),K(3)),K(6)),L)\n return L\ndef q(S):\n s=S();s.enqueue(1);s.enqueue(2);s.enqueue(3)\n return [s.dequeue(),s.dequeue(),s.dequeue()]\n',
 D='{"a":{"0":"a","1":"b"},"b":{"0":"a","1":"b"}}',TIER='class Tier:\n def __init__(self,name): self.name=name\n';
const T={o100:'[kleinster([5,3,8]),kleinster([1]),kleinster([4,4,2])]==[3,1,2]',e100:'[summe([2,4,6]),summe([])]==[12,0]',e101:'[anzahl_gerade([1,2,4]),anzahl_gerade([6,3,8,9])]==[2,2]',
 o110:'[suche([2,5,7,9,12],x) for x in (2,5,7,9,12,3)]==[0,1,2,3,4,-1]',o111:'[sortiere([5,1,4,2]),sortiere([3,2,1]),sortiere([])]==[[1,2,4,5],[1,2,3],[]]',e110:'[position([7,9,4],9),position([7,9,4],4),position([1],3)]==[1,2,-1]',e111:'[suche([2,5],x) for x in (2,5,9)]==[0,1,-1]',
 o120:'[fak(4),fak(0)]==[24,1]',e120:'[fib(6),fib(1),fib(2)]==[8,1,1]',o200:'[umkehren("abc"),umkehren("")]==["cba",""]',e200:'q(Schlange)==[1,2,3]',o210:'tree(ausgeben)==[1,2,3,4,6]',
 o300:'[Konto(50).einzahlen(20),Konto(1).einzahlen(1)]==[70,2]',e300:'Hund("Rex").vorstellen()=="Ich bin Rex"',e310:'[Hund("Rex").name,Hund("A").laut()]==["Rex","Wuff"]',e311:'[Hund("Rex","Dackel").name,Hund("Rex","Dackel").rasse]==["Rex","Dackel"]',
 o410:`[akzeptiert(${D},"a",["b"],w) for w in ("01","10","","11")]==[True,False,False,True]`,o610:'[caesar("ABZ",3),caesar("",1)]==["DEC",""]',e720:'schnitt(["41.5","39.0"])==40.25'};
const SQL={o710:[['Bo',38],['Al',41]],o711:[['10a',3]],e710:[['10a',4]],e711:[['Al','R1'],['Bo','R1'],['Cy','R1'],['Di','R1'],['Ed','R2']]};
const DB="CREATE TABLE laeufer(name,zeit);INSERT INTO laeufer VALUES('Cy',45),('Al',41),('Bo',38);CREATE TABLE klasse(nr,raum);INSERT INTO klasse VALUES(1,'R1'),(2,'R2');CREATE TABLE schueler(nr,name,klasse,jahre,knr);INSERT INTO schueler VALUES(1,'Al','10a',16,1),(2,'Bo','10a',17,1),(3,'Cy','10a',16,1),(4,'Di','10a',15,1),(5,'Ed','10b',16,2);";
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
let bad=[],n=0;const seen={},jobs=[];
TASKS.forEach((L,i)=>{const cov=SUBS[i].map(()=>[0,0]);for(const t of L){n++;const w='LB'+i+' '+t.id;if(seen[t.id])bad.push(w+' doppelt');seen[t.id]=1;if(!(t.u<SUBS[i].length)||![1,2,3].includes(t.afb)||!t.m||!t.q)bad.push(w+' Felder');else cov[t.u][+(t.k==='err')]++;
  if(t.z.length<3||t.z.length>8||new Set(t.z).size<t.z.length)bad.push(w+' Zeilen');
  if(t.k==='err'){if(!t.z[t.x]||t.z[t.x]===t.r||t.f&&(t.f.length!==2||new Set([...t.f,t.r,t.z[t.x]]).size!==4))bad.push(w+' Reparatur')}
  if(t.c){const sql=!!SQL[t.id];if(!sql&&!T[t.id]){bad.push(w+' ohne Prüfung');continue}const id=t.z.map((_,k)=>k),ok=t.k==='ord'?[id,...(t.alt||[])].map(p=>p.join()):0;
    const V=t.k==='ord'?perms(id).map(p=>({s:p.map(k=>t.z[k]).join('\n'),want:ok.includes(p.join()),n:p.join()})):[t.z[t.x],t.r,...(t.f||[])].map(l=>({s:t.z.map((o,k)=>k===t.x?l:o).join('\n'),want:l===t.r,n:l.trim()}));
    jobs.push({w,sql:sql?SQL[t.id]:null,test:T[t.id],pre:t.id==='e311'?TIER:'',V})}}
  cov.forEach((c,u)=>{if(!c[0]||!c[1])bad.push('LB'+i+' '+SUBS[i][u]+': '+(c[0]?'keine Fehlersuche':'kein Ordnen'))});console.log('LB'+i,L.length,'Aufgaben, je Stufe',[1,2,3].map(a=>L.filter(t=>t.afb===a).length).join('/'))});
const py=`import json,sys,sqlite3
sys.setrecursionlimit(120)
class Zeit(Exception): pass
def lauf(code,test):
    c=[0]
    def tr(f,e,a):
        c[0]+=1
        if c[0]>4000: raise Zeit()
        return tr
    g={}
    try:
        exec(${JSON.stringify(PRE)},g); o=compile(code,'a','exec')
        sys.settrace(tr); exec(o,g); return eval(test,g) is True
    except BaseException: return False
    finally: sys.settrace(None)
db=sqlite3.connect(':memory:'); db.executescript(${JSON.stringify(DB)}); db.execute('PRAGMA case_sensitive_like=1')
def sql(s,w):
    try: return [list(r) for r in db.execute(s)]==w
    except Exception: return False
for j in json.load(sys.stdin):
    for v in j['V']:
        r=sql(v['s'],j['sql']) if j['sql'] else lauf(j['pre']+v['s'],j['test'])
        if r!=v['want']: print(j['w'],'|',v['n'],'| läuft' if r else '| läuft nicht')
`;
const out=execFileSync('python3',['-I','-c',py],{input:JSON.stringify(jobs),encoding:'utf8',maxBuffer:1e8});for(const l of out.split('\n').filter(Boolean))bad.push(l);
console.log(n,'Aufgaben,',jobs.reduce((s,j)=>s+j.V.length,0),'Fassungen ausgeführt. Fehler:',bad.length?bad.slice(0,40):'keine');process.exit(bad.length?1:0);
