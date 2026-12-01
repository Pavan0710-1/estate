import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/bodoni-moda/wght.css';
import '@fontsource-variable/bodoni-moda/wght-italic.css';
import './style.css';
import './flagship.css';
import { base, href } from './config.js';
import { properties } from './model.js';
import { header, footer, home, e, image, icon, link } from './ui.js';
import { catalog, collections, comparison, filterUrl, listing, renderResults, restoreFilters } from './catalog.js';
import { bookingStep, demoForm, missing, setupForm, standard, submitDemo, updateTimes } from './pages.js';
import { connectResidence, planClick, residenceMarkup } from './experiences.js';
import { calculate, mortgagePage } from './finance.js';
import { finder, initialiseFinder, resetFinder, saveFinder, showFinder, syncFinderBudget } from './finder.js';
import { applyRecord, copyContent, management, recordOptions, setupManagement, showRecord } from './management.js';

const app = document.querySelector('#app');
const parts = location.pathname.startsWith(base) ? location.pathname.slice(base.length).split('/').filter(Boolean) : ['404'];
const [route = '', subroute = ''] = parts;
const property = route === 'property' ? properties.find(p=>p.id===subroute) : undefined;

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem('estate-'+key));
    return Array.isArray(value) ? value.filter(id=>properties.some(p=>p.id===id)) : [];
  } catch {
    return [];
  }
}
const state = {saved:read('saved'),recent:read('recent'),compare:read('compare')};
function save(key, rows) {
  state[key] = rows;
  try { localStorage.setItem('estate-'+key,JSON.stringify(rows)); } catch { /* In-memory fallback. */ }
}
if (property) save('recent',[property.id,...state.recent.filter(id=>id!==property.id)].slice(0,6));

function page() {
  if (parts.length > 2 || (subroute && !['property','suburbs'].includes(route))) return missing();
  if (!route) return home();
  if (route in collections && Object.hasOwn(collections,route)) return catalog(route);
  if (route === 'property') return property ? listing(property) : missing();
  if (route === 'compare') return comparison(state.compare);
  if (route === 'finder') return finder();
  if (route === 'mortgage') return mortgagePage();
  if (route === 'management') return management();
  return standard(route,subroute,state.saved,state.recent);
}

const currentPage=parts.join('/');
const stateful=['saved','compare'];
if(app.dataset.page!==currentPage||stateful.includes(route)){
  app.innerHTML=`${header(route)}<main id="main" tabindex="-1">${page()}</main>${footer()}`;
  const heading=app.querySelector('h1');
  if(route&&heading)document.title=heading.textContent.trim().replace(/\.$/,'')+' | ESTATE';
}
app.insertAdjacentHTML('beforeend',`<div id="compare-tray"></div><div id="notice" role="status" aria-live="polite"></div><dialog id="overlay" aria-labelledby="overlay-title"><div id="overlay-content"></div><button class="icon-button dialog-close" type="button" aria-label="Close dialog">${icon('close')}</button></dialog>`);
const params=new URLSearchParams(location.search);
const filterForm=document.querySelector('#filters');
if(filterForm)restoreFilters(filterForm,params);
let view = ['list','gallery','map'].includes(params.get('view')) ? params.get('view') : 'grid';
let galleryTouch;
let selectedPin = '';
let noticeTimer;
let gallery;
let destroyTour;
let modalOrigin;
let modalSequence = 0;

