import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate, findProperties, price, properties } from '../src/model.js';

test('selects market and finds a property by Australian postcode',()=>{
  assert.deepEqual(findProperties('buy',{q:'2088'}).map(p=>p.id),['the-sandstone-house']);
  assert.deepEqual(findProperties('rent',{q:'  MOSMAN '}).map(p=>p.id),['the-harbour-residence']);
  assert.deepEqual(findProperties('buy',{q:'9999'}),[]);
});

test('combines range, room, parking, type and intersection of feature filters',()=>{
  const filters = {min:2000000,max:4000000,beds:3,baths:2,parking:2,type:'House',features:['Pool','Water views']};
  assert.deepEqual(findProperties('buy',filters).map(p=>p.id),['the-sandstone-house']);
  assert.deepEqual(findProperties('buy',{...filters,max:3000000}),[]);
});
test('sorts by price and retains the correct listing statuses',()=>{
  const rows = findProperties('buy',{sort:'ascending'});
  assert.deepEqual(rows.map(p=>p.price),[2150000,2900000,3850000]);
  assert.equal(findProperties('sold')[0].status,'sold');
  assert.equal(findProperties('leased')[0].status,'leased');
  assert.equal(findProperties('developments')[0].status,'development');
  assert(findProperties('luxury',{market:'rent'}).every(p=>p.luxury && p.status==='rent'));
  assert.equal(price(findProperties('rent')[0]),'$1,250 pw');
  assert.equal(properties.length,7);
});
test('calculates zero-rate and amortised mortgage payments',()=>{
  assert.deepEqual(estimate(600000,20,0,20),{principal:480000,monthly:2000});
  assert(Math.abs(estimate(450000,0,6,30).monthly-2697.98)<0.02);
  assert.equal(estimate(600000,100,6,30).monthly,0);
});
