import * as TH from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

// 1. SCENE & RENDERER
const scene = new TH.Scene();

const renderer = new TH.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = TH.PCFShadowMap;
document.body.appendChild(renderer.domElement);

// 2. CAMERAS & CONTROLS
// Main: Third Person Camera (Default)
const thirdPersonCamera = new TH.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
thirdPersonCamera.position.set(0, 1, -9);
thirdPersonCamera.lookAt(0, 0, 13);

const controls = new OrbitControls(thirdPersonCamera, renderer.domElement);
controls.target.set(0, 0, 13);
controls.update();

// Secondary: Scenic View Camera (Cannot be rotated)
const scenicCamera = new TH.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
scenicCamera.position.set(0, 1, 10);
scenicCamera.lookAt(0, 0, -13);

let activeCamera = thirdPersonCamera;

// Switch camera using "Space"
window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        if (activeCamera === thirdPersonCamera) {
            activeCamera = scenicCamera;
            controls.enabled = false;
        } else {
            activeCamera = thirdPersonCamera;
            controls.enabled = true;
        }
    }
});

// Dynamic Window Resize
window.addEventListener('resize', () => {
    const width = window.innerWidth;
    const height = window.innerHeight;

    thirdPersonCamera.aspect = width / height;
    thirdPersonCamera.updateProjectionMatrix();

    scenicCamera.aspect = width / height;
    scenicCamera.updateProjectionMatrix();

    renderer.setSize(width, height);
});

// 3. SKYBOX
const cubeTextureLoader = new TH.CubeTextureLoader();
const skyBox = cubeTextureLoader.load([
    './assets/sky/px.png',
    './assets/sky/nx.png',
    './assets/sky/py.png',
    './assets/sky/ny.png',
    './assets/sky/pz.png',
    './assets/sky/nz.png'
]);
scene.background = skyBox;

// 4. LIGHTS
// Sunlight: Point Light
const sunlight = new TH.PointLight('#fff698', 2, 400, 1);
sunlight.position.set(0, 0, -13);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);

// Environment: Ambient Light
const ambientLight = new TH.AmbientLight('rgba(255, 243, 231, 0.25)', 0.7);
scene.add(ambientLight);

// Loaders
const textureLoader = new TH.TextureLoader();
const gltfLoader = new GLTFLoader();
const fontLoader = new FontLoader();

// 5. OBJECTS
// a. Sea
const waterNormalMap = textureLoader.load('./assets/textures/water.jpg');
waterNormalMap.wrapS = TH.RepeatWrapping;
waterNormalMap.wrapT = TH.RepeatWrapping;
waterNormalMap.repeat.set(2, 2);

const sea = new TH.Mesh(
    new TH.PlaneGeometry(35, 35),
    new TH.MeshLambertMaterial({
        color: '#10518d',
        normalMap: waterNormalMap
    })
);
sea.rotation.x = -Math.PI / 2;
sea.position.set(0, -1.6, 0);
sea.receiveShadow = true;
scene.add(sea);

// b. Sand Island
gltfLoader.load('./assets/objects/island.glb', (gltf) => {
    const island = gltf.scene;
    island.scale.set(8, 8, 8);
    island.position.set(0, -2, 0);
    island.rotation.x = TH.MathUtils.degToRad(-3.8);
    island.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    scene.add(island);
});

// c. Picnic Blanket
const blanketTexture = textureLoader.load('./assets/textures/picnic_blanket.jpg');
blanketTexture.wrapS = TH.RepeatWrapping;
blanketTexture.wrapT = TH.RepeatWrapping;
blanketTexture.repeat.set(3, 5);

const blanket = new TH.Mesh(
    new TH.PlaneGeometry(5, 5),
    new TH.MeshLambertMaterial({
        color: '#f1b8ae',
        map: blanketTexture
    })
);
blanket.rotation.x = -Math.PI / 2;
blanket.position.set(0, -1.1, 3);
blanket.receiveShadow = true;
blanket.castShadow = true;
scene.add(blanket);

// d. Button (Case & Actuator)
const buttonGroup = new TH.Group();

const buttonCase = new TH.Mesh(
    new TH.CylinderGeometry(0.2, 0.2, 0.15, 20),
    new TH.MeshLambertMaterial({ color: '#353535' })
);
buttonCase.position.set(2, -1, 1);
buttonCase.receiveShadow = true;
buttonCase.castShadow = true;

const buttonActuator = new TH.Mesh(
    new TH.CylinderGeometry(0.1, 0.1, 0.25, 20),
    new TH.MeshLambertMaterial({ color: '#bb1e1e' })
);
buttonActuator.position.set(2, -1, 1);
buttonActuator.receiveShadow = true;
buttonActuator.castShadow = true;

