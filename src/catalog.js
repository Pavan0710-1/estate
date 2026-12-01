import { href } from './config.js';
import { agents, architecturalStyles, features, lifestyles, properties, suburbs, types, findProperties, price, statuses, rental } from './model.js';
import { cards, e, icon, image, intro, link, stats } from './ui.js';
import { measuredPlan } from './experiences.js';
import { mortgage } from './finance.js';
import { residenceId } from './residence-data.js';

export const collections = {
  buy:['For sale','Find your <em>next home.</em>','Explore homes for sale across the Sydney demonstration collection.'],
  rent:['For rent','A place to <em>make yours.</em>','Explore the collection of homes available to rent. Prices are shown per week.'],
  sold:['Recently sold','Recently <em>sold.</em>','Browse fictional sale results from the ESTATE collection.'],
  leased:['Recently leased','Recently <em>leased.</em>','Browse fictional leasing results. Prices are shown per week.'],
  luxury:['Luxury collection','A study in <em>exceptional homes.</em>','Distinctive designs, quiet materials and some of Sydney’s most sought-after settings.'],
  developments:['New developments','A look at <em>what’s next.</em>','Explore fictional new addresses and try registering your interest.'],
};

const options = (items) => items.map((item)=>`<option>${e(item)}</option>`).join('');
const select = (key,label,list) => `<label>${label}<select name="${key}"><option value="">Any</option>${options(list)}</select></label>`;
const minimum = (key,label) => `<label>${label}<select name="${key}"><option value="">Any</option>${[1,2,3,4].map((n)=>`<option value="${n}">${n}+</option>`).join('')}</select></label>`;

export function catalog(mode) {
  const [eyebrow,title,body] = collections[mode];
  const query = new URLSearchParams(globalThis.location?.search).get('q') || '';
  const market = mode === 'buy' || mode === 'rent';
  return `${intro(eyebrow,title,body)}<section class="wrap catalog">
    <form id="filters" class="filters" data-mode="${mode}">
    ${market ? `<nav class="market-tabs" aria-label="Property market"><a ${mode==='buy'?'aria-current="page"':''} href="${href('buy')}">Buy</a><a ${mode==='rent'?'aria-current="page"':''} href="${href('rent')}">Rent</a></nav>` : ''}
    <div class="filter-top"><label class="filter-search">${icon('search',18)}<span class="sr-only">Suburb or postcode</span><input name="q" value="${e(query)}" placeholder="Suburb or postcode"></label><label class="sort"><span class="sr-only">Sort properties</span><select name="sort"><option value="">Sort by featured</option><option value="ascending">Price low to high</option><option value="descending">Price high to low</option><option value="bedrooms">Most bedrooms</option></select></label></div>
    <details ${market ? 'open' : ''}><summary>Property filters</summary><div class="filter-fields">
    ${mode === 'luxury' ? '<label>Market<select name="market"><option value="">Any</option><option value="sale">Buy</option><option value="rent">Rent</option><option value="development">New development</option></select></label>' : ''}
    ${select('type','Type',types)}<label>Min price (AUD)<input name="min" type="number" min="0" placeholder="Any"></label><label>Max price (AUD)<input name="max" type="number" min="0" placeholder="Any"></label>${minimum('beds','Beds')}${minimum('baths','Baths')}${minimum('parking','Parking')}
    <label>Min land size (m²)<input name="land" type="number" min="0" placeholder="Any"></label><label>Min floor area (m²)<input name="area" type="number" min="0" placeholder="Any"></label>
    ${select('style','Architectural style',architecturalStyles)}${select('lifestyle','Lifestyle',lifestyles)}
    </div><fieldset class="feature-filters"><legend>Features</legend>${features.map((f)=>`<label><input type="checkbox" name="features" value="${e(f)}"> ${e(f)}</label>`).join('')}</fieldset><button type="reset" class="quiet">Clear filters</button></details></form>
    <div class="result-bar"><span id="result-count" role="status"></span><div class="view-switch" aria-label="Property view">${[['grid','Collection','grid'],['list','List','list'],['gallery','Gallery','grid'],['map','Map','pin']].map(([key,label,i])=>`<button type="button" data-view="${key}" aria-pressed="${key==='grid'}">${icon(i,17)} ${label}</button>`).join('')}</div></div><div id="results"><div class="property-grid">${cards(findProperties(mode,{q:query}))}</div></div></section>`;
}

