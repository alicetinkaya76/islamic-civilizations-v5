'use strict';
const slides=DECK.slides.slice(), chapters=DECK.chapters, films=FILMS, diagrams=MODELS.steps;
let extra=null,detailPage=-1;
const isDetail=()=>extra!==null;
const labels4={
tr:['Biraz daha','Derse dön','Ayrıntı','Dinle','Durdur','Kaynak','Temsili anlatım','Kayıtlar ve kaynaklar','Karşılaştır'],
en:['Explore','Back to lesson','Detail','Listen','Stop','Source','Dramatisation','Credits and sources','Compare'],
es:['Explorar','Volver a clase','Detalle','Escuchar','Parar','Fuente','Dramatización','Créditos y fuentes','Comparar'],
fr:['Explorer','Retour au cours','Détail','Écouter','Arrêter','Source','Récit reconstitué','Crédits et sources','Comparer'],
de:['Vertiefen','Zurück zum Vortrag','Detail','Anhören','Stopp','Quelle','Szenische Erzählung','Quellen und Mitwirkende','Vergleichen']};
const audioLab=new Audio();
function enterPage(p,x=null){
 if(detailPage>=0)slides[detailPage]=DECK.slides[detailPage];
 detailPage=-1;extra=null;
 if(Number.isInteger(x)&&DECK.slides[p]?.more?.rows.length){
   detailPage=p;extra=limit(x,0,steps(DECK.slides[p])-1);slides[p]=DECK.slides[p].more;
 }
}
const linkState=(pair,p,k)=>'#'+pair+'/'+(p+1)+'/'+((extra??k)+1)+(isDetail()?'/more/'+(k+1):'');
function parseState(){
 const [pair,a,b,d,f]=location.hash.slice(1).split('/');
 const p=limit((parseInt(a)||1)-1,0,slides.length-1);
 const step=(parseInt(b)||1)-1;
 enterPage(p,d==='more'?step:null);
 return {pair,p,k:limit(isDetail()?(parseInt(f)||1)-1:step,0,steps(slides[p])-1)};
}
function stopSample(){
 audioLab.pause();
 if(audioLab.readyState>0)audioLab.currentTime=0;
 stage.classList.remove('listening')
}
function prepareSample(sound,lang){
 const btn=$('sample');if(!btn)return;
 btn.hidden=!sound;if(!sound)return;
 const w=labels4[lang];
 const update=()=>{
  const muted=audioLab.paused;
  const label=muted?(sound==='listen'?w[8]:w[3]):w[4];
  btn.innerHTML='<b aria-hidden="true">'+(muted?'♫':'■')+'</b><span>'+label+'</span>';
  btn.title=label;btn.setAttribute('aria-label',label);
  stage.classList.toggle('listening',!muted);
 };
 update();
 audioLab.onplay=audioLab.onpause=audioLab.onended=update;
 btn.onclick=()=>{
  if(!audioLab.paused){stopSample();return}
  audioLab.src='sounds/'+sound+'.m4a';
  audioLab.play().catch(()=>{btn.textContent='↻ '+w[3]});
 };
}
window.addEventListener('pagehide',stopSample);
const $=id=>document.getElementById(id);
const stage=$('stage'), box=stage.parentElement, limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count=n=>String(n).padStart(2,'0');
const combos=['en-es','tr-es','tr-en','en-de','en-fr','tr-de','tr-fr','es-de','es-fr','de-fr','en','es','tr','de','fr'];
const langNames={en:'English',es:'Español',tr:'Türkçe',de:'Deutsch',fr:'Français'};
const asPair=p=>p.toUpperCase().replace('-',' + ');
const byID=id=>films.find(f=>f.i===id);

