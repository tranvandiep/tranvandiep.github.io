/* ==========================================================================
   Jack Tran — 3D Interactive Exhibition Hall (Three.js r168)
   - Stylized Humanoid Engineer Avatar (Idle, Walking, Presenting animations)
   - 4 Themed Exhibition Wings (AI Lab, Enterprise, Mobile/TV/Games, Tech Stack)
   - 17 Project Booths + 5 Tech Stack Pillars dynamically generated from data.js
   - Interactive Raycaster Click + Concierge Chat Guided Tour + Smooth Camera
   ========================================================================== */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DATA = window.PORTFOLIO_DATA;
const CONCIERGE = window.EXHIBITION_CONCIERGE;

const state = {
  lang: localStorage.getItem("jt_lang") || "en",
  theme: localStorage.getItem("jt_theme") || "dark",
  activeExhibit: null,
  activeZone: "center",
  drawerMode: null, // { type, id }
};

const UI_TEXT = {
  en: {
    statusReady: "Center Stage · Ready to guide you",
    statusWalking: "Walking to exhibit...",
    statusPresenting: "Presenting",
    zones: { center: "Center", ai: "AI Lab", enterprise: "Enterprise", mobile: "Mobile & TV", tech: "Tech Stack" },
    back2d: "2D Portfolio",
    chatTitle: "Ask Jack — 3D Tour Guide",
    inputPlaceholder: "Ask about any project or tech (e.g. Master Orchestrator, FPT Chat, AI stack)...",
    send: "Ask",
    controlsHint: "Drag to orbit · Scroll to zoom · Click any booth or ask Jack below",
    cv: "Request CV (Zalo)",
    contact: "Chat Zalo",
    overview: "Overview",
    responsibilities: "Key Responsibilities & Impact",
    technologies: "Technologies",
    relatedProjects: "Projects Using This Stack",
    quickChips: [
      { label: "About Jack", query: "about jack" },
      { label: "Master Orchestrator", query: "Master Orchestrator" },
      { label: "AI Projects", query: "AI projects" },
      { label: "AI Tech Stack", query: "AI tech stack" },
      { label: "FPT Chat", query: "FPT Chat" },
      { label: "Gate Defence AI", query: "Gate Defence" },
      { label: "Contact via Zalo", query: "contact and cv" },
    ],
    welcomeSpeech: "Welcome! I'm Jack Tran. Click any booth or ask me below and I'll walk over to present it!",
    welcomeChat: "Welcome to my **3D Exhibition Hall**! Ask me about any project (e.g. **Master Orchestrator**, **FPT Chat**, **Gate Defence**) or tech stack (**AI**, **Spring Boot**, **Flutter**), or click directly on any booth.",
  },
  vi: {
    statusReady: "Bục Trung Tâm · Sẵn sàng dẫn tham quan",
    statusWalking: "Đang di chuyển tới gian hàng...",
    statusPresenting: "Đang giới thiệu",
    zones: { center: "Trung tâm", ai: "Khu AI", enterprise: "Doanh nghiệp", mobile: "Mobile & TV", tech: "Công nghệ" },
    back2d: "Bản 2D",
    chatTitle: "Hỏi Jack — Hướng Dẫn Viên 3D",
    inputPlaceholder: "Hỏi về dự án hoặc công nghệ (vd: Master Orchestrator, FPT Chat, công nghệ AI)...",
    send: "Hỏi",
    controlsHint: "Kéo chuột để xoay · Cuộn để thu phóng · Click gian hàng hoặc hỏi Jack bên dưới",
    cv: "Nhận CV qua Zalo",
    contact: "Chat Zalo",
    overview: "Tổng quan",
    responsibilities: "Vai trò & Đóng góp chính",
    technologies: "Công nghệ sử dụng",
    relatedProjects: "Dự án áp dụng công nghệ này",
    quickChips: [
      { label: "Giới thiệu bản thân", query: "giới thiệu bản thân" },
      { label: "Master Orchestrator", query: "Master Orchestrator" },
      { label: "Dự án AI", query: "dự án AI" },
      { label: "Công nghệ AI", query: "công nghệ AI" },
      { label: "FPT Chat", query: "FPT Chat" },
      { label: "Gate Defence AI", query: "Gate Defence" },
      { label: "Liên hệ Zalo", query: "liên hệ tải cv" },
    ],
    welcomeSpeech: "Xin chào! Tôi là Jack Tran. Hãy click vào gian hàng bất kỳ hoặc đặt câu hỏi bên dưới, tôi sẽ đi tới giới thiệu ngay!",
    welcomeChat: "Chào mừng đến **Phòng Triển Lãm 3D** của tôi! Bạn có thể hỏi về bất kỳ dự án nào (**Master Orchestrator**, **FPT Chat**, **Gate Defence**, **POS**...) hoặc công nghệ (**AI**, **Spring Boot**, **Flutter**), hay click thẳng vào gian hàng 3D.",
  },
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ==========================================================================
   Three.js Scene Setup
   ========================================================================== */
const container = $("#canvasContainer");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 260);
camera.position.set(0, 10.5, 16.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.06;
controls.minPolarAngle = 0.22;
controls.minDistance = 4.5;
controls.maxDistance = 36;
controls.target.set(0, 1.4, 0);

// Cancel automatic camera glide if user manually grabs the camera
let camTransition = null;
controls.addEventListener("start", () => {
  camTransition = null;
});

// Lighting (balanced high-visibility twilight studio + soft fill)
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x263b5e, 1.55);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.65);
dirLight.position.set(14, 24, 14);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 65;
dirLight.shadow.camera.left = -24;
dirLight.shadow.camera.right = 24;
dirLight.shadow.camera.top = 24;
dirLight.shadow.camera.bottom = -24;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
fillLight.position.set(-16, 14, -14);
scene.add(fillLight);

const centerPointLight = new THREE.PointLight(0x38bdf8, 2.4, 26);
centerPointLight.position.set(0, 6.0, 0);
scene.add(centerPointLight);

const exhibitSpotlight = new THREE.PointLight(0x34d399, 0, 12);
exhibitSpotlight.position.set(0, 4.5, 0);
scene.add(exhibitSpotlight);

/* ==========================================================================
   Exhibition Hall Architecture
   ========================================================================== */
const floorMat = new THREE.MeshStandardMaterial({
  color: 0x17253d,
  roughness: 0.38,
  metalness: 0.22,
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(27, 64), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const gridHelper = new THREE.GridHelper(48, 48, 0x3b6394, 0x223859);
gridHelper.position.y = 0.01;
scene.add(gridHelper);

// Glowing architectural floor rings & pathways
function addFloorRing(radius, color, opacity = 0.5) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.05, radius + 0.05, 72),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);
  return ring;
}

addFloorRing(3.5, 0x22d3ee, 0.7);
addFloorRing(11.8, 0x1e40af, 0.32);
addFloorRing(19.5, 0x0f766e, 0.28);