export function renderResults(view = 'grid', selected = '') {
  const form = document.querySelector('#filters');
  if (!form) return;
  const data = new FormData(form);
  const rows = findProperties(form.dataset.mode, {...Object.fromEntries(data), features:data.getAll('features')});
  document.querySelector('#result-count').textContent = `${rows.length} ${rows.length === 1 ? 'property' : 'properties'} · Demo listings`;
  document.querySelectorAll('[data-view]').forEach((button)=>button.setAttribute('aria-pressed',button.dataset.view===view));
  document.querySelector('#results').innerHTML = rows.length
    ? view === 'map' ? map(rows, selected) : `<div class="property-grid ${view==='list'?'property-list':view==='gallery'?'property-photo-grid':''}">${cards(rows)}</div>`
    : '<p class="empty">No properties match these filters. Try widening your search.</p>';
  if (view === 'map' && rows.length) drawMap(document.querySelector('.map-drawing'));
}

function map(rows, selected) {
  const active = rows.find(p=>p.id===selected) || rows[0];
  const suburb=suburbs.find(s=>s.name===active.suburb);
  return `<div class="map-layout"><div><div class="experience-controls"><div><button class="button outline" data-map-zoom="1.25" aria-label="Zoom in map">+</button><button class="button outline" data-map-zoom=".8" aria-label="Zoom out map">−</button><button class="button outline" data-map-zoom="0">Reset map</button></div></div>
    <div class="map-viewport" tabindex="0" aria-label="Illustrative map, scroll to pan when zoomed"><div class="map" data-scale="1" role="group" aria-label="Illustrated map of Sydney property locations">
    <canvas class="map-drawing" width="880" height="620" aria-hidden="true"></canvas>
    ${rows.map((p)=>`<button class="map-pin" data-map="${p.id}" style="--x:${p.coordinates[0]}%;--y:${p.coordinates[1]}%" aria-label="${e(p.title)}, ${e(p.suburb)}" aria-pressed="${p===active}">${icon('pin',17)}</button>`).join('')}
    </div></div><p class="caption">Original schematic of Sydney, not a street map. Pins indicate neighbourhoods of fictional listings. Zoom, then scroll to pan.</p></div>
    <div data-map-preview>${cards([active])}<section class="map-amenities"><h3>${e(active.suburb)}</h3><ul>${active.amenities.map(name=>`<li><a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(name+', Sydney')}" target="_blank" rel="noopener">${e(name)} ${icon('diagonal',13)}</a></li>`).join('')}</ul>${suburb ? link('Read the neighbourhood guide','suburbs/'+suburb.id) : ''}</section></div></div>`;
}

function drawMap(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e9e7d8';
  ctx.fillRect(0,0,880,620);
  for (let i=0;i<22;i++) {
    ctx.strokeStyle = '#f8f6ef'; ctx.lineWidth = i%5===0 ? 7 : 2;
    ctx.beginPath(); ctx.moveTo(i*58-240,0); ctx.bezierCurveTo(i*49-85,250,i*53-60,370,i*63-10,620); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,i*37-75); ctx.quadraticCurveTo(412,i*36-140,880,i*30-5); ctx.stroke();
  }
  ctx.fillStyle='#b7c8c2';
  ctx.fill(new Path2D('M0 236 C100 198 140 320 220 280 S314 244 365 302 S430 334 490 313 S522 232 560 254 S658 300 684 237 S683 156 755 120 L880 0 L880 620 L825 620 C817 579 803 550 822 509 S786 444 806 399 S769 365 788 322 S737 278 696 315 S585 356 544 338 S470 405 405 362 S299 315 249 339 S114 269 0 289 Z'));
  ctx.fillStyle='#4d5a51'; ctx.font='20px system-ui';
  for(const [label,x,y] of [['Mosman',537,177],['Sydney Harbour',347,327],['Paddington',423,477],['Woollahra',574,530],['Bondi',723,459]]) ctx.fillText(label,x,y);
}

