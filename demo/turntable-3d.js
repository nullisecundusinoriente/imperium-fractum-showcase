/**
 * Imperium Fractum — Live WebGL 3D Strategy Asset Turntable (Three.js ES Module)
 * Lazy-initialized via IntersectionObserver so initial LCP stays instantaneous.
 */

const SAMPLE_MODELS = [
  {
    id: "cog",
    name: "14th-Century Northern Clinker Cog",
    file: "./assets/models/medieval_cog_ship_3d_lod0.glb",
    meta: "412 tris · 128.6 KiB · Plinthless waterline z=0 · 512² OPTIX PBR",
    note: "Sails North Sea & English Channel trade corridors with trailing sea-foam V-wakes.",
    scaleTarget: 2.25,
  },
  {
    id: "cocha",
    name: "Mediterranean Lateen Round-Ship (Cocha)",
    file: "./assets/models/med_roundship_cocha_lod0.glb",
    meta: "408 tris · 141.2 KiB · Twin curved lateen sails · Carvel hull",
    note: "Visual regional hull pairing for Venetian, Genoese & Aragonese sea lanes.",
    scaleTarget: 2.25,
  },
  {
    id: "barge",
    name: "Laden River Barge (Chaland)",
    file: "./assets/models/river_barge_lod0.glb",
    meta: "210 tris · 98.4 KiB · Oak casks, wool bales & steersman",
    note: "Navigates 96 navigable river ribbons in rivers_ribbons.bin beneath 3-arch bridges.",
    scaleTarget: 2.2,
  },
  {
    id: "carriage",
    name: "Horse-Drawn Merchant Carriage",
    file: "./assets/models/merchant_carriage_lod0.glb",
    meta: "318 tris · 132.4 KiB · Linen tilt, spoked wheels & draft horse",
    note: "GPU spline-instanced across medieval highway networks (0.0 ms per-frame CPU loop).",
    scaleTarget: 2.2,
  },
  {
    id: "trebuchet",
    name: "Counterweight Siege Trebuchet",
    file: "./assets/models/siege_trebuchet_medieval_lod0.glb",
    meta: "504 tris · 140.1 KiB · Seam-unwrapped oak timber & stone ballast",
    note: "Pairs with 3-part articulated frame/arm/counterweight rig during active sieges.",
    scaleTarget: 2.15,
  },
  {
    id: "cathedral",
    name: "Northern Gothic Cathedral Spire",
    file: "./assets/models/cathedral_gothic_spire_lod0.glb",
    meta: "1,119 tris · 144.5 KiB · Watertight regional landmark kit",
    note: "Anchors top-tier northern urban seats inside terrain-hugging curtain walls.",
    scaleTarget: 2.2,
  },
];

