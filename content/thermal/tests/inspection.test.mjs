import test from 'node:test';
import assert from 'node:assert/strict';
const telemetry = await import('../telemetry.mjs').catch(()=>({}));
const surfaces = await import('../surface-field.mjs').catch(()=>({}));
const {FactoryKit}=await import('../lib/factory-kit.mjs');
const now = Date.parse('2026-12-10T08:00:00Z');
const frame = {machineId:'GT-01',timestamp:new Date(now).toISOString(),units:'C',readings:[{sensorId:'TC-03',component:'combustor',surface:185,quality:'good'}]};

test('sensor import validates physical readings and retains provenance',()=>{
  assert.equal(typeof telemetry.parseSensorFrame,'function');
  const result=telemetry.parseSensorFrame(frame,now);
  assert.equal(result.ok,true);
  assert.equal(result.frame.readings[0].surface,185);
  assert.equal(result.frame.readings[0].sensorId,'TC-03');
});
test('invalid and mismatched sensor frames cannot become readings',()=>{
  assert.equal(typeof telemetry.parseSensorFrame,'function');
  for(const changed of [{units:'F'},{machineId:'OTHER'},{readings:[{...frame.readings[0],surface:NaN}]},{readings:[{...frame.readings[0],component:'unknown'}]}]){
    assert.equal(telemetry.parseSensorFrame({...frame,...changed},now).ok,false);
  }
});
test('stream ingestion rejects older frames and marks an interrupted feed stale',()=>{
  assert.equal(typeof telemetry.SensorStore,'function');
  const store=new telemetry.SensorStore();
  assert.equal(store.ingest(frame,now).ok,true);
  assert.equal(store.ingest({...frame,timestamp:new Date(now-1000).toISOString()},now).ok,false);
  assert.equal(store.status(now+20000),'stale');
});
test('missing and bad sensor channels remain unavailable rather than estimated',()=>{
  assert.equal(typeof telemetry.sensorTemperature,'function');
  assert.equal(telemetry.sensorTemperature(frame,'intake','surface'),null);
  assert.equal(telemetry.sensorTemperature({...frame,readings:[{...frame.readings[0],quality:'bad'}]},'combustor','surface'),null);
  assert.equal(telemetry.sensorTemperature(frame,'combustor','surface'),185);
});
test('heat propagates on connected surfaces without crossing background or another part',()=>{
  assert.equal(typeof surfaces.surfaceSpread,'function');
  const width=7,height=3;
  const mask=new Uint8Array([255,255,255,0,255,255,255,255,255,255,0,255,255,255,255,255,255,0,255,255,255]);
  const regions=new Uint8Array([1,1,1,0,2,2,2,1,1,1,0,2,2,2,1,1,1,0,2,2,2]);
  const heat=surfaces.surfaceSpread({width,height,mask,regions,seedX:1,seedY:1,reach:4});
  assert.equal(heat[8],1);
  assert.ok(heat[7]>heat[0]);
  assert.equal(heat[3],0);
  assert.equal(heat[11],0);
});
test('the Factory integration supplies its seeded dependency to the hall equipment',()=>{
  const worker=FactoryKit.person(null,{seed:11});
  assert.ok(worker.g.children.length>0);
  assert.doesNotThrow(()=>worker.pose('stand',0));
});
test('a lone sensor coordinate is rejected and cannot poison interpolation',()=>{
 assert.equal(telemetry.parseSensorFrame({...frame,readings:[{...frame.readings[0],x:.5}]},now).ok,false);
 assert.equal(telemetry.parseSensorFrame({...frame,readings:[{...frame.readings[0],y:.5}]},now).ok,false);
 const partial={...frame,readings:[{...frame.readings[0],x:.5}]};
 assert.equal(telemetry.sensorTemperature(partial,'combustor','surface',.4,.6),185);
});
