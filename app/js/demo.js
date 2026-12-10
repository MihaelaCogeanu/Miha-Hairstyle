/* DEMO DATA ONLY — made-up clients and appointments so the home page can be seen.
   Will be replaced by her real data (stored on the device) in a later step. */
(function(){
  const names=['Sophie Tremblay','Amélie Gagnon','Camille Roy','Léa Bouchard','Chloé Gauthier','Emma Morin','Julie Lavoie','Sarah Fortin','Mélanie Côté','Isabelle Pelletier','Nadia Haddad','Rania Khoury','Maria Rossi','Elena Popescu','Ana Silva'];
  const svcs=[['Cut'],['Color'],['Color','Cut'],['Balayage'],['Balayage','Toner'],['Highlights','Toner'],['Blow-dry'],['Nanoplasty'],['Multi-Protein'],['Toner'],['Color','Blow-dry'],['Treatment','Cut']];
  const dur={'Cut':45,'Color':120,'Balayage':180,'Toner':30,'Highlights':150,'Blow-dry':45,'Nanoplasty':240,'Multi-Protein':90,'Treatment':45};
  const price={'Cut':55,'Color':120,'Balayage':260,'Toner':45,'Highlights':200,'Blow-dry':45,'Nanoplasty':350,'Multi-Protein':150,'Treatment':60};
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),ap=[];
  for(let mo=-8;mo<=1;mo++){const dim=new Date(y,m+mo+1,0).getDate();
    for(let d=1;d<=dim;d++){const dt=new Date(y,m+mo,d);if(dt.getDay()===0||dt.getDay()===1)continue;if(r()<.3)continue;
      let t=9*60+Math.floor(r()*3)*30;const n=1+Math.floor(r()*3);
      for(let k=0;k<n&&t<17*60;k++){const sv=svcs[Math.floor(r()*svcs.length)],du=sv.reduce((a,x)=>a+dur[x],0);
        ap.push({id:'d'+ap.length,date:`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,start:t,duration:du,services:sv,client:names[Math.floor(r()*names.length)],price:sv.reduce((a,x)=>a+price[x],0)});
        t+=du+30*Math.floor(r()*3)}}}
  window.DEMO={names,appointments:ap,clients:names.length+33,stockItems:64,lowStock:4,catalogs:2,demo:true};
})();
