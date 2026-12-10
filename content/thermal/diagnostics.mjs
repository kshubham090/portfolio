import {components,clamp,temperatureAt} from './thermal.mjs';
export const incidents={clog:{name:'Fuel nozzle 4 · partial clog',duration:360,markers:[{time:90,label:'Cold sector develops',component:'combustor',sector:3},{time:220,label:'EGT spread exceeds 45 °C',component:'turbine',sector:3}]},hotday:{name:'Hot day · 105% load surge',duration:360,markers:[{time:120,label:'Ambient intake reaches 46 °C',component:'compressor'},{time:240,label:'Inspection dwell contracts',component:'combustor'}]},trip:{name:'Emergency trip · soak-back cooling',duration:1800,markers:[{time:90,label:'Emergency trip',component:'turbine'},{time:210,label:'Casing soak-back peak',component:'combustor'},{time:1380,label:'Touch-temperature review',component:'combustor'}]}};
const finite=v=>typeof v==='number'&&Number.isFinite(v),lerp=(a,b,t)=>finite(a)&&finite(b)?a+(b-a)*t:null;
export function cooldownSeconds(casing,ambient,k,running,threshold=50){if(![casing,ambient,k].every(finite)||k<=0)return null;if(running)return null;if(casing<=threshold)return 0;if(ambient>=threshold)return Infinity;return Math.max(0,Math.log((casing-ambient)/(threshold-ambient))/k);}
export function safetyEnvelope({ambient,casing,distance=2,coolingK=.001,running=false,humidity=50}){
 if(!finite(ambient)||!finite(casing))return {wbgt:null,dwellMinutes:null,approachMeters:null,index:null,skin:null,core:null,cooldown:null,flux:null};
 const d=clamp(distance,.5,10),rh=clamp(humidity,5,100),ta=ambient,tc=casing;
 // Stull wet-bulb approximation (deg C, RH %) and a simplified indoor globe balance.
 const wet=ta*Math.atan(.151977*Math.sqrt(rh+8.313659))+Math.atan(ta+rh)-Math.atan(rh-1.676331)+.00391838*Math.pow(rh,1.5)*Math.atan(.023101*rh)-4.686035;
 const flux=.8*5.670374419e-8*Math.max(0,(tc+273.15)**4-(ta+273.15)**4)/(1+d*d);
 const globe=ta+flux/18,wbgt=.7*wet+.3*globe;
 // Illustrative work/rest screening: requires measured natural wet bulb/globe & work class.
 const dwellMinutes=wbgt<=26?60:clamp(60*Math.exp(-(wbgt-26)/3.8),1,60),index=clamp((wbgt-20)*5,0,100);
 const totalFlux=.8*5.670374419e-8*Math.max(0,(tc+273.15)**4-(ta+273.15)**4),approachMeters=clamp(Math.sqrt(Math.max(0,totalFlux/150-1)),.5,10);
 return {wbgt,dwellMinutes,approachMeters,index,skin:clamp(33+(globe-25)*.09,30,46),core:36.8+index*.014,cooldown:cooldownSeconds(tc,ta,coolingK,running),flux};
}
export function validateEGT(input,expected=null){
 const values=Array.from({length:16},(_,i)=>finite(input?.[i])&&input[i]>=-50&&input[i]<=1600?input[i]:null),valid=values.filter(finite),mean=valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null,complete=valid.length===16;
 const sectors=values.map((temperature,i)=>{if(temperature===null)return {index:i,temperature:null,quality:'missing',deviation:null};const left=values[(i+15)%16],right=values[(i+1)%16],neighbor=finite(left)&&finite(right)?(left+right)/2:null;const isolated=neighbor!==null&&Math.abs(temperature-neighbor)>75&&Math.abs(left-(expected??mean))<35&&Math.abs(right-(expected??mean))<35;return {index:i,temperature,quality:isolated?'suspect':'verified',deviation:temperature-mean,neighborDelta:neighbor===null?null:temperature-neighbor};});
 const verified=sectors.filter(s=>s.quality==='verified').map(s=>s.temperature),spread=complete?Math.max(...values)-Math.min(...values):null,verifiedSpread=verified.length>1?Math.max(...verified)-Math.min(...verified):null,suspects=sectors.filter(s=>s.quality==='suspect');
 const cold=sectors.filter(s=>s.quality==='verified'&&s.deviation<-25).sort((a,b)=>a.temperature-b.temperature)[0],hot=sectors.filter(s=>s.quality==='verified'&&s.deviation>25).sort((a,b)=>b.temperature-a.temperature)[0];
 return {sectors,mean,spread,verifiedSpread,complete,suspects,cold,hot,alertLevel:!complete?'unavailable':verifiedSpread>=80?'critical':verifiedSpread>=45?'caution':suspects.length?'caution':'nominal',diagnosis:cold?`Cold sector ${cold.index+1}: inspect fuel distribution or flame stability${hot?'; adjacent hot streak warrants liner and downstream vane inspection':''}.`:hot?'Coherent hot streak: inspect combustion balance and downstream metal temperatures.':suspects.length?'Isolated probe outlier: validate the thermocouple and wiring before treating it as thermal drift.':complete?'Circumferential temperatures track the baseline.':'Incomplete EGT coverage. Diagnosis requires all 16 sectors.'};
}
export function remainingLife({metal,vibration,drift=0,damage=.2,outageHours=420}){if(!finite(metal)||!finite(vibration))return {hours:null,lower:null,upper:null,beforeOutage:null,damage:null};const creep=Math.exp(clamp((metal-850)/90,-3,5)),rate=.00011*creep*(1+Math.max(0,vibration-2)*.3+Math.max(0,drift)*.12),hours=clamp((1-clamp(damage,0,.99))/rate,0,20000),uncertainty=clamp(.2+Math.max(0,vibration-2)*.025,.2,.55);return {hours,lower:hours*(1-uncertainty),upper:hours*(1+uncertainty),beforeOutage:hours<outageHours,damage:clamp(damage),rate};}
export function causalDrivers(frame,component='turbine'){
 const expected=finite(frame.loadMW)?350+frame.loadMW*2.1:null,v=validateEGT(frame.egt,expected),mean=v.mean;
 const raw=[{name:'Inlet restriction',value:frame.inletDP,unit:'kPa',score:finite(frame.inletDP)?Math.max(0,frame.inletDP-1.2)*28:0},{name:'Compressor discharge drift',value:finite(frame.internal?.compressor)&&finite(frame.loadMW)?frame.internal.compressor-(25+frame.loadMW*3.7):null,unit:'°C Δ',score:0},{name:v.cold?'Fuel sector imbalance':'EGT imbalance',value:v.verifiedSpread,unit:'°C Δ',score:Math.max(0,(v.verifiedSpread??0)-10)*.7}];raw[1].score=Math.max(0,raw[1].value??0)*1.2;if(component==='intake')raw[0].score*=2;const sum=raw.reduce((s,r)=>s+r.score,0);return raw.map(r=>({...r,contribution:sum>0?100*r.score/sum:0,available:finite(r.value)})).sort((a,b)=>b.contribution-a.contribution);}
