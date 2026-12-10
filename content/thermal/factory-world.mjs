import * as THREE from 'three';
import {FactoryKit as K} from './lib/factory-kit.mjs';
export function factoryWorld(host){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#26363f');scene.fog=new THREE.Fog('#26363f',25,70);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;host.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
 const camera=new THREE.PerspectiveCamera(43,16/9,.1,100);camera.position.set(7,6.3,19);camera.lookAt(0,4,-12);
 scene.add(new THREE.HemisphereLight('#c1d4df','#394348',2.8));const sun=new THREE.DirectionalLight('#f1e9d8',3);sun.position.set(-15,18,5);scene.add(sun);
 const floor=K.paint('#637076',.95),wall=K.paint('#657780',.85),steel=K.metal('#404f57',.75),beam=K.paint('#4e626e'),safety=K.paint('#bb974e');
 const hall=new THREE.Group();scene.add(hall);K.box(hall,46,.3,58,floor,0,-.3,-12);K.box(hall,46,12,.35,wall,0,0,-40);K.box(hall,.4,12,58,wall,-23,0,-12);K.box(hall,.4,12,58,wall,23,0,-12);
 for(let z=-37;z<11;z+=8){for(const x of [-18,18]){K.box(hall,.45,11,.6,steel,x,0,z);K.box(hall,1.2,.2,1.2,steel,x,0,z);}K.box(hall,36,.45,.45,beam,0,10.8,z);for(const x of [-13,-6,2,10])K.box(hall,3.8,.08,1.3,K.emit('#d6e8eb',2),x,10.5,z);}
 for(const x of [-16,16]){K.box(hall,.25,.4,51,steel,x,8.8,-14);K.box(hall,.07,.03,51,safety,x-1,0,-14);}
 K.box(hall,33,.55,1.1,safety,0,8.9,-18);K.box(hall,1.8,.7,1.5,steel,3,8.35,-18);K.cyl(hall,.045,5,steel,3,3.5,-18);
 for(const [i,x,z]of [[0,-12,-9],[1,12,-16],[2,-11,-25],[3,12,-31]]){const machine=K.build(i%2?'cnc':'bay',{seed:11+i,color:'#9faeb3',accent:'#7b887e'});machine.g.position.set(x,0,z);machine.g.rotation.y=x<0?.25:-.25;scene.add(machine.g);}
 K.rack(hall,-17,-30,6,2.5,4,1.3,.7,23);K.rack(hall,17,-24,5,2.2,4,1.25,.6,31);for(let i=0;i<6;i++)K.pallet(hall,-13+i*1.1,0,-4-i*.6);
 const fork=K.forklift(hall,'#a48a51');fork.g.position.set(14,0,-5);fork.g.rotation.y=-1.2;K.freeze(hall);
 let pending=false;function draw(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;if(document.hidden)return;const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(Math.max(1,r.width*.8),Math.max(1,r.height*.8),false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.render(scene,camera);host.dataset.ready='true';});}
 const observer=new ResizeObserver(draw);observer.observe(host);draw();return {draw,dispose(){observer.disconnect();renderer.dispose();}};
}
