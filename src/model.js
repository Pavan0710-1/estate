import data from './content.json' with { type: 'json' };

export const { properties, agents, suburbs } = data;
export const features = [...new Set(properties.flatMap((p) => p.features))].sort();
export const types = [...new Set(properties.map((p) => p.type))].sort();
export const money = new Intl.NumberFormat('en-AU', {style:'currency', currency:'AUD', maximumFractionDigits:0});
export const rental = (p) => ['rent','leased'].includes(p.status);
export const price = (p) => (p.status === 'development' ? 'From ' : '') + money.format(p.price) + (rental(p) ? ' pw' : '');
export const statuses = {sale:'For sale', rent:'For rent', sold:'Sold', leased:'Leased', development:'New development'};
const collection = {buy: p=>p.status==='sale', rent:p=>p.status==='rent', sold:p=>p.status==='sold', leased:p=>p.status==='leased', luxury:p=>p.luxury && ['sale','rent','development'].includes(p.status), developments:p=>p.status==='development'};

export function findProperties(mode, filters = {}) {
  const term = String(filters.q || '').trim().toLowerCase();
  const selectedFeatures = filters.features || [];
  const rows = properties.filter((p) =>
    (!collection[mode] || collection[mode](p)) &&
    (!filters.market || p.status === filters.market) &&
    (!term || [p.suburb,p.postcode,p.title,p.address].some((field)=>field.toLowerCase().includes(term))) &&
    (!filters.type || p.type === filters.type) &&
    p.price >= (Number(filters.min) || 0) &&
    (!Number(filters.max) || p.price <= Number(filters.max)) &&
    ['beds','baths','parking'].every((key)=>p[key] >= (Number(filters[key]) || 0)) &&
    selectedFeatures.every((feature)=>p.features.includes(feature))
  );
  if (filters.sort === 'ascending') return rows.sort((a,b)=>a.price-b.price);
  if (filters.sort === 'descending') return rows.sort((a,b)=>b.price-a.price);
  if (filters.sort === 'bedrooms') return rows.sort((a,b)=>b.beds-a.beds);
  return rows;
}

export function estimate(value, depositPercent, annualRate, years) {
  const principal = value * (1 - depositPercent / 100);
  const monthlyRate = annualRate / 1200;
  const months = years * 12;
  const monthly = monthlyRate ? principal * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)) : principal / months;
  return { principal, monthly };
}