const steps=s=>s.rows.length;
const position=(s,k)=>({n:k,text:s.rows[k],frame:null});
function scale() {
 requestAnimationFrame(fitSlide);
 const w=box.clientWidth,h=box.clientHeight;
 stage.style.transform='translate(-50%, -50%) scale('+Math.min(w/1440,h/810)+')';
}
new ResizeObserver(scale).observe(box);scale();
function fit(el,maxHeight,min) {
 if(!el)return;
 let sz=Number.parseFloat(getComputedStyle(el).fontSize);
 while(sz>min && (el.scrollHeight>maxHeight+1||el.scrollWidth>el.clientWidth+1))el.style.fontSize=(sz-=1)+'px';
}
function fitSlide(){
 for(const el of stage.querySelectorAll('.titles,.lex,.thought p'))el.style.fontSize='';
 if(stage.offsetWidth!==1440&&!stage.querySelector('video'))return;
 if(stage.querySelector('.reading-slide')){
  const ar=stage.querySelector('.original');
  if(stage.offsetWidth!==1440)return;
  for(const e of [ar,...stage.querySelectorAll('.translation p')])e.style.fontSize='';
  const vault=!!stage.querySelector('.vaultText');fit(ar,vault?294:238,25);
  const columns=Array.from(stage.querySelectorAll('.translation p'));
  for(const e of columns)fit(e,vault?292:356,19);
  const common=Math.min(...columns.map(z=>parseFloat(getComputedStyle(z).fontSize)));
  for(const e of columns)e.style.fontSize=common+'px';
  return;
 }

 const compact=stage.querySelector('.folio');
 const lex=stage.querySelector('.lex');
 if(lex)fit(lex,84,23);
 const h=stage.querySelector('.nameblock'),a=h?.querySelector('.author,.rubric');
 if(h){
  let cap=h.clientHeight-(lex?lex.offsetHeight+22:0);
  for(const x of h.querySelectorAll('.author,.rubric'))cap-=x.offsetHeight+18;
  fit(h.querySelector('.titles'),cap,32);
 }
 const body=stage.querySelector('.thought');
 if(body){
  const ps=Array.from(body.querySelectorAll('p'));
  for(const p of ps)fit(p,compact?(ps.length===1?310:143):p.closest('section').querySelector('strong')?137:183,23);
  const common=Math.min(...ps.map(p=>parseFloat(getComputedStyle(p).fontSize)));
  for(const p of ps)p.style.fontSize=common+'px'
 }
 for(const p of stage.querySelectorAll('.subtitles p'))fit(p,164,21);
}
document.fonts.ready.then(fitSlide);
const repeated=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const mapSVG=MODELS.svg[25];
function diagram(id,index){
 const list=diagrams[id], row=list[index],gold='#f4c878';
 if(row.x) {
  const path=arr=>arr.map(q=>q.x+','+q.y).join(' ');
  return mapSVG.replace('</svg>', '<polyline points="'+path(list)+'" fill="none" stroke="#a59976" stroke-dasharray="5 7" stroke-width="3"/><polyline points="'+path(list.slice(0,index+1))+'" fill="none" stroke="'+gold+'" stroke-width="4"/>'+list.map((p,i)=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="7" stroke="#071827" stroke-width="2" fill="'+(i<=index?gold:'#c8d3cb')+'"/>').join('')+'<circle cx="'+row.x+'" cy="'+row.y+'" r="16" fill="none" stroke="#ffd783" stroke-width="3"/></svg>');
 }
 if(id===45)return MODELS.svg[id].replace('class="astro-rule"','class="astro-rule" transform="rotate('+[-60,-30,0,30,60,120][index]+' 200 200)"');
 if(id===54) {
  const weights=(left,n)=>repeated(n,i=>'<rect x="'+((left?160:600)+(i%4-1.5)*23-10)+'" y="'+(185-Math.floor(i/4)*22)+'" width="20" height="20" rx="3" fill="'+(index===1&&i>=5?'#8e6053':gold)+'"/>');
  return MODELS.svg[id].replace('x + 3 = 8',['x + 3 = 8','x + 3 − 3 = 8 − 3','x = 5'][index]).replace('</svg>','<rect x="114" y="144" width="46" height="61" rx="5" fill="#77c5ca"/><text x="137" y="185" text-anchor="middle" font-size="38" font-family="serif" fill="#102839">x</text>'+(index===2?'':repeated(3,i=>'<rect x="'+(166+i%2*22)+'" y="'+(185-Math.floor(i/2)*22)+'" width="20" height="20" rx="3" fill="'+(index===1?'#8e6053':gold)+'"/>'))+weights(false,index===2?5:8)+'</svg>');
 }
 if(id===23){
  return '<svg viewBox="0 0 440 440"><circle cx="220" cy="220" r="155" fill="none" stroke="#d9b77666" stroke-width="2" stroke-dasharray="6 7"/><image href="rosette.svg" x="151" y="151" width="138" height="138"/>'+repeated(4,i=>'<g transform="rotate('+i*90+' 220 220)"><path d="M318 87l10 20-23-4" stroke="'+gold+'" stroke-width="3" fill="none"/><circle cx="220" cy="65" r="40" fill="'+(index===i?gold:'#11304a')+'" stroke="'+gold+'" stroke-width="2"/><text transform="rotate('+-i*90+' 220 65)" x="220" y="77" text-anchor="middle" font-size="36" fill="'+(index===i?'#102839':gold)+'">'+(i+1)+'</text></g>')+'</svg>';
 }
 const a=[0,.48,.71,.97,1.11],star=i=>[380-320*Math.cos(a[i]*Math.PI),315-272*Math.sin(a[i]*Math.PI)];
 const [x,y]=star(index);
 return '<svg viewBox="0 0 760 460"><defs><radialGradient id="sun"><stop stop-color="#f7c470" stop-opacity=".6"/><stop offset="1" stop-color="#f9c075" stop-opacity="0"/></radialGradient></defs><path d="M60 315A320 272 0 1 1 679 410" stroke="#eac17b99" fill="none" stroke-width="2" stroke-dasharray="8 8"/><path d="M20 315H740" stroke="#a6bfbb" stroke-width="2"/>'+repeated(5,i=>'<circle cx="'+star(i)[0]+'" cy="'+star(i)[1]+'" r="6" fill="#f7db98"/>')+'<circle cx="'+x+'" cy="'+y+'" r="93" fill="url(#sun)"/><circle cx="'+x+'" cy="'+y+'" r="25" fill="'+gold+'"/></svg>';
}
const arabic={14:'کاروان',15:'الجبر',16:'سكّر',17:'قهوة',18:'الكحل',29:'بيت الحكمة',52:'صفر',78:'الكحل',86:'الجبر',130:'الجبر',151:'شكراً'};
const kindLabels={
 verse:{de:'Koran',fr:'Coran',en:'Qur’an',tr:'Kur’an-ı Kerim',es:'Corán'},
 hadith:{de:'Hadith',fr:'Hadith',en:'Hadith',tr:'Hadis',es:'Hadiz'},
 weak:{de:'Schwache Überlieferungskette',fr:'Chaîne de transmission faible',en:'Weak chain of transmission',tr:'İsnadı zayıf rivayet',es:'Cadena de transmisión débil'}
};
function drawReading(r,langs,p,k){
 const s=slides[p],labels=kindLabels[r.kind],a=langs[0];
 stage.innerHTML='<article class="reading-slide '+(r.kind==='weak'?'is-weak':'')+'">'+
 '<div class="inscription"><img src="rosette.svg" alt=""><a href="'+safe(r.url)+'" target="_blank" rel="noopener">'+safe(r.ref)+' ↗</a><span>'+count(p+1)+' / '+slides.length+'</span></div>'+
 '<div class="original-area"><div class="original" dir="rtl" lang="ar">'+safe(r.ar)+'</div></div>'+
 '<div class="translation">'+langs.map(l=>'<section lang="'+l+'"><div class="code">'+l.toUpperCase()+' &nbsp; · &nbsp; '+safe(labels[l])+'</div><p>'+safe(r[l])+'</p></section>').join('')+'</div>'+
 '<div class="gems">'+repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>')+'</div></article>';
 readingArt(s,k,langs,r);fitSlide();document.fonts.ready.then(fitSlide);
}

function drawSlide({p,k,pair}){
 stopSample();
 const s=slides[p],langs=pair.split('-'),i=s.id,chapter=chapters[s.ch],r=s.rows[k],art=s.pics[k],l=langs[0],w=labels4[l];
 if(r.ref){drawReading(r,langs,p,k);return}
 const heading=r.heading||s.title,hero=(i===0||!!r.final)&&!isDetail();
 const custom=illustration5(r,langs,art),map=r.diagram||r.orbit||r.experiment||r.triad||r.stele,face=/^p[0-9]/.test(art),photo=art.endsWith('.jpg');
 const style=hero?'cover':map?'chart':r.museum?'folio piece':photo?'photo':face?'folio':r.word||r.listen||r.tale?'object':([2,22,26,37,39,46,77,104,112,115,117,140,149].includes(i)||r.tale)&&!isDetail()?'vista':'object';
 const chapterName=hero?'Konya · Selçuk University':chapter.roman+' &nbsp; / &nbsp; '+safe(chapter.title[l]);
 const source=r.source?'<a class="story-source" target="_blank" rel="noopener noreferrer" href="'+safe(r.source)+'">'+w[5]+' ↗</a>':'';
 const title=langs.map(a=>'<div lang="'+a+'">'+safe(heading[a])+'</div>').join('');
 const word=r.word?'<div class="lex" dir="ltr">'+safe(r.word).split('→').map(v=>'<bdi dir="ltr">'+v.trim()+'</bdi>').join(' <i>→</i> ')+'</div>':'';
 const author=hero?'Dr. Ali Çetinkaya':face&&byID(+art.slice(1).split('.')[0])?byID(+art.slice(1).split('.')[0]).dates:'';
 const rubric=hero&&i===0?{tr:'Bilim, Edebiyat ve Sanat',de:'Wissenschaft, Literatur und Kunst',fr:'Sciences, littérature et arts',en:'Science, Literature & Art',es:'Ciencia, literatura y arte'}[l]:isDetail()?w[2]+' &nbsp; '+(k+1)+' / '+steps(s):'';
 const model=custom||(r.orbit?tusi():r.diagram?'<div class="model">'+diagram(...r.diagram)+'</div>':photo?'<div class="plate"><img src="art/'+art+'" alt=""></div>':'');
 const left=style==='folio'&&[58,72,93,105].includes(i);
 stage.innerHTML='<article class="slide '+style+(r.condense?' mist':'')+(left?' left':'')+(langs.length===1?' solo':'')+(isDetail()?' extra':'')+'">'+
 '<div class="landscape" style="background-image:url(art/'+art+')"></div><div class="veil"></div>'+model+
 '<div class="mast"><img src="rosette.svg" alt="">Spirit Program<span>'+chapterName+'</span>'+source+'<small>'+count(p+1)+' / '+slides.length+'</small></div>'+
 '<div class="nameblock">'+(rubric?'<div class="rubric">'+rubric+'</div>':'')+'<div class="titles">'+title+'</div>'+word+
 (author?'<div class="author">'+safe(author)+'</div>':'')+'</div>'+
 '<div class="thought">'+langs.map(a=>'<section lang="'+a+'"><div class="code">'+langNames[a]+'</div>'+(r.at?'<strong>'+safe(r.at[a])+'</strong>':'')+'<p>'+safe(r[a])+'</p></section>').join('')+'</div>'+
 (r.sound?'<div class="wave">'+repeated(23,j=>'<i style="--i:'+j+';--n:'+(9+24*Math.abs(Math.sin(j*74)))+'px"></i>')+'</div>':'')+
 '<div class="gems">'+(steps(s)>1?repeated(steps(s),j=>'<i class="'+(j===k?'lit':j<k?'past':'')+'"></i>'):'')+'</div></article>';
 fitSlide();
 const nextArt=s.pics[k+1]||slides[p+1]?.image;
 if(nextArt){let im=new Image();im.src='art/'+nextArt}
}
function scene(f,voice,t){
 return limit(f.timings[voice].filter(n=>n<=t+.015).length-1,0,4);
}
function renderCaptions(f,voice,pair,t){
 const sub=$('captions'), j=scene(f,voice,t);
 if(!sub)return;
 sub.hidden=false; $('cast').textContent=f.name+'  ·  '+labels4[pair.split('-')[0]][6];
 if(sub.hidden){sub.dataset.key='';return;}
 const key=[pair,j,voice].join();
 if(key===sub.dataset.key)return;
 sub.dataset.key=key;
 sub.innerHTML=pair.split('-').map(l=>'<section lang="'+l+'"><b>'+l.toUpperCase()+'</b><p>'+safe(f[l][j])+'</p></section>').join('');
 fitSlide();
}
let blobURL;
function drawFilm(f,voice,pair,muted) {
 stopSample();
 if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}
 stage.innerHTML='<video playsinline preload="auto" disablepictureinpicture disableremoteplayback></video><div id="cast"></div><div class="subtitles" id="captions"></div>';
 const video=stage.querySelector('video');
 video.muted=muted;video.src='films/'+f.i+'-'+voice+'.mp4';
 video.dataset.track=f.i+'-'+voice;
 // Some static servers return the complete file but no HTTP byte ranges.
 if(location.protocol!=='file:')video.addEventListener('loadeddata',async()=>{
  if(video.seekable.length&&video.seekable.end(0)>0)return;
  try{
   const res=await fetch(video.src);
   if(!res.ok)return;
   const data=await res.blob();
   if(!video.isConnected||!video.hasAttribute('src'))return;
   const resume=!video.paused, time=video.currentTime, rate=video.playbackRate;
   blobURL=URL.createObjectURL(data);video.src=blobURL;
   video.playbackRate=rate;video.currentTime=time;
   if(resume)video.play().catch(()=>{});
  }catch{}
 },{once:true});
 renderCaptions(f,voice,pair,0);
 return video;
}
function curtain(visible){
 stage.classList.toggle('curtain',visible);
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 else document.documentElement.webkitRequestFullscreen?.();
}
const targetOrigin=location.protocol==='file:'?'*':location.origin;
const validOrigin=e=>e.origin===(location.protocol==='file:'?'null':location.origin);

function tusi(){
 const turn=matchMedia('(prefers-reduced-motion: reduce)').matches?'': '<animateTransform attributeName="transform" type="rotate" from="34" to="394" dur="11s" repeatCount="indefinite"/>';
 const back=turn.replace('from="34" to="394"','from="-68" to="-788"');
 return '<div class="model"><svg viewBox="-280 -204 560 408" fill="none"><circle r="182" fill="#081c2c" stroke="#f1cd8d" stroke-width="2"/><path d="M-182 0H182" stroke="#efca93" stroke-width="2.5" stroke-dasharray="7 5"/><circle r="91" stroke="#a5d3dc55" stroke-dasharray="3 6"/><g transform="rotate(34)">'+turn+'<path d="M0 0H182" stroke="#99cee1"/><circle cx="91" r="91" stroke="#93d6e3" stroke-width="3" fill="#28527055"/><g transform="translate(91 0)"><g transform="rotate(-68)">'+back+'<path d="M0 0H91" stroke="#fbdfab" stroke-width="2.5"/><circle cx="91" r="10" stroke="#ffdb95" fill="#ef9a57" stroke-width="3"/></g><circle r="5" fill="#a4dcea"/></g></g><circle r="4" fill="#fff2dd"/></svg></div>';
}

function findPoint(i,q,lang){
 const s=DECK.slides[i],simple={at:0,deep:0,title:s.title[lang]};
 if(!q)return simple;
 if(/^[0-9]+$/.test(q))return +q===i+1?simple:null;
 const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replaceAll('ı','i');
 const term=norm(q);
 const has=obj=>Object.values(obj||{}).some(x=>typeof x==='string'&&norm(x).includes(term));
 if(has(s.title))return simple;
 for(const deep of [0,1]){
   const rows=deep?s.more.rows:s.rows;
   const at=rows.findIndex(r=>has(r)||has(r.heading)||has(r.at));
   if(at>=0)return {deep,at,title:(rows[at].heading||s.title)[lang]+(deep?' · '+labels4[lang][2]+' '+(at+1):'')};
 }
 return null;
}

// V5 lookup

// Visual studies for the audience and presentation monitors.
const filmMenu={
tr:['Dört ana film','Diğer altı portre','Ayrıntıya git','Babil · Temsili sahne','İştar · Yıldız','Sîn · Hilal','Şamaş · Güneş diski','Mekke'],
en:['Four featured films','Six more portraits','Jump to detail','Babylonia · Reconstruction','Ishtar · Star','Sîn · Crescent','Shamash · Sun disk','Mecca'],
es:['Cuatro cortos principales','Seis retratos más','Ir al detalle','Babilonia · Recreación','Ishtar · Estrella','Sîn · Luna creciente','Shamash · Disco solar','La Meca'],
de:['Vier Hauptfilme','Sechs weitere Porträts','Zum Detail','Babylonien · Rekonstruktion','Ischtar · Stern','Sîn · Mondsichel','Schamasch · Sonnenscheibe','Mekka'],
fr:['Quatre films à découvrir','Six autres portraits','Aller au détail','Babylonie · Reconstitution','Ishtar · Étoile','Sîn · Croissant','Shamash · Disque solaire','La Mecque']};
function makeMenu(lang,render,cls){
 return [true,false].map((top,index)=>'<h3 class="reelTitle">'+filmMenu[lang][index]+'</h3><div class="'+cls+(top?' mainFilms':'')+'">'+films.filter(f=>!!f.focus===top).map(render).join('')+'</div>').join('');
}
function detailSelect(id,lang,p,k,callback){
 if(!isDetail()||slides[p].rows.length<3)return;
 const b=document.createElement('select');
 const label=(innerWidth<550?'':labels4[lang][2])+' '+(k+1)+'/'+steps(slides[p]);
 b.title=filmMenu[lang][2];b.className='detailPick';b.setAttribute('aria-label',b.title);
 b.add(new Option(label,'',true,true));b.options[0].disabled=true;
 slides[p].rows.forEach((r,j)=>{const name=(r.heading||slides[p].title)[lang];
  const text=r.ref||r[lang]||name;
  b.add(new Option((j+1)+' · '+(r.heading?name+'  /  ':'')+text.slice(0,58)+(text.length>58?'…':''),j))});
 b.onchange=()=>{if(b.value!=='')callback(Number(b.value))};
 $(id).replaceChildren(b);
}
function readingArt(s,k,langs,r){
 const sName=s.pics[k].split('.')[0];
 const ix=['ishtar','sin','shamash'].indexOf(sName);
 const a=stage.firstElementChild;
 if(s.id===8)a.classList.add('nightText');
 if(s.id===4)a.classList.add('indigo');
 if(ix<0)return;
 a.classList.add('vaultText','sky'+ix);
 const name=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][4+ix]+'</span>').join('<i></i>');
 const context=langs.map(l=>'<span lang="'+l+'">'+filmMenu[l][3]+'</span>').join(' &nbsp; / &nbsp; ');
 a.querySelector('.original-area').insertAdjacentHTML('beforeend','<figure class="bas"><img src="art/'+s.pics[k]+'" alt="'+safe(filmMenu[langs[0]][4+ix])+'"><figcaption>'+name+'</figcaption></figure>');
 a.querySelector('.inscription a').insertAdjacentHTML('afterend','<div class="artCredit">'+context+'</div>');
}
function illustration5(r,langs,art){
 const n=langs[0], image=(fn)=>'<image href="art/'+fn+'" width="700" height="392" preserveAspectRatio="xMidYMid slice"/>';
 const svg=(inside)=>'<div class="model study"><svg viewBox="0 0 700 392" role="img" aria-label="'+safe(r[n])+'"><defs><radialGradient id="sun5"><stop stop-color="#fff8af"/><stop offset=".95" stop-color="#ffa247"/><stop offset="1" stop-color="#dd6916"/></radialGradient></defs>'+inside+'</svg></div>';
 if(r.triad)return '<div class="model three">'+['ishtar','sin','shamash'].map((c,i)=>'<div style="background-image:url(art/'+c+'.webp)">'+langs.map(l=>'<b lang="'+l+'">'+filmMenu[l][i+4]+'</b>').join('')+'</div>').join('')+'</div>';
 if(r.stele)return '<div class="model stele"><img class="stone" src="art/babylon.jpg" alt="Louvre SB 23"><div class="zoomStone"><div></div><small>Meli-Shipak II</small></div></div>';
 if(r.museum)return '<div class="folioPiece"><img alt="'+safe(r[n])+'" src="art/'+art+'"></div>';
 if(r.experiment==='land'){
  let blocks='';
  for(let j=0;j<12;j++){
   const x=j%4,y=Math.floor(j/4);
   const g=x<2?0:y<2?1:2;
   blocks+='<rect class="parcel" x="'+(34+x*158)+'" y="'+(18+y*100)+'" rx="4" width="154" height="96" stroke="#fff5ca" stroke-width="2.3" fill="'+['#208573ad','#d09134bd','#823851d9'][g]+'" style="animation-delay:'+(.1+g*.78)+'s"/>';
  }
  return svg(image(art)+'<rect width="700" height="392" fill="#00231f6b"/>'+blocks+'<path d="M0 334h700v58H0z" fill="#071c22"/>'+['½ = 6','⅓ = 4','⅙ = 2'].map((t,i)=>'<g class="parcel" style="animation-delay:'+(.1+i*.78)+'s"><rect x="'+(49+224*i)+'" y="354" width="18" height="18" fill="'+['#4ec9a4','#edb04f','#db8398'][i]+'"/><text fill="white" x="'+(80+224*i)+'" y="376" font-size="32">'+t+'</text></g>').join(''));
 }
 if(r.experiment==='strings'){
  return svg(image(art)+'<rect width="700" height="392" fill="#051718b8"/>'+[1,2].map((f,i)=>{
   const height=i*147+122;
   let d='';for(let x=0;x<=556;x+=2)d+=(x?' L':'M')+(x+70)+' '+(height-34*Math.sin(x/556*2*Math.PI*f));
   return '<path d="M70 '+height+'h556" stroke="#fff9ed66" stroke-width="1"/><path d="'+d+'" pathLength="1" fill="none" class="traceLine" stroke="'+(i?'#75daca':'#f5c378')+'" stroke-width="4"/><text fill="white" font-size="25" x="70" y="'+(height-54)+'">'+(f*110)+' Hz</text>';
  }).join(''));
 }
 if(r.experiment==='map'){
   const target=langs.map(l=>filmMenu[l][7]).filter((x,i,a)=>a.indexOf(x)===i).join(' · ');
   return '<div class="model direction">'+mapSVG.replace('0 0 1112 470','276 114 462 271').replace('</svg>','<path d="M476 184 Q523 260 553 341" fill="none" stroke="#f4ce81" stroke-width="2.7" pathLength="1" class="traceLine"/><g fill="#f7d388" stroke="#372d21" stroke-width="1.3"><circle cx="476" cy="184" r="4.2"/><circle cx="553" cy="341" r="4.2"/></g><g fill="#fffbee" stroke-linejoin="round" paint-order="stroke" stroke="#001c21" stroke-width="4.5" font-size="16" font-weight="600"><text x="464" y="188" text-anchor="end">Konya</text><text x="563" y="346">'+target+'</text></g></svg>')+'</div>';
 }
 if(r.experiment==='sailing'){
   return svg('<rect width="700" height="392" fill="#103e4c"/>'+repeated(12,i=>'<path d="M0 '+(i*34)+'q44 -17 88 0t88 0t88 0t88 0t88 0t88 0t88 0t88 0" fill="none" stroke="#8fc9d425" stroke-width="1.2"/>')+
   repeated(6,i=>'<g class="wind" stroke="#91c3cd" stroke-width="3" fill="none" style="animation-delay:-'+i*.41+'s" transform="translate('+(73+110*i)+' 32)"><path d="M0 0v50m-8 -10 8 10 8 -10"/></g>')+
   '<path pathLength="1" class="traceLine sail" d="M220 344L487 261L220 178L487 95" fill="none" stroke-width="4" stroke="#ffd279"/>'+repeated(4,i=>'<g transform="translate('+(i%2?487:220)+' '+(344-i*83)+') scale('+(i%2?1:-1)+' 1)"><path d="M-23 6h47l-9 10h-29zM-16 1L7 -30v31z" fill="#fff4d6" stroke="#866e48" stroke-width="1"/></g>'));
 }
 if(r.experiment==='eclipse'){
  return svg('<rect width="700" height="392" fill="#061521"/><g stroke="#f4bf776e" stroke-width="2" fill="none"><path d="M113 100L346 196L624 313M113 292L346 196L624 79"/></g><circle cx="113" cy="196" r="96" fill="url(#sun5)"/><circle cx="83" cy="184" r="96" fill="#061521"/><path d="M346 26V191M346 201V366" stroke="#d7ba7f" stroke-width="7"/><circle cx="346" cy="196" r="4" fill="#ffe4b3"/><g transform="translate(630 196) scale(-.62 -.96)"><circle r="113" fill="#f8d998"/><circle cx="-35" cy="-15" r="113" fill="#061521"/></g><path class="traceLine" d="M195 238L346 196L597 125" pathLength="1" stroke="#ffffcf" stroke-width="3" fill="none"/>');
 }
 return '';
}