// 4 Cardinal glowing guide lines from center stage to each wing
const pathDirections = [
  { x: 0, z: -1, len: 8.5, color: 0x22d3ee },
  { x: 1, z: 0, len: 10.5, color: 0x38bdf8 },
  { x: -1, z: 0, len: 10.5, color: 0x34d399 },
  { x: 0, z: 1, len: 9.0, color: 0xfbbf24 },
];
pathDirections.forEach((pd) => {
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(pd.x !== 0 ? pd.len : 0.14, pd.z !== 0 ? pd.len : 0.14),
    new THREE.MeshBasicMaterial({ color: pd.color, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(pd.x * (3.6 + pd.len / 2), 0.022, pd.z * (3.6 + pd.len / 2));
  scene.add(strip);
});

// Center Stage Dais
const daisMat = new THREE.MeshStandardMaterial({ color: 0x0f1a2e, roughness: 0.3, metalness: 0.55 });
const dais = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.55, 0.2, 48), daisMat);
dais.position.y = 0.1;
dais.receiveShadow = true;
scene.add(dais);

// Overhead architectural halo ring
const ceilingRing = new THREE.Mesh(
  new THREE.TorusGeometry(13.5, 0.08, 12, 80),
  new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35 })
);
ceilingRing.rotation.x = Math.PI / 2;
ceilingRing.position.y = 7.6;
scene.add(ceilingRing);

// Ambient floating particles (subtle AI neural dust)
const particleCount = 160;
const pPositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const rad = 3 + Math.random() * 21;
  pPositions[i * 3] = Math.cos(angle) * rad;
  pPositions[i * 3 + 1] = 0.8 + Math.random() * 7.5;
  pPositions[i * 3 + 2] = Math.sin(angle) * rad;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0x38bdf8,
  size: 0.09,
  transparent: true,
  opacity: 0.55,
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

/* ==========================================================================
   360° Modern City Skyline & Sky Pavilion Terrace Surroundings
   ========================================================================== */
function makeBuildingWindowTexture(paletteIdx) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const baseColors = ["#182946", "#1d3052", "#172d44", "#203457"];
  const litPalettes = [
    ["#38bdf8", "#e0f2fe", "#fef3c7", "#22d3ee"],
    ["#fef08a", "#fde68a", "#e2e8f0", "#38bdf8"],
    ["#34d399", "#a7f3d0", "#e0f2fe", "#7dd3fc"],
    ["#f8fafc", "#bae6fd", "#fde68a", "#22d3ee"],
  ];

  ctx.fillStyle = baseColors[paletteIdx % baseColors.length];
  ctx.fillRect(0, 0, 256, 512);

  // Subtle vertical architectural mullions
  ctx.fillStyle = "rgba(148, 163, 184, 0.08)";
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 2, 512);
  }

  // Deterministic pseudo-random lit office windows
  let seed = (paletteIdx + 1) * 9301 + 49297;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const cols = 8;
  const rows = 26;
  const padX = 6;
  const padY = 5;
  const cellW = 256 / cols;
  const cellH = 512 / rows;
  const colors = litPalettes[paletteIdx % litPalettes.length];

  for (let r = 0; r < rows; r++) {
    // Occasional dark mechanical floor band
    if (r % 9 === 4) continue;
    const floorDensity = 0.32 + rand() * 0.42;
    for (let c = 0; c < cols; c++) {
      const lit = rand() < floorDensity;
      if (lit) {
        ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
        ctx.globalAlpha = 0.52 + rand() * 0.44;
      } else {
        ctx.fillStyle = "#1e293b";
        ctx.globalAlpha = 0.45;
      }
      ctx.fillRect(c * cellW + padX, r * cellH + padY, cellW - padX * 2, cellH - padY * 2);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const cityResources = {
  groundMat: null,
  buildingMats: [],
  beacons: [],
  trafficPulses: [],
  glassRailMat: null,
};

function createCitySkyline() {
  const cityGroup = new THREE.Group();

  // 1. Glass Balustrade Terrace Perimeter around the Exhibition Hall (r = 25.6)
  const curb = new THREE.Mesh(
    new THREE.RingGeometry(24.8, 26.8, 72),
    new THREE.MeshStandardMaterial({ color: 0x0f1a2d, roughness: 0.4, metalness: 0.5 })
  );
  curb.rotation.x = -Math.PI / 2;
  curb.position.y = 0.03;
  cityGroup.add(curb);

  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.16,
    roughness: 0.1,
    metalness: 0.6,
    side: THREE.DoubleSide,
  });
  cityResources.glassRailMat = glassRailMat;
  const glassRail = new THREE.Mesh(new THREE.CylinderGeometry(25.6, 25.6, 1.15, 72, 1, true), glassRailMat);
  glassRail.position.y = 0.6;
  cityGroup.add(glassRail);

  const topRail = new THREE.Mesh(
    new THREE.TorusGeometry(25.6, 0.06, 10, 84),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.6 })
  );
  topRail.rotation.x = Math.PI / 2;
  topRail.position.y = 1.18;
  cityGroup.add(topRail);

  // 2. Urban Base Plane below the Sky Pavilion (y = -3.0)
  const cityGroundMat = new THREE.MeshStandardMaterial({
    color: 0x040812,
    roughness: 0.85,
    metalness: 0.15,
  });
  cityResources.groundMat = cityGroundMat;
  const cityGround = new THREE.Mesh(new THREE.CircleGeometry(140, 72), cityGroundMat);
  cityGround.rotation.x = -Math.PI / 2;
  cityGround.position.y = -3.0;
  cityGroup.add(cityGround);

  // Subtle glowing metropolitan avenue rings below
  [31, 46, 64, 84].forEach((r, i) => {
    const road = new THREE.Mesh(
      new THREE.RingGeometry(r - 0.18, r + 0.18, 84),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x0ea5e9 : 0x10b981,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = -2.92;
    cityGroup.add(road);
  });

  // Animated city light-stream traffic orbiting the avenues
  const trafficConfigs = [
    { radius: 31.2, speed: 0.18, color: 0x22d3ee, count: 6 },
    { radius: 46.2, speed: -0.12, color: 0xfbbf24, count: 8 },
    { radius: 64.2, speed: 0.09, color: 0x34d399, count: 8 },
  ];
  trafficConfigs.forEach((tc) => {
    for (let i = 0; i < tc.count; i++) {
      const car = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.12, 2.2),
        new THREE.MeshBasicMaterial({ color: tc.color })
      );
      const angle = (i / tc.count) * Math.PI * 2;
      car.position.set(Math.cos(angle) * tc.radius, -2.84, Math.sin(angle) * tc.radius);
      car.rotation.y = -angle;
      cityGroup.add(car);
      cityResources.trafficPulses.push({ mesh: car, radius: tc.radius, speed: tc.speed, angle });
    }
  });

  // 3. Modern Procedural Skyscrapers (2 concentric rings = 68 towers)
  const windowTextures = [0, 1, 2, 3].map((i) => makeBuildingWindowTexture(i));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 });
  const crownColors = [0x22d3ee, 0x38bdf8, 0x34d399, 0xfbbf24];

  let bSeed = 20261205;
  const nextRand = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return (bSeed - 1) / 2147483646;
  };

  function placeTower(x, z, w, d, h, texIdx, isHero) {
    const tex = windowTextures[texIdx % windowTextures.length];
    const sideMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.55,
    });
    cityResources.buildingMats.push(sideMat);

    const mats = [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat];
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
    tower.position.set(x, -3.0 + h / 2, z);
    tower.rotation.y = Math.atan2(-x, -z);
    cityGroup.add(tower);

    // Modern stepped crown & glowing LED rooftop frame on medium/tall towers
    if (h > 22) {
      const crownColor = crownColors[texIdx % crownColors.length];
      const crownH = h * 0.14;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, crownH, d * 0.72), mats);
      crown.position.set(x, -3.0 + h + crownH / 2, z);
      crown.rotation.y = tower.rotation.y;
      cityGroup.add(crown);

      const ledRim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.75, 0.22, d * 0.75),
        new THREE.MeshBasicMaterial({ color: crownColor })
      );
      ledRim.position.set(x, -3.0 + h + crownH + 0.12, z);
      ledRim.rotation.y = tower.rotation.y;
      cityGroup.add(ledRim);

      // Tall hero spires with glowing antenna & pulsing aviation beacon
      if (isHero) {
        const spireH = 5.5 + nextRand() * 4.5;
        const spire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.16, spireH, 8),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 })
        );
        spire.position.set(x, -3.0 + h + crownH + spireH / 2, z);
        cityGroup.add(spire);

        const beaconMat = new THREE.MeshBasicMaterial({ color: crownColor });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), beaconMat);
        beacon.position.set(x, -3.0 + h + crownH + spireH + 0.2, z);
        cityGroup.add(beacon);
        cityResources.beacons.push({ mat: beaconMat, phase: nextRand() * Math.PI * 2 });
      }
    }
  }

  // Inner skyline ring (28 mid-to-tall towers, r = 34..45)
  const innerCount = 28;
  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 + (nextRand() - 0.5) * 0.08;
    const rad = 34 + nextRand() * 11;
    const w = 3.2 + nextRand() * 3.0;
    const d = 3.2 + nextRand() * 3.0;
    const isHero = i % 4 === 0;
    const h = isHero ? 30 + nextRand() * 18 : 13 + nextRand() * 16;
    placeTower(Math.cos(angle) * rad, Math.sin(angle) * rad, w, d, h, i, isHero);
  }

  // Outer skyline ring (40 soaring skyscrapers, r = 52..82)
  const outerCount = 40;
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2 + (nextRand() - 0.5) * 0.09;
    const rad = 52 + nextRand() * 30;
    const w = 4.2 + nextRand() * 4.6;
    const d = 4.2 + nextRand() * 4.6;
    const isHero = i % 5 === 0;
    const h = isHero ? 44 + nextRand() * 24 : 20 + nextRand() * 26;
    placeTower(Math.cos(angle) * rad, Math.sin(angle) * rad, w, d, h, i + 1, isHero);
  }

  scene.add(cityGroup);
}

