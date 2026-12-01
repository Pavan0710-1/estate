import { href } from './config.js';
import { architecturalStyles, features, lifestyles, price, recommend, types } from './model.js';
import { e, icon, image, intro, link } from './ui.js';

const options=rows=>rows.map(value=>`<option>${e(value)}</option>`).join('');
const select=(name,label,items)=>`<label>${label}<select name="${name}"><option value="">Any</option>${options(items)}</select></label>`;
const number=(key,label)=>`<label>${label}<input type="number" name="${key}" min="0" step="1"></label>`;

export function finder(){
  return `${intro('Property finder','A home that <em>fits.</em>','Set the essentials, then rank homes by the architecture, features and day-to-day details you prefer.')}
  <section class="wrap finder-page"><form id="property-finder" class="finder-form">
    <h2>Your brief</h2><p>The market, location, budget, type and household minimums limit the results. Style, lifestyle and features help order the remaining homes.</p>
    <div class="filter-fields">
      <label>Market<select name="market"><option value="buy">Buy</option><option value="rent">Rent</option></select></label>
      <label>Suburb or postcode<input name="location" placeholder="e.g. Mosman"></label>
      ${number('budget','Maximum budget (AUD)')}${select('type','Property type',types)}
      ${number('beds','Minimum bedrooms')}${number('baths','Minimum bathrooms')}${number('parking','Minimum parking')}
      ${select('style','Architectural style',architecturalStyles)}${select('lifestyle','Lifestyle',lifestyles)}
      <label>Purchase purpose<select name="intent"><option value="">Either</option><option value="owner">Owner-occupier</option><option value="investment">Investment research</option></select></label>
    </div>
    <p class="caption" data-finder-budget>Use total purchase price for sale listings.</p>
    <fieldset class="feature-filters"><legend>Desired features</legend>${features.map(f=>`<label><input type="checkbox" name="features" value="${e(f)}"> ${e(f)}</label>`).join('')}</fieldset>
    <div class="experience-controls"><button class="button">Find matching properties ${icon('arrow',17)}</button><button type="button" class="button outline" data-save-finder>Save preferences</button><button type="reset" class="quiet">Clear preferences</button></div>
    <p data-finder-note role="status"></p>
  </form><section id="finder-results" aria-live="polite"><h2>Your shortlist</h2><p>Submit your brief to see matching demonstration properties.</p></section></section>`;
}
const preferences=form=>{
  const data=new FormData(form);
  return {...Object.fromEntries(data),features:data.getAll('features')};
};
export function showFinder(form){
  if(!form.reportValidity())return;
  const matches=recommend(preferences(form));
  const results=document.querySelector('#finder-results');
  results.innerHTML=`<h2>Your shortlist</h2><p>${matches.length} fictional ${matches.length===1?'property matches':'properties match'} your essentials.</p>`+
  (matches.length?matches.map(({property:p,reasons})=>`<article class="finder-result">${image(p.image,p.title)}<div><span class="eyebrow">${e(p.suburb)} · ${price(p)}</span><h3>${e(p.title)}</h3><ul>${reasons.map(r=>`<li>${e(r)}</li>`).join('')}</ul>
  ${link('View property','property/'+p.id)}<button type="button" class="quiet" data-form="enquiry" data-property="${p.id}">Prepare demo enquiry</button></div></article>`).join(''):'<p class="empty">Try a different suburb, a higher budget or fewer minimum requirements.</p>');
}
export function initialiseFinder(form){
  let values;
  try{ values=JSON.parse(localStorage.getItem('estate-preferences')); }catch{ return; }
  if(!values)return;
  for(const el of form.elements){
    if(el.name==='features')el.checked=values.features?.includes(el.value)||false;
    else if(el.name&&typeof values[el.name]==='string')el.value=values[el.name];
  }
  syncFinderBudget(form);
}
export function syncFinderBudget(form){
  form.querySelector('[data-finder-budget]').textContent=form.elements.market.value==='rent'?'Budget is weekly rent in AUD.':'Use total purchase price for sale listings.';
}
export function saveFinder(form){
  if(!form.reportValidity())return;
  try{
    localStorage.setItem('estate-preferences',JSON.stringify(preferences(form)));
    form.querySelector('[data-finder-note]').textContent='Preferences saved in this browser.';
  }catch{ form.querySelector('[data-finder-note]').textContent='This browser could not store preferences.'; }
}
export function resetFinder(form){
  try{localStorage.removeItem('estate-preferences');}catch{ /* Local storage can be unavailable. */ }
  form.querySelector('[data-finder-note]').textContent='Preferences cleared.';
  requestAnimationFrame(()=>syncFinderBudget(form));
  document.querySelector('#finder-results').innerHTML='<h2>Your shortlist</h2><p>Submit your brief to see matching demonstration properties.</p>';
}
