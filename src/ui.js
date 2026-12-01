import { site, href, media } from './config.js';
import { properties, price, statuses } from './model.js';

const paths = {
  arrow:'M3 12h17m-6-6 6 6-6 6', diagonal:'M5 19 19 5M7 5h12v12', down:'M12 4v16m-6-6 6 6 6-6', chevron:'m9 5 7 7-7 7', back:'m15 5-7 7 7 7',
  search:'M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', heart:'M20.8 8.6c0 4.4-8.8 9.4-8.8 9.4s-8.8-5-8.8-9.4C3.2 4 9 3 12 7c3-4 8.8-3 8.8 1.6Z',
  pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  menu:'M3 7h18M3 12h18M3 17h18', close:'m5 5 14 14M19 5 5 19', bed:'M3 18V8m18 10V8M3 14h18M4 12V8h16v4M8 12v-2h3v2m2 0v-2h3v2',
  bath:'M3 13h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3Zm3-1V6a2 2 0 0 1 4 0M6 19v2m12-2v2',
  car:'M3 17v-5l2-5h14l2 5v5H3Zm0-5h18M6 17v2m12-2v2m-11-4h2m6 0h2', grid:'M4 4h6v6H4zm10 0h6v6h-6zm0 10h6v6h-6zM4 14h6v6H4z',
  list:'M4 6h16M4 12h16M4 18h16', compare:'M5 5h14M5 19h14m-3-12 3-2-3-2M8 17l-3 2 3 2M12 8v8',
};
export const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export const escape = (value = '') => String(value).replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const e = escape;
export const link = (label, to, cls = 'text-link') => `<a class="${cls}" href="${href(to)}">${label}${icon('arrow',18)}</a>`;
export const image = (name, alt, eager = false) => `<img src="${media(name)}" alt="${e(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
export const intro = (eyebrow,title,body='') => `<header class="page-intro wrap"><span class="eyebrow"><i></i>${eyebrow}</span><h1>${title}</h1>${body ? `<p>${body}</p>` : ''}</header>`;

const navigation = [['Buy','buy'],['Rent','rent'],['Sold','sold'],['Developments','developments'],['Finder','finder'],['About','about']];
const footerLinks = [...navigation,['Luxury','luxury'],['Mortgage calculator','mortgage'],['Leased','leased'],['Our agents','agents'],['Suburb guides','suburbs'],['Appraisal','appraisal'],['Inspections','inspections'],['Contact & FAQs','contact']];
export const brand = () => `<a class="brand" href="${href()}" aria-label="ESTATE home">ESTATE<span>.</span></a>`;
export const header = (route) => `<div class="demo-strip">A PORTFOLIO DEMONSTRATION BY <a href="${site.portfolio}">PAVANP ${icon('diagonal',11)}</a></div>
<header class="site-header"><div class="header-inner">${brand()}
<nav class="main-nav" id="main-nav" aria-label="Main navigation">${navigation.map(([label,url])=>`<a href="${href(url)}" ${route===url?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="header-actions"><a class="icon-button saved-header" href="${href('saved')}" aria-label="Saved properties">${icon('heart')}<span data-saved-count></span></a><a class="header-contact" href="${href('contact')}">Get in touch ${icon('diagonal',14)}</a><button class="icon-button menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation">${icon('menu')}</button></div></div></header>`;
export const footer = () => `<footer class="site-footer"><div class="wrap footer-main"><div>${brand()}<p>Considered property.<br>Connected to place.</p></div><nav aria-label="Footer navigation">${footerLinks.map(([label,url])=>`<a href="${href(url)}">${label}</a>`).join('')}</nav><div class="portfolio"><span class="eyebrow">DESIGNED &amp; DEVELOPED BY PAVANP</span><p>ESTATE is a demonstration. All listings and agents are fictional.</p><a href="${site.portfolio}">Imagine this experience for your property business. ${icon('diagonal',15)}</a></div></div><div class="wrap footer-bottom"><span>ESTATE · Sydney, Australia</span><a href="${href('management')}">Listing management</a></div></footer>`;

export function stats(p) {
  return `<span class="property-stats">${[['bed',p.beds,'bedrooms'],['bath',p.baths,'bathrooms'],['car',p.parking,'parking spaces']].map(([symbol,n,label])=>`<span title="${label}">${icon(symbol,18)}<span aria-label="${n} ${label}">${n}</span></span>`).join('')}</span>`;
}
export function card(p) {
  return `<article class="property-card"><div class="card-image"><a style="--estate-transition:estate-${p.id}" href="${href('property/'+p.id)}" aria-label="View ${e(p.title)}">${image(p.image,p.title)}</a><span class="status-tag">${statuses[p.status]}</span><button class="icon-button card-save" data-save="${p.id}" aria-pressed="false" aria-label="Save ${e(p.title)}">${icon('heart',19)}</button></div><div class="card-copy"><span class="eyebrow">${e(p.suburb)} NSW ${p.postcode}</span><h3><a href="${href('property/'+p.id)}">${e(p.title)}</a></h3><p>${e(p.address)}</p><div class="card-bottom">${stats(p)}<strong>${price(p)}</strong></div><button class="compare-button" data-compare="${p.id}" aria-pressed="false">${icon('compare',15)} <span>Compare</span></button></div></article>`;
}
export const cards = (rows) => rows.map(card).join('');

export function home() {
  const featured = properties.filter(p=>p.featured && ['sale','rent','development'].includes(p.status));
  return `<div class="estate-home">
  <section class="hero journey" aria-labelledby="hero-title">
    <div class="journey-sticky">
      <div class="journey-image"><picture><source media="(max-width: 670px)" srcset="${media(site.cover+'-mobile')}">${image(site.cover,'A conceptual sandstone residence beside Sydney Harbour',true)}</picture></div>
      <div class="journey-model" data-home-model aria-hidden="true"></div>
      <div class="journey-scrim"></div>
      <div class="journey-inner">
        <div class="journey-text">
          <span class="eyebrow">Sydney, Australia <i></i> Property &amp; architecture</span>
          <h1 id="hero-title">Spaces worth <em>coming home to.</em></h1>
          <p>Distinctive homes, from harbour headlands to the streets of Sydney’s inner east.</p>
          <a href="#discovery" class="button journey-cta">Find a property ${icon('arrow',19)}</a>
        </div>
        <div class="journey-base"><a class="journey-scroll" href="#the-approach">${icon('down',18)}<span>Scroll to approach</span></a>
          <div class="journey-caption"><span data-journey-caption>Discover · The Sandstone House</span><button type="button" data-home-render aria-pressed="false">Enter 3D view</button></div>
        </div>
      </div>
      <noscript><p class="sr-only">Architectural photograph shown. The interactive model requires JavaScript.</p></noscript>
    </div>
    <div id="the-approach" class="approach-anchor" aria-hidden="true"></div>
  </section>
  <section class="architecture-story wrap">
    <div class="architecture-copy"><span class="eyebrow"><i></i> The Sandstone House · Mosman</span>
      <h2>Built around <em>the light.</em></h2><p>Deep sandstone walls shelter the entry. Bronze-framed glazing opens the living spaces to the pool and garden. A shallow roof extends the shade as the sun moves across the terrace.</p>
      <div class="architecture-links"><button class="button" data-residence data-property="${site.coverProperty}">Explore the Residence ${icon('diagonal',17)}</button>${link('Read the property story','property/'+site.coverProperty)}</div>
    </div>
    <figure class="architecture-drawing"><div class="drawing-grid"><div class="drawing-elevation"><span></span><span></span><span></span><span></span></div></div><figcaption><span>North elevation</span><span>Concept sketch · Not to scale</span></figcaption></figure>
  </section>
  <section class="interior-story" data-mask-scene>
    <figure class="interior-figure">${image('residence-interior','Concept interior with an oak ceiling, sandstone wall and harbour outlook')}</figure>
    <div class="interior-copy"><span class="eyebrow">Interiors</span><h2>Outlook, <em>framed.</em></h2><p>Oak overhead, honed stone underfoot, and the garden just beyond the glass.</p><button class="text-link" data-residence data-studio data-property="${site.coverProperty}">Make It Yours ${icon('arrow',17)}</button></div>
  </section>
  <section class="lifestyle-story wrap"><figure data-mask-scene>${image('paddington-editorial','Victorian terraces along a tree-lined Sydney street')}</figure>
    <div><span class="eyebrow"><i></i> Sydney neighbourhoods</span><h2>A sense <em>of place.</em></h2><p>Take the harbour path in Mosman or look up at the ironwork along a Paddington street. The place around a home shapes how you live in it.</p>${link('Explore neighbourhoods','suburbs')}</div>
  </section>
  <section class="selection-story" id="discovery">
    <div class="wrap"><div class="section-heading"><div><span class="eyebrow"><i></i> The property collection</span><h2>Find your <em>setting.</em></h2></div>${link('Browse all properties','buy')}</div>
    <form class="home-search" aria-label="Property search">
      <div class="search-modes" aria-label="Property market"><button type="button" data-home-mode="buy" aria-pressed="true">Buy</button><button type="button" data-home-mode="rent" aria-pressed="false">Rent</button><input type="hidden" name="market" value="buy"></div>
      <div class="search-fields"><label>${icon('pin',19)}<span class="sr-only">Suburb or postcode</span><input name="q" placeholder="Suburb or postcode" autocomplete="off"></label><button class="search-submit" type="submit"><span>Search</span>${icon('arrow',18)}</button></div>
    </form>
    <div class="editorial-index">${featured.map(p=>`<article class="editorial-listing"><a href="${href('property/'+p.id)}"><span class="editorial-thumb" style="--estate-transition:estate-${p.id}">${image(p.image,p.title)}</span><span><small>${e(p.suburb)} · ${e(p.type)}</small><strong>${e(p.title)}</strong><span>${price(p)}</span></span>${icon('diagonal',23)}</a></article>`).join('')}</div></div>
  </section>
  <section class="finder-story wrap"><div><span class="eyebrow"><i></i> Your next home</span><h2>Begin with <em>how you live.</em></h2><p>Set a budget, choose what matters day to day and see why a home makes your shortlist.</p></div><div>${link('Start the property finder','finder','button')}${link('Explore a consultation','contact')}</div></section>
  </div>`;
}