createCitySkyline();

/* ==========================================================================
   Canvas Texture Generators (Crisp Screens & Zone Banners)
   ========================================================================== */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || "").split(" ");
  let line = "";
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const rest = words.slice(i).join(" ");
        let trimmed = rest;
        while (ctx.measureText(trimmed + "…").width > maxWidth && trimmed.length > 3) {
          trimmed = trimmed.slice(0, -1);
        }
        ctx.fillText(rest.length > trimmed.length ? trimmed + "…" : trimmed, x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y + lineCount * lineHeight);
}

function makeProjectScreenTexture(project, accentHex, lang) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, "#142442");
  grad.addColorStop(1, "#0d182e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle top accent bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 8);

  // Border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 312);

  // Badge pill
  const badgeText = project.badge[lang] || project.badge.en;
  ctx.font = "bold 18px 'JetBrains Mono', monospace";
  const bw = Math.min(ctx.measureText(badgeText).width + 28, 300);
  ctx.fillStyle = "rgba(34, 211, 238, 0.16)";
  ctx.fillRect(28, 30, bw, 34);
  ctx.fillStyle = accentHex;
  ctx.fillText(badgeText, 42, 53);

  // Period top-right
  ctx.font = "600 16px 'JetBrains Mono', monospace";
  ctx.fillStyle = "#94a3b8";
  ctx.textAlign = "right";
  ctx.fillText(project.period, 484, 53);
  ctx.textAlign = "left";

  // Title
  ctx.font = "bold 30px 'Space Grotesk', sans-serif";
  ctx.fillStyle = "#f8fafc";
  wrapText(ctx, project.title[lang], 28, 108, 456, 36, 2);

  // Org
  ctx.font = "500 17px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(project.org, 28, 186);

  // Top 3 tech pills
  let px = 28;
  const py = 228;
  ctx.font = "600 15px 'JetBrains Mono', monospace";
  project.tech.slice(0, 3).forEach((t) => {
    const tw = ctx.measureText(t).width + 20;
    if (px + tw > 486) return;
    ctx.fillStyle = "rgba(148, 163, 184, 0.15)";
    ctx.fillRect(px, py, tw, 30);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(t, px + 10, py + 20);
    px += tw + 10;
  });

  // Footer prompt
  ctx.font = "600 15px 'JetBrains Mono', monospace";
  ctx.fillStyle = accentHex;
  ctx.fillText(lang === "vi" ? "▸ NHẤN ĐỂ XEM CHI TIẾT" : "▸ CLICK TO INSPECT", 28, 294);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTechPillarTexture(groupObj, index, lang) {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 540;
  const ctx = canvas.getContext("2d");

  const accent = groupObj.highlight ? "#22d3ee" : "#fbbf24";
  const grad = ctx.createLinearGradient(0, 0, 420, 540);
  grad.addColorStop(0, groupObj.highlight ? "#0b2234" : "#171c2b");
  grad.addColorStop(1, "#070b14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 420, 540);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 410, 530);

  ctx.fillStyle = accent;
  ctx.font = "bold 18px 'JetBrains Mono', monospace";
  ctx.fillText(`TECH PILLAR 0${index + 1}`, 26, 46);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 28px 'Space Grotesk', sans-serif";
  wrapText(ctx, groupObj.group[lang], 26, 92, 368, 34, 2);

  ctx.font = "600 19px 'JetBrains Mono', monospace";
  let y = 186;
  groupObj.items.slice(0, 9).forEach((item) => {
    ctx.fillStyle = accent;
    ctx.fillText("▸", 26, y);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(item, 48, y);
    y += 34;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBannerTexture(title, subtitle, accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(8, 14, 26, 0.9)";
  ctx.fillRect(0, 0, 640, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 632, 120);

  ctx.textAlign = "center";
  ctx.fillStyle = accentHex;
  ctx.font = "bold 34px 'Space Grotesk', sans-serif";
  ctx.fillText(title, 320, 60);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 19px 'JetBrains Mono', monospace";
  ctx.fillText(subtitle, 320, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addZoneBanner(title, subtitle, accentHex, pos, rotY) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.12),
    new THREE.MeshBasicMaterial({
      map: makeBannerTexture(title, subtitle, accentHex),
      side: THREE.DoubleSide,
    })
  );
  mesh.position.copy(pos);
  mesh.rotation.y = rotY;
  scene.add(mesh);
}

addZoneBanner("AI & AGENTIC LAB", "LANGGRAPH · OPENCLAW · N8N · PYTORCH", "#22d3ee", new THREE.Vector3(0, 5.2, -13.5), 0);
addZoneBanner("ENTERPRISE FULLSTACK", "SPRING BOOT · KAFKA · NEXT.JS · K8S", "#38bdf8", new THREE.Vector3(16.2, 5.2, 0), -Math.PI / 2);
addZoneBanner("MOBILE · SMART TV · GAMES", "FLUTTER · KOTLIN · SWIFT · RTSP · DLNA", "#34d399", new THREE.Vector3(-16.2, 5.2, 0), Math.PI / 2);
addZoneBanner("TECH STACK MONOLITHS", "15+ YEARS FULL-SPECTRUM ARSENAL", "#fbbf24", new THREE.Vector3(0, 5.2, 14.8), Math.PI);

/* ==========================================================================
   Stylized 3D Human Engineer Avatar (Jack Tran)
   ========================================================================== */
function createHumanAvatar() {
  const root = new THREE.Group();
  root.position.set(0, 0.2, 0);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1d26, roughness: 0.7 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x253c66, roughness: 0.42, metalness: 0.15 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e2f4d, roughness: 0.6 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
  const accentMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const glassesMat = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.6, roughness: 0.2 });

  // Glowing personal beacon ring at feet
  const footRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.58, 36),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.02;
  root.add(footRing);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Legs (pivoted at hip y = 0.84)
  function makeLeg(xOffset) {
    const leg = new THREE.Group();
    leg.position.set(xOffset, 0.84, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.32, 6, 12), pantsMat);
    upper.position.y = -0.22;
    upper.castShadow = true;
    leg.add(upper);

    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 6, 12), pantsMat);
    lower.position.y = -0.58;
    lower.castShadow = true;
    leg.add(lower);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.28), shoeMat);
    shoe.position.set(0, -0.78, 0.05);
    shoe.castShadow = true;
    leg.add(shoe);
    return leg;
  }

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
  bodyGroup.add(leftLeg, rightLeg);

  // Torso (Jacket + Inner Shirt + Cyan Accent Pin)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.27), jacketMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.285), shirtMat);
  shirtFront.position.y = 1.16;
  bodyGroup.add(shirtFront);

  const lapelPin = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.02), accentMat);
  lapelPin.position.set(0.14, 1.31, 0.145);
  bodyGroup.add(lapelPin);

  // Arms (pivoted at shoulder y = 1.40)
  function makeArm(xOffset) {
    const arm = new THREE.Group();
    arm.position.set(xOffset, 1.4, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.44, 6, 12), jacketMat);
    sleeve.position.y = -0.26;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), skinMat);
    hand.position.y = -0.56;
    arm.add(hand);
    return arm;
  }

  const leftArm = makeArm(-0.33);
  const rightArm = makeArm(0.33);
  bodyGroup.add(leftArm, rightArm);

  // Head Group (pivoted at neck y = 1.50)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skinMat);
  neck.position.y = 0.02;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), skinMat);
  head.position.y = 0.22;
  head.scale.set(0.95, 1.04, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Neat Hair Cap
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairTop.position.set(0, 0.24, -0.01);
  headGroup.add(hairTop);

  // Sleek Engineer Glasses
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.02), glassesMat);
  lensL.position.set(-0.07, 0.23, 0.185);
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.02), glassesMat);
  lensR.position.set(0.07, 0.23, 0.185);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.015, 0.02), glassesMat);
  bridge.position.set(0, 0.235, 0.185);
  headGroup.add(lensL, lensR, bridge);

  bodyGroup.add(headGroup);

  scene.add(root);
  return { root, bodyGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg, footRing };
}

