import { expect, test } from '@playwright/test';

test('home is responsive and search by postcode reaches the right rental',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading',{name:'Spaces worth coming home to.'})).toBeVisible();
  await expect(page.locator('.hero img')).toHaveJSProperty('complete',true);
  expect(await page.locator('.hero img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  const menu=page.getByRole('button',{name:'Open navigation'});
  if(await menu.isVisible()){
    await menu.click();
    await expect(page.getByRole('navigation',{name:'Main navigation'})).toBeVisible();
    await page.getByRole('button',{name:'Close navigation'}).click();
  }
  await page.getByRole('button',{name:'Rent',exact:true}).click();
  await page.getByPlaceholder('Suburb or postcode').fill('2088');
  await page.getByRole('button',{name:'Search',exact:true}).click();
  await expect(page).toHaveURL(/\/rent\/\?q=2088/);
  await expect(page.getByRole('link',{name:'The Harbour Residence',exact:true})).toBeVisible();
  await expect(page.getByText('$1,250 pw')).toBeVisible();
  expect(errors).toEqual([]);
});

test('filters, sorts, switches layouts and selects a map pin',async({page})=>{
  await page.goto('buy/');
  await page.getByLabel('Sort properties').selectOption('ascending');
  await expect(page.locator('#results .property-card h3').first()).toHaveText('The Paddington Terrace');
  await page.getByRole('button',{name:'List',exact:true}).click();
  await expect(page.locator('.property-list .property-card')).toHaveCount(3);
  await page.getByRole('button',{name:'Map',exact:true}).click();
  await page.getByRole('button',{name:'Tallow House, Bondi'}).click();
  await expect(page.locator('#results .property-card h3')).toHaveText('Tallow House');
  await page.getByLabel('Pool',{exact:true}).check();
  await expect(page.locator('#result-count')).toContainText('1 property');
  await expect(page.locator('#results .property-card h3')).toHaveText('The Sandstone House');
  await page.getByLabel('Max price (AUD)').fill('1000');
  await expect(page.getByText('No properties match these filters.')).toBeVisible();
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(page.locator('#result-count')).toContainText('3 properties');
});

test('saves listings, compares them and retains recently viewed properties',async({page})=>{
  await page.goto('buy/');
  await page.getByRole('button',{name:'Save The Sandstone House'}).click();
  const cards=page.locator('.property-card');
  await cards.nth(0).getByRole('button',{name:'Compare',exact:true}).click();
  await cards.nth(1).getByRole('button',{name:'Compare',exact:true}).click();
  await page.getByRole('link',{name:'Compare properties'}).click();
  await expect(page.getByRole('table')).toContainText('Tallow House');
  await expect(page.getByRole('table')).toContainText('The Sandstone House');
  await page.getByRole('table').getByRole('link',{name:'Tallow House'}).click();
  await expect(page.getByRole('heading',{name:'Tallow House'})).toBeVisible();
  await page.getByRole('link',{name:'Saved properties',exact:true}).click();
  await expect(page.getByRole('heading',{name:'The Sandstone House'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Tallow House'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:'Save The Sandstone House'})).toHaveAttribute('aria-pressed','true');
});

test('opens a direct property URL, browses media and books a sample inspection',async({page})=>{
  await page.goto('property/the-sandstone-house/');
  await expect(page.getByRole('heading',{name:'The Sandstone House'})).toBeVisible();
  await page.getByRole('button',{name:'View all 4 photos'}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('.gallery-counter')).toHaveText('1 / 4');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('.gallery-counter')).toHaveText('2 / 4');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  const plan=page.locator('.measured-plan');
  await plan.getByRole('button',{name:'Kitchen',exact:true}).click();
  await expect(plan.getByText('Kitchen · 5.0 × 4.0 m')).toBeVisible();
  await plan.getByRole('button',{name:'Upper floor'}).click();
  await plan.getByRole('button',{name:'Study',exact:true}).click();
  await expect(plan.getByText('Study · 3.0 × 4.0 m')).toBeVisible();
  await plan.getByRole('button',{name:'Zoom in floor plan'}).click();
  await expect(plan).toHaveAttribute('data-scale','1.25');
  await page.getByRole('button',{name:'Open room photo tour'}).click();
  await expect(dialog.getByRole('heading',{name:'Photographic room tour'})).toBeVisible();
  await dialog.getByRole('button',{name:'Living room',exact:true}).click();
  await expect(dialog.locator('[data-photo-room]')).toHaveText('Living room');
  await page.getByRole('button',{name:'Close dialog'}).click();
  const repayments=page.locator('#mortgage-result');
  const initial=await repayments.textContent();
  await page.getByLabel('Annual interest (%)').fill('0');
  await expect(repayments).not.toHaveText(initial);
  await page.getByLabel('Transfer duty allowance (AUD)').fill('10000');
  await expect(repayments).toContainText('$12,800');
  await page.getByRole('button',{name:'Book an inspection'}).click();
  await expect(dialog.getByLabel('Property')).toHaveValue('the-sandstone-house');
  const minimumDate=await dialog.getByLabel('Preferred date').getAttribute('min');
  await dialog.getByLabel('Preferred date').fill(minimumDate);
  await dialog.getByLabel('Sample inspection time').selectOption('0');
  await dialog.getByLabel('Inspection type').selectOption('Private viewing');
  await dialog.getByLabel('Optional question').fill('Is there outdoor space?');
  await dialog.getByRole('button',{name:'Review inspection request'}).click();
  await expect(dialog.getByRole('heading',{name:'Review your request'})).toBeVisible();
  await expect(dialog.locator('[data-booking-summary]').getByText('Private viewing',{exact:true})).toBeVisible();
  await expect(dialog.getByText('Is there outdoor space?')).toBeVisible();
  await dialog.getByRole('button',{name:'Confirm demo booking'}).click();
  await expect(dialog.getByRole('status')).toContainText('No actual inspection has been booked.');
});

test('runs enquiry, requirements, development and appraisal demos locally',async({page})=>{
  await page.goto('contact/');
  await page.getByLabel('Agent').selectOption('mia');
  await page.getByLabel('Enquiry topic').selectOption('Leasing');
  await page.getByRole('button',{name:'Submit demonstration'}).click();
  await expect(page.getByText('Demo enquiry completed.')).toBeVisible();
  await page.getByRole('button',{name:'Share property requirements'}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Sample suburb or postcode').fill('2026');
  await dialog.getByLabel('Market').selectOption('buy');
  await dialog.getByLabel('Indicative budget (AUD)').fill('1200000');
  await dialog.getByRole('button',{name:'Submit demonstration'}).click();
  await expect(dialog.getByText('Demo property brief completed.')).toBeVisible();
  await page.goto('appraisal/');
  await page.getByLabel('Sample suburb or postcode').fill('Mosman');
  await page.getByLabel('Property type').selectOption('House');
  await page.getByRole('button',{name:'Submit demonstration'}).click();
  await expect(page.getByText('Demo appraisal request completed.')).toBeVisible();
  await page.goto('property/the-grove/');
  await page.getByRole('button',{name:'Register interest'}).click();
  await expect(dialog.getByLabel('Property')).toHaveValue('the-grove');
  await dialog.getByRole('button',{name:'Submit demonstration'}).click();
  await expect(dialog.getByText('Demo interest registered for The Grove.')).toBeVisible();
});

test('management loads and exports editable listing and agent records',async({page})=>{
  await page.goto('management/');
  await expect(page.getByLabel('Listing title')).toHaveValue('The Sandstone House');
  await page.getByLabel('Price (weekly for rentals)').fill('3900000');
  await page.getByRole('button',{name:'Apply to draft'}).click();
  await page.getByLabel('Content type').selectOption('agents');
  await expect(page.getByLabel('Name',{exact:true})).toHaveValue('Mia Lawson');
  await page.getByLabel('Name',{exact:true}).fill('Mia Demo');
  await page.getByRole('button',{name:'Apply to draft'}).click();
  await page.getByRole('button',{name:'Copy updated JSON'}).click();
  const data=JSON.parse(await page.getByLabel('Updated JSON').inputValue());
  expect(data.properties[0].price).toBe(3900000);
  expect(data.agents[0].name).toBe('Mia Demo');
  await expect(page.getByRole('link',{name:'Open GitHub editor'})).toHaveAttribute('href',/github\.com\/Pavan0710-1\/estate\/edit\/main\/src\/content\.json/);
  await page.reload();
  await expect(page.getByLabel('Price (weekly for rentals)')).toHaveValue('3850000');
});

test('retains advanced filters and gallery view after reloading a shareable search',async({page})=>{
  await page.goto('buy/');
  await page.getByLabel('Min land size (m²)').fill('400');
  await page.getByLabel('Architectural style').selectOption('Contemporary modernist');
  await page.getByLabel('Lifestyle').selectOption('Harbour');
  await page.getByRole('button',{name:'Gallery',exact:true}).click();
  await expect(page).toHaveURL(/land=400/);
  await page.reload();
  await expect(page.getByRole('button',{name:'Gallery',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#results .property-card h3')).toHaveText('The Sandstone House');
  await expect(page.getByLabel('Min land size (m²)')).toHaveValue('400');
  await page.getByRole('button',{name:'Map',exact:true}).click();
  await page.getByRole('button',{name:'Zoom in map'}).click();
  await expect(page.locator('.map')).toHaveAttribute('data-scale','1.25');
  await expect(page.getByRole('link',{name:'Balmoral Beach'})).toBeVisible();
});

test('explains finder matches and restores saved preferences',async({page})=>{
  await page.goto('finder/');
  await page.getByPlaceholder('e.g. Mosman').fill('2088');
  await page.getByLabel('Maximum budget (AUD)').fill('4000000');
  await page.getByLabel('Lifestyle').selectOption('Harbour');
  await page.getByLabel('Pool',{exact:true}).check();
  await page.getByRole('button',{name:'Find matching properties'}).click();
  const shortlist=page.locator('#finder-results');
  await expect(shortlist.getByRole('heading',{name:'The Sandstone House'})).toBeVisible();
  await expect(shortlist.getByText('Within your budget')).toBeVisible();
  await expect(shortlist.getByText('Pool',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Save preferences'}).click();
  await page.reload();
  await expect(page.getByPlaceholder('e.g. Mosman')).toHaveValue('2088');
  await expect(page.getByLabel('Pool',{exact:true})).toBeChecked();
});

test('shows loan balance and principal breakdown for a zero-interest weekly loan',async({page})=>{
  await page.goto('mortgage/');
  await page.getByLabel('Loan amount override (AUD)').fill('520000');
  await page.getByLabel('Annual interest (%)').fill('0');
  await page.getByLabel('Loan term (years)').fill('10');
  await page.getByLabel('Repayment frequency').selectOption('52');
  await expect(page.locator('#mortgage-result')).toContainText('Weekly repayments$1,000');
  await expect(page.locator('#mortgage-result')).toContainText('Total interest$0');
  await page.getByRole('slider',{name:'Inspect year'}).focus();
  await page.keyboard.press('End');
  await expect(page.locator('[data-balance-year]')).toContainText('Balance $0');
});

test('offers a photograph and measured plan when WebGL is unavailable',async({page})=>{
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      if(String(kind).startsWith('webgl'))return null;
      return original.call(this,kind,...args);
    };
  });
  await page.goto('property/the-sandstone-house/');
  await page.getByRole('button',{name:'Explore the Residence'}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByText('Interactive 3D is unavailable here.')).toBeVisible();
  await dialog.getByRole('button',{name:'Floor plans'}).click();
  await expect(dialog.getByRole('button',{name:'Ground floor'})).toBeVisible();
  await expect(dialog.getByRole('button',{name:'Living',exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Explore the Residence'})).toBeFocused();
});

test('mounts the real model, changes finishes and disposes the renderer',async({page})=>{
  await page.goto('property/the-sandstone-house/');
  const usable=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    const webgl=canvas.getContext('webgl2');
    if(webgl)webgl.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(webgl);
  });
  test.skip(!usable,'WebGL2 unavailable in this browser');
  await page.getByRole('button',{name:'Explore the Residence'}).click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('canvas')).toBeVisible({timeout:15000});
  await dialog.getByRole('button',{name:'Night',exact:true}).click();
  await expect(dialog.getByRole('button',{name:'Night',exact:true})).toHaveAttribute('aria-pressed','true');
  await dialog.getByRole('button',{name:'Explode floors'}).click();
  await expect(dialog.getByRole('button',{name:'Explode floors'})).toHaveAttribute('aria-pressed','true');
  await dialog.getByLabel('Architectural hotspot').selectOption('1:1');
  await expect(dialog.locator('[data-hotspot-detail]')).toContainText('filtered daylight');
  await dialog.getByRole('button',{name:'Make It Yours'}).click();
  await dialog.getByLabel('Flooring').selectOption('stone');
  await dialog.getByRole('button',{name:'Store current palette'}).click();
  await dialog.getByLabel('Flooring').selectOption('dark');
  await dialog.getByRole('button',{name:'View stored palette'}).click();
  await expect(dialog.getByLabel('Flooring')).toHaveValue('stone');
  await page.keyboard.press('Escape');
  await expect(page.locator('#overlay .residence-stage canvas')).toHaveCount(0);
});