buttonGroup.add(buttonCase, buttonActuator);
scene.add(buttonGroup);

// e. Bread (Croissant & Sour Bread) + Raycast Switch
let croissantModel = null;
let sourBreadModel = null;
let isCroissantActive = true;

gltfLoader.load('./assets/objects/bread_one.glb', (gltf) => {
    croissantModel = gltf.scene;
    croissantModel.scale.set(8, 8, 8);
    croissantModel.position.set(8.5, -3, 5);
    croissantModel.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    croissantModel.visible = isCroissantActive;
    scene.add(croissantModel);
});

gltfLoader.load('./assets/objects/bread_two.glb', (gltf) => {
    sourBreadModel = gltf.scene;
    sourBreadModel.scale.set(3, 3, 3);
    sourBreadModel.position.set(0, -2, 3);
    sourBreadModel.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    sourBreadModel.visible = !isCroissantActive;
    scene.add(sourBreadModel);
});

const raycaster = new TH.Raycaster();
const mouse = new TH.Vector2();

window.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, activeCamera);
    const intersects = raycaster.intersectObjects(buttonGroup.children, true);

    if (intersects.length > 0) {
        isCroissantActive = !isCroissantActive;
        if (croissantModel) croissantModel.visible = isCroissantActive;
        if (sourBreadModel) sourBreadModel.visible = !isCroissantActive;
    }
});

// f. Wooden Sign (Board, Stick, & Text)
const woodNormalMap = textureLoader.load('./assets/textures/wood.jpg');
woodNormalMap.wrapS = TH.RepeatWrapping;
woodNormalMap.wrapT = TH.RepeatWrapping;
woodNormalMap.repeat.set(1, 1);

const signBoard = new TH.Mesh(
    new TH.BoxGeometry(3.4, 2, 0.2),
    new TH.MeshLambertMaterial({
        color: '#a77a40',
        normalMap: woodNormalMap
    })
);
signBoard.position.set(3, 1, -2);
signBoard.rotation.y = TH.MathUtils.degToRad(-25);
signBoard.receiveShadow = true;
signBoard.castShadow = true;
scene.add(signBoard);

const signStick = new TH.Mesh(
    new TH.CylinderGeometry(0.1, 0.1, 3, 20),
    new TH.MeshLambertMaterial({
        color: '#a77a40',
        normalMap: woodNormalMap
    })
);
signStick.position.set(3, 0, -2);
signStick.receiveShadow = true;
signStick.castShadow = true;
scene.add(signStick);

fontLoader.load('./assets/font/font.json', (font) => {
    const textGeometry = new TextGeometry("Picnic Rongawi", {
        font: font,
        size: 0.22,
        height: 0.02,
        depth: 0.02
    });
    textGeometry.center();

    const textMaterial = new TH.MeshBasicMaterial({ color: '#ffffff' });
    const textMesh = new TH.Mesh(textGeometry, textMaterial);

    // Ditempel tepat di permukaan depan papan (ketebalan papan 0.2 -> setengahnya 0.1)
    textMesh.position.set(0, 0, 0.11);
    textMesh.castShadow = true;
    textMesh.receiveShadow = true;
    signBoard.add(textMesh);
});

// 6. ORBITING OBJECTS
// a. Dolphin
const dolphinOrbit = new TH.Object3D();
dolphinOrbit.position.set(0, -2, -10);
scene.add(dolphinOrbit);

gltfLoader.load('./assets/objects/dolphin.glb', (gltf) => {
    const dolphin = gltf.scene;
    dolphin.scale.set(20, 20, 20);
    dolphin.position.set(0, 3, 0);
    dolphin.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    dolphin.rotation.y = Math.PI / 2;
    dolphinOrbit.add(dolphin);
});

// b. Sun & Sunlight
const sunOrbit = new TH.Object3D();
sunOrbit.position.set(0, 0, 0);
scene.add(sunOrbit);

const sunTexture = textureLoader.load('./assets/textures/sun.jpg');
const sun = new TH.Mesh(
    new TH.SphereGeometry(1, 32, 32),
    new TH.MeshStandardMaterial({
        map: sunTexture,
        emissiveMap: sunTexture,
        emissive: '#f5a180',
        emissiveIntensity: 1
    })
);
sun.position.set(0, 0, -13);

sunOrbit.add(sun);
sunOrbit.add(sunlight);

// 7. ANIMATION LOOP
function animate() {
    requestAnimationFrame(animate);

    dolphinOrbit.rotation.z += 0.015;
    sun.rotation.x += 0.01;
    sunOrbit.rotation.x += 0.0008;

    if (activeCamera === thirdPersonCamera) {
        controls.update();
    }

    renderer.render(scene, activeCamera);
}

animate();