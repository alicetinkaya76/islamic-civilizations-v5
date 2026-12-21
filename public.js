'use strict';
(() => {
 const labels={
  contents:['Chapters','Capítulos','Bölümler'],films:['Short films','Cortometrajes','Kısa filmler'],
  watch:['Play film','Ver corto','Filmi izle'],sources:['Sources','Fuentes','Kaynaklar'],
  languages:['Languages','Idiomas','Diller'],expand:['Fullscreen','Pantalla completa','Tam ekran'],
  exit:['Exit fullscreen','Salir de pantalla completa','Tam ekrandan çık'],back:['Back','Volver','Geri'],
  jump:['Go to slide','Ir a la diapositiva','Slayta git'],dismiss:['Close','Cerrar','Kapat'],
  prevSlide:['Previous slide','Diapositiva anterior','Önceki slayt'],nextSlide:['Next slide','Diapositiva siguiente','Sonraki slayt'],
  next:['Next','Siguiente','İleri'],prev:['Previous','Anterior','Geri'],step:['Step','Paso','Adım'],
  play:['Play','Reproducir','Oynat'],pause:['Pause','Pausar','Duraklat'],seek:['Seek','Posición','Zaman'],
  voice:['Narration','Narración','Seslendirme'],rate:['Playback speed','Velocidad','Oynatma hızı'],
  search:['Slide number, title or keyword','Número, título o palabra clave','Slayt numarası, başlık veya kelime'],
  missing:['No slides found.','No hay resultados.','Slayt bulunamadı.'],
  error:['This film could not load.','No se pudo cargar el vídeo.','Film yüklenemedi.']
 };
 const icons={
  book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  film:'M3 4H21V20H3ZM3 9H7M17 9H21M3 15H7M17 15H21M7 4V20M17 4V20M7 12H17',
  globe:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2Q4 12 12 22Q20 12 12 2',
  expand:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',exit:'M9 3V9H3M21 9H15V3M9 21V15H3M15 21V15H21',
  prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',skip:'M6 5L13 12L6 19M18 5V19',
  skipback:'M18 5L11 12L18 19M6 5V19',play:'M6 4L19 12L6 20Z',pause:'M8 5V19M16 5V19',close:'M6 6L18 18M6 18L18 6'
 };
 const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+icons[name]+'"/></svg>';
 const body=document.body,menu=$('menu'),panel=$('panel'),main=stage.parentElement;
 let p=0,k=0,pair='en-es',lang='en',film=null,video=null,voice='en',timer,touch;
 const other={"contents": ["Kapitel", "Chapitres"], "films": ["Kurzfilme", "Courts métrages"], "watch": ["Film ansehen", "Voir le film"], "sources": ["Quellen", "Sources"], "languages": ["Sprachen", "Langues"], "expand": ["Vollbild", "Plein écran"], "exit": ["Vollbild verlassen", "Quitter le plein écran"], "back": ["Zurück", "Retour"], "jump": ["Folie wählen", "Aller à la diapositive"], "dismiss": ["Schließen", "Fermer"], "prevSlide": ["Vorherige Folie", "Diapositive précédente"], "nextSlide": ["Nächste Folie", "Diapositive suivante"], "next": ["Weiter", "Suivant"], "prev": ["Zurück", "Précédent"], "step": ["Schritt", "Étape"], "play": ["Abspielen", "Lecture"], "pause": ["Pause", "Pause"], "seek": ["Position", "Position"], "voice": ["Stimme", "Voix"], "rate": ["Geschwindigkeit", "Vitesse"], "search": ["Nummer, Titel oder Stichwort", "Numéro, titre ou mot-clé"], "missing": ["Keine Folie gefunden.", "Aucun résultat."], "error": ["Der Film konnte nicht geladen werden.", "Impossible de charger le film."]};
 const t=key=>lang==="de"||lang==="fr"?other[key][lang==="de"?0:1]:labels[key][{en:0,es:1,tr:2}[lang]];
 const focused=()=>body.classList.contains('focused');
 function describe(id,label,shortcut=''){
  const node=$(id);
  node.title=label+shortcut;
  node.setAttribute('aria-label',label);
 }
 function controls(){
  lang=pair.split('-')[0];document.documentElement.lang=lang;

  const label=labels4[lang][isDetail()?1:0];
  $('route').className=isDetail()?'return':'';
  $('route').innerHTML=(isDetail()?'↩':'＋')+'<span>'+label+'</span>';
  describe('route',label,' (D)');
  $('route').hidden=!!film||!DECK.slides[p].more.rows.length;
  $('credit').title=labels4[lang][7];$('credit').setAttribute('aria-label',labels4[lang][7]);$('credit').href='credits.html?lang='+lang;
  document.title=slides[0].title[lang]+' · Spirit Program · V5';
  document.querySelectorAll('button[data-icon]').forEach(btn=>{
   const key=btn.id==='toggle'?(video&&!video.paused?'pause':'play'):btn.id==='expand'&&focused()?'exit':btn.dataset.label||btn.id;
   const name=btn.id==='toggle'||btn.id==='expand'?key:btn.dataset.icon;
   const text=btn.id==='languages'?asPair(pair):btn.dataset.label||btn.id==='next'?t(key):'';
   btn.innerHTML=icon(name)+(text?'<span>'+text+'</span>':'');
   describe(btn.id,t(key),({prev:' (←)',next:' (→)',prevSlide:' (PgUp)',nextSlide:' (PgDn)',index:' (G)',expand:' (F)',toggle:' (Space)'})[btn.id]||'');
  });
  for(const id of ['jump','voice','rate','seek'])describe(id,t(id));
  $('watch').hidden=!byID(slides[p].id)?.focus||isDetail();
  $('atlas').hidden=!slides[p].rows[k].atlas;
  $('voice').innerHTML=pair.split('-').map(l=>'<option value="'+l+'">'+langNames[l]+'</option>').join('');
  $('voice').value=voice;
  $('media').hidden=!film;$('navigation').hidden=!!film;
  $('jump').textContent=count(p+1)+' / '+slides.length;
  $('prevSlide').disabled=p===0;$('nextSlide').disabled=p===slides.length-1;
  $('prev').disabled=!isDetail()&&p===0&&!k;$('next').disabled=!isDetail()&&p===slides.length-1&&k===steps(slides[p])-1;
  if(isDetail()&&k===steps(slides[p])-1){$('next').innerHTML='↩<span>'+label+'</span>';describe('next',label)}
  $('prevSlide').hidden=$('nextSlide').hidden=isDetail();
  $('step').innerHTML='<span class="wide">'+(isDetail()?labels4[lang][2]:t('step'))+' </span>'+(k+1)+'/'+steps(slides[p]);
  detailSelect('step',lang,p,k,j=>go(p,j,extra));
  $('track').firstChild.style.width=100*(p+(k+1)/steps(slides[p]))/slides.length+'%';
 }
 function save(){
  const h=linkState(pair,p,k);
  if(location.hash!==h)history.replaceState(null,'',h);
 }
 function load(){
  const info=parseState();
  pair=combos.includes(info.pair)?info.pair:'en-es';voice=pair.split('-')[0];
  go(info.p,info.k,extra);
 }
 function toggleMore(){
  if(film||!DECK.slides[p].more.rows.length)return;
  if(isDetail())go(p,extra);else go(p,0,k)
 }
 function go(page,step=0,anchor=null){
  enterPage(limit(page,0,slides.length-1),anchor);
  menu.close();
  if(video){video.pause();video.removeAttribute('src');video.load();video=null;film=null;body.classList.remove('watching');$('mobileCaption').hidden=true;}
  p=limit(page,0,slides.length-1);k=limit(step,0,steps(slides[p])-1);
  save();controls();drawSlide({p,k,pair});prepareSample(position(slides[p],k).text.sound,lang);main.scrollTop=0;
 }
 function advance(n){
  if(video){video.currentTime=limit(video.currentTime+n*5,0,video.duration||0);return;}
  if(isDetail()){if(k+n<0||k+n>=steps(slides[p]))toggleMore();else go(p,k+n,extra);return}
  if(k+n<0){if(p)go(p-1,steps(slides[p-1])-1);}
  else if(k+n>=steps(slides[p])){if(p+1<slides.length)go(p+1);}
  else go(p,k+n);
 }
 function openMenu(title,html,small=false){
  if(video)video.pause();stopSample();
  $('heading').textContent=title;
  panel.innerHTML=html;menu.classList.toggle('small',small);
  menu.showModal();panel.scrollTop=0;wake();
 }
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 function contents(){
  openMenu(t('contents'),'<input type="search" id="search" aria-label="'+t('search')+'" placeholder="'+t('search')+'"><div id="chapters">'+chapters.map((c,i)=>'<button data-ch="'+i+'" title="'+safe(c.title[lang])+'" aria-label="'+safe(c.title[lang])+'" aria-current="'+(slides[p].ch===i)+'">'+c.roman+'</button>').join('')+'</div><div id="matches"></div>');
  function results(){
   const q=fold($('search').value.trim());let ch=-1,str='';
   slides.forEach((s,i)=>{
    const match=findPoint(i,q,lang);if(!match)return;
    if(ch!==s.ch){ch=s.ch;str+='<h2 id="chapter'+ch+'">'+chapters[ch].roman+' · '+safe(chapters[ch].title[lang])+'</h2>';}
    str+='<button data-page="'+i+'" data-deep="'+match.deep+'" data-at="'+match.at+'" aria-current="'+(i===p)+'"><b>'+count(i+1)+'</b>'+safe(match.title)+(byID(s.id)?icon('film'):'')+'</button>';
   });
   $('matches').innerHTML=str||'<p>'+t('missing')+'</p>';$('matches').scrollTop=0;
  }
  results();$('search').oninput=results;
  $('search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('matches').querySelector('button')?.click();}};
  $('chapters').onclick=e=>{
   const item=e.target.closest('button');if(!item)return;
   $('search').value='';results();$('chapter'+item.dataset.ch).scrollIntoView({block:'start'});
  };
  $('matches').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
  if(innerWidth>720)$('search').focus({preventScroll:true});
 }
 $('route').onclick=toggleMore;
 $('index').onclick=$('jump').onclick=contents;
 $('languages').onclick=()=>openMenu(t('languages'),combos.map(c=>'<button data-pair="'+c+'" aria-current="'+(c===pair)+'"><b>'+asPair(c)+'</b>'+c.split('-').map(l=>langNames[l]).join(' + ')+'</button>').join(''),true);
 $('library').onclick=()=>openMenu(t('films')+' · '+films.length,makeMenu(lang,f=>'<button data-film="'+f.i+'"><img alt="" src="art/'+'p'+f.i+'.webp'+'"><span>'+safe(f.name)+'<small>'+safe(f.dates)+'</small></span>'+icon('play')+'</button>','movies'));
 $('references').onclick=()=>openMenu(t('sources')+' · '+film.name,film.sources.map(s=>'<a href="'+safe(s.url)+'" target="_blank" rel="noopener noreferrer">'+safe(s.title)+'</a>').join(''),true);
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.page!==undefined)go(+d.page,+d.at,+d.deep?(+d.page===p?extra??k:0):null);
  if(d.pair){pair=d.pair;menu.close();if(!film){voice=pair.split('-')[0];go(p,k,extra);}else{save();if(!pair.split('-').includes(voice))switchVoice(pair.split('-')[0]);controls();sync();}}
  if(d.film){menu.close();playFilm(byID(+d.film));}
 });
 $('dismiss').onclick=()=>menu.close();menu.onclick=e=>{if(e.target===menu)menu.close();};
 $('next').onclick=()=>advance(1);$('prev').onclick=()=>advance(-1);
 $('nextSlide').onclick=()=>go(p+1);$('prevSlide').onclick=()=>go(p-1);
 $('watch').onclick=()=>playFilm(byID(slides[p].id));
 $('back').onclick=()=>go(p,k,extra);
 const clock=t=>Math.floor(t/60)+':'+count(Math.floor(t%60));
 function sync(){
  if(!video)return;
  const time=video.currentTime,duration=video.duration||film.timings[voice].at(-1);
  $('seek').max=duration;$('seek').value=time;$('time').textContent=clock(time)+' / '+clock(duration);
  renderCaptions(film,voice,pair,time);
  const caption=$('mobileCaption'),j=scene(film,voice,time);
  caption.hidden=false;const id=[film.i,j,pair].join();
  if(caption.dataset.key!==id){caption.dataset.key=id;caption.innerHTML=pair.split('-').map(l=>'<p lang="'+l+'">'+safe(film[l][j])+'</p>').join('');}
 }
 function playFilm(f,at=0,start=true){
  if(video)video.pause();
  film=f;body.classList.add('watching');main.scrollTop=0;
  $('voice').value=voice;
  const v=video=drawFilm(film,voice,pair,false);
  v.playbackRate=+$('rate').value;
  v.onloadedmetadata=()=>{if(v===video){v.currentTime=at;sync();}};
  v.ontimeupdate=()=>{if(v===video)sync();};
  v.onplay=v.onpause=v.onended=()=>{if(v===video){controls();wake();}};
  v.onerror=()=>{if(v===video){$('time').textContent=t('error');wake();}};
  controls();sync();if(start)v.play().catch(()=>wake());
 }
 $('voice').onchange=()=>switchVoice($('voice').value);
 function switchVoice(choice){
  const j=scene(film,voice,video.currentTime),old=film.timings[voice];
  const progress=limit((video.currentTime-old[j])/(old[j+1]-old[j]),0,1);
  voice=choice;const times=film.timings[voice];
  playFilm(film,times[j]+progress*(times[j+1]-times[j]),!video.paused);
 };
 $('rate').onchange=()=>{video.playbackRate=+$('rate').value;};
 $('seek').oninput=()=>{video.currentTime=+$('seek').value;sync();};
 $('toggle').onclick=()=>video.paused?video.play().catch(()=>wake()):video.pause();
 function wake(){
  clearTimeout(timer);body.classList.remove('quiet');
  if(focused()&&!menu.open&&(!video||!video.paused))timer=setTimeout(()=>body.classList.add('quiet'),2200);
 }
 function mode(on){body.classList.toggle('focused',on);controls();wake();}
 $('expand').onclick=()=>{
  if(focused()){if(document.fullscreenElement||document.webkitFullscreenElement)full();else mode(false);}
  else{mode(true);full();}
 };
 const fullscreenChange=()=>mode(!!(document.fullscreenElement||document.webkitFullscreenElement));
 document.addEventListener('fullscreenchange',fullscreenChange);
 document.addEventListener('webkitfullscreenchange',fullscreenChange);
 for(const ev of ['pointermove','pointerdown','focusin','touchstart'])document.addEventListener(ev,wake,{passive:true});
 menu.addEventListener('close',wake);
 main.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
 main.addEventListener('touchend',e=>{
  if(!touch)return;
  const end=e.changedTouches[0],dx=end.clientX-touch.clientX;
  if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(end.clientY-touch.clientY)*1.6)advance(dx<0?1:-1);
  touch=null;
 },{passive:true});
 document.addEventListener('keydown',e=>{
  if(menu.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input'))return;
  const key=e.key.toLowerCase();
  if(key===' '&&e.target.matches('button:focus-visible'))return;
  const action={
   arrowright:()=>advance(1),arrowleft:()=>advance(-1),' ':()=>video?$('toggle').click():advance(1),
   pagedown:()=>isDetail()?advance(1):go(p+1),pageup:()=>isDetail()?advance(-1):go(p-1),arrowdown:()=>isDetail()?advance(1):go(p+1),arrowup:()=>isDetail()?advance(-1):go(p-1),
   home:()=>go(0),end:()=>go(slides.length-1),g:contents,d:toggleMore,f:()=>$('expand').click(),
   escape:()=>{if(video)go(p,k,extra);else if(isDetail())toggleMore();else if(focused())$('expand').click();}
  }[key];
  if(action){e.preventDefault();action();}
 });
 window.addEventListener('hashchange',load);load();
})();

