import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const canvas = document.querySelector("#view");
const status = document.querySelector("#status");
const panel = document.querySelector("#panel");
const panelToggle = document.querySelector("#panel-toggle");


// 1. SCENE: an empty world. Units are metres, the same as in Blender.
const scene = new THREE.Scene();

// How far the fighter stands from the middle. He faces +Z, so a minus number is further back.
const fighterZ = -1.5;


// 2. CAMERA: where we look from. In three.js, Y is up (in Blender it was Z).
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(-11.75, 3.28, 0.25);              // side view, from the fighter's right

const controls = new OrbitControls(camera, canvas);   // drag to look around
controls.target.set(0, 0.85, 0.05);
controls.minDistance = 1.5;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI / 2 - 0.02;          // don't go under the floor
controls.enableDamping = true;


// 3. RENDERER: draws the scene onto the <canvas>.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;


// 4. LIGHTS AND FLOOR: these stayed behind in Blender, so we make new ones here.
scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 1.6));

const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(-1.2, 4, 3.6 + fighterZ);            // moves with the fighter, or he loses his shadow
sun.target.position.z = fighterZ;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -2 });
scene.add(sun, sun.target);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.ShadowMaterial({ opacity: 0.3 }),         // invisible, except for shadows
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(10, 20, 0x888888, 0x888888);   // half-metre squares
grid.material.transparent = true;
grid.material.opacity = 0.35;
scene.add(grid);


// 5. THE IMPORT: fighter.glb is the file that export_glb.py made from the Blender file.
let mixer;       // plays movements on the skeleton
let skeleton;    // lines that show the bones

async function loadFighter() {
  const file = await new GLTFLoader().loadAsync("fighter.glb", (event) => {
    status.textContent = `Loading the fighter… ${(event.loaded / 1e6).toFixed(1)} MB`;
  });
  const fighter = file.scene;                         // the body and its skeleton

  fighter.traverse((part) => {
    if (part.isMesh) {
      part.castShadow = true;
      part.receiveShadow = true;
      part.frustumCulled = false;                     // always draw it, however it is posed
    }
  });
  fighter.position.z = fighterZ;
  scene.add(fighter);

  // The stance came along as a movement that is one frame long. Playing it sets the pose.
  // Without this, the fighter would stand with the arms out, the way it was modelled.
  mixer = new THREE.AnimationMixer(fighter);
  const stance = THREE.AnimationClip.findByName(file.animations, "Orthodox_Stance");
  mixer.clipAction(stance).play();

  skeleton = new THREE.SkeletonHelper(fighter);
  skeleton.visible = false;                           // change to true to see the bones
  skeleton.material.depthTest = false;                // show the bones through the body
  scene.add(skeleton);
  status.textContent = "";
}

loadFighter().catch((error) => {
  console.error(error);
  status.textContent = "The fighter could not be loaded. Reload the page to try again.";
});


// 6. PANEL: the arrow button opens and closes it. The CSS for "collapsed" is in index.html.
panelToggle.onclick = () => {
  const isCollapsed = panel.classList.toggle("collapsed");
  panelToggle.setAttribute("aria-expanded", !isCollapsed);   // tells screen readers
};


// 7. THE LOOP: runs before every screen refresh, about 60 times a second.
const panelHeightAtStart = panel.offsetHeight;

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 0.75 ? 40 : 30;        // step back a little on phones
  // Move the picture up, so the fighter is centred above the panel and not behind it.
  camera.setViewOffset(innerWidth, innerHeight, 0, panelHeightAtStart / 2, innerWidth, innerHeight);
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

let last = performance.now();
renderer.setAnimationLoop((now) => {
  mixer?.update((now - last) / 1000);                 // seconds since the last picture
  last = now;
  controls.update();
  renderer.render(scene, camera);
});