function announce(value) {
  const notice = document.querySelector('#notice');
  notice.textContent = value;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=> { notice.textContent=''; },3100);
}
function syncState() {
  document.querySelectorAll('[data-saved-count]').forEach(node=>{node.textContent=state.saved.length || '';});
  document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',state.saved.includes(b.dataset.save)));
  document.querySelectorAll('[data-compare]').forEach(b=>{
    const active = state.compare.includes(b.dataset.compare);
    b.setAttribute('aria-pressed',active);
    b.querySelector('span').textContent = route==='compare'?'Remove':active?'Added to compare':'Compare';
  });
  document.querySelector('#compare-tray').innerHTML = state.compare.length && route!=='compare'
    ? `<aside class="compare-tray"><span>${state.compare.length} selected</span>${link('Compare properties','compare')}<button type="button" class="icon-button" data-clear-compare aria-label="Clear comparison">${icon('close',17)}</button></aside>`
    : '';
}
function redrawResults(syncUrl=false) {
  if(syncUrl && filterForm)history.replaceState(null,'',filterUrl(filterForm,view));
  renderResults(view,selectedPin);
  syncState();
}
function toggleState(key,id) {
  const active = state[key].includes(id);
  if (!active && key==='compare' && state.compare.length>=3) return announce('You can compare up to three properties.');
  save(key,active ? state[key].filter(it=>it!==id) : [...state[key],id]);
  if ((key==='saved' && route==='saved') || (key==='compare' && route==='compare')) {
    document.querySelector('#main').innerHTML=page();
    document.querySelector(`[data-${key==='saved'?'save':'compare'}="${id}"]`)?.focus();
    if (!document.activeElement?.closest('main')) document.querySelector('#main').focus();
  }
  syncState();
  announce(key==='saved'?(active?'Removed from favourites.':'Saved to favourites.'):(active?'Removed from comparison.':'Added to comparison.'));
}

const dialog = document.querySelector('#overlay');
const modalContent = document.querySelector('#overlay-content');
function openDialog(type, markup, origin) {
  modalSequence += 1;
  destroyTour?.();
  destroyTour=undefined;
  modalOrigin = origin;
  dialog.dataset.kind = type;
  modalContent.innerHTML=markup;
  if (!dialog.open) dialog.showModal();
  document.documentElement.classList.add('modal-open');
  const title = modalContent.querySelector('h2');
  title.id='overlay-title';
  title.tabIndex=-1;
  title.focus();
  return modalSequence;
}

dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',ev=>{
  if (ev.target===dialog) {
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (ev.clientX<left || ev.clientX>right || ev.clientY<top || ev.clientY>bottom) dialog.close();
  }
});
dialog.addEventListener('close',()=>{
  modalSequence += 1;
  if(document.fullscreenElement===dialog)document.exitFullscreen().catch(()=>{});
  document.documentElement.classList.remove('modal-open');
  destroyTour?.();
  destroyTour=undefined;
  gallery=undefined;
  modalOrigin?.focus();
  modalOrigin=undefined;
});
function renderGallery() {
  const {p,index,tour} = gallery;
  modalContent.querySelector('.gallery-stage').innerHTML=image(p.gallery[index],p.title+' · illustrative view '+(index+1));
  modalContent.querySelector('.gallery-counter').textContent=`${index+1} / ${p.gallery.length}`;
  if(tour)modalContent.querySelector('[data-photo-room]').textContent=photoRoom(p,index);
  modalContent.querySelectorAll('[data-photo]').forEach((b)=>b.setAttribute('aria-pressed',Number(b.dataset.photo)===index));
}
const photoNames={
  'the-sandstone-house':['Arrival','Terrace at dusk','Living room','Kitchen'],
  'tallow-house':['Coastal façade','Living room','Kitchen'],
  'the-paddington-terrace':['Terrace façade','Kitchen','Living room'],
};
const photoRoom=(property,i)=>photoNames[property.id]?.[i]||`Property view ${i+1}`;
function openGallery(p,index,origin,tour=false) {
  gallery={p,index,tour};
  openDialog('gallery',`<h2>${tour?'Photographic room tour':e(p.title)}</h2>${tour?`<p class="caption">Room-to-room reference photography · ${e(p.title)}</p><p data-photo-room aria-live="polite"></p>`: ''}<div class="gallery-stage"></div><div class="gallery-controls"><button class="icon-button" data-step="-1" aria-label="Previous photo">${icon('back')}</button><span class="gallery-counter" aria-live="polite"></span><button class="icon-button" data-step="1" aria-label="Next photo">${icon('chevron')}</button></div><div class="gallery-thumbs">${p.gallery.map((name,i)=>`<button type="button" data-photo="${i}" aria-label="${tour?e(photoRoom(p,i)):'Photo '+(i+1)}" aria-pressed="false">${image(name,'')}</button>`).join('')}</div>${document.fullscreenEnabled?'<button type="button" class="quiet gallery-fullscreen" data-fullscreen>Fullscreen</button>':''}`,origin);
  renderGallery();
}
function stepGallery(step) {
  gallery.index=(gallery.index+step+gallery.p.gallery.length)%gallery.p.gallery.length;
  renderGallery();
}
async function exploreResidence(origin) {
  const studio='studio' in origin.dataset;
  const sequence=openDialog('residence',residenceMarkup(studio),origin);
  destroyTour=connectResidence(modalContent,undefined,studio,{loading:true});
  const stage=modalContent.querySelector('.residence-stage');
  let model;
  try {
    const {mountResidence}=await import('./architecture.js');
    if(!dialog.open||modalSequence!==sequence)return;
    model=mountResidence(stage,{interactive:true});
    stage.querySelector('.residence-fallback').hidden=true;
  } catch{
    if(!dialog.open||modalSequence!==sequence)return;
  }
  const currentTab=modalContent.querySelector('[data-res-tab][aria-pressed=true]').dataset.resTab;
  destroyTour?.();
  destroyTour=connectResidence(modalContent,model,studio,{active:currentTab});
  stage.addEventListener('estate-webgl-lost',()=>{
    destroyTour?.();
    stage.querySelector('.residence-fallback').hidden=false;
    destroyTour=connectResidence(modalContent,undefined,studio);
  },{once:true});
}
async function share() {
  const url = new URL(location.pathname, location.origin).href;
  try {
    if (navigator.share) await navigator.share({title:document.title,url});
    else {await navigator.clipboard.writeText(url); announce('Property link copied.');}
  } catch (error) {
    if (error.name === 'AbortError') return;
    openDialog('form',`<h2>Share property</h2><label>Copy this link<input value="${e(url)}" readonly></label>`,document.querySelector('[data-share]'));
    modalContent.querySelector('input').select();
  }
}