export function manualFrame({load=72,heat=0,rpm=0,running=false,fault=false,ambient=25,cooling=1,time=Date.now()}){const surface={},internal={};for(const c of components){surface[c.id]=temperatureAt(c.x,c.y,{load:heat,fault})+ambient-25;internal[c.id]=temperatureAt(c.x,c.y,{load:heat,fault,layer:'internal'})+ambient-25;}const loadMW=running?load*rpm/Math.max(3600*(.35+.65*load/100),1):0,mean=ambient+heat*5.2;return {timestamp:time,source:'simulation',loadMW,rpm,ambient,coolingK:cooling/22,running,surface,internal,egt:Array.from({length:16},(_,i)=>mean+Math.sin(i*1.8)*4+ (fault&&[2,3,4].includes(i)?[30,65,35][i-2]*heat/100:0)),vibration:1.6+loadMW*.009+(fault?1.2:0),inletDP:1.2+loadMW*.006,fuelFlow:loadMW*.052,damage:.22,drift:fault?1.8:.1,incident:fault?'Combustor hot spot':'Manual simulation'};}
export function incidentFrame(id,time){const def=incidents[id]??incidents.clog,t=clamp(time,0,def.duration),ramp=clamp((t-75)/210),ambient=id==='hotday'?25+21*clamp(t/120):25,load=id==='hotday'?72+33*clamp((t-60)/180):80;let f=manualFrame({load,heat:load,rpm:3600,running:true,ambient,time:Date.parse('2026-12-10T08:00:00Z')+t*1000});f.loadMW=load;f.rpm=3600;f.coolingK=.0018;f.source='incident';f.incident=def.name;f.scenario=id;f.elapsed=t;
 if(id==='clog'){f.egt[3]-=105*ramp;f.egt[2]+=36*ramp;f.egt[4]+=42*ramp;f.internal.turbine+=65*ramp;f.surface.combustor+=32*ramp;f.damage=.62+ramp*.09;f.vibration+=2*ramp;f.drift=3*ramp;}
 if(id==='hotday'){f.internal.compressor+=42*ramp;f.surface.combustor+=35*ramp;f.inletDP+=2*ramp;f.damage=.4+ramp*.12;f.drift=2*ramp;}
 if(id==='trip'&&t>=90){const dt=t-90,soak=55*(dt/120)*Math.exp(1-dt/120),decay=Math.exp(-.0018*dt);f.loadMW=0;f.rpm=3600*Math.exp(-dt/18);f.running=false;for(const c of components){f.surface[c.id]=25+(f.surface[c.id]-25)*decay+(c.id==='combustor'?soak:soak*.4);f.internal[c.id]=25+(f.internal[c.id]-25)*Math.exp(-.0012*dt);}f.egt=f.egt.map(v=>25+(v-25)*Math.exp(-.0012*dt));f.fuelFlow=0;f.damage=.7;}
 return f;
}
export function interpolateFrame(a,b,t){t=clamp(t);const out={...a,timestamp:lerp(a.timestamp,b.timestamp,t)};for(const k of ['loadMW','rpm','ambient','vibration','inletDP','fuelFlow','damage','drift','coolingK'])out[k]=lerp(a[k],b[k],t);for(const k of ['surface','internal'])out[k]=Object.fromEntries(components.map(c=>[c.id,lerp(a[k]?.[c.id],b[k]?.[c.id],t)]));out.egt=Array.from({length:16},(_,i)=>lerp(a.egt?.[i],b.egt?.[i],t));out.running=t<1?a.running:b.running;return out;}
export function sampleTimeline(frames,seconds){if(!frames.length)return null;const time=frames[0].timestamp+seconds*1000;if(time<=frames[0].timestamp)return frames[0];if(time>=frames.at(-1).timestamp)return frames.at(-1);let lo=0,hi=frames.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(frames[m].timestamp<=time)lo=m;else hi=m;}return interpolateFrame(frames[lo],frames[hi],(time-frames[lo].timestamp)/(frames[hi].timestamp-frames[lo].timestamp));}
export const faultHistory={intake:[['2026-10-14','Filter restriction','Replaced inlet filters; differential pressure returned to baseline.']],compressor:[['2026-09-18','Stage 3 fouling','Offline wash; inspected guide-vane actuation.'],['2026-06-02','Discharge temperature drift','Borescope inspection and compressor wash.']],combustor:[['2026-11-03','Nozzle 4 fuel imbalance','Cleaned fuel nozzle; verified sector spread.'],['2026-08-21','Liner hot streak','Replaced liner and inspected transition piece.']],turbine:[['2026-10-26','Stage 1 thermal distress','Borescope inspection; scheduled vane replacement.'],['2026-05-09','Blade-tip temperature drift','Inspected cooling passages and fuel distribution.']],exhaust:[['2026-07-12','Probe 11 wiring drift','Repaired thermocouple termination; cross-checked adjacent probes.']]};

