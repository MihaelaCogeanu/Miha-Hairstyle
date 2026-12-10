/* Schwarzkopf Igora shade lists (from Miha's product notes). Drawn colours are approximate. */
(()=>{
const LV={'1':['Black','#0e0b0a'],'3':['Dark Brown','#2a1c15'],'4':['Medium Brown','#3a2619'],'5':['Light Brown','#4e3423'],'6':['Dark Blonde','#6a492e'],'7':['Medium Blonde','#8b6642'],'8':['Light Blonde','#ad8a60'],'9':['Extra Light Blonde','#cbb088'],'9,5':['Pastel Blonde','#dcc7a5'],'10':['Ultra Blonde','#e7d8ba'],'12':['Special Blonde','#efe5cf'],'L':['Fashion Lights','#d8bf95']};
const TN={'1':['Cendré','#7f93ad'],'2':['Ash','#9284a6'],'3':['Matt','#7f9460'],'4':['Beige','#c7a585'],'5':['Gold','#d8a23a'],'6':['Chocolate','#4a2a1b'],'7':['Copper','#c65f26'],'8':['Red','#a91f2a'],'9':['Violet','#6a2c7c']};
const hx=h=>{if(h.length===4)h='#'+[...h.slice(1)].map(x=>x+x).join('');return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))},toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,w)=>toH(hx(a).map((v,i)=>v*(1-w)+hx(b)[i]*w));
function toneWords(t){if(t==='0')return 'Natural';if(t==='00')return 'Natural Extra';if(t.length===2&&t[0]===t[1])return TN[t[0]][0]+' Extra';
  return t.split('').map(d=>d==='0'?'Natural':TN[d][0]).join(' ')}
function colour(lvl,t){let c=LV[lvl][1];if(t==='0')return c;if(t==='00')return mix(c,'#3a2416',.12);
  const d=t.split(''),nat=d.includes('0');let w=[.42,.18,.1];if(t.length===2&&d[0]===d[1])w=[.6];if(nat)w=w.map(x=>x*.6);
  d.filter(x=>x!=='0').forEach((x,i)=>{if(w[i])c=mix(c,TN[x][1],w[i])});return c}
const BOOST={'0-00':['Clear (diluter / gloss)',null],'0-11':['Anti-Yellow','#7a62b0'],'0-22':['Anti-Orange','#3d66b8'],'0-33':['Anti-Red','#4f8a3a'],'0-55':['Gold booster','#e0a52a'],'0-77':['Copper booster','#d0581c'],'0-88':['Red booster','#b8121e'],'0-89':['Red Violet booster','#8a1648'],'0-99':['Violet booster','#5b1f7a'],'E-1':['Pastelfier','#f2ede6']};
function shade(code){if(BOOST[code])return {code,name:BOOST[code][0],col:BOOST[code][1]};
  const [l,t]=code.split('-');if(!LV[l]||!t)return {code,name:'',col:'#777'};
  return {code,name:(l==='L'?'Fashion Lights ':LV[l][0]+' ')+toneWords(t),col:colour(l,t)}}
const S=s=>s.trim().split(/\s+/);
const DATA=[
 {p:'v',title:'Igora Vibrance: demi-permanent toner',note:'60 ml tube · always 1:1 with Vibrance Activator (1.9 % or 4 %).',groups:[
  ['Naturals',S('1-0 3-0 4-0 5-0 6-0 7-0 8-0 9-0')],
  ['Natural Extra',S('3-00 4-00 5-00 6-00 7-00 8-00 9-00')],
  ['Cendré, Ash, Matt',S('3-19* 4-13 4-33 5-1 5-16 5-21 6-12 6-16 6-23 7-1 7-21 7-24 8-11 8-19 9-1 9-12 9-24')],
  ['Beige and Gold',S('4-46 5-4 5-5 5-57 6-46 7-4 7-42 7-48 7-55 7-57 8-46 9-4 9-42 9-55 9-57')],
  ['Chocolate',S('4-6 4-68 5-65 5-67 6-6 6-63 6-68 7-65 9-65')],
  ['Copper, Red, Violet',S('5-7 5-88 6-78 6-99 7-77 7-88 9-7')],
  ['Pastel toners 9,5-',S('9,5-1 9,5-11 9,5-19 9,5-21 9,5-24* 9,5-29* 9,5-4 9,5-46 9,5-47 9,5-49 9,5-5 9,5-9* 9,5-98')],
  ['Soft pastel toners 10-',S('10-1 10-12 10-19 10-4 10-5 10-42* 10-51* 10-57* 10-91*')],
  ['Clear, neutralisers, boosters',S('0-00 0-11 0-22 0-33 0-55 0-77 0-88 0-89 0-99')]]},
 {p:'r',title:'Igora Royal: permanent colour',note:'60 ml tube · 1:1 with Igora Royal Oil Developer (3, 6, 9 or 12 %) · 12- Highlifts 1:2.',groups:[
  ['Naturals',S('1-0 3-0 4-0 5-0 6-0 7-0 8-0 9-0')],
  ['Natural Extra',S('5-00 6-00 7-00 8-00 9-00')],
  ['Cendré, Ash, Matt',S('1-1 3-22 4-33 5-1 5-13 5-16 5-21 6-1 6-12 6-16 6-23 6-29* 6-31 7-1 7-13 7-21 7-24 8-1 8-11 8-19 8-21 9-1 9-11 9-19 9-24')],
  ['Beige and Gold',S('4-46 5-4 5-5 5-57 6-4 6-46 6-5 7-4 7-42 7-48* 7-55 7-57 8-4 8-46 8-55 9-4 9-42 9-48* 9-55')],
  ['Chocolate',S('3-65 3-68 4-6 4-63 4-68 5-6 5-63 5-65 5-68 6-6 6-63 6-65 6-68 7-65 8-65 9-65')],
  ['Copper',S('5-7 6-77 7-76 7-77 8-77 9-67 9-7')],
  ['Red and Violet',S('4-88 4-99 5-88 5-99 6-88 6-99 9-98')],
  ['Absolutes (grey and mature hair)',S('4-60 5-50 5-60 5-80 6-50 6-60 6-70 6-80 6-460* 7-10 7-140 7-450 7-460 7-50 7-560 7-60 7-70 7-710* 8-01 8-140 8-50 8-60 9-40 9-50 9-60 9-140 9-460 9-560')],
  ['Highlifts 10- (1:1, 9 or 12 %)',S('10-0 10-1 10-4 10-14* 10-19* 10-21 10-49*')],
  ['Highlifts 12- (1:2, 9 or 12 %)',S('12-0 12-1 12-2 12-19 12-21 12-22 12-49 12-91')],
  ['Pastels 9,5-',S('9,5-1 9,5-4 9,5-22 9,5-29 9,5-31 9,5-49')],
  ['Fashion Lights',S('L-00 L-24 L-44 L-77 L-88 L-89')],
  ['Silver Whites',['SW:Silver:#c9ccd2','SW:Dove Grey:#a9a7a6','SW:Grey Lilac:#b7a9c4','SW:Slate Grey:#7c8590']],
  ['Diluter, neutralisers, boosters',S('0-00 0-11 0-22 0-33 0-55 0-77 0-88 0-89 0-99 E-1')]]}];
function shadeOf(code){if(code&&code.startsWith('SW:')){const [,n,c]=code.split(':');return {code:'SW '+n,name:'Silver White '+n,col:c}}return shade(code.replace('*',''))}
window.SHADES={DATA,shade:shadeOf};
})();
