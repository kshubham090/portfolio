import test from 'node:test';
import assert from 'node:assert/strict';
import {temperatureAt, componentAt, exposureAt, inferno, rangeFor, buildReport} from '../thermal.mjs';

// Catch reversed or unbounded load response, missing fault influence, incorrect
// hit-testing, shared surface/internal units, and an export that claims live data.
test('surface heat grows with load and fault remains local to the combustor', () => {
  const idle = temperatureAt(.59, .43, {load:0, layer:'surface', fault:false});
  const running = temperatureAt(.59, .43, {load:100, layer:'surface', fault:false});
  const fault = temperatureAt(.59, .43, {load:100, layer:'surface', fault:true});
  assert.ok(idle < running);
  assert.ok(fault > running + 20);
  assert.ok(temperatureAt(.18, .45, {load:100, layer:'surface', fault:true}) < 65);
  assert.equal(temperatureAt(.59,.43,{load:-20,layer:'surface'}), idle);
});
test('internal process heat is distinct from external casing heat', () => {
  assert.ok(temperatureAt(.59,.43,{load:100,layer:'internal'}) > 1000);
  assert.ok(temperatureAt(.59,.43,{load:100,layer:'surface'}) < 250);
  assert.deepEqual(rangeFor('surface'), [25,250]);
  assert.deepEqual(rangeFor('internal'), [25,1400]);
});
test('hit-testing excludes the background and identifies the component', () => {
  assert.equal(componentAt(.59,.43)?.id, 'combustor');
  assert.equal(componentAt(.32,.42)?.id, 'compressor');
  assert.equal(componentAt(.01,.01), null);
});
test('body exposure attenuates with distance and stays a separate metric', () => {
  assert.ok(exposureAt(220,1) > exposureAt(220,5));
  assert.equal(exposureAt(25,1),0);
  assert.ok(exposureAt(220,1) <= 100);
});
test('thermal colors clamp their endpoints for out-of-range values', () => {
  assert.deepEqual(inferno(-1), inferno(0));
  assert.deepEqual(inferno(2), inferno(1));
  assert.notDeepEqual(inferno(.1),inferno(.9));
});
test('exported readings retain simulation provenance and distinct units', () => {
  const report=buildReport({load:72,layer:'surface',fault:true,distance:2,selected:'combustor'});
  assert.equal(report.dataSource,'simulated');
  assert.equal(report.units,'°C');
  assert.equal(report.selectedComponent,'combustor');
  assert.equal(report.bodyExposure.units,'relative index, 0–100');
  assert.equal(report.components.length,5);
});
