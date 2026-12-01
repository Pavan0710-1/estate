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

const navigation = [['Buy','buy'],['Rent','rent'],['Sold','sold'],['Developments','developments'],['About','about']];
const footerLinks = [...navigation,['Luxury','luxury'],['Leased','leased'],['Our agents','agents'],['Suburb guides','suburbs'],['Appraisal','appraisal'],['Inspections','inspections'],['Contact & FAQs','contact']];
export const brand = () => `<a class="brand" href="${href()}" aria-label="ESTATE home">ESTATE<span>.</span></a>`;
export const header = (route) => `<div class="demo-strip">A PORTFOLIO DEMONSTRATION BY <a href="${site.portfolio}">PAVANP ${icon('diagonal',11)}</a></div>
<header class="site-header"><div class="header-inner">${brand()}
<nav class="main-nav" id="main-nav" aria-label="Main navigation">${navigation.map(([label,url])=>`<a href="${href(url)}" ${route===url?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="header-actions"><a class="icon-button saved-header" href="${href('saved')}" aria-label="Saved properties">${icon('heart')}<span data-saved-count></span></a><a class="header-contact" href="${href('contact')}">Get in touch ${icon('diagonal',14)}</a><button class="icon-button menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Open navigation">${icon('menu')}</button></div></div></header>`;
export const footer = () => `<footer class="site-footer"><div class="wrap footer-main"><div>${brand()}<p>Considered property.<br>Connected to place.</p></div><nav aria-label="Footer navigation">${footerLinks.map(([label,url])=>`<a href="${href(url)}">${label}</a>`).join('')}</nav><div class="portfolio"><span class="eyebrow">DESIGNED &amp; DEVELOPED BY PAVANP</span><p>ESTATE is a demonstration. All listings and agents are fictional.</p><a href="${site.portfolio}">Want a website like this? ${icon('diagonal',15)}</a></div></div><div class="wrap footer-bottom"><span>ESTATE · Sydney, Australia</span><a href="${href('management')}">Listing management</a></div></footer>`;

export function stats(p) {
  return `<span class="property-stats">${[['bed',p.beds,'bedrooms'],['bath',p.baths,'bathrooms'],['car',p.parking,'parking spaces']].map(([symbol,n,label])=>`<span title="${label}">${icon(symbol,18)}<span aria-label="${n} ${label}">${n}</span></span>`).join('')}</span>`;
}
export function card(p) {
  return `<article class="property-card"><div class="card-image"><a href="${href('property/'+p.id)}" aria-label="View ${e(p.title)}">${image(p.image,p.title)}</a><span class="status-tag">${statuses[p.status]}</span><button class="icon-button card-save" data-save="${p.id}" aria-pressed="false" aria-label="Save ${e(p.title)}">${icon('heart',19)}</button></div><div class="card-copy"><span class="eyebrow">${e(p.suburb)} NSW ${p.postcode}</span><h3><a href="${href('property/'+p.id)}">${e(p.title)}</a></h3><p>${e(p.address)}</p><div class="card-bottom">${stats(p)}<strong>${price(p)}</strong></div><button class="compare-button" data-compare="${p.id}" aria-pressed="false">${icon('compare',15)} <span>Compare</span></button></div></article>`;
}
export const cards = (rows) => rows.map(card).join('');

export function home() {
  const featured = properties.filter((p)=>p.featured && ['sale','rent','development'].includes(p.status));
  const cover = properties.find(p=>p.id===site.coverProperty);
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-inner">
      <div class="hero-copy">
        <span class="eyebrow"><i></i> PROPERTY IN SYDNEY, AUSTRALIA</span>
        <h1 id="hero-title">Spaces worth <em>coming home to.</em></h1>
        <p>Discover architecturally distinctive homes across Sydney’s harbour, coast and inner east.</p>
      </div>
      <form class="home-search" aria-label="Property search">
        <div class="search-modes" aria-label="Property market"><button type="button" data-home-mode="buy" aria-pressed="true">Buy</button><button type="button" data-home-mode="rent" aria-pressed="false">Rent</button><input type="hidden" name="market" value="buy"></div>
        <div class="search-fields"><label>${icon('pin',19)}<span class="sr-only">Suburb or postcode</span><input name="q" placeholder="Suburb or postcode" autocomplete="off"></label>
        <button class="search-submit" type="submit"><span>Search</span>${icon('arrow',18)}</button></div>
      </form>
      <a href="#featured" class="scroll-link">${icon('down',16)} Explore the collection</a>
    </div>
    <figure class="hero-figure">
      <div class="hero-image"><picture><source media="(max-width: 720px)" srcset="${media(site.cover+'-mobile')}">${image(site.cover,'Sandstone home with a reflecting pool and native garden in Sydney',true)}</picture></div>
      ${cover ? `<figcaption><a class="hero-caption" href="${href('property/'+cover.id)}"><span><small>${e(cover.suburb)} · NSW ${e(cover.postcode)}</small>${e(cover.title)}</span>${icon('diagonal',18)}</a></figcaption>` : ''}
    </figure>
  </section>
  <section class="featured section wrap" id="featured"><div class="section-heading"><div><span class="eyebrow"><i></i> THE COLLECTION</span><h2>Featured <em>properties.</em></h2></div>${link('View all properties','buy')}</div><div class="property-grid">${cards(featured)}</div></section>
  <section class="editorial editorial-home reveal"><div class="editorial-image">${image('paddington-editorial','Victorian terrace houses on a Sydney street')}</div><div class="editorial-copy"><span class="eyebrow"><i></i> SYDNEY NEIGHBOURHOODS</span><h2>A sense of <em>place.</em></h2><p>From harbour headlands to streets of Victorian terraces, explore the Sydney neighbourhoods behind our collection.</p>${link('Explore suburb guides','suburbs')}</div></section>
  <section class="section wrap home-appraisal"><div class="section-heading"><div><span class="eyebrow"><i></i> PROPERTY APPRAISALS</span><h2>Considering <em>a move?</em></h2></div>${link('Try an appraisal request','appraisal')}</div></section>`;
}
