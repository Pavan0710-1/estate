import { href, site } from './config.js';
import { agents, properties, suburbs } from './model.js';
import { cards, e, icon, image, intro, link } from './ui.js';

export const actions = {
  booking:['Book an inspection','Choose a fictional property and a sample inspection time.'],
  enquiry:['Contact an agent','Try an enquiry for one of the fictional ESTATE agents.'],
  interest:['Register development interest','Try registering interest in a fictional development.'],
  appraisal:['Request an appraisal','Use a sample suburb or postcode to try the appraisal workflow.'],
  requirements:['Share your property requirements','Try a property brief using sample preferences.'],
};

const option = (value,label) => `<option value="${e(value)}">${e(label)}</option>`;
const field = (label, control) => `<label>${label}${control}</label>`;
const select = (name, choices) => `<select name="${name}" required><option value="">Choose one</option>${choices}</select>`;

export function demoForm(kind, property = '', agent = '') {
  const [title,description] = actions[kind];
  const rows = properties.filter((p)=>kind==='booking'?p.inspections.length:kind==='interest'?p.status==='development':true);
  const p = rows.find(p=>p.id===property);
  let fields;
  if (kind === 'booking' || kind === 'interest') {
    fields = field('Property',select('property',rows.map(p=>option(p.id,p.title)).join('')));
    if (kind === 'booking') {
      fields += field('Preferred date','<input type="date" name="date" required>');
      fields += field('Sample inspection time',select('time',''));
      fields += field('Inspection type',select('inspectionType',option('Open home','Open home')+option('Private viewing','Private viewing')));
      fields += field('Optional question','<textarea name="question" maxlength="260" rows="2" placeholder="Please avoid personal information"></textarea>');
    }
  } else if (kind === 'enquiry') {
    fields = field('Agent',select('agent',agents.map(a=>option(a.id,a.name)).join('')));
    if (p) fields += `<input type="hidden" name="property" value="${p.id}"><p class="caption">Regarding ${e(p.title)}</p>`;
    fields += field('Enquiry topic',select('topic',['Property information','Inspection availability','Leasing','Something else'].map(v=>option(v,v)).join('')));
  } else {
    fields = field('Sample suburb or postcode','<input name="location" maxlength="40" placeholder="e.g. Mosman or 2088" required>');
    if (kind === 'appraisal') fields += field('Property type',select('type',['House','Apartment','Terrace'].map(v=>option(v,v)).join('')));
    if (kind === 'requirements') fields += field('Market',select('market',option('buy','Buy')+option('rent','Rent')))+field('Indicative budget (AUD)','<input name="budget" type="number" min="1" required>');
  }
  return `<form class="demo-form" data-demo-form="${kind}" data-property-default="${e(p?.id || '')}" data-agent-default="${e(agent || p?.agent || '')}"><h2>${title}</h2><p>${description} This demonstration stays on this page and sends nothing.</p>${kind==='booking'?`<div class="booking-fields" data-booking-fields>${fields}<button class="button" type="button" data-booking-review>Review inspection request ${icon('arrow',17)}</button></div><div class="booking-review" hidden data-booking-summary><h3 tabindex="-1">Review your request</h3><dl></dl><div class="experience-controls"><button type="button" class="button outline" data-booking-back>Edit preferences</button><button type="submit" class="button">Confirm demo booking ${icon('arrow',17)}</button></div></div>`:`${fields}<button class="button" type="submit">Submit demonstration ${icon('arrow',17)}</button>`}<div class="form-result" role="status" tabindex="-1"></div></form>`;
}

