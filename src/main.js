import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import './style.css';

const $ = (id) => document.getElementById(id);
await RAPIER.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aaab5);
scene.fog = new THREE.Fog(0x9aaab5, 100, 430);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 700);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
$('app').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff,0x4c554e,2));
const sun=new THREE.DirectionalLight(0xfff0d9,3);
sun.position.set(-70,110,40);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-120;sun.shadow.camera.right=120;
sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;scene.add(sun);

const asphaltMat=new THREE.MeshStandardMaterial({color:0x292e33,roughness:.94});
const grassMat=new THREE.MeshStandardMaterial({color:0x52634b,roughness:1});
const red=new THREE.MeshStandardMaterial({color:0xd84c3e,roughness:.85});
const white=new THREE.MeshStandardMaterial({color:0xe4e2d8,roughness:.85});
const lineMat=new THREE.MeshStandardMaterial({color:0xd9dedc,roughness:.9});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(650,650),grassMat);
ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);

function box(w,h,d,mat,x,y,z){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
}
function road(x,z,len,width,angle=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(width,.18,len),asphaltMat);
 m.position.set(x,0,z);m.rotation.y=angle;m.receiveShadow=true;scene.add(m);
}
road(0,0,245,18);road(0,-122,105,18,Math.PI/2);road(0,122,105,18,Math.PI/2);
road(-58,0,125,18,Math.PI/2);road(58,0,125,18,Math.PI/2);
road(0,-175,18,18);road(0,175,18,18);
for(const z of [-122,122])for(const x of [-9,9])box(.45,.12,95,x<0?red:white,x,.14,z);
for(const x of [-9,9])for(let z=-110;z<=110;z+=9)box(.35,.1,4,Math.floor(z/9)%2?red:white,x,.15,z);
for(const z of [-180,180])for(let x=-24;x<=24;x+=6)box(5,.75,.65,new THREE.MeshStandardMaterial({color:0x89939a}),x,.25,z);
for(let z=-180;z<=180;z+=12){
 box(.3,1.05,.3,new THREE.MeshStandardMaterial({color:0x737d86}),-18,0,z);
 box(.3,1.05,.3,new THREE.MeshStandardMaterial({color:0x737d86}),18,0,z);
}
for(let z=-115;z<=115;z+=20)box(2,.02,.12,lineMat,0,.105,z);

const buildingMat=new THREE.MeshStandardMaterial({color:0x69747b,roughness:.8});
box(38,8,12,buildingMat,36,4,-143);
box(38,1,13,new THREE.MeshStandardMaterial({color:0x242a30}),36,8.5,-143);
for(let i=0;i<7;i++)box(3.5,2.2,.12,new THREE.MeshStandardMaterial({color:0x9cb4c1,metalness:.2,roughness:.3}),21+i*5,4.8,-136.8);
const grandstandMat=new THREE.MeshStandardMaterial({color:0x343d47,roughness:.8});
const seatMat=new THREE.MeshStandardMaterial({color:0xc43d32,roughness:.8});
for(let row=0;row<5;row++){
 const z=-118-row*2.2;
 box(32,.45,1.8,grandstandMat,48,1+row*.72,z);
 for(let seat=0;seat<18;seat++)box(.8,.38,.55,seatMat,34+seat*1.65,1.5+row*.72,z-.1);
}
box(34,.5,13,new THREE.MeshStandardMaterial({color:0x202a34,metalness:.25,roughness:.5}),48,5.2,-124);
for(let x=34;x<=62;x+=7){
 const pole=box(.12,5,.12,new THREE.MeshStandardMaterial({color:0x242b32,metalness:.45,roughness:.35}),x,2.5,-116);
 pole.castShadow=false;
}

for(let i=0;i<28;i++){
 const x=(Math.random()-.5)*500,z=(Math.random()-.5)*500;
 if(Math.abs(x)<35&&Math.abs(z)<195)continue;
 const t=new THREE.Mesh(new THREE.ConeGeometry(2+Math.random()*2,7+Math.random()*8,7),new THREE.MeshStandardMaterial({color:0x34483d,roughness:1}));
 t.position.set(x,3,z);scene.add(t);
}

const world=new RAPIER.World({x:0,y:-9.81,z:0});
world.timestep=1/120;
const floorBody=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-.01,0));
world.createCollider(RAPIER.ColliderDesc.cuboid(325,.1,325).setFriction(1.1),floorBody);
const chassis=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,1.05,82).setLinearDamping(.04).setAngularDamping(.65).setCanSleep(false));
world.createCollider(RAPIER.ColliderDesc.cuboid(.91,.34,2.05).setDensity(129).setFriction(.7).setRestitution(.02),chassis);
chassis.setAdditionalMass(520,true);

