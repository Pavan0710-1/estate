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

test('amortises a fortnightly loan and returns annual interest and principal',async()=>{
  const { amortise }=await import('../src/model.js');
  const zero=amortise(520000,0,10,52);
  assert.equal(zero.payment,1000);
  assert.equal(zero.paidInterest,0);
  assert.equal(zero.annual[0].principal,52000);
  assert.equal(zero.balances[10],0);
  const loan=amortise(700000,6,30,26);
  assert.equal(loan.balances.length,31);
  assert.equal(loan.balances.at(-1),0);
  assert(Math.abs(loan.annual.reduce((sum,y)=>sum+y.principal,0)-700000)<.01);
  assert(Math.abs(loan.payment*30*26-700000-loan.paidInterest)<.01);
});

test('combines architectural, land and lifestyle discovery filters',()=>{
  const rows=findProperties('buy',{land:400,area:300,style:'Contemporary modernist',lifestyle:'Harbour'});
  assert.deepEqual(rows.map(p=>p.id),['the-sandstone-house']);
  assert.equal(findProperties('rent',{land:1}).length,0);
});

test('recommendations enforce essentials and explain matching preferences',async()=>{
  const { recommend }=await import('../src/model.js');
  const rows=recommend({market:'buy',budget:4000000,lifestyle:'Harbour',features:['Pool']});
  assert.equal(rows[0].property.id,'the-sandstone-house');
  assert(rows[0].reasons.includes('Pool'));
  assert.equal(recommend({market:'buy',location:'2088',budget:500000}).length,0);
});
