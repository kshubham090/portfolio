export const components = [
  {id:'intake',name:'Air intake',short:'Intake',x:.17,y:.43,rx:.095,ry:.23,surface:15,internal:16,description:'Ambient air enters through the bell mouth and flows toward the compressor.',stage:'01',meshX:-4.5},
  {id:'compressor',name:'Axial compressor',short:'Compressor',x:.35,y:.44,rx:.14,ry:.25,surface:78,internal:370,description:'Successive blade rows compress the air before it reaches the combustion chamber.',stage:'02',meshX:-2.45},
  {id:'combustor',name:'Combustion chamber',short:'Combustor',x:.59,y:.43,rx:.105,ry:.24,surface:176,internal:1250,description:'Fuel and compressed air mix here. This is the hottest region of the process.',stage:'03',meshX:0},
  {id:'turbine',name:'Power turbine',short:'Turbine',x:.75,y:.46,rx:.075,ry:.22,surface:142,internal:970,description:'Expanding hot gas turns the blade stages and transfers power to the shaft.',stage:'04',meshX:2.05},
  {id:'exhaust',name:'Exhaust diffuser',short:'Exhaust',x:.875,y:.44,rx:.085,ry:.25,surface:92,internal:520,description:'The diffuser guides the remaining hot gas out of the machine.',stage:'05',meshX:3.65}
];
export const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(+v)?+v:min));
export function rangeFor(layer){return layer==='internal'?[25,1400]:[25,250];}
export function componentAt(x,y){
  const found=components.map(c=>({c,d:((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2})).filter(p=>p.d<1.25).sort((a,b)=>a.d-b.d);
  return found[0]?.c??null;
}
export function temperatureAt(x,y,{load=72,layer='surface',fault=false}={}){
  const power=clamp(load,0,100)/100;
  let heat=0;
  for(const c of components){
    const field=Math.exp(-.5*(((x-c.x)/(c.rx*.72))**2+((y-c.y)/(c.ry*.95))**2));
    heat=Math.max(heat,c[layer==='internal'?'internal':'surface']*field);
  }
  const anomaly=fault?42*Math.exp(-.5*(((x-.59)/.055)**2+((y-.43)/.12)**2)):0;
  return 25+heat*power+anomaly*power*(layer==='internal'?2.2:1);
}
export function exposureAt(surfaceTemp,distance=2){return clamp((surfaceTemp-25)*.49/(clamp(distance,.5,6)**1.3),0,100);}
const stops=['100c27','40226b','8d2e69','ca4446','ef7b27','f7bd45','fcf5b1'].map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)));
export function inferno(value){
  const f=clamp(value)*(stops.length-1),i=Math.min(stops.length-2,Math.floor(f)),t=f-i;
  return stops[i].map((v,k)=>Math.round(v+(stops[i+1][k]-v)*t));
}
export function buildReport(state){
  const selected=components.find(c=>c.id===state.selected)||components[2];
  const surface=temperatureAt(selected.x,selected.y,{...state,layer:'surface'});
  return {dataSource:'simulated',generatedAt:new Date().toISOString(),machine:'Illustrative industrial gas turbine',units:'°C',layer:state.layer,load:clamp(state.load,0,100),fault:!!state.fault,selectedComponent:selected.id,components:components.map(c=>({id:c.id,name:c.name,temperature:Math.round(temperatureAt(c.x,c.y,state)*10)/10})),bodyExposure:{value:Math.round(exposureAt(surface,state.distance)),units:'relative index, 0–100',distanceMeters:state.distance,description:'Illustrative relative exposure derived from the simulated surface field; no human temperature or safety limit.'}};
}

export function deviationColor(value){const t=clamp(value),a=t<.5?[6,182,212]:[114,125,141],b=t<.5?[114,125,141]:[239,68,68],q=t<.5?t*2:(t-.5)*2;return a.map((v,i)=>Math.round(v+(b[i]-v)*q));}