export function listing(p) {
  const agent = agents.find((a)=>a.id===p.agent);
  const bookable = p.inspections.length;
  const guide = suburbs.find((s)=>s.name===p.suburb && s.postcode===p.postcode);
  return `<article class="${p.layout?'feature-listing':'listing-page'}" data-layout="${e(p.layout||'')}"><div class="wrap listing-top"><a class="quiet" href="${href(rental(p)?p.status==='leased'?'leased':'rent':p.status==='sold'?'sold':p.status==='development'?'developments':'buy')}">${icon('back',16)} Back to collection</a><span class="eyebrow">FICTIONAL DEMONSTRATION LISTING</span></div>
  <section class="wrap listing-intro"><div><span class="eyebrow"><i></i> ${statuses[p.status]} · ${e(p.suburb)} NSW ${e(p.postcode)}</span><h1>${e(p.title)}</h1><p>${e(p.address)}, ${e(p.suburb)}</p></div><div><strong>${price(p)}</strong>${stats(p)}<div class="listing-actions"><button class="icon-button" data-save="${p.id}" aria-pressed="false" aria-label="Save ${e(p.title)}">${icon('heart')}</button><button class="quiet" data-compare="${p.id}" aria-pressed="false">${icon('compare',17)} <span>Compare</span></button><button class="quiet" data-share>Share</button></div></div></section>
  <section class="wrap" aria-label="Property gallery"><div class="listing-gallery"><button style="--estate-transition:estate-${p.id}" data-gallery="${p.id}" data-index="0" aria-label="Open full property gallery">${image(p.gallery[0],p.title,true)}</button><div>${p.gallery.slice(1,3).map((name,i)=>`<button data-gallery="${p.id}" data-index="${i+1}" aria-label="Open gallery image ${i+2}">${image(name,'Illustrative property photo '+(i+2))}</button>`).join('')}</div></div><div class="gallery-actions"><button class="button outline" data-gallery="${p.id}" data-index="0">View all ${p.gallery.length} photos</button><button class="button outline" data-room-tour="${p.id}">Open room photo tour ${icon('diagonal',15)}</button>${p.id===residenceId?`<button class="button" data-residence data-property="${p.id}">Explore the Residence ${icon('diagonal',15)}</button><button class="button outline" data-residence data-studio data-property="${p.id}">Make It Yours</button>`:''}</div><p class="caption">Images and plans illustrate the demonstration property.</p></section>
  <div class="wrap listing-body"><div class="listing-main"><section><span class="eyebrow">THE PROPERTY</span><h2>Inside the <em>home.</em></h2><p>${e(p.description)}</p>${p.materials?.length?`<p class="material-line"><strong>${e(p.style)} · Materials</strong><br>${p.materials.map(e).join(' · ')}</p>`: ''}<dl class="specs"><div><dt>Property type</dt><dd>${e(p.type)}</dd></div><div><dt>Indicative floor area</dt><dd>${p.area} m²</dd></div>${p.land!=null?`<div><dt>Land size</dt><dd>${p.land} m²</dd></div>`: ''}<div><dt>Bedrooms</dt><dd>${p.beds}</dd></div><div><dt>Bathrooms</dt><dd>${p.baths}</dd></div><div><dt>Parking</dt><dd>${p.parking}</dd></div></dl><ul class="chips">${p.features.map((f)=>`<li>${e(f)}</li>`).join('')}</ul></section>
  <section><span class="eyebrow">LAYOUT</span><h2>Floor <em>plan.</em></h2>${floorPlan(p)}</section>
  <section><span class="eyebrow">${e(p.suburb)} NSW ${e(p.postcode)}</span><h2>The <em>neighbourhood.</em></h2><ul class="amenities">${p.amenities.map((a)=>`<li>${icon('pin',17)} ${e(a)}</li>`).join('')}</ul>${guide ? link('Read the suburb guide','suburbs/'+guide.id) : ''}</section>
  ${rental(p)?'':mortgage(p)}</div>
  <aside class="listing-sidebar"><section><span class="eyebrow">DEMONSTRATION AGENT</span><h3>${e(agent?.name || 'ESTATE enquiries')}</h3><p>${e(agent?.role || '')}</p><button class="button" data-form="${p.status==='development'?'interest':'enquiry'}" data-property="${p.id}">${p.status==='development'?'Register interest':'Enquire about this property'} ${icon('arrow',17)}</button></section><section><span class="eyebrow">SAMPLE TIMES</span><h3>Inspections</h3>${bookable?`<ul class="times">${p.inspections.map(({day,time})=>`<li>${e(day)} <strong>${e(time)}</strong></li>`).join('')}</ul><button class="button outline" data-form="booking" data-property="${p.id}">Book an inspection</button>`:'<p>No inspections are scheduled.</p>'}</section></aside></div></article>`;
}

