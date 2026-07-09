import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import "./style.css";


// -------------------------
// Szene
// -------------------------

const scene = new THREE.Scene();

scene.background = new THREE.Color("#a78ce9");


const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.z = 6;



// Renderer

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setPixelRatio(window.devicePixelRatio);

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

document.body.appendChild(
  renderer.domElement
);



// -------------------------
// Orbit Controls
// -------------------------

const controls = new OrbitControls(
  camera,
  renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.minDistance = 3;
controls.maxDistance = 10;



// -------------------------
// Partikel Sphäre
// -------------------------

const count = 40000;

const geometry = new THREE.BufferGeometry();

const positions = [];
const randoms = [];



function organicNoise(x,y,z){

  return (
    Math.sin(x * 4.5) *
    Math.cos(y * 5.0) *
    Math.sin(z * 3.5)
  );

}



for(let i = 0; i < count; i++){


  const u = Math.random();
  const v = Math.random();


  const theta =
    2 * Math.PI * u;


  const phi =
    Math.acos(
      2 * v - 1
    );



  let x =
    Math.sin(phi) *
    Math.cos(theta);


  let y =
    Math.sin(phi) *
    Math.sin(theta);


  let z =
    Math.cos(phi);



  // wilde Außenform

  const deform =
    organicNoise(x,y,z);


  const deform2 =
    Math.sin(
      x * 12 +
      y * 6
    );


  const radius =
    2 +
    deform * 0.45 +
    deform2 * 0.12;



  x *= radius;
  y *= radius;
  z *= radius;



  positions.push(
    x,
    y,
    z
  );


  randoms.push(
    Math.random()
  );

}



geometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    positions,
    3
  )
);


geometry.setAttribute(
  "aRandom",
  new THREE.Float32BufferAttribute(
    randoms,
    1
  )
);



// -------------------------
// Shader Material
// -------------------------

const material = new THREE.ShaderMaterial({

transparent:true,

depthWrite:false,


uniforms:{


time:{
  value:0
},


mouse:{
  value:new THREE.Vector3()
},


colorA:{
  value:new THREE.Color("#a78ce9")
},


colorB:{
  value:new THREE.Color("#def50a")
}


},



vertexShader:`

uniform float time;

uniform vec3 mouse;

attribute float aRandom;


varying float vEnergy;


void main(){


vec3 p = position;



// lebende Oberfläche

float wave =
sin(
p.x * 3.0 +
time * 1.5 +
aRandom * 5.0
)
* 0.08;


p += normalize(p) * wave;



// Maus-Energie

float dist =
distance(
p.xy,
mouse.xy * 3.0
);



float force =
smoothstep(
1.8,
0.0,
dist
);



p += normalize(p)
*
force
*
0.35;



vEnergy = force;



vec4 mvPosition =
modelViewMatrix *
vec4(p,1.0);



gl_PointSize =
10.0 *
(8.0 / -mvPosition.z);



gl_Position =
projectionMatrix *
mvPosition;


}

`,



fragmentShader:`

uniform vec3 colorA;

uniform vec3 colorB;


varying float vEnergy;


void main(){


float d =
distance(
gl_PointCoord,
vec2(0.5)
);


if(d > 0.5)
discard;



vec3 color =
mix(
colorA,
colorB,
vEnergy
);



float glow =
1.0 - d * 2.0;



gl_FragColor =
vec4(
color,
glow
);


}

`

});




const particles =
new THREE.Points(
geometry,
material
);


scene.add(
particles
);



// -------------------------
// Maus
// -------------------------

const mouse =
new THREE.Vector3();



window.addEventListener(
"mousemove",
(event)=>{


mouse.x =
(event.clientX /
window.innerWidth)
* 2 - 1;


mouse.y =
-(event.clientY /
window.innerHeight)
* 2 + 1;


});



// -------------------------
// Animation
// -------------------------

function animate(){

requestAnimationFrame(
animate
);


material.uniforms.time.value =
performance.now() / 1000;



material.uniforms.mouse.value.lerp(
mouse,
0.05
);



particles.rotation.y += 0.001;



controls.update();



renderer.render(
scene,
camera
);


}


animate();



// -------------------------
// Resize
// -------------------------

window.addEventListener(
"resize",
()=>{


camera.aspect =
window.innerWidth /
window.innerHeight;


camera.updateProjectionMatrix();



renderer.setSize(
window.innerWidth,
window.innerHeight
);


});