import {z} from 'zod';
const ids=['intake','compressor','combustor','turbine','exhaust'];
const reading=z.object({sensorId:z.string().trim().min(1).max(80),component:z.enum(ids),surface:z.number().finite().min(-50).max(1600).optional(),internal:z.number().finite().min(-50).max(1600).optional(),quality:z.enum(['good','uncertain','bad']).default('good'),x:z.number().min(0).max(1).optional(),y:z.number().min(0).max(1).optional()}).refine(r=>r.surface!==undefined||r.internal!==undefined,{message:'A sensor needs a surface or internal reading.'}).refine(r=>(r.x===undefined)===(r.y===undefined),{message:'Provide both x and y, or omit both coordinates.'});
const schema=z.object({machineId:z.literal('GT-01'),timestamp:z.iso.datetime({offset:true}),units:z.literal('C'),loadMW:z.number().finite().min(0).max(200).optional(),ambient:z.number().finite().min(-50).max(65).optional(),rpm:z.number().finite().min(0).max(20000).optional(),vibration:z.number().finite().min(0).max(100).optional(),inletDP:z.number().finite().min(0).max(100).optional(),fuelFlow:z.number().finite().min(0).max(100).optional(),coolingK:z.number().finite().positive().max(1).optional(),readings:z.array(reading).min(1).max(200)});
export function parseSensorFrame(input,now=Date.now()){
 const parsed=schema.safeParse(input);
 if(!parsed.success)return {ok:false,error:parsed.error.issues.map(i=>`${i.path.join('.')}: ${i.message}`).slice(0,2).join(' · ')};
 const frame=parsed.data;
 if(Date.parse(frame.timestamp)>now+30000)return {ok:false,error:'The sensor timestamp is ahead of this device. Check the gateway clock.'};
 if(new Set(frame.readings.map(r=>r.sensorId)).size!==frame.readings.length)return {ok:false,error:'Sensor IDs must be unique within a frame.'};
 return {ok:true,frame};
}
export function sensorTemperature(frame,component,layer='surface',x,y){
 const list=frame?.readings.filter(r=>r.component===component&&r.quality==='good'&&Number.isFinite(r[layer]))??[];
 if(!list.length)return null;
 let sum=0,weight=0;
 for(const r of list){const positioned=[x,y,r.x,r.y].every(Number.isFinite),d=positioned?Math.max(.0001,(r.x-x)**2+(r.y-y)**2):1,w=1/d;sum+=r[layer]*w;weight+=w;}
 return sum/weight;
}
export class SensorStore{
 frame=null;receivedAt=0;history=[];
 ingest(input,now=Date.now()){
  const result=parseSensorFrame(input,now);if(!result.ok)return result;
  if(this.frame&&Date.parse(result.frame.timestamp)<=Date.parse(this.frame.timestamp))return {ok:false,error:'An older or duplicate sensor frame was ignored.'};
  this.frame=result.frame;this.receivedAt=now;this.history.push(this.frame);if(this.history.length>360)this.history.shift();return result;
 }
 status(now=Date.now()){return !this.frame?'waiting':now-this.receivedAt>15000||now-Date.parse(this.frame.timestamp)>15000?'stale':'live';}
}