const avatar = createHumanAvatar();

const avatarMotion = {
  mode: "idle", // idle | walking | presenting
  targetPos: new THREE.Vector3(0, 0.2, 0),
  lookAtPos: new THREE.Vector3(0, 1.4, 6),
  walkSpeed: 7.2,
  onArrive: null,
  presentTimer: 0,
};

/* ==========================================================================
   Build Interactive Exhibits (17 Project Booths + 5 Tech Stack Pillars)
   ========================================================================== */
const interactables = []; // meshes for Raycaster
const exhibitsById = new Map(); // id -> { id, type, group, standPos, exhibitPos, screenMat, frameMat, data, accent }

const CAT_COLORS = {
  ai: "#22d3ee",
  enterprise: "#38bdf8",
  mobile: "#34d399",
  games: "#10b981",
};

function createProjectBooth(project, position, rotY, isFeaturedAi = false) {
  const accentHex = CAT_COLORS[project.category] || "#22d3ee";
  const accentInt = new THREE.Color(accentHex).getHex();
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotY;

  const width = isFeaturedAi ? 3.2 : 2.55;
  const height = isFeaturedAi ? 2.0 : 1.62;

  // Pedestal base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.35, 0.42, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x0f1a2d, roughness: 0.35, metalness: 0.45 })
  );
  base.position.y = 0.21;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // LED trim
  const trimMat = new THREE.MeshBasicMaterial({ color: accentInt });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.38, 0.06, 0.94), trimMat);
  trim.position.y = 0.43;
  group.add(trim);

  // Support column
  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.14, 1.05, 14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
  );
  stand.position.y = 0.95;
  group.add(stand);

  // Glowing frame backing
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0b1322,
    emissive: accentInt,
    emissiveIntensity: 0.18,
    roughness: 0.3,
    metalness: 0.4,
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, height + 0.14, 0.1), frameMat);
  frame.position.y = 1.48 + height / 2;
  frame.castShadow = true;
  group.add(frame);

  // Display screen (CanvasTexture)
  const screenTex = makeProjectScreenTexture(project, accentHex, state.lang);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
  screen.position.set(0, 1.48 + height / 2, 0.06);
  screen.userData = { exhibitId: project.id, label: project.title[state.lang] };
  group.add(screen);

  // Also make base clickable
  base.userData = { exhibitId: project.id, label: project.title[state.lang] };
  interactables.push(screen, base);

  scene.add(group);

  // Compute standing spot 2.45 units in front of booth along its local +Z
  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  const standPos = position.clone().add(forward.multiplyScalar(2.45));
  standPos.y = 0.2;

  exhibitsById.set(project.id, {
    id: project.id,
    type: "project",
    zone: project.category === "games" ? "mobile" : project.category,
    group,
    standPos,
    exhibitPos: position.clone(),
    screenMat,
    frameMat,
    data: project,
    accentHex,
    accentInt,
    clickableMeshes: [screen, base],
  });
}

