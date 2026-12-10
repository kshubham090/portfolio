import test from 'node:test';
import assert from 'node:assert/strict';
const sim=await import('../simulation.mjs').catch(()=>({}));
test('start, load and stop drive the same bounded spool and thermal state',()=>{
 assert.equal(typeof sim.stepMachine,'function');
 let s={rpm:0,heat:0,angle:0};
 for(let i=0;i<120;i++)s=sim.stepMachine(s,{running:true,load:100},.1);
 assert.ok(s.rpm>3400&&s.rpm<=3600);assert.ok(s.heat>60&&s.heat<=100);assert.ok(s.angle>0);
 const hot=s.heat;for(let i=0;i<200;i++)s=sim.stepMachine(s,{running:false,load:100},.1);
 assert.ok(s.rpm<20);assert.ok(s.heat>0&&s.heat<hot);
 const before=s.angle;s=sim.stepMachine(s,{running:false,load:-20},.1);assert.ok(s.angle>=before);
});
