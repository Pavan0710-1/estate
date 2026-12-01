import { amortise, money } from './model.js';
import { intro } from './ui.js';

const number=([name,label,value,min,max,step])=>`<label>${label}<input type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}" ${name==='loan'?'':'required'}></label>`;

export function mortgage(p={price:1500000}){
  return `<section class="finance-section"><span class="eyebrow">ESTIMATE IN AUD</span><h2>Plan your <em>purchase.</em></h2>
    <form id="mortgage" class="mortgage"><div class="filter-fields">
    ${[['value','Purchase price (AUD)',p.price,1,100000000,1],['deposit','Deposit (%)',20,0,100,.1],['loan','Loan amount override (AUD)','',0,100000000,1],['rate','Annual interest (%)',6,0,30,.01],['years','Loan term (years)',30,1,40,1],['convey','Other buying costs (AUD)',2800,0,1000000,1],['duty','Transfer duty allowance (AUD)',0,0,10000000,1]].map(number).join('')}
    <label>Repayment frequency<select name="frequency"><option value="12">Monthly</option><option value="26">Fortnightly</option><option value="52">Weekly</option></select></label></div>
    <p class="caption">Leave loan amount blank to calculate it from your deposit. The default annual rate is an editable example.</p>
    <div id="mortgage-result" aria-live="polite"></div>
    <div class="balance-panel" hidden><div data-balance-chart></div><label>Inspect year <input type="range" name="year" min="1" max="30" value="1"></label><p data-balance-year role="status"></p></div></form>
    <p class="caption">Illustrative estimates only. This calculator assumes a constant rate and regular repayments on an amortising loan. It does not provide financial advice, lender approval, or a loan offer. Enter a duty allowance using <a href="https://www.revenue.nsw.gov.au/taxes-duties-levies-royalties/transfer-duty">Revenue NSW guidance</a>. Fees and lenders mortgage insurance may apply.</p></section>`;
}
export function mortgagePage(){
  return `${intro('Mortgage calculator','The cost of <em>a home.</em>','Explore repayments, upfront allowances and the balance over time.')}<div class="wrap section">${mortgage()}</div>`;
}
export function calculate(){
  const form=document.querySelector('#mortgage');
  if(!form)return;
  const result=document.querySelector('#mortgage-result');
  const panel=form.querySelector('.balance-panel');
  const {value,deposit,rate,years,convey,duty,frequency}=Object.fromEntries([...new FormData(form)].map(([key,v])=>[key,Number(v)]));
  const principal=form.elements.loan.value===''?value*(1-deposit/100):Number(form.elements.loan.value);
  if(!form.checkValidity()||principal>value){
    result.textContent='Enter valid values and keep the loan amount at or below the purchase price.';
    panel.hidden=true;
    return;
  }
  const numbers=amortise(principal,rate,years,frequency);
  const frequencyLabel={12:'Monthly',26:'Fortnightly',52:'Weekly'}[frequency];
  const rows=[
    [frequencyLabel+' repayments',numbers.payment],['Loan amount',principal],['Total interest',numbers.paidInterest],
    ['Total repayments',principal+numbers.paidInterest],['Estimated purchase costs',convey+duty],['Estimated cash upfront',value-principal+convey+duty],
  ];
  result.innerHTML=rows.map(([label,amount])=>`<div><span>${label}</span><strong>${money.format(amount)}</strong></div>`).join('');
  panel.hidden=false;
  form.elements.year.max=years;
  const point=Number(form.elements.year.value);
  const {balance,principal:paid,interest}=numbers.annual[point-1];
  const plot=numbers.balances.map((amount,i)=>[12+i*376/years,116-105*amount/(principal||1)]);
  panel.querySelector('[data-balance-chart]').innerHTML=`<svg viewBox="0 0 400 130" role="img" aria-label="Remaining balance declines from ${money.format(principal)} to zero over ${years} years"><path d="M12 10v106h376" fill="none" stroke="#a8a08d"/><polyline points="${plot.map(pair=>pair.join(',')).join(' ')}" fill="none" stroke="#4d6048" stroke-width="3"/><circle cx="${plot[point][0]}" cy="${plot[point][1]}" r="5" fill="#945f32"/></svg>`;
  panel.querySelector('[data-balance-year]').textContent=`Year ${point} · Principal repaid ${money.format(paid)} · Interest ${money.format(interest)} · Balance ${money.format(balance)}`;
}