function createTechPillar(groupObj, index, position, rotY) {
  const accentHex = groupObj.highlight ? "#22d3ee" : "#fbbf24";
  const accentInt = new THREE.Color(accentHex).getHex();
  const id = `tech-${index}`;
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotY;

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.15, 0.34, 24),
    new THREE.MeshStandardMaterial({ color: 0x111a2c, roughness: 0.35, metalness: 0.5 })
  );
  base.position.y = 0.17;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0c1324,
    emissive: accentInt,
    emissiveIntensity: 0.2,
    roughness: 0.3,
    metalness: 0.45,
  });
  const monolith = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.7, 0.16), frameMat);
  monolith.position.y = 1.78;
  monolith.castShadow = true;
  group.add(monolith);

  const screenTex = makeTechPillarTexture(groupObj, index, state.lang);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 2.56), screenMat);
  screen.position.set(0, 1.78, 0.09);
  screen.userData = { exhibitId: id, label: groupObj.group[state.lang] };
  base.userData = { exhibitId: id, label: groupObj.group[state.lang] };
  group.add(screen);

  interactables.push(screen, base);
  scene.add(group);

  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  const standPos = position.clone().add(forward.multiplyScalar(2.4));
  standPos.y = 0.2;

  exhibitsById.set(id, {
    id,
    type: "tech",
    zone: "tech",
    techIndex: index,
    group,
    standPos,
    exhibitPos: position.clone(),
    screenMat,
    frameMat,
    data: groupObj,
    accentHex,
    accentInt,
    clickableMeshes: [screen, base],
  });
}

// 1. Place AI Flagship projects on North Arc (z ~ -12.5)
const aiProjects = DATA.projects.filter((p) => p.category === "ai");
aiProjects.forEach((p, idx) => {
  const spread = (idx - (aiProjects.length - 1) / 2) * 5.2;
  const z = -12.2 + Math.abs(spread) * 0.14;
  const pos = new THREE.Vector3(spread, 0, z);
  const rotY = Math.atan2(-pos.x, -pos.z);
  createProjectBooth(p, pos, rotY, true);
});

// 2. Place Enterprise projects on East Arc (x ~ +14.8)
const entProjects = DATA.projects.filter((p) => p.category === "enterprise");
entProjects.forEach((p, idx) => {
  const t = entProjects.length > 1 ? idx / (entProjects.length - 1) : 0.5;
  const angle = -0.62 + t * 1.24; // radians around +X
  const radius = 15.6;
  const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  const rotY = Math.atan2(-pos.x, -pos.z);
  createProjectBooth(p, pos, rotY, false);
});

// 3. Place Mobile, Smart TV & Games projects on West Arc (x ~ -14.8)
const mobProjects = DATA.projects.filter((p) => p.category === "mobile" || p.category === "games");
mobProjects.forEach((p, idx) => {
  const t = mobProjects.length > 1 ? idx / (mobProjects.length - 1) : 0.5;
  const angle = Math.PI - 0.62 + t * 1.24; // radians around -X
  const radius = 15.6;
  const pos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  const rotY = Math.atan2(-pos.x, -pos.z);
  createProjectBooth(p, pos, rotY, false);
});

// 4. Place 5 Tech Stack Pillars on South Arc (z ~ +13.5)
DATA.techStack.forEach((g, idx) => {
  const spread = (idx - (DATA.techStack.length - 1) / 2) * 3.8;
  const z = 13.6 - Math.abs(spread) * 0.14;
  const pos = new THREE.Vector3(spread, 0, z);
  const rotY = Math.atan2(-pos.x, -pos.z);
  createTechPillar(g, idx, pos, rotY);
});

// Make center dais clickable for Profile/About
dais.userData = { exhibitId: "center", label: "Jack Tran — Center Stage" };
interactables.push(dais);

/* ==========================================================================
   Navigation, Camera Glide & Avatar Actions
   ========================================================================== */
const ZONE_ANCHORS = {
  center: { stand: new THREE.Vector3(0, 0.2, 0), cam: new THREE.Vector3(0, 9.5, 14.5), look: new THREE.Vector3(0, 1.5, 0) },
  ai: { stand: new THREE.Vector3(0, 0.2, -7.2), cam: new THREE.Vector3(0, 6.2, 2.2), look: new THREE.Vector3(0, 2.1, -12.2) },
  enterprise: { stand: new THREE.Vector3(9.5, 0.2, 0), cam: new THREE.Vector3(0.5, 7.0, 4.0), look: new THREE.Vector3(15.2, 1.8, 0) },
  mobile: { stand: new THREE.Vector3(-9.5, 0.2, 0), cam: new THREE.Vector3(-0.5, 7.0, 4.0), look: new THREE.Vector3(-15.2, 1.8, 0) },
  tech: { stand: new THREE.Vector3(0, 0.2, 8.2), cam: new THREE.Vector3(0, 6.2, -1.5), look: new THREE.Vector3(0, 2.0, 13.5) },
};

function setActiveZonePill(zone) {
  state.activeZone = zone;
  $$(".zone-pill").forEach((b) => b.classList.toggle("active", b.getAttribute("data-zone") === zone));
}

function showSpeech(text) {
  const bubble = $("#speechBubble");
  const textEl = $("#speechText");
  if (!bubble || !textEl) return;
  textEl.textContent = text;
  bubble.classList.remove("hidden");
  clearTimeout(showSpeech._timer);
  showSpeech._timer = setTimeout(() => bubble.classList.add("hidden"), 9000);
}

function setStatusText(text) {
  const el = $("#hudStatusText");
  if (el) el.textContent = text;
}

function highlightExhibit(exhibitId) {
  exhibitsById.forEach((ex, id) => {
    ex.frameMat.emissiveIntensity = id === exhibitId ? 0.85 : 0.18;
  });
  const active = exhibitsById.get(exhibitId);
  if (active) {
    exhibitSpotlight.color.setHex(active.accentInt);
    exhibitSpotlight.position.set(active.exhibitPos.x, 4.4, active.exhibitPos.z);
    exhibitSpotlight.intensity = 3.2;
  } else {
    exhibitSpotlight.intensity = 0;
  }
}

function glideCameraTo(camPos, targetPos) {
  camTransition = {
    endCam: camPos.clone(),
    endTarget: targetPos.clone(),
  };
}

function walkAvatarTo(targetPos, lookAtPos, onArrive) {
  avatarMotion.targetPos.copy(targetPos);
  avatarMotion.lookAtPos.copy(lookAtPos);
  avatarMotion.onArrive = onArrive || null;
  const dist = avatar.root.position.distanceTo(targetPos);
  if (dist < 0.18) {
    avatar.root.position.copy(targetPos);
    avatarMotion.mode = "presenting";
    avatarMotion.presentTimer = 0;
    if (onArrive) onArrive();
  } else {
    avatarMotion.mode = "walking";
    setStatusText(UI_TEXT[state.lang].statusWalking);
  }
}

