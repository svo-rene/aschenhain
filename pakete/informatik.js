/* Fachpaket Informatik, Leistungskurs 11/12. Die Inhalte stehen in data.js, je Akt ein Lernbereich in der Reihenfolge von PLAN. */
paket({id:'inf11',k:'Klasse 11/12',f:'Informatik',d:'Neun Lernbereiche von Technischer Informatik bis Datenstrukturen',o:11,inf:1,
  LB:AREAS.map((a,i)=>({n:a.topic,subs:SUBS[i],Q:QS[i],S:SAM[i],T:TASKS[i],code:CODE[i]}))});