export function initTurntable3D() {
  const section = document.getElementById("turntable");
  const canvas = document.getElementById("turntableCanvas");
  const listEl = document.getElementById("modelList");
  const statusEl = document.getElementById("turntableStatus");
  const wireBtn = document.getElementById("wireframeBtn");
  const spinBtn = document.getElementById("autoRotateBtn");
  const noteEl = document.getElementById("turntableNote");

  if (!section || !canvas || !listEl) return;

  let initialized = false;
  let activeId = SAMPLE_MODELS[0].id;
  let wireframe = false;
  let autoRotate = true;
  let loadModelById = null;

  function renderButtons() {
    listEl.replaceChildren();
    for (const m of SAMPLE_MODELS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "model-btn";
      btn.setAttribute("aria-pressed", String(m.id === activeId));
      btn.innerHTML = `
        <span class="model-btn-title">
          <span>${m.name}</span>
        </span>
        <span class="model-btn-meta">${m.meta}</span>
      `;
      btn.addEventListener("click", () => {
        activeId = m.id;
        renderButtons();
        if (noteEl) noteEl.textContent = m.note;
        if (loadModelById) loadModelById(m.id);
      });
      listEl.appendChild(btn);
    }
    const active = SAMPLE_MODELS.find((x) => x.id === activeId);
    if (active && noteEl) noteEl.textContent = active.note;
  }

  renderButtons();

  async function bootThree() {
    if (initialized) return;
    initialized = true;
    if (statusEl) statusEl.textContent = "Loading Three.js WebGL renderer…";

    try {
      const THREE = await import("three");
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.05, 50);
      camera.position.set(2.8, 2.05, 3.15);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 1.3;
      controls.maxDistance = 7.2;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.target.set(0, 0.52, 0);

      // Golden-hour parchment lighting rig matching strategy map atmosphere
      const hemi = new THREE.HemisphereLight(0xfff1d6, 0x2d3544, 1.05);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffe6b8, 2.35);
      key.position.set(4.5, 6.5, 3.8);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0005;
      scene.add(key);

      const rim = new THREE.DirectionalLight(0x88b4e6, 0.85);
      rim.position.set(-4.2, 3.2, -3.5);
      scene.add(rim);

      // Subtle museum plinth ring (visual turntable plate, models themselves are plinthless z=0!)
      const discGeo = new THREE.CylinderGeometry(1.48, 1.54, 0.06, 48);
      const discMat = new THREE.MeshStandardMaterial({
        color: 0x1a1f28,
        roughness: 0.78,
        metalness: 0.18,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.y = -0.035;
      disc.receiveShadow = true;
      scene.add(disc);

      const ringGeo = new THREE.RingGeometry(1.42, 1.47, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xd4a853, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.003;
      scene.add(ring);

      const loader = new GLTFLoader();
      const cache = new Map();
      let currentGroup = null;

      function applyWireframe(root) {
        if (!root) return;
        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const mat of mats) {
              mat.wireframe = wireframe;
            }
          }
        });
      }

      function countGeometry(root) {
        let tris = 0;
        let verts = 0;
        root.traverse((obj) => {
          if (obj.isMesh && obj.geometry) {
            const pos = obj.geometry.attributes.position;
            if (pos) verts += pos.count;
            if (obj.geometry.index) tris += obj.geometry.index.count / 3;
            else if (pos) tris += pos.count / 3;
          }
        });
        return { tris: Math.round(tris), verts };
      }

      loadModelById = async (id) => {
        const spec = SAMPLE_MODELS.find((m) => m.id === id) || SAMPLE_MODELS[0];
        if (statusEl) statusEl.textContent = `Loading ${spec.name}…`;

        try {
          let holder = cache.get(spec.id);
          if (!holder) {
            const gltf = await loader.loadAsync(spec.file);
            holder = new THREE.Group();
            const root = gltf.scene;
            root.traverse((obj) => {
              if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
              }
            });

            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const s = spec.scaleTarget / maxDim;
            root.scale.setScalar(s);
            root.position.set(-center.x * s, -box.min.y * s, -center.z * s);
            holder.add(root);
            cache.set(spec.id, holder);
          }

          if (currentGroup) scene.remove(currentGroup);
          currentGroup = holder;
          currentGroup.rotation.y = 0.45;
          applyWireframe(currentGroup);
          scene.add(currentGroup);

          const stats = countGeometry(currentGroup);
          if (statusEl) {
            statusEl.textContent = `Live WebGL · ${stats.tris.toLocaleString()} tris · ${stats.verts.toLocaleString()} verts · Drag to orbit, scroll to zoom`;
          }
        } catch (err) {
          if (statusEl) statusEl.textContent = `Could not load GLB (${err?.message || "network error"})`;
        }
      };

      wireBtn?.addEventListener("click", () => {
        wireframe = !wireframe;
        wireBtn.setAttribute("aria-pressed", String(wireframe));
        applyWireframe(currentGroup);
      });

      spinBtn?.addEventListener("click", () => {
        autoRotate = !autoRotate;
        spinBtn.setAttribute("aria-pressed", String(autoRotate));
      });

      function resize() {
        const w = Math.max(300, canvas.clientWidth);
        const h = Math.max(200, canvas.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      new ResizeObserver(resize).observe(canvas);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        autoRotate = false;
        spinBtn?.setAttribute("aria-pressed", "false");
      }

      let prev = performance.now();
      function animate(now) {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        if (currentGroup && autoRotate) {
          currentGroup.rotation.y += dt * 0.42;
        }
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      }

      await loadModelById(activeId);
      requestAnimationFrame(animate);
    } catch (err) {
      if (statusEl) statusEl.textContent = `WebGL turntable unavailable (${err?.message || "browser fallback"}).`;
    }
  }

  // Lazy-boot WebGL only as user approaches the turntable section
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        bootThree();
      }
    },
    { rootMargin: "240px 0px" }
  );
  io.observe(section);
}