export function floorPlan(p) {
  if(p.id===residenceId)return measuredPlan();
  const rooms = [['Living','Open-plan living and dining'],['Kitchen','Kitchen and preparation area'],['Bedroom','Main bedroom'],[p.type==='Apartment'?'Balcony':'Courtyard','Private outdoor area'],['Entry','Entry and circulation']];
  return `<div class="floor-block"><div class="plan" aria-label="Interactive floor plan">${rooms.map(([room,detail],i)=>`<button style="--room:${i+1}" data-room="${e(detail)}" aria-pressed="${i===0}">${room}</button>`).join('')}</div><p class="caption" data-room-detail aria-live="polite">${rooms[0][1]} · Illustrative layout, not to scale.</p></div>`;
}

export function comparison(ids) {
  const rows = ids.map(id=>properties.find(p=>p.id===id)).filter(Boolean);
  return `${intro('Your shortlist','Compare <em>properties.</em>','Compare up to three fictional listings side by side. Rental figures are weekly.')}
  <div class="wrap section">${rows.length ? `<div class="table-scroll"><table class="comparison"><caption class="sr-only">Property comparison</caption><thead><tr><th scope="col">Property</th>${rows.map(p=>`<th scope="col">${image(p.image,p.title)}<a href="${href('property/'+p.id)}">${e(p.title)}</a><button class="quiet" data-compare="${p.id}" aria-pressed="true"><span>Remove</span></button></th>`).join('')}</tr></thead><tbody>
  ${[['Status',p=>statuses[p.status]],['Suburb',p=>p.suburb],['Price',price],['Type',p=>p.type],['Bedrooms',p=>p.beds],['Bathrooms',p=>p.baths],['Parking',p=>p.parking],['Land size',p=>p.land==null?'Not listed':p.land+' m²'],['Floor area',p=>p.area+' m²'],['Architecture',p=>p.style||'Not listed'],['Features',p=>p.features.join(', ')],['Inspections',p=>p.inspections.map(({day,time})=>day+' '+time).join(', ')||'None listed']].map(([label,value])=>`<tr><th scope="row">${label}</th>${rows.map(p=>`<td ${new Set(rows.map(value)).size>1?'class="value-diff"':''}>${e(value(p))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="empty">Your comparison is empty.</p>'}${link('Browse properties','buy')}</div>`;
}

export function restoreFilters(form,params) {
  for(const field of form.elements){
    if(!field.name)continue;
    if(field.type==='checkbox')field.checked=params.getAll(field.name).includes(field.value);
    else if(params.has(field.name)){
      const value=params.get(field.name);
      if(field.tagName!=='SELECT'||[...field.options].some(option=>option.value===value))field.value=value;
    }
  }
}

export function filterUrl(form,view) {
  const params=new URLSearchParams();
  for(const [name,value] of new FormData(form)){
    if(String(value).trim())params.append(name,value);
  }
  if(view!=='grid')params.set('view',view);
  return location.pathname+(params.size?'?'+params:'');
}