function visitExhibit(exhibitId, customSpeech) {
  const ex = exhibitsById.get(exhibitId);
  if (!ex) return;

  state.activeExhibit = exhibitId;
  setActiveZonePill(ex.zone);
  highlightExhibit(exhibitId);

  // Camera sits slightly behind & beside avatar so both Jack and the glowing screen are framed nicely
  const dirToCenter = ex.standPos.clone().sub(ex.exhibitPos).normalize();
  const side = new THREE.Vector3(-dirToCenter.z, 0, dirToCenter.x);
  const camPos = ex.standPos.clone().add(dirToCenter.multiplyScalar(4.8)).add(side.multiplyScalar(1.3));
  camPos.y = 3.9;

  const lookTarget = ex.exhibitPos.clone().lerp(ex.standPos, 0.35);
  lookTarget.y = 1.95;
  glideCameraTo(camPos, lookTarget);

  const label = ex.type === "project" ? ex.data.title[state.lang] : ex.data.group[state.lang];
  showSpeech(
    customSpeech ||
      (state.lang === "vi"
        ? `Mời bạn cùng tôi tới xem "${label}"!`
        : `Let me walk you over to "${label}"!`)
  );

  walkAvatarTo(ex.standPos, camPos, () => {
    setStatusText(`${UI_TEXT[state.lang].statusPresenting} · ${label}`);
    if (ex.type === "project") {
      openProjectDrawer(ex.data);
    } else {
      openTechDrawer(ex.data, ex.techIndex);
    }
  });
}

function visitZone(zone, speechOverride, openPanelType) {
  const anchor = ZONE_ANCHORS[zone] || ZONE_ANCHORS.center;
  state.activeExhibit = null;
  highlightExhibit(null);
  setActiveZonePill(zone);
  glideCameraTo(anchor.cam, anchor.look);

  if (speechOverride) showSpeech(speechOverride);
  walkAvatarTo(anchor.stand, anchor.cam, () => {
    setStatusText(UI_TEXT[state.lang].statusReady);
    if (openPanelType === "about") openAboutDrawer();
    else if (openPanelType === "contact") openContactDrawer();
  });
}

/* ==========================================================================
   Presentation Drawer Renderers (Project / Tech Stack / About / Contact)
   ========================================================================== */
function openDrawerShell(badge, title, sub, bodyHtml) {
  $("#drawerBadge").textContent = badge;
  $("#drawerTitle").textContent = title;
  $("#drawerSub").textContent = sub;
  $("#drawerBody").innerHTML = bodyHtml;
  $("#presentationDrawer").classList.add("open");
}

function closeDrawer() {
  state.drawerMode = null;
  $("#presentationDrawer").classList.remove("open");
}

function openProjectDrawer(project) {
  state.drawerMode = { type: "project", id: project.id };
  const t = UI_TEXT[state.lang];
  const bodyHtml = `
    <div>
      <h4 class="drawer-section-label">${t.overview}</h4>
      <p class="drawer-desc">${project.summary[state.lang]}</p>
    </div>
    <div>
      <h4 class="drawer-section-label">${t.responsibilities}</h4>
      <ul class="check-list">
        ${project.responsibilities[state.lang].map((r) => `<li>${r}</li>`).join("")}
      </ul>
    </div>
    <div>
      <h4 class="drawer-section-label">${t.technologies}</h4>
      <div class="tech-pills">
        ${project.tech.map((tech) => `<span class="pill pill-accent">${tech}</span>`).join("")}
      </div>
    </div>
  `;
  openDrawerShell(project.badge[state.lang], project.title[state.lang], `${project.period} · ${project.org}`, bodyHtml);
}

function openTechDrawer(groupObj, index) {
  state.drawerMode = { type: "tech", id: index };
  const t = UI_TEXT[state.lang];

  // Find projects that overlap with this tech group
  const lowerItems = groupObj.items.map((x) => x.toLowerCase());
  const related = DATA.projects.filter((p) =>
    p.tech.some((pt) => lowerItems.some((li) => li.includes(pt.toLowerCase().split(" ")[0]) || pt.toLowerCase().includes(li.split(" ")[0])))
  );

  const bodyHtml = `
    <div>
      <h4 class="drawer-section-label">${t.technologies}</h4>
      <div class="tech-pills">
        ${groupObj.items.map((item) => `<span class="pill pill-accent">${item}</span>`).join("")}
      </div>
    </div>
    ${
      related.length
        ? `<div>
            <h4 class="drawer-section-label">${t.relatedProjects}</h4>
            <div class="drawer-related-list">
              ${related
                .slice(0, 6)
                .map(
                  (p) =>
                    `<button type="button" class="drawer-related-btn" data-jump-project="${p.id}">→ ${p.title[state.lang].split("—")[0].trim()}</button>`
                )
                .join("")}
            </div>
          </div>`
        : ""
    }
  `;

  openDrawerShell(
    `TECH PILLAR 0${index + 1}`,
    groupObj.group[state.lang],
    state.lang === "vi" ? "Nhấn vào dự án bên dưới để tôi dẫn tới gian hàng" : "Click any project below to walk to its booth",
    bodyHtml
  );

  $$("[data-jump-project]").forEach((btn) => {
    btn.addEventListener("click", () => visitExhibit(btn.getAttribute("data-jump-project")));
  });
}

function openAboutDrawer() {
  state.drawerMode = { type: "about", id: "center" };
  const dict = DATA.i18n[state.lang];
  const bodyHtml = `
    <div>
      <p class="drawer-desc">${dict.hero.subtitle}</p>
    </div>
    <div>
      <h4 class="drawer-section-label">${dict.experienceSection.educationTitle}</h4>
      <ul class="check-list">
        ${dict.experienceSection.education.map((e) => `<li><strong>${e.label}:</strong> ${e.value}</li>`).join("")}
      </ul>
    </div>
    <div>
      <h4 class="drawer-section-label">${dict.experienceSection.advantagesTitle}</h4>
      <ul class="check-list">
        ${dict.experienceSection.advantages.map((a) => `<li>${a}</li>`).join("")}
      </ul>
    </div>
  `;
  openDrawerShell(
    "15+ YEARS",
    "Jack Tran — AI & Senior Fullstack",
    DATA.profile.location,
    bodyHtml
  );
}

function openContactDrawer() {
  state.drawerMode = { type: "contact", id: "center" };
  const dict = DATA.i18n[state.lang].contactSection;
  const bodyHtml = `
    <div>
      <p class="drawer-desc">${dict.subtitle}</p>
    </div>
    <div>
      <h4 class="drawer-section-label">${dict.inquiryTitle}</h4>
      <ul class="check-list">
        ${dict.engagements.map((e) => `<li>${e}</li>`).join("")}
      </ul>
    </div>
    <div>
      <h4 class="drawer-section-label">DIRECT LINKS</h4>
      <div class="drawer-related-list">
        <a class="drawer-related-btn" href="${DATA.profile.zalo}" target="_blank" rel="noopener noreferrer">💬 Zalo: 0967 025 996</a>
        <button type="button" class="drawer-related-btn" id="drawerCopyEmailBtn">📋 ${DATA.profile.email}</button>
        <a class="drawer-related-btn" href="${DATA.profile.github}" target="_blank" rel="noopener noreferrer">↗ GitHub</a>
      </div>
    </div>
  `;
  openDrawerShell(
    state.lang === "vi" ? "SẴN SÀNG HỢP TÁC" : "AVAILABLE NOW",
    dict.title,
    DATA.profile.email,
    bodyHtml
  );

  $("#drawerCopyEmailBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(DATA.profile.email);
    } catch {}
    showToast3d(`${dict.copied} (${DATA.profile.email})`);
  });
}

/* ==========================================================================
   Concierge Chat UI & Action Executor
   ========================================================================== */
