import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { site } from '../src/config.js';
import { agents, properties, statuses, suburbs } from '../src/model.js';
import { catalog, collections, comparison, listing } from '../src/catalog.js';
import { management } from '../src/management.js';
import { missing, standard } from '../src/pages.js';
import { finder } from '../src/finder.js';
import { mortgagePage } from '../src/finance.js';
import { floors } from '../src/residence-data.js';
import { e, footer, header, home } from '../src/ui.js';

const ids = (rows) => rows.map(({id})=>id);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const asset = async (name) => {
  if (!slug.test(name)) throw new Error('Invalid image filename');
  await access(join('public','media',name+'.webp'));
};
for (const rows of [properties,agents,suburbs]) {
  const keys = ids(rows);
  if (new Set(keys).size !== keys.length || keys.some(id=>!slug.test(id))) throw new Error('Records require unique, valid IDs');
}
for (const p of properties) {
  const required = ['title','suburb','postcode','address','type','description'];
  const counts = ['beds','baths','parking','area'];
  if (required.some(key=>typeof p[key]!=='string'||!p[key].trim()) || !/^[0-9]{4}$/.test(p.postcode) ||
      !Object.hasOwn(statuses,p.status) || !ids(agents).includes(p.agent) || !Number.isSafeInteger(p.price) || p.price < 1 ||
      counts.some(key=>!Number.isSafeInteger(p[key])||p[key]<0) || !p.gallery.length ||
      p.coordinates.length!==2 || p.coordinates.some(n=>!Number.isFinite(n)||n<0||n>100) ||
      (p.land!=null&&(!Number.isSafeInteger(p.land)||p.land<0)) ||
      ['lifestyle','materials'].some(key=>p[key]!=null&&(!Array.isArray(p[key])||p[key].some(value=>typeof value!=='string'))) ||
      p.inspections.some(i=>!i.day||!i.time)) throw new Error('Invalid property data: '+p.id);
  await Promise.all([p.image,...p.gallery].map(asset));
}
await Promise.all([...suburbs.map(suburb=>suburb.image),site.cover,site.cover+'-mobile','paddington-editorial',...floors.flatMap(f=>f.rooms.map(room=>room.photo))].map(asset));

const template = await readFile('dist/index.html','utf8');
const assetBase = process.env.ESTATE_BASE || '/estate/';
const usingOrigin = new URL(process.env.ESTATE_ORIGIN || site.domain).origin;
const pageUrl = (path) => new URL(assetBase + (path ? path+'/' : ''),usingOrigin).href;
const routes = new Map([['',{title:'ESTATE — Spaces worth coming home to', body:home(),photo:site.cover}],
  ['finder',{title:'Property finder | ESTATE',body:finder()}],['mortgage',{title:'Mortgage calculator | ESTATE',body:mortgagePage()}]]);
for (const [mode,[label,,description]] of Object.entries(collections)) {
  routes.set(mode,{title:label+' | ESTATE',description,body:catalog(mode)});
}
for (const p of properties) {
  routes.set('property/'+p.id,{title:p.title+' | ESTATE',description:p.description+' Fictional demonstration listing.',body:listing(p),photo:p.image});
}
for (const s of suburbs) {
  routes.set('suburbs/'+s.id,{title:s.name+' suburb guide | ESTATE',description:s.description,body:standard('suburbs',s.id,[],[]),photo:s.image});
}
for (const [route,label] of Object.entries({about:'About',agents:'Our agents',suburbs:'Suburb guides',appraisal:'Appraisals',inspections:'Inspections',saved:'Saved properties',contact:'Contact & FAQs',compare:'Compare properties',management:'Listing management'})) {
  const body= route==='compare' ? comparison([]) : route==='management' ? management() : standard(route,'',[],[]);
  routes.set(route,{title:label+' | ESTATE',body,noindex:['saved','compare','management'].includes(route)});
}

function html(path,{title,description=site.description,body,photo='hero',noindex=false}) {
  const route=path.split('/')[0];
  const head=[`<meta property="og:image" content="${e(new URL(assetBase+'media/'+photo+'.webp',usingOrigin).href)}">`];
  head.push(noindex ? '<meta name="robots" content="noindex">' :
    `<link rel="canonical" href="${e(pageUrl(path))}"><meta property="og:url" content="${e(pageUrl(path))}">`);
  return template
    .replace(/<title>.*?<\/title>/,()=>'<title>'+e(title)+'</title>')
    .replace(/(name="description"|property="og:description") content="[^"]*"/g,(_match,attribute)=>attribute+' content="'+e(description)+'"')
    .replace(/property="og:title" content="[^"]*"/,()=>`property="og:title" content="${e(title)}"`)
    .replace('</head>',()=>head.join('\n')+'\n</head>')
    .replace('<div id="app"></div>',()=>`<div id="app" data-page="${e(path)}">${header(route)}<main id="main" tabindex="-1">${body}</main>${footer()}</div>`);
}

for (const [route,data] of routes) {
  const folder=join('dist',route);
  await mkdir(folder,{recursive:true});
  await writeFile(join(folder,'index.html'),html(route,data));
}
await writeFile('dist/404.html',html('404',{title:'Page unavailable | ESTATE',body:missing(),noindex:true}));
await writeFile('dist/.nojekyll','');
const urls=[...routes].filter(([,data])=>!data.noindex).map(([path])=>`  <url><loc>${e(pageUrl(path))}</loc></url>`);
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n');