// Fractional creep damage is integrated in hours, separately from instantaneous RUL.
export function creepRate(frame, component) {
 const process=frame.internal?.[component];
 if(![process,frame.ambient,frame.vibration].every(finite))return null;
 const metal=frame.ambient+(process-frame.ambient)*.7;
 return remainingLife({metal,vibration:frame.vibration,drift:frame.drift??0,damage:0}).rate;
}
export function damageHistory(frames, component, baseline=.2) {
 let damage=clamp(baseline),covered=0;
 return frames.map((frame,i)=>{const rate=creepRate(frame,component);
  if(i){const previous=creepRate(frames[i-1],component),dt=(frame.timestamp-frames[i-1].timestamp)/3600000;
   if(finite(rate)&&finite(previous)&&dt>0){damage=clamp(damage+(rate+previous)*.5*dt);covered+=dt;}}
  return {timestamp:frame.timestamp,damage,rate,covered};});
}
export function damageAtTime(track,timestamp) {
 if(!track.length)return null;
 if(timestamp<=track[0].timestamp)return track[0];
 if(timestamp>=track.at(-1).timestamp)return track.at(-1);
 let lo=0,hi=track.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(track[m].timestamp<=timestamp)lo=m;else hi=m;}
 const a=track[lo],b=track[hi],t=(timestamp-a.timestamp)/(b.timestamp-a.timestamp),dt=(timestamp-a.timestamp)/3600000;
 const rate=lerp(a.rate,b.rate,t),valid=finite(a.rate)&&finite(rate);
 return {timestamp,damage:valid?clamp(a.damage+(a.rate+rate)*.5*dt):a.damage,rate,covered:a.covered+(valid?dt:0)};
}
export function maintenanceRecord(part, component) {
 if(!part)return {identity:component,records:faultHistory[component]??[]};
 const type=part.type.toLowerCase(),label=part.label;
 const histories=type.includes('bearing')?[['2026-10-06','Oil-film vibration drift','Inspected journal clearance and lubrication supply.'],['2026-06-17','Bearing temperature rise','Inspected oil cooler and returned oil flow to baseline.']]:
 type.includes('nozzle')||type.includes('combustor can')?[['2026-11-03','Fuel-distribution imbalance','Cleaned this nozzle circuit; checked adjacent sector spread.'],['2026-08-21','Liner hot streak','Borescope inspection of this can and transition piece.']]:
 type.includes('blades')?[['2026-10-26',component==='turbine'?'Blade-tip thermal distress':'Blade-row fouling','Borescope inspection of this blade row and cooling passages.'],['2026-05-09','Repeat temperature drift','Inspected this row; compared upstream fuel and inlet conditions.']]:
 type.includes('guide')?[['2026-09-18','Guide-vane actuation drift','Inspected this vane assembly and verified movement.']]:
 type.includes('diffuser')||type.includes('casing')?[['2026-07-12','Casing inspection finding','Inspected this casing section, joints and probe penetrations.']]:
 [['2026-09-04','Routine inspection','Inspected this modeled part for attachment and visible wear.']];
 return {identity:label,partId:part.id,records:histories};
}
