import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const module=await import('../turbine-model.mjs').catch(()=>({}));

test('the reference reconstruction has five independently tagged solids with real depth',()=>{
 assert.equal(typeof module.buildTurbineModel,'function');
 const model=module.buildTurbineModel();
 assert.equal(model.parts.length,5);
 for(const part of model.parts){
  const bounds=new THREE.Box3().setFromObject(part),size=bounds.getSize(new THREE.Vector3());
  assert.ok(size.x>.5&&size.y>.5&&size.z>.5,part.name+' must have volume');
  let surfaces=0;part.traverse(o=>{if(o.isMesh){surfaces++;assert.equal(o.userData.component,part.name);}});
  assert.ok(surfaces>5,part.name+' needs inspectable detail');
 }
});
test('opening and closing the assembly restores every tagged part without losing geometry',()=>{
 assert.equal(typeof module.buildTurbineModel,'function');
 const model=module.buildTurbineModel();
 const positions=model.parts.map(p=>p.position.clone());
 const initial=new THREE.Box3().setFromObject(model.root).getSize(new THREE.Vector3());
 model.pose(1,true);const open=new THREE.Box3().setFromObject(model.root).getSize(new THREE.Vector3());
 assert.ok(open.x>initial.x+2);
 model.pose(0,true);
 model.parts.forEach((p,i)=>assert.ok(p.position.distanceTo(positions[i])<1e-6));
});
test('hover heat stays on the tagged component and missing temperatures leave the metal unchanged',()=>{
 assert.equal(typeof module.surfaceHeat,'function');
 assert.equal(module.surfaceHeat({component:'compressor',selected:'turbine',mode:'lens',temperature:180}),0);
 assert.equal(module.surfaceHeat({component:'turbine',selected:'turbine',mode:'lens',temperature:null}),0);
 assert.ok(module.surfaceHeat({component:'turbine',selected:'turbine',mode:'lens',temperature:180})>0);
 assert.ok(module.surfaceHeat({component:'intake',selected:'turbine',mode:'full',temperature:45})>0);
});
test('each visible subcomponent can be enumerated and isolated without hiding other parts permanently',()=>{
 assert.equal(typeof module.buildTurbineModel,'function');const model=module.buildTurbineModel();
 assert.ok(model.catalog?.length>100);
 const blade=model.catalog.find(p=>p.type==='Rotor blades');assert.ok(blade);
 model.isolate(blade.id);let visible=0;model.parts.forEach(p=>p.traverse(o=>{if(o.isMesh&&o.visible)visible++;}));assert.equal(visible,1);
 model.isolate(null);let restored=0;model.parts.forEach(p=>p.traverse(o=>{if(o.isMesh&&o.visible)restored++;}));assert.ok(restored>100);
});
test('hidden geometry cannot intercept a visible surface in isolated views',()=>{
 assert.equal(typeof module.visibleHit,'function');
 const root=new THREE.Group(),hidden=new THREE.Mesh(new THREE.BoxGeometry(1,1,1)),visible=new THREE.Mesh(new THREE.BoxGeometry(1,1,1));hidden.visible=false;hidden.position.z=2;hidden.userData.component='compressor';visible.userData.component='turbine';root.add(hidden,visible);root.updateMatrixWorld();const ray=new THREE.Raycaster(new THREE.Vector3(0,0,5),new THREE.Vector3(0,0,-1));
 assert.equal(module.visibleHit(ray.intersectObjects(root.children,true)).object,visible);
 visible.visible=false;assert.equal(module.visibleHit(ray.intersectObjects(root.children,true)),null);
});
test('detailed separation expands individual blade instances and restores their exact assembly pose',()=>{
 const model=module.buildTurbineModel(),blade=model.catalog.find(p=>p.type==='Rotor blades').object;
 const start=new THREE.Matrix4();blade.getMatrixAt(0,start);
 model.pose(1,true);const separated=new THREE.Matrix4();blade.getMatrixAt(0,separated);
 assert.ok(new THREE.Vector3().setFromMatrixPosition(separated).distanceTo(new THREE.Vector3().setFromMatrixPosition(start))>.2);
 model.pose(0,true);const restored=new THREE.Matrix4();blade.getMatrixAt(0,restored);
 assert.deepEqual(restored.elements,start.elements);
});
test('every visible machine mesh including the base can be inspected and isolated',()=>{
 const model=module.buildTurbineModel(),meshes=[];model.root.traverse(o=>{if(o.isMesh)meshes.push(o);});
 assert.equal(model.catalog.length,meshes.length);
 const base=model.catalog.find(p=>p.label.includes('Base'));assert.ok(base);
 model.isolate(base.id);assert.ok(base.object.visible&&base.object.parent.visible);
 assert.equal(model.catalog.filter(p=>p.object.visible).length,1);
 model.isolate(null);assert.equal(model.catalog.filter(p=>p.object.visible).length,meshes.length);
});
test('exploded assemblies and blade rows have clearance and lower shells move away from the rotor',()=>{
 const model=module.buildTurbineModel();model.pose(1,true);
 const bounds=model.parts.map(p=>new THREE.Box3().setFromObject(p));
 for(let i=1;i<bounds.length;i++)assert.ok(bounds[i].min.x-bounds[i-1].max.x>.3,'assembly '+i+' requires axial clearance');
 for(const part of model.parts){const rows=model.catalog.filter(p=>p.component===part.name&&p.type.includes('blades')).map(p=>new THREE.Box3().setFromObject(p.object)).sort((a,b)=>a.min.x-b.min.x);for(let i=1;i<rows.length;i++)assert.ok(rows[i].min.x-rows[i-1].max.x>.015,'blade rows require axial clearance');}
 for(const casing of model.shells){const b=new THREE.Box3().setFromObject(casing);assert.ok(b.max.y<-2,'retained lower casing must move downward');}
});