export function setupForm(form) {
  if (form.elements.property && form.dataset.propertyDefault) form.elements.property.value = form.dataset.propertyDefault;
  if (form.elements.agent && form.dataset.agentDefault) form.elements.agent.value = form.dataset.agentDefault;
  if (form.dataset.demoForm === 'booking') {
    const sydneyToday = new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    form.elements.date.min=sydneyToday;
    updateTimes(form);
  }
}
export function updateTimes(form) {
  const p = properties.find(p=>p.id===form.elements.property.value);
  form.elements.time.innerHTML = '<option value="">Choose a sample time</option>' + (p?.inspections || []).map(({day,time},i)=>option(String(i),day+' · '+time)).join('');
  form.elements.time.disabled = !p;
}
export function bookingStep(form,review){
  const fields=form.querySelector('[data-booking-fields]');
  const summary=form.querySelector('[data-booking-summary]');
  if(review){
    if(!form.reportValidity())return;
    const p=properties.find(row=>row.id===form.elements.property.value);
    const slot=p?.inspections[Number(form.elements.time.value)];
    if(!slot)return;
    const date=new Date(form.elements.date.value+'T12:00:00Z').toLocaleDateString('en-AU',{dateStyle:'long',timeZone:'Australia/Sydney'});
    const items=[['Property',p.title],['Preferred date',date],['Sample time',slot.time],['Inspection type',form.elements.inspectionType.value]];
    if(form.elements.question.value.trim())items.push(['Question',form.elements.question.value.trim()]);
    summary.querySelector('dl').innerHTML=items.map(([label,value])=>`<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('');
  }
  fields.hidden=review;
  summary.hidden=!review;
  form.dataset.review=review?'true':'false';
  if(review)summary.querySelector('h3').focus();
  else form.elements.property.focus();
}
export function submitDemo(form) {
  if(form.dataset.demoForm==='booking'&&form.dataset.review!=='true'){
    bookingStep(form,true);
    return;
  }
  const p = properties.find(p=>p.id===form.elements.property?.value);
  const result = form.querySelector('.form-result');
  const slot = p?.inspections[Number(form.elements.time?.value)];
  const messages = {
    booking:slot ? `Demo booking confirmed for ${p.title} at ${slot.time}. No actual inspection has been booked.`:'Choose a property and a sample time.',
    interest:p ? `Demo interest registered for ${p.title}.`:'Choose a development.',
    enquiry:'Demo enquiry completed.',
    appraisal:'Demo appraisal request completed.',
    requirements:'Demo property brief completed.',
  };
  result.textContent = messages[form.dataset.demoForm];
  if(form.dataset.demoForm==='booking')form.querySelector('[data-booking-summary]').hidden=true;
  result.focus();
}

const faqs = [
 ['Are these real homes or listings?','No. ESTATE is a demonstration by PAVANP. Property names, addresses, prices, listings and agents are fictional. The architectural images were generated for this site.'],
 ['Does an inspection booking contact an agent?','No. The confirmation is generated on this page and no information is sent.'],
 ['Where are my saved properties stored?','Your shortlist, comparison and recently viewed history are stored in this browser.'],
 ['How are repayment estimates calculated?','The calculator uses an amortising loan estimate based on the price, interest rate, deposit and term you enter. Transfer duty and other purchase costs are editable allowances.'],
 ['Can PAVANP create a website for my agency?','Yes. Visit the PAVANP portfolio through the link in the footer.'],
];

export function standard(route, subroute, saved, recent) {
  switch (route) {
    case 'about': return `${intro('About ESTATE','Considered property.<br><em>Connected to place.</em>','ESTATE is a fictional Sydney real estate agency and an independent portfolio project designed and developed by PAVANP.')}
      <section class="editorial reveal"><div class="editorial-image">${image('hero','Contemporary Australian home at dusk')}</div><div class="editorial-copy"><span class="eyebrow">OUR APPROACH</span><h2>Start with <em>the home.</em></h2><p>We designed ESTATE around the way people get to know a property, from the first look at its architecture to the details of an inspection and the character of the neighbourhood.</p>${link('Meet the demonstration agents','agents')}</div></section>`;
    case 'agents': return `${intro('Our people','Meet the <em>agents.</em>','These fictional profiles demonstrate how a real estate team can present its specialists.')}
      <section class="wrap section agent-grid">${agents.map(a=>`<article><div class="agent-monogram" aria-hidden="true">${e(a.name.split(/\s+/).map(word=>word[0]).slice(0,2).join(''))}</div><div><span class="eyebrow">${e(a.role)}</span><h2>${e(a.name)}</h2><p>${e(a.bio)}</p><button class="button outline" data-form="enquiry" data-agent="${a.id}">Try an enquiry ${icon('arrow',16)}</button></div></article>`).join('')}</section>`;
    case 'suburbs': {
      if (subroute) {
        const suburb = suburbs.find(s=>s.id===subroute);
        if (!suburb) return missing();
        const inArea = properties.filter(p=>p.suburb===suburb.name);
        return `${intro('Suburb guide · NSW '+suburb.postcode,e(suburb.name)+'.',e(suburb.description))}<div class="wrap"><div class="guide-photo">${image(suburb.image,suburb.name+' architectural illustration',true)}</div><section class="section"><h2>Around <em>the suburb.</em></h2><ul class="amenities">${suburb.amenities.map(a=>`<li><a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(a+', Sydney')}" target="_blank" rel="noopener">${icon('pin',17)} ${e(a)} ${icon('diagonal',13)}</a></li>`).join('')}</ul>
        <div class="guide-notes">${Object.entries(suburb.guide||{}).map(([title,body])=>`<article><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}</div><p class="caption"><a href="https://schoolfinder.education.nsw.gov.au/">NSW School Finder</a> · <a href="https://transportnsw.info/">Transport for NSW</a></p></section><section class="section"><h2>Demonstration <em>listings.</em></h2><div class="property-grid">${cards(inArea)}</div></section></div>`;
      }
      return `${intro('Suburb guides','A sense of <em>place.</em>','Get to know the Sydney neighbourhoods behind the collection.')}
        <section class="wrap section guide-grid">${suburbs.map(s=>`<article><a href="${href('suburbs/'+s.id)}">${image(s.image,s.name+' architectural illustration')}</a><div><span class="eyebrow">NSW ${s.postcode}</span><h2>${e(s.name)}</h2><p>${e(s.description)}</p>${link('Read the guide','suburbs/'+s.id)}</div></article>`).join('')}</section>`;
    }
    case 'saved': return `${intro('Your shortlist','Saved <em>properties.</em>','Your favourites and recently viewed listings are available in this browser.')}
      <div class="wrap saved-content"><section><div class="section-heading"><h2>Favourites.</h2>${link('Compare properties','compare')}</div>${saved.length?`<div class="property-grid">${cards(saved.map(id=>properties.find(p=>p.id===id)).filter(Boolean))}</div>`:'<p class="empty">Save a property using the heart on any listing.</p>'}</section><section><h2>Recently <em>viewed.</em></h2>${recent.length?`<div class="property-grid">${cards(recent.map(id=>properties.find(p=>p.id===id)).filter(Boolean))}</div>`:'<p class="empty">Properties you open will appear here.</p>'}</section>${link('Browse the collection','buy')}</div>`;
    case 'appraisal': return `${intro('Appraisals','What could your home <em>be worth?</em>','Try a sample property appraisal request.')}<div class="wrap narrow section">${demoForm('appraisal')}</div>`;
    case 'inspections': return `${intro('Inspections','Come <em>inside.</em>','Try reserving a place at a sample property inspection.')}<div class="wrap narrow section">${demoForm('booking')}</div>`;
    case 'contact': return `${intro('Contact &amp; FAQs','Let’s <em>talk property.</em>','Explore how buyers, renters and sellers could get in touch through a customised website.')}<div class="wrap contact-layout section"><div>${demoForm('enquiry')}<button class="button outline" data-form="requirements">Share property requirements ${icon('arrow',16)}</button></div><section><h2>Common <em>questions.</em></h2>${faqs.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}<p><a class="text-link" href="${site.portfolio}">Want a website like this? ${icon('diagonal',16)}</a></p></section></div>`;
    default: return missing();
  }
}
export const missing = () => `${intro('Page unavailable','We couldn’t find <em>that page.</em>')}<div class="wrap section">${link('Back to ESTATE','')}</div>`;