// V5 lookup


// Google Analytics for the public V5 lecture only.
(() => {
 const root='/islamic-civilizations-v5/';
 if(location.origin!=='https://alicetinkaya76.github.io' ||
    ![root,root+'index.html'].includes(location.pathname)) return;
 const id='G-4H1YTSJ3PP', key='ic5-analytics-consent', disabled='ga-disable-'+id;
 const copy={
  tr:['İstatistik tercihleri','Ziyaretleri ölçmek için Google Analytics çerezlerine izin verir misiniz?','Reddet','İzin ver'],
  en:['Analytics settings','Allow Google Analytics cookies to measure visits?','Decline','Allow'],
  es:['Preferencias de estadísticas','¿Permites las cookies de Google Analytics para medir las visitas?','Rechazar','Permitir'],
  de:['Statistikeinstellungen','Google-Analytics-Cookies zur Messung der Besuche zulassen?','Ablehnen','Zulassen'],
  fr:['Préférences de mesure','Autoriser les cookies Google Analytics pour mesurer les visites ?','Refuser','Autoriser']
 };
 let active=false,choice=null;
 try{choice=localStorage.getItem(key)}catch{}
 function start(){
  if(active)return;
  active=true;
  window[disabled]=false;
  window.dataLayer=window.dataLayer||[];
  const gtag=window.gtag=function(){window.dataLayer.push(arguments)};
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',id,{
   allow_google_signals:false,allow_ad_personalization_signals:false,
   cookie_domain:'none',cookie_prefix:'icv5',cookie_path:root,
   page_location:location.origin+root
  });
  const script=document.createElement('script');
  script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.append(script);
 }
 function stop(){
  window[disabled]=true;
  if(!active)return;
  window.gtag('consent','update',{analytics_storage:'denied'});
  for(const cookie of document.cookie.split(';')){
   const name=cookie.trim().split('=')[0];
   if(name.startsWith('icv5_'))document.cookie=name+'=; Max-Age=0; Path='+root+'; Secure; SameSite=Lax';
  }
 }
 const toggle=document.createElement('button'),strip=document.createElement('aside');
 toggle.id='analyticsSettings';
 toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4v16h16M9 15v-4m5 4V5m5 10V9"/></svg>';
 toggle.setAttribute('aria-controls','analyticsChoice');
 strip.id='analyticsChoice';
 strip.innerHTML='<span></span><div><button type="button"></button><button type="button"></button></div>';
 const [no,yes]=strip.querySelectorAll('button');
 const header=document.querySelector('header');
 document.getElementById('credit').after(toggle);header.after(strip);
 function localize(){
  const [title,question,decline,allow]=copy[document.documentElement.lang]||copy.en;
  toggle.title=title;toggle.setAttribute('aria-label',title);strip.setAttribute('aria-label',title);
  strip.firstChild.textContent=question;no.textContent=decline;yes.textContent=allow;
 }
 localize();
 new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 function show(open){
  strip.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  no.setAttribute('aria-pressed',String(choice==='no'));yes.setAttribute('aria-pressed',String(choice==='yes'));
 }
 function apply(value){
  choice=value;show(false);
  if(value==='yes'){
   if(active && window[disabled]){window[disabled]=false;window.gtag('consent','update',{analytics_storage:'granted'});}
   else start();
  }else stop();
 }
 function choose(value){
  try{localStorage.setItem(key,value)}catch{}
  apply(value);toggle.focus({preventScroll:true});
 }
 no.onclick=()=>choose('no');yes.onclick=()=>choose('yes');
 toggle.onclick=()=>show(strip.hidden);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(e.newValue)});
 if(choice==='yes'||choice==='no')apply(choice);
 else{window[disabled]=true;show(true)}
})();