app.addEventListener('click',ev=>{
  const b = ev.target.closest('button');
  if (!b) return;
  const d=b.dataset;
  if (b.classList.contains('menu-toggle')) {
    const open = b.getAttribute('aria-expanded')!=='true';
    b.setAttribute('aria-expanded',open);
    b.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    b.innerHTML=icon(open?'close':'menu');
    document.querySelector('.main-nav').classList.toggle('open',open);
  }
  if (d.homeMode) {
    b.form.elements.market.value=d.homeMode;
    b.form.querySelectorAll('[data-home-mode]').forEach(button=>button.setAttribute('aria-pressed',button===b));
  }
  if (d.save) toggleState('saved',d.save);
  if (d.compare) toggleState('compare',d.compare);
  if ('clearCompare' in d) {save('compare',[]);syncState();announce('Comparison cleared.');}
  if (d.view) {view=d.view;redrawResults(true);}
  if (d.map) {
    selectedPin=d.map;
    const viewport=document.querySelector('.map-viewport');
    const oldMap=viewport.querySelector('.map');
    const {scrollLeft,scrollTop}=viewport;
    redrawResults();
    const nextViewport=document.querySelector('.map-viewport');
    const nextMap=nextViewport.querySelector('.map');
    nextMap.dataset.scale=oldMap.dataset.scale;
    nextMap.style.width=oldMap.style.width;
    nextViewport.scrollTo(scrollLeft,scrollTop);
    document.querySelector(`[data-map="${selectedPin}"]`)?.focus();
  }
  if (d.gallery) openGallery(properties.find(p=>p.id===d.gallery),Number(d.index),b);
  if (d.roomTour) openGallery(properties.find(p=>p.id===d.roomTour),0,b,true);
  if ('residence' in d) exploreResidence(b);
  if ('fullscreen' in d) {
    const change=document.fullscreenElement===dialog?document.exitFullscreen():dialog.requestFullscreen();
    change?.catch(()=>announce('Fullscreen is unavailable in this browser.'));
  }
  if (d.mapZoom!==undefined) {
    const map=document.querySelector('#results .map');
    const scale=Number(d.mapZoom)?Math.min(2.5,Math.max(1,Number(map.dataset.scale)*Number(d.mapZoom))):1;
    map.dataset.scale=scale;
    map.style.width=(scale*100)+'%';
    if(scale===1)map.parentElement.scrollTo(0,0);
  }
  planClick(b);
  if('saveFinder' in d)saveFinder(document.querySelector('#property-finder'));
  if('bookingReview' in d)bookingStep(b.form,true);
  if('bookingBack' in d)bookingStep(b.form,false);
  if (d.step && gallery) stepGallery(Number(d.step));
  if (d.photo !== undefined && gallery) {gallery.index=Number(d.photo);renderGallery();}
  if (d.room) {
    const block=b.closest('.floor-block');
    block.querySelectorAll('[data-room]').forEach(button=>button.setAttribute('aria-pressed',button===b));
    block.querySelector('[data-room-detail]').textContent=d.room+' · Illustrative layout, not to scale.';
  }
  if ('share' in d) share();
  if (d.form) {
    openDialog('form',demoForm(d.form,d.property,d.agent),b);
    setupForm(modalContent.querySelector('form'));
  }
  if ('copyContent' in d) copyContent();
});
dialog.addEventListener('touchstart',event=>{
  if(gallery&&event.target.closest('.gallery-stage'))galleryTouch=event.changedTouches[0].clientX;
},{passive:true});
dialog.addEventListener('touchend',event=>{
  if(gallery && galleryTouch!==undefined){
    const distance=event.changedTouches[0].clientX-galleryTouch;
    if(Math.abs(distance)>52)stepGallery(distance<0?1:-1);
  }
  galleryTouch=undefined;
},{passive:true});
document.addEventListener('keydown',event=>{
  const menu=document.querySelector('.menu-toggle[aria-expanded=true]');
  if(event.key==='Escape'&&menu&&!dialog.open){menu.click();menu.focus();}
});
dialog.addEventListener('keydown',ev=>{
  if (!gallery || !['ArrowLeft','ArrowRight'].includes(ev.key)) return;
  ev.preventDefault();
  stepGallery(ev.key==='ArrowLeft'?-1:1);
});
app.addEventListener('input',ev=>{
  if (ev.target.form?.id==='filters') redrawResults(true);
  if (ev.target.form?.id==='mortgage') calculate();
});
app.addEventListener('change',ev=>{
  if (ev.target.form?.dataset.demoForm==='booking' && ev.target.name==='property') updateTimes(ev.target.form);
  if (ev.target.form?.id==='property-finder'&&ev.target.name==='market')syncFinderBudget(ev.target.form);
  if (ev.target.id==='management-kind') recordOptions();
  if (ev.target.id==='management-record') showRecord();
});
app.addEventListener('reset',ev=>{
  if(ev.target.id==='property-finder')resetFinder(ev.target);
  if (ev.target.id==='filters') {
    requestAnimationFrame(()=>{
      ev.target.elements.q.value='';
      redrawResults(true);
    });
  }
});
app.addEventListener('submit',ev=>{
  ev.preventDefault();
  const form=ev.target;
  if (form.classList.contains('home-search')) {
    const {market,q} = Object.fromEntries(new FormData(form));
    location.assign(href(market)+(q.trim()?'?'+new URLSearchParams({q:q.trim()}):''));
  }
  if (form.dataset.demoForm) submitDemo(form);
  if (form.id==='property-finder')showFinder(form);
  if (form.matches('#management-form')) applyRecord(form);
});

redrawResults();
syncState();
calculate();
document.querySelectorAll('[data-demo-form]').forEach(setupForm);
if (route==='management') setupManagement();
if(route==='finder')initialiseFinder(document.querySelector('#property-finder'));
if(!route)import('./journey.js').then(({initJourney})=>initJourney());
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && (!route || route==='about')) import('./motion.js').then(({initMotion})=>initMotion());
