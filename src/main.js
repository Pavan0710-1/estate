import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/playfair-display/wght.css';
import '@fontsource-variable/playfair-display/wght-italic.css';
import './style.css';
import { base, href, media } from './config.js';
import { properties, suburbs, estimate, money } from './model.js';
import { header, footer, home, e, image, icon, link } from './ui.js';
import { catalog, collections, comparison, floorPlan, listing, renderResults } from './catalog.js';
import { demoForm, missing, setupForm, standard, submitDemo, updateTimes } from './pages.js';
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
  if (route === 'management') return management();
  return standard(route,subroute,state.saved,state.recent);
}

app.innerHTML = `${header(route)}<main id="main" tabindex="-1">${page()}</main>${footer()}<div id="compare-tray"></div><div id="notice" role="status" aria-live="polite"></div><dialog id="overlay" aria-labelledby="overlay-title"><div id="overlay-content"></div><button class="icon-button dialog-close" type="button" aria-label="Close dialog">${icon('close')}</button></dialog>`;
const heading = document.querySelector('h1');
if (route && heading) document.title = heading.textContent.trim().replace(/\.$/,'')+' | ESTATE';
let view = 'grid';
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
function redrawResults() {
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
  document.documentElement.classList.remove('modal-open');
  destroyTour?.();
  destroyTour=undefined;
  gallery=undefined;
  modalOrigin?.focus();
  modalOrigin=undefined;
});
function renderGallery() {
  const {p,index} = gallery;
  modalContent.querySelector('.gallery-stage').innerHTML=image(p.gallery[index],p.title+' · illustrative view '+(index+1));
  modalContent.querySelector('.gallery-counter').textContent=`${index+1} / ${p.gallery.length}`;
  modalContent.querySelectorAll('[data-photo]').forEach((b)=>b.setAttribute('aria-pressed',Number(b.dataset.photo)===index));
}
function openGallery(p,index,origin) {
  gallery={p,index};
  openDialog('gallery',`<h2>${e(p.title)}</h2><div class="gallery-stage"></div><div class="gallery-controls"><button class="icon-button" data-step="-1" aria-label="Previous photo">${icon('back')}</button><span class="gallery-counter" aria-live="polite"></span><button class="icon-button" data-step="1" aria-label="Next photo">${icon('chevron')}</button></div><div class="gallery-thumbs">${p.gallery.map((name,i)=>`<button type="button" data-photo="${i}" aria-label="Photo ${i+1}" aria-pressed="false">${image(name,'')}</button>`).join('')}</div>`,origin);
  renderGallery();
}
function stepGallery(step) {
  gallery.index=(gallery.index+step+gallery.p.gallery.length)%gallery.p.gallery.length;
  renderGallery();
}
async function virtualTour(p,origin) {
  const index = openDialog('tour',`<h2>Virtual tour</h2><p class="caption">${e(p.title)} · Shared illustrative 3D model. Choose a viewpoint.</p><div class="tour-stage"></div><div class="tour-controls">${['Arrival','Kitchen','Living','Overhead'].map((name,i)=>`<button type="button" class="button outline" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`,origin);
  try {
    const { mountTour } = await import('./tour.js');
    if (dialog.open && modalSequence===index) destroyTour=mountTour(modalContent.querySelector('.tour-stage'),[...modalContent.querySelectorAll('.tour-controls button')]);
  } catch {
    if (dialog.open && modalSequence===index) {
      modalContent.querySelector('.tour-stage').outerHTML = '<p class="caption">The 3D view needs browser WebGL support. Try the interactive plan below.</p>'+floorPlan(p);
      modalContent.querySelector('.tour-controls').remove();
    }
  }
}
function calculate() {
  const form = document.querySelector('#mortgage');
  if (!form) return;
  const result = document.querySelector('#mortgage-result');
  if (!form.checkValidity()) {
    result.textContent='Enter values within the indicated ranges to calculate an estimate.';
    return;
  }
  const {value,deposit,rate,years,convey,duty} = Object.fromEntries([...new FormData(form)].map(([key,v])=>[key,Number(v)]));
  const {monthly,principal} = estimate(value,deposit,rate,years);
  result.innerHTML=`<div><span>Monthly repayments</span><strong>${money.format(monthly)}</strong></div><div><span>Estimated purchase costs</span><strong>${money.format(convey+duty)}</strong></div><div><span>Estimated cash upfront</span><strong>${money.format(value-principal+convey+duty)}</strong></div>`;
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
  if (d.view) {view=d.view;redrawResults();}
  if (d.map) {
    selectedPin=d.map;
    redrawResults();
    document.querySelector(`[data-map="${selectedPin}"]`)?.focus();
  }
  if (d.gallery) openGallery(properties.find(p=>p.id===d.gallery),Number(d.index),b);
  if (d.tour) virtualTour(properties.find(p=>p.id===d.tour),b);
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
dialog.addEventListener('keydown',ev=>{
  if (!gallery || !['ArrowLeft','ArrowRight'].includes(ev.key)) return;
  ev.preventDefault();
  stepGallery(ev.key==='ArrowLeft'?-1:1);
});
app.addEventListener('input',ev=>{
  if (ev.target.form?.id==='filters') redrawResults();
  if (ev.target.form?.id==='mortgage') calculate();
});
app.addEventListener('change',ev=>{
  if (ev.target.form?.dataset.demoForm==='booking' && ev.target.name==='property') updateTimes(ev.target.form);
  if (ev.target.id==='management-kind') recordOptions();
  if (ev.target.id==='management-record') showRecord();
});
app.addEventListener('reset',ev=>{
  if (ev.target.id==='filters') {
    requestAnimationFrame(()=>{
      ev.target.elements.q.value='';
      history.replaceState(null,'',location.pathname);
      redrawResults();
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
  if (form.matches('#management-form')) applyRecord(form);
});

redrawResults();
syncState();
calculate();
document.querySelectorAll('[data-demo-form]').forEach(setupForm);
if (route==='management') setupManagement();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && (!route || route==='about')) import('./motion.js').then(({initMotion})=>initMotion());
