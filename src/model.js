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
    (!filters.style || p.style === filters.style) &&
    (!filters.lifestyle || p.lifestyle?.includes(filters.lifestyle)) &&
    (!Number(filters.land) || (p.land ?? 0) >= Number(filters.land)) &&
    (!Number(filters.area) || p.area >= Number(filters.area)) &&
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

export const architecturalStyles = [...new Set(properties.map(p=>p.style).filter(Boolean))].sort();
export const lifestyles = [...new Set(properties.flatMap(p=>p.lifestyle||[]))].sort();

export function recommend(preferences) {
  const candidates = findProperties(preferences.market==='rent'?'rent':'buy',{
    q:preferences.location,max:preferences.budget,type:preferences.type,beds:preferences.beds,
    baths:preferences.baths,parking:preferences.parking,
  });
  return candidates.map(property=>{
    const reasons=[];
    if(preferences.location)reasons.push(`Matches ${property.suburb} ${property.postcode}`);
    if(Number(preferences.budget)>0)reasons.push('Within your budget');
    if(Number(preferences.beds)>0)reasons.push(`${property.beds} bedrooms`);
    const baseline=reasons.length;
    if(preferences.style&&preferences.style===property.style)reasons.push(property.style);
    if(preferences.lifestyle&&property.lifestyle?.includes(preferences.lifestyle))reasons.push(preferences.lifestyle);
    const wanted=preferences.features||[];
    reasons.push(...wanted.filter(feature=>property.features.includes(feature)));
    if(preferences.type)reasons.push(property.type);
    const priority=preferences.intent==='owner'?'Outdoor living':null;
    const ownerFit=Boolean(priority&&property.lifestyle?.includes(priority));
    if(ownerFit)reasons.push('Outdoor living for day-to-day use');
    if(preferences.intent==='investment')reasons.push('Compare practical features; rental returns are not estimated');
    return {property,reasons:[...new Set(reasons.length?reasons:['Matches the selected market'])],score:reasons.length-baseline};
  }).sort((a,b)=>b.score-a.score||a.property.price-b.property.price);
}

export function amortise(principal,annualRate,years,frequency){
  const rate=annualRate/(100*frequency);
  const count=years*frequency;
  const payment=rate?principal*rate/-Math.expm1(-count*Math.log1p(rate)):principal/count;
  let balance=principal;
  const balances=[balance];
  const annual=[];
  let paidInterest=0, yearInterest=0, yearPrincipal=0;
  for(let i=1;i<=count;i++){
    const interest=balance*rate;
    const capital=Math.min(balance,Math.max(0,payment-interest));
    balance=Math.max(0,balance-capital);
    paidInterest+=interest;
    yearInterest+=interest;
    yearPrincipal+=capital;
    if(i%frequency===0){
      balances.push(i===count?0:balance);
      annual.push({interest:yearInterest,principal:yearPrincipal,balance:i===count?0:balance});
      yearInterest=0;yearPrincipal=0;
    }
  }
  return {payment,paidInterest,balances,annual};
}