function appendChatMessage(sender, htmlText, suggestions = []) {
  const box = $("#chatMessages");
  const log = $("#chatLog");
  if (!box) return;

  const formatted = String(htmlText).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const div = document.createElement("div");
  div.className = `chat-msg ${sender}`;
  div.innerHTML = formatted;

  if (suggestions && suggestions.length) {
    const linksWrap = document.createElement("div");
    linksWrap.className = "chat-inline-links";
    suggestions.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "drawer-related-btn";
      btn.textContent = `→ ${s.label}`;
      btn.addEventListener("click", () => {
        if (s.type === "project" || s.type === "tech") visitExhibit(s.id);
        else if (s.type === "contact") visitZone("center", null, "contact");
      });
      linksWrap.appendChild(btn);
    });
    div.appendChild(linksWrap);
  }

  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  if (log) log.classList.remove("collapsed");
}

function handleUserQuery(queryText) {
  const trimmed = String(queryText || "").trim();
  if (!trimmed) return;
  appendChatMessage("user", trimmed);

  const result = CONCIERGE.resolveQuery(trimmed, state.lang);
  appendChatMessage("bot", result.reply, result.suggestions);

  if (result.type === "project" || result.type === "tech") {
    visitExhibit(result.targetId, result.speech);
  } else if (result.type === "zone") {
    visitZone(result.targetId, result.speech, null);
  } else if (result.type === "about") {
    visitZone("center", result.speech, "about");
  } else if (result.type === "contact") {
    visitZone("center", result.speech, "contact");
  }
}

function renderQuickChips() {
  const wrap = $("#quickChips");
  if (!wrap) return;
  wrap.innerHTML = UI_TEXT[state.lang].quickChips
    .map((c) => `<button type="button" class="chip-btn" data-chip-query="${c.query}">${c.label}</button>`)
    .join("");
  $$(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleUserQuery(btn.getAttribute("data-chip-query")));
  });
}

function showToast3d(msg) {
  const el = $("#toast3d");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast3d._t);
  showToast3d._t = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ==========================================================================
   Theme & Language Sync (Dark/Light + EN/VI)
   ========================================================================== */
function applyTheme3d(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("jt_theme", theme);

  const isLight = theme === "light";
  const bgHex = isLight ? 0xd6e8fb : 0x111d36;
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, isLight ? 0.0046 : 0.0044);
  floorMat.color.setHex(isLight ? 0xdbe7f5 : 0x17253d);
  daisMat.color.setHex(isLight ? 0xcbd8ea : 0x223656);
  hemiLight.intensity = isLight ? 1.55 : 1.55;
  dirLight.intensity = isLight ? 1.45 : 1.65;
  fillLight.intensity = isLight ? 0.65 : 0.9;

  if (cityResources.groundMat) {
    cityResources.groundMat.color.setHex(isLight ? 0xbdd1e8 : 0x0e192e);
  }
  cityResources.buildingMats.forEach((m) => {
    m.emissiveIntensity = isLight ? 0.2 : 0.82;
  });

  const btn = $("#themeToggle3d");
  if (btn) btn.textContent = isLight ? "☾" : "☀";
}

function applyLanguage3d(lang) {
  state.lang = lang;
  localStorage.setItem("jt_lang", lang);
  document.documentElement.lang = lang;

  const t = UI_TEXT[lang];
  $("#langToggle3d").textContent = lang === "en" ? "VI" : "EN";
  $("#zoneCenterBtn").textContent = t.zones.center;
  $("#zoneAiBtn").textContent = t.zones.ai;
  $("#zoneEnterpriseBtn").textContent = t.zones.enterprise;
  $("#zoneMobileBtn").textContent = t.zones.mobile;
  $("#zoneTechBtn").textContent = t.zones.tech;
  $("#back2dBtn").textContent = t.back2d;
  $("#chatLogTitle").textContent = t.chatTitle;
  $("#conciergeInput").placeholder = t.inputPlaceholder;
  $("#conciergeSendBtn").textContent = t.send;
  $("#controlsHint").textContent = t.controlsHint;
  $("#drawerCvBtn").textContent = t.cv;
  $("#drawerContactBtn").textContent = t.contact;
  setStatusText(t.statusReady);

  renderQuickChips();

  // Refresh 3D CanvasTextures for all exhibits in the newly selected language
  exhibitsById.forEach((ex) => {
    const oldMap = ex.screenMat.map;
    if (ex.type === "project") {
      ex.screenMat.map = makeProjectScreenTexture(ex.data, ex.accentHex, lang);
      ex.clickableMeshes.forEach((m) => (m.userData.label = ex.data.title[lang]));
    } else {
      ex.screenMat.map = makeTechPillarTexture(ex.data, ex.techIndex, lang);
      ex.clickableMeshes.forEach((m) => (m.userData.label = ex.data.group[lang]));
    }
    ex.screenMat.needsUpdate = true;
    if (oldMap) oldMap.dispose();
  });

  // Refresh open drawer if any
  if (state.drawerMode) {
    if (state.drawerMode.type === "project") {
      const p = DATA.projects.find((x) => x.id === state.drawerMode.id);
      if (p) openProjectDrawer(p);
    } else if (state.drawerMode.type === "tech") {
      openTechDrawer(DATA.techStack[state.drawerMode.id], state.drawerMode.id);
    } else if (state.drawerMode.type === "about") {
      openAboutDrawer();
    } else if (state.drawerMode.type === "contact") {
      openContactDrawer();
    }
  }
}

/* ==========================================================================
   Raycaster Interaction (Hover + Click on 3D Booths & Pillars)
   ========================================================================== */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };
const tooltip = $("#hoverTooltip");

renderer.domElement.addEventListener("pointermove", (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactables, false);
  if (hits.length > 0 && hits[0].object.userData?.exhibitId) {
    renderer.domElement.style.cursor = "pointer";
    tooltip.textContent = hits[0].object.userData.label;
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.remove("hidden");
  } else {
    renderer.domElement.style.cursor = "grab";
    tooltip.classList.add("hidden");
  }
});

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointerup", (e) => {
  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist > 6) return; // User was orbiting, not clicking

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactables, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData?.exhibitId;
    if (id === "center") {
      visitZone("center", UI_TEXT[state.lang].welcomeSpeech, "about");
    } else if (id) {
      visitExhibit(id);
    }
  }
});

/* ==========================================================================
   DOM Event Bindings
   ========================================================================== */
$("#langToggle3d").addEventListener("click", () => {
  applyLanguage3d(state.lang === "en" ? "vi" : "en");
});

$("#themeToggle3d").addEventListener("click", () => {
  applyTheme3d(state.theme === "dark" ? "light" : "dark");
});

$("#resetCamBtn").addEventListener("click", () => {
  closeDrawer();
  visitZone("center", UI_TEXT[state.lang].welcomeSpeech, null);
});

$("#drawerCloseBtn").addEventListener("click", closeDrawer);

