import content from './content.json' with {type:'json'};
import { site } from './config.js';
import { statuses } from './model.js';
import { e, icon, intro } from './ui.js';

const properties = [
 ['id','Listing ID','id'],['title','Listing title'],['address','Address'],['suburb','Suburb'],['postcode','Postcode','postcode'],['status','Availability / status','status'],
 ['type','Property type'],['price','Price (weekly for rentals)','number'],['beds','Bedrooms','number'],['baths','Bathrooms','number'],['parking','Parking','number'],['area','Area (m²)','number'],
 ['land','Land size in m² (optional)','optional-number'],['style','Architectural style (optional)','optional'],['lifestyle','Lifestyle tags, one per line','lines'],['materials','Materials, one per line','lines'],
 ['agent','Agent','agent'],['image','Cover WebP filename, without extension','asset'],['gallery','Gallery WebP filenames, comma separated','assets'],
 ['coordinates','Map pin, x and y percentages','coordinates'],['description','Listing description','long'],['features','Features, one per line','lines'],['amenities','Local amenities, one per line','lines'],
 ['inspections','Inspection times, one “Day | Time” per line','times'],['featured','Featured on homepage','checked'],['luxury','Include in luxury collection','checked'],
];
const agents = [['id','Agent ID','id'],['name','Name'],['role','Role'],['bio','Biography','long']];
const choices = {properties,agents};
const editUrl = `${site.repository}/edit/${site.branch}/src/content.json`;
let draft;

export function management() {
  return `${intro('Repository-backed management','Manage the <em>collection.</em>','Prepare listing and agent updates and publish them through your authorised GitHub account.')}<section class="wrap section management">
  <div class="management-help"><h2>Publishing changes.</h2><ol><li>Choose a listing or agent below. The editor loads the current published content.</li><li>Apply each change to your in-page draft, then copy the updated JSON.</li><li>Open the GitHub editor, replace the file with the copied JSON and commit to main or submit a pull request. GitHub checks repository permissions and Pages rebuilds after merge.</li></ol>
  <p>For new imagery, upload WebP files to <a href="${site.repository}/tree/${site.branch}/public/media">public/media in GitHub</a> first. This editor only prepares changes in memory. Reopen it after publishing to load the latest version, and coordinate edits with other administrators before replacing the full file.</p>
  <div class="management-actions"><button class="button" type="button" data-copy-content>Copy updated JSON</button><a class="button outline" href="${editUrl}" target="_blank" rel="noopener">Open GitHub editor ${icon('diagonal',15)}</a></div><textarea id="content-export" aria-label="Updated JSON" hidden readonly rows="8"></textarea><p id="management-message" role="status"></p></div>
  <div class="management-select"><label>Content type<select id="management-kind"><option value="properties">Listings</option><option value="agents">Agents</option></select></label><label>Record<select id="management-record"></select></label></div><div id="management-fields"></div></section>`;
}

export function setupManagement() {
  draft = structuredClone(content);
  recordOptions();
}
export function recordOptions() {
  const kind = document.querySelector('#management-kind').value;
  const records = document.querySelector('#management-record');
  records.innerHTML = draft[kind].map(record=>`<option value="${record.id}">${e(record.title || record.name)}</option>`).join('') + '<option value="">Add a new record</option>';
  showRecord();
}

function field([key,label,type], value, existing) {
  const options = (values) => values.map(([id,name])=>`<option value="${e(id)}" ${id===value?'selected':''}>${e(name)}</option>`).join('');
  let control;
  if(type==='status' || type==='agent') {
    control = `<select name="${key}" required>${options(type==='status'?Object.entries(statuses):draft.agents.map(a=>[a.id,a.name]))}</select>`;
  } else if(type==='checked') {
    return `<label class="check"><input type="checkbox" name="${key}" ${value?'checked':''}>${label}</label>`;
  } else if(['long','lines','times'].includes(type)) {
    const text = type==='long'?value:type==='times'?value?.map(({day,time})=>day+' | '+time).join('\n'):value?.join('\n');
    control = `<textarea name="${key}" rows="3" ${type==='long'?'required':''}>${e(text || '')}</textarea>`;
  } else {
    const validation = {
      id:'pattern="[a-z0-9]+(-[a-z0-9]+)*"', postcode:'pattern="[0-9]{4}"',
      number:`type="number" min="${key==='price'?1:0}" step="1"`, 'optional-number':'type="number" min="0" step="1"', asset:'pattern="[a-z0-9]+(-[a-z0-9]+)*"',
    };
    control = `<input name="${key}" value="${e(Array.isArray(value)?value.join(', '):value || (value===0?'0':''))}" ${type==='id' && existing?'readonly':''} ${validation[type] || ''} ${type?.startsWith('optional')?'':'required'}>`;
  }
  return `<label>${label}${control}</label>`;
}

export function showRecord() {
  const kind = document.querySelector('#management-kind').value;
  const id = document.querySelector('#management-record').value;
  const record = draft[kind].find(row=>row.id===id);
  document.querySelector('#management-fields').innerHTML = `<form id="management-form" data-kind="${kind}" data-id="${id}"><div class="management-grid">${choices[kind].map(item=>field(item,record?.[item[0]],Boolean(record))).join('')}</div><button class="button">Apply to draft</button></form>`;
}
export function applyRecord(form) {
  const {kind,id} = form.dataset;
  const formData = new FormData(form);
  const record = {...draft[kind].find(row=>row.id===id)};
  const split = (value, separator) => value.split(separator).map(s=>s.trim()).filter(Boolean);
  for(const [key,,type] of choices[kind]) {
    const value = String(formData.get(key) ?? '').trim();
    if(type==='checked') record[key] = formData.has(key);
    else if(type==='number') record[key] = Number(value);
    else if(type==='optional-number') record[key] = value===''?null:Number(value);
    else if(type==='lines') record[key] = split(value,'\n');
    else if(type==='assets') record[key] = split(value,',');
    else if(type==='coordinates') record[key] = split(value,',').map(Number);
    else if(type==='times') record[key] = split(value,'\n').map(line=>{const [day='',time='',extra] = line.split('|').map(s=>s.trim()); return {day,time:extra?'':time};});
    else record[key] = value;
  }
  const message = document.querySelector('#management-message');
  if (!id && draft[kind].some(row=>row.id===record.id)) {
    message.textContent = 'Choose a unique ID.';
    return;
  }
  if (kind==='properties' && (record.coordinates.length!==2 || record.coordinates.some(n=>!Number.isFinite(n)||n<0||n>100) || !record.gallery.length || record.gallery.some(s=>!/^[-a-z0-9]+$/.test(s)) || record.inspections.some(i=>!i.day||!i.time))) {
    message.textContent = 'Enter two map percentages, valid gallery filenames and inspection times in Day | Time format.';
    return;
  }
  const index = draft[kind].findIndex(row=>row.id===id);
  if (index===-1) draft[kind].push(record);
  else draft[kind][index] = record;
  recordOptions();
  document.querySelector('#management-record').value = record.id;
  showRecord();
  message.textContent = 'Draft updated. Copy the JSON when you are ready to publish.';
}

export async function copyContent() {
  const output = document.querySelector('#content-export');
  const message = document.querySelector('#management-message');
  output.hidden = false;
  output.value = JSON.stringify(draft,null,2)+'\n';
  output.focus();
  output.select();
  try {
    await navigator.clipboard.writeText(output.value);
    message.textContent = 'JSON copied. Review the differences in GitHub before committing.';
  } catch {
    message.textContent = 'JSON selected. Use your browser’s copy command to copy it.';
  }
}