const car=new THREE.Group();scene.add(car);
const bodyMat=new THREE.MeshPhysicalMaterial({color:0xd83f32,metalness:.72,roughness:.27,clearcoat:1,clearcoatRoughness:.16});
const darkMat=new THREE.MeshStandardMaterial({color:0x111820,metalness:.3,roughness:.42});
const glassMat=new THREE.MeshPhysicalMaterial({color:0x172b38,metalness:.45,roughness:.16,transparent:true,opacity:.86});
const body=new THREE.Mesh(new THREE.BoxGeometry(1.85,.48,4.05),bodyMat);body.position.y=.1;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.42,.48,1.65),glassMat);cabin.position.set(0,.52,-.15);cabin.castShadow=true;car.add(cabin);
const hood=new THREE.Mesh(new THREE.BoxGeometry(1.68,.13,1.1),bodyMat);hood.position.set(0,.36,1.3);car.add(hood);
const wing=new THREE.Mesh(new THREE.BoxGeometry(1.9,.08,.38),darkMat);wing.position.set(0,.72,-1.82);car.add(wing);
const wingSupportMat=new THREE.MeshStandardMaterial({color:0x242b32,metalness:.45,roughness:.35});
for(const x of [-.62,.62]){
 const support=new THREE.Mesh(new THREE.BoxGeometry(.07,.28,.09),wingSupportMat);
 support.position.set(x,.57,-1.82);car.add(support);
 const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.11,.18),bodyMat);
 mirror.position.set(x*1.42,.43,.42);car.add(mirror);
}
const frontBumper=new THREE.Mesh(new THREE.BoxGeometry(1.92,.2,.28),darkMat);
frontBumper.position.set(0,-.12,2.05);car.add(frontBumper);
const rearDiffuser=new THREE.Mesh(new THREE.BoxGeometry(1.5,.16,.38),darkMat);
rearDiffuser.position.set(0,-.23,-2.02);car.add(rearDiffuser);
for(const x of [-.72,.72]){
 const skirt=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,2.65),darkMat);
 skirt.position.set(x,-.19,0);car.add(skirt);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.05),new THREE.MeshStandardMaterial({color:0xff3028,emissive:0x9c100a,emissiveIntensity:1.2}));
 tail.position.set(x*.82,.12,-2.04);car.add(tail);
}
const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.34,.035,1.18),glassMat);
windshield.position.set(0,.79,.18);windshield.rotation.x=-.2;car.add(windshield);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.22,.07,.78),bodyMat);
roof.position.set(0,.79,-.35);car.add(roof);
for(const x of [-.62,.62]){
 const lamp=new THREE.Mesh(new THREE.BoxGeometry(.38,.12,.04),new THREE.MeshStandardMaterial({color:0xf3f4e6,emissive:0xe7f2ff,emissiveIntensity:1.5}));
 lamp.position.set(x,.12,2.05);car.add(lamp);
}
const wheels=[];
for(const x of [-.98,.98])for(const z of [-1.35,1.35]){
 const pivot=new THREE.Group();pivot.position.set(x,-.23,z);car.add(pivot);
 const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.28,24),new THREE.MeshStandardMaterial({color:0x101214,roughness:.95}));
 tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.292,16),new THREE.MeshStandardMaterial({color:0x9ba5ad,metalness:.85,roughness:.25}));
 rim.rotation.z=Math.PI/2;pivot.add(rim);wheels.push({pivot,front:z>0,x,z});
}
for(let z=-175;z<=175;z+=7)for(const x of [-12,12]){
 const barrier=box(1,.8,6,new THREE.MeshStandardMaterial({color:0xb8bec1,metalness:.15,roughness:.65}),x,.35,z);
 barrier.castShadow=false;
}
const startLine=new THREE.Mesh(new THREE.BoxGeometry(17,.025,1.2),new THREE.MeshStandardMaterial({color:0xf2f2ed}));
startLine.position.set(0,.12,55);scene.add(startLine);

