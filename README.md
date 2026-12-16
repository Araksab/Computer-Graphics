An interactive 3D coastal picnic scene built with **Three.js (r145)**. This project renders a small sandy island surrounded by reflective ocean water under a daytime skybox, complete with a picnic centerpiece, custom signage, and animated marine life orbiting around the island.

<img width="1917" height="867" alt="Screenshot 2026-12-16 213208" src="https://github.com/user-attachments/assets/f5cf1ff9-166e-410e-8ad6-755bde2bce3f" />

## Features

- **Island & Ocean Environment:** Textured sandy island terrain surrounded by a reflective water plane and atmospheric skybox lighting (`scene.environment`).
- **Detailed Picnic Centerpiece:** Red-and-white checkered picnic blanket, a woven basket filled with croissants, coastal rocks, and a `"Baskara's Picnic"` wooden signboard.
- **Animated Marine Wildlife:** Custom 3D aquatic models loaded via `GLTFLoader` with smooth orbital and leaping animations over the water.
- **Interactive Camera Controls:** Full 360-degree orbit, pan, and zoom inspection powered by `OrbitControls`.

## Tech Stack

- **Core:** HTML5, CSS3, JavaScript (ES6)
- **3D Engine:** Three.js `r145` (`three.min.js`)
- **Add-ons:** `OrbitControls.js`, `GLTFLoader.js`

## Project Structure

```text
baskaras-picnic-threejs/
├── index.html              # Main entry point and script imports
├── script.js               # Scene setup, lighting, models, materials, and animation loop
├── three.js-r145/          # Three.js r145 library files
│   ├── build/
│   │   └── three.min.js
│   └── examples/js/
│       ├── controls/
│       │   └── OrbitControls.js
│       └── loaders/
│           └── GLTFLoader.js
└── assets/                 # 3D models (.glb/.gltf) and textures
```

## Getting Started

Because modern browsers block local file requests (`CORS`) when loading external `.glb`/`.gltf` models and textures via `file://`, run this project through a local HTTP server:

1. **Clone or download** this repository to your local machine.
2. **Open the project folder** in **Visual Studio Code**.
3. **Start a local server** using the **Live Server** extension (right-click `index.html` -> **Open with Live Server**), or run via terminal:
   ```bash
   npx serve .
   ```
4. **Interact with the scene** in your browser:
   - **Left-click + drag:** Rotate camera around the island
   - **Right-click + drag:** Pan camera view
   - **Scroll wheel:** Zoom in and out
