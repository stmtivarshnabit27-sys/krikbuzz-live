import test from 'node:test';import assert from 'node:assert/strict';import {initial,delivery,bucket,nextBucket,overs} from './game.js';
test('six balls close an over and preserve seq',()=>{let s=initial(),r;for(let i=0;i<6;i++){r=delivery(s,4);s=r.state;}assert.equal(r.completed.runs,24);assert.equal(s.seq,6);assert.equal(overs(s.legal),'1.0');});
test('wicket and buckets',()=>{assert.equal(delivery(initial(),'W').state.wickets,1);assert.equal(bucket(5),'0-5');assert.equal(bucket(10),'6-10');assert.equal(nextBucket('11+'),'0-5');});