$$(".zone-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    const z = btn.getAttribute("data-zone");
    const zoneMsg = {
      center: UI_TEXT[state.lang].welcomeSpeech,
      ai: state.lang === "vi" ? "Chào mừng tới Khu AI & Agentic Lab!" : "Welcome to the AI & Agentic Lab!",
      enterprise: state.lang === "vi" ? "Đây là Khu Enterprise Fullstack!" : "Welcome to the Enterprise Fullstack Wing!",
      mobile: state.lang === "vi" ? "Đây là Khu Mobile, Smart TV & Games!" : "Welcome to Mobile, Smart TV & Games!",
      tech: state.lang === "vi" ? "Đây là Tường Công Nghệ 5 trụ cột!" : "Here is my 5-Pillar Tech Stack Wall!",
    };
    visitZone(z, zoneMsg[z], z === "center" ? "about" : null);
  });
});

$("#conciergeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#conciergeInput");
  if (!input.value.trim()) return;
  handleUserQuery(input.value);
  input.value = "";
});

$(".chat-log-header").addEventListener("click", () => {
  const log = $("#chatLog");
  log.classList.toggle("collapsed");
  $("#toggleLogBtn").textContent = log.classList.contains("collapsed") ? "▴" : "▾";
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ==========================================================================
   Main Animation Loop (Avatar Locomotion, Presenting, Camera & Speech Bubble)
   ========================================================================== */
const clock = new THREE.Clock();
const speechAnchor = new THREE.Vector3();

function updateSpeechBubblePosition() {
  const bubble = $("#speechBubble");
  if (!bubble || bubble.classList.contains("hidden")) return;
  speechAnchor.copy(avatar.root.position);
  speechAnchor.y += 2.35;
  speechAnchor.project(camera);
  if (speechAnchor.z > 1) {
    bubble.style.opacity = "0";
    return;
  }
  bubble.style.opacity = "1";
  const x = (speechAnchor.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-speechAnchor.y * 0.5 + 0.5) * window.innerHeight;
  bubble.style.left = `${Math.max(160, Math.min(window.innerWidth - 160, x))}px`;
  bubble.style.top = `${Math.max(120, Math.min(window.innerHeight - 210, y))}px`;
}

function shortestAngleDiff(current, target) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Ambient rotation of neural dust particles
  particles.rotation.y = elapsed * 0.025;

  // Animate surrounding city light-stream traffic & rooftop aviation beacons
  for (let i = 0; i < cityResources.trafficPulses.length; i++) {
    const tp = cityResources.trafficPulses[i];
    tp.angle += tp.speed * dt;
    tp.mesh.position.x = Math.cos(tp.angle) * tp.radius;
    tp.mesh.position.z = Math.sin(tp.angle) * tp.radius;
    tp.mesh.rotation.y = -tp.angle;
  }
  for (let i = 0; i < cityResources.beacons.length; i++) {
    const b = cityResources.beacons[i];
    const pulse = 0.45 + 0.55 * Math.sin(elapsed * 2.4 + b.phase);
    b.mat.color.setHSL(0.52, 0.9, 0.35 + pulse * 0.35);
  }

  // Smooth Camera Glide
  if (camTransition) {
    camera.position.lerp(camTransition.endCam, 1 - Math.exp(-4.5 * dt));
    controls.target.lerp(camTransition.endTarget, 1 - Math.exp(-5.0 * dt));
    if (
      camera.position.distanceTo(camTransition.endCam) < 0.06 &&
      controls.target.distanceTo(camTransition.endTarget) < 0.06
    ) {
      camTransition = null;
    }
  }

  // Avatar State Machine
  if (avatarMotion.mode === "walking") {
    const toTarget = avatarMotion.targetPos.clone().sub(avatar.root.position);
    toTarget.y = 0;
    const dist = toTarget.length();
    const step = avatarMotion.walkSpeed * dt;

    if (dist <= step + 0.08) {
      avatar.root.position.copy(avatarMotion.targetPos);
      avatarMotion.mode = "presenting";
      avatarMotion.presentTimer = 0;
      if (avatarMotion.onArrive) {
        const cb = avatarMotion.onArrive;
        avatarMotion.onArrive = null;
        cb();
      }
    } else {
      toTarget.normalize();
      avatar.root.position.addScaledVector(toTarget, step);
      const desiredYaw = Math.atan2(toTarget.x, toTarget.z);
      avatar.root.rotation.y += shortestAngleDiff(avatar.root.rotation.y, desiredYaw) * Math.min(1, 10 * dt);

      // Natural walking cycle
      const swing = Math.sin(elapsed * 11) * 0.58;
      avatar.leftLeg.rotation.x = swing;
      avatar.rightLeg.rotation.x = -swing;
      avatar.leftArm.rotation.x = -swing * 0.75;
      avatar.rightArm.rotation.x = swing * 0.75;
      avatar.rightArm.rotation.z = 0;
      avatar.bodyGroup.position.y = Math.abs(Math.cos(elapsed * 11)) * 0.055;
      avatar.footRing.material.color.setHex(0x34d399);
    }
  } else if (avatarMotion.mode === "presenting") {
    avatarMotion.presentTimer += dt;
    // Turn smoothly to face viewer/camera
    const dx = avatarMotion.lookAtPos.x - avatar.root.position.x;
    const dz = avatarMotion.lookAtPos.z - avatar.root.position.z;
    const desiredYaw = Math.atan2(dx, dz);
    avatar.root.rotation.y += shortestAngleDiff(avatar.root.rotation.y, desiredYaw) * Math.min(1, 6 * dt);

    // Return legs to rest
    avatar.leftLeg.rotation.x *= 0.85;
    avatar.rightLeg.rotation.x *= 0.85;
    avatar.bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.015;

    // Friendly presenting gesture with right arm
    const gesture = -0.75 + Math.sin(elapsed * 3.2) * 0.14;
    avatar.rightArm.rotation.x += (gesture - avatar.rightArm.rotation.x) * 0.12;
    avatar.rightArm.rotation.z += (0.28 - avatar.rightArm.rotation.z) * 0.12;
    avatar.leftArm.rotation.x *= 0.88;
    avatar.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.12;
    avatar.footRing.material.color.setHex(0x22d3ee);
  } else {
    // Idle breathing + gentle head scan
    avatar.leftLeg.rotation.x *= 0.85;
    avatar.rightLeg.rotation.x *= 0.85;
    avatar.leftArm.rotation.x *= 0.88;
    avatar.rightArm.rotation.x *= 0.88;
    avatar.rightArm.rotation.z *= 0.88;
    avatar.bodyGroup.position.y = Math.sin(elapsed * 2.0) * 0.018;
    avatar.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.18;
  }

  // Subtle foot ring pulse
  const ringScale = 1 + Math.sin(elapsed * 3.2) * 0.06;
  avatar.footRing.scale.set(ringScale, ringScale, 1);

  controls.update();
  renderer.render(scene, camera);
  updateSpeechBubblePosition();
}

/* ==========================================================================
   Init & Dismiss Loading Screen
   ========================================================================== */
applyTheme3d(state.theme);
applyLanguage3d(state.lang);
appendChatMessage("bot", UI_TEXT[state.lang].welcomeChat);
showSpeech(UI_TEXT[state.lang].welcomeSpeech);

animate();

setTimeout(() => {
  $("#loadingOverlay")?.classList.add("done");
}, 260);
