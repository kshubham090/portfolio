import {clamp} from './thermal.mjs';
// Generic single-shaft demonstration: first-order spool inertia and thermal mass.
// 3,600 rpm is a nominal display operating point, not a rating of the pictured turbine.
export function stepMachine(s,{running,load,cooling=1},dt){
 dt=clamp(dt,0,.1);const target=running?3600*(.35+.65*clamp(load,0,100)/100):0;
 const rpm=s.rpm+(target-s.rpm)*(1-Math.exp(-dt/(running?2.8:3.2)));
 const targetHeat=running?clamp(load,0,100)*rpm/Math.max(target,1):0;
 const heat=s.heat+(targetHeat-s.heat)*(1-Math.exp(-dt/(running?7:22/clamp(cooling,.5,2))));
 return {rpm:rpm<.05?0:rpm,heat:heat<.005?0:heat,angle:s.angle+rpm/60*Math.PI*2*dt/60};
}