const keys=new Set();
addEventListener('keydown',e=>{
 keys.add(e.code);
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.code==='KeyC'&&!e.repeat)cameraMode=(cameraMode+1)%2;
 if(e.code==='KeyR'&&!e.repeat)resetCar();
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
let cameraMode=0,steer=0,throttle=0,brake=0,gear=1,rpm=1200,speed=0;
function resetCar(){
 chassis.setTranslation({x:0,y:1.05,z:82},true);
 chassis.setRotation({x:0,y:0,z:0,w:1},true);
 chassis.setLinvel({x:0,y:0,z:0},true);
 chassis.setAngvel({x:0,y:0,z:0},true);
 for(const w of wheelState)w.omega=0;
}
const mass=1180,wheelRadius=.34,wheelBase=2.7,trackWidth=1.96;
const gears=[0,3.05,2.12,1.62,1.29,1.06,.88],finalDrive=3.55;
const wheelState=[
 {x:-trackWidth/2,z:wheelBase/2,front:true,omega:0,compression:0},
 {x: trackWidth/2,z:wheelBase/2,front:true,omega:0,compression:0},
 {x:-trackWidth/2,z:-wheelBase/2,front:false,omega:0,compression:0},
 {x: trackWidth/2,z:-wheelBase/2,front:false,omega:0,compression:0}
];
const suspensionRest=.48,suspensionTravel=.16,springRate=30000,damperRate=5200;
const tyreMu=1.38,cornerStiffness=82000,driveTorqueMax=430;
function torqueCurve(r){const n=clamp(r/7200,0,1.05);return driveTorqueMax*(.48+.52*Math.sin(Math.PI*Math.min(n,.98)*.72))*(1-.16*n);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function smooth(a,b,k,dt){return a+(b-a)*(1-Math.exp(-k*dt));}
function vec(v){return new THREE.Vector3(v.x,v.y,v.z);}
function pointVelocity(point,position){
 const linear=vec(chassis.linvel()),angular=vec(chassis.angvel());
 return linear.add(angular.cross(point.clone().sub(position)));
}
function applyVehicleForces(dt){
 const pose=chassis.translation(),rotation=chassis.rotation();
 const position=vec(pose),q=new THREE.Quaternion(rotation.x,rotation.y,rotation.z,rotation.w);
 const carForward=new THREE.Vector3(0,0,1).applyQuaternion(q);
 const carRight=new THREE.Vector3(1,0,0).applyQuaternion(q);
 const carUp=new THREE.Vector3(0,1,0).applyQuaternion(q);
 const velocity=vec(chassis.linvel()),localVelocity=velocity.clone().applyQuaternion(q.clone().invert());
 const forwardSpeed=localVelocity.z,lateralSpeed=localVelocity.x;
 const kmh=Math.abs(forwardSpeed)*3.6;
 const steerAngle=steer*.49*(1-clamp(kmh/250,.12,.72));
 const wheelRpm=Math.abs(forwardSpeed)/wheelRadius*60/(2*Math.PI);
 const engineRpm=clamp(Math.max(1100,wheelRpm*gears[gear]*finalDrive),1100,7600);
 rpm=smooth(rpm,engineRpm,5,dt);
 const engineTorque=torqueCurve(rpm)*throttle;
 const totalDriveTorque=engineTorque*gears[gear]*finalDrive*.88;
 const aeroDownforce=Math.min(1600,forwardSpeed*forwardSpeed*1.45);
 chassis.addForce({x:-carUp.x*aeroDownforce,y:-carUp.y*aeroDownforce,z:-carUp.z*aeroDownforce},true);
 let drivenWheelCount=2;
 for(const wheel of wheelState){
  const localMount=new THREE.Vector3(wheel.x,-.23,wheel.z);
  const mount=localMount.applyQuaternion(q).add(position);
  const rayDirection=carUp.clone().negate();
  const ray=new RAPIER.Ray({x:mount.x,y:mount.y,z:mount.z},{x:rayDirection.x,y:rayDirection.y,z:rayDirection.z});
  const hit=world.castRay(ray,suspensionRest+suspensionTravel+wheelRadius+.12,true,undefined,undefined,undefined,chassis);
  if(!hit){wheel.compression=0;continue;}
  const distance=hit.timeOfImpact;
  const suspensionLength=distance-wheelRadius;
  const compression=clamp(suspensionRest-suspensionLength,0,suspensionTravel);
  const contact=mount.clone().addScaledVector(rayDirection,distance);
  const contactVelocity=pointVelocity(contact,position);
  const suspensionVelocity=contactVelocity.dot(carUp);
  const springForce=Math.max(0,springRate*compression-damperRate*suspensionVelocity);
  const normalLoad=springForce;
  wheel.compression=compression;
  const support=carUp.clone().multiplyScalar(springForce);
  chassis.addForceAtPoint({x:support.x,y:support.y,z:support.z},{x:mount.x,y:mount.y,z:mount.z},true);

  const wheelSteer=wheel.front?steerAngle:0;
  const wheelForward=carForward.clone().applyAxisAngle(carUp,wheelSteer);
  const wheelRight=carRight.clone().applyAxisAngle(carUp,wheelSteer);
  const vLong=contactVelocity.dot(wheelForward);
  const vLat=contactVelocity.dot(wheelRight);
  const slipAngle=Math.atan2(vLat,Math.max(Math.abs(vLong),2));
  const slipRatio=(wheel.omega*wheelRadius-vLong)/Math.max(Math.abs(vLong),4);
  let longitudinalForce=clamp(slipRatio*normalLoad*5.2,-tyreMu*normalLoad,tyreMu*normalLoad);
  let lateralForce=clamp(-slipAngle*cornerStiffness,-tyreMu*normalLoad,tyreMu*normalLoad);
  const driveTorque=wheel.front?0:totalDriveTorque/drivenWheelCount;
  const brakeShare=wheel.front ? .27 : .23;
  const brakeTorque=brake*mass*9.81*1.05*wheelRadius*brakeShare+(keys.has('Space')&&!wheel.front?mass*9.81*.75*wheelRadius*.5:0);
  const brakeForce=brakeTorque/wheelRadius;
  if(Math.abs(vLong)>0.4)longitudinalForce-=Math.sign(vLong)*Math.min(brakeForce,Math.abs(longitudinalForce)+brakeForce);
  const combined=Math.hypot(longitudinalForce,lateralForce),limit=tyreMu*normalLoad;
  if(combined>limit&&combined>0){const scale=limit/combined;longitudinalForce*=scale;lateralForce*=scale;}
  const tyreForce=wheelForward.clone().multiplyScalar(longitudinalForce).addScaledVector(wheelRight,lateralForce);
  chassis.addForceAtPoint({x:tyreForce.x,y:tyreForce.y,z:tyreForce.z},{x:contact.x,y:contact.y,z:contact.z},true);
  const wheelInertia=1.25;
  const wheelNetTorque=driveTorque-longitudinalForce*wheelRadius-Math.sign(wheel.omega||vLong)*brakeTorque;
  wheel.omega+=wheelNetTorque/wheelInertia*dt;
  wheel.omega=clamp(wheel.omega,-420,420);
 }
 // Rolling and aerodynamic drag oppose motion, independent of steering input.
 const drag=0.39*forwardSpeed*Math.abs(forwardSpeed);
 const rolling=mass*9.81*.012*Math.sign(forwardSpeed);
 const resistance=carForward.clone().multiplyScalar(-drag-rolling);
 chassis.addForce({x:resistance.x,y:resistance.y,z:resistance.z},true);
}
const clock=new THREE.Clock();let accumulator=0;
function animate(){
 requestAnimationFrame(animate);
 const frameDt=Math.min(clock.getDelta(),.05);
 throttle=smooth(throttle,(keys.has('KeyW')||keys.has('ArrowUp'))?1:0,1.05,frameDt);
 brake=smooth(brake,(keys.has('KeyS')||keys.has('ArrowDown'))?1:0,5,frameDt);
 const steerInput=(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)-(keys.has('KeyD')||keys.has('ArrowRight')?1:0);
 steer=smooth(steer,steerInput,3.2,frameDt);
 accumulator+=frameDt;
 const fixedDt=1/120;
 let steps=0;
 while(accumulator>=fixedDt&&steps<8){
  applyVehicleForces(fixedDt);
  world.step();
  accumulator-=fixedDt;steps++;
 }
 const p=chassis.translation(),r=chassis.rotation();
 const q=new THREE.Quaternion(r.x,r.y,r.z,r.w);
 const forward=new THREE.Vector3(0,0,1).applyQuaternion(q);
 const right=new THREE.Vector3(1,0,0).applyQuaternion(q);
 const lv=vec(chassis.linvel()).applyQuaternion(q.clone().invert());
 speed=lv.z;
 car.position.set(p.x,p.y,p.z);car.quaternion.copy(q);
 for(const wheel of wheelState){
  const visual=wheels.find(item=>item.x===wheel.x&&item.z===wheel.z);
  if(visual){visual.pivot.position.y=-.23-(suspensionRest-wheel.compression);visual.pivot.rotation.y=wheel.front?steer*.49*(1-clamp(Math.abs(speed)*3.6/250,.12,.72)):0;visual.pivot.rotation.x-=wheel.omega*frameDt;}
 }
 const kmh=Math.abs(speed)*3.6;
 let desired,look;
 if(cameraMode===0){desired=new THREE.Vector3(p.x+right.x*.25+forward.x*-8,p.y+4.1,p.z+forward.z*-8);look=new THREE.Vector3(p.x,p.y+1,p.z);}
 else{desired=new THREE.Vector3(p.x+forward.x*.35,p.y+1.45,p.z+forward.z*.55);look=new THREE.Vector3(p.x+forward.x*18,p.y+1.2,p.z+forward.z*18);}
 camera.position.lerp(desired,1-Math.exp(-5*frameDt));camera.lookAt(look);
 $('speed').textContent=String(Math.round(kmh)).padStart(3,'0');
 $('gear').textContent=String(gear);$('rpm').textContent=String(Math.round(rpm/100)*100);
 renderer.render(scene,camera);
}
animate();$('loading').style.display='none';
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});