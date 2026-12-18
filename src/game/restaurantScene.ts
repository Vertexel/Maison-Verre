import * as THREE from 'three';
import { buildCharacter, CharacterRig } from './characters';
import {
  createDigitalScreenMaterial,
  createOvenCoilMaterial,
  createProceduralFlameMaterial,
  createShaderLabMaterial,
  GlobalShaderUniforms,
} from './shaders';
import { KitchenTextureLibrary } from './textures';
import { STATIONS, StationId } from './types';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface SteamParticle {
  mesh: THREE.Mesh;
  velY: number;
  life: number;
  maxLife: number;
  origin: THREE.Vector3;
}

export interface RestaurantWorld {
  root: THREE.Group;
  colliders: ColliderBox[];
  stationRings: Record<StationId, THREE.Mesh>;
  ovenScreenMat1: THREE.ShaderMaterial;
  ovenScreenMat2: THREE.ShaderMaterial;
  fryerScreenMat1: THREE.ShaderMaterial;
  fryerScreenMat2: THREE.ShaderMaterial;
  rangeScreenMat: THREE.ShaderMaterial;
  ovenCoilMat: THREE.ShaderMaterial;
  flameMats: THREE.ShaderMaterial[];
  pointLights: THREE.PointLight[];
  sousChefs: CharacterRig[];
  waiters: CharacterRig[];
  diners: CharacterRig[];
  steamParticles: SteamParticle[];
  copperPans: THREE.Group[];
  candleFlames: THREE.Mesh[];
  interactiveMeshes: THREE.Object3D[];
}

export function buildRestaurantWorld(
  globals: GlobalShaderUniforms,
  textures: KitchenTextureLibrary
): RestaurantWorld {
  const root = new THREE.Group();
  const colliders: ColliderBox[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];
  const flameMats: THREE.ShaderMaterial[] = [];
  const copperPans: THREE.Group[] = [];
  const candleFlames: THREE.Mesh[] = [];
  const pointLights: THREE.PointLight[] = [];

  const addCollider = (cx: number, cz: number, w: number, d: number, pad = 0.45) => {
    colliders.push({
      minX: cx - w / 2 - pad,
      maxX: cx + w / 2 + pad,
      minZ: cz - d / 2 - pad,
      maxZ: cz + d / 2 + pad,
    });
  };

  // --- Shared ShaderLab Materials (Diffusion, Blinn Specular, Metalness, TEV, Minnaert) ---
  const kitchenFloorMat = createShaderLabMaterial(globals, {
    maps: textures.kitchenTile,
    color: 0xffffff,
    shininess: 64,
    metalness: 0.14,
    minnaertK: 1.38,
    aoIntensity: 0.72,
    uvScale: [1, 1],
  });
  const diningFloorMat = createShaderLabMaterial(globals, {
    maps: textures.parquet,
    color: 0xffffff,
    shininess: 52,
    metalness: 0.05,
    minnaertK: 1.48,
    aoIntensity: 0.65,
    uvScale: [1, 1],
  });
  const courtyardMat = createShaderLabMaterial(globals, {
    color: 0x262e29,
    shininess: 18,
    metalness: 0.02,
    minnaertK: 1.8,
  });
  const marbleMat = createShaderLabMaterial(globals, {
    maps: textures.marble,
    color: 0xffffff,
    shininess: 92,
    metalness: 0.06,
    minnaertK: 1.25,
    aoIntensity: 0.52,
  });
  const stainlessMat = createShaderLabMaterial(globals, {
    maps: textures.stainless,
    color: 0xe6ecf0,
    shininess: 108,
    metalness: 0.94,
    minnaertK: 1.12,
    aoIntensity: 0.48,
  });
  const darkCabinetMat = createShaderLabMaterial(globals, {
    color: 0x1d2326,
    shininess: 32,
    metalness: 0.18,
    minnaertK: 1.68,
    aoIntensity: 0.75,
  });
  const copperMat = createShaderLabMaterial(globals, {
    maps: textures.copper,
    color: 0xf4ae82,
    shininess: 112,
    metalness: 0.95,
    minnaertK: 1.08,
  });
  const brassMat = createShaderLabMaterial(globals, {
    maps: textures.brass,
    color: 0xeec982,
    shininess: 104,
    metalness: 0.94,
    minnaertK: 1.1,
  });
  const castIronMat = createShaderLabMaterial(globals, {
    maps: textures.castIron,
    color: 0x3b3e42,
    shininess: 34,
    metalness: 0.62,
    minnaertK: 1.92,
    aoIntensity: 0.85,
  });
  const wallTileMat = createShaderLabMaterial(globals, {
    maps: textures.wallTile,
    color: 0xffffff,
    shininess: 76,
    metalness: 0.08,
    minnaertK: 1.35,
    aoIntensity: 0.7,
  });
  const plasterWallMat = createShaderLabMaterial(globals, {
    color: 0x26292d,
    shininess: 16,
    metalness: 0.02,
    minnaertK: 1.85,
    aoIntensity: 0.75,
  });
  const woodWalnutMat = createShaderLabMaterial(globals, {
    maps: textures.butcherBlock,
    color: 0xffffff,
    shininess: 38,
    metalness: 0.04,
    minnaertK: 1.56,
  });
  const velvetChairMat = createShaderLabMaterial(globals, {
    color: 0x2a3b36,
    shininess: 12,
    metalness: 0.02,
    minnaertK: 2.05, // strong velvet Minnaert limb-darkening!
  });
  const linenMat = createShaderLabMaterial(globals, {
    maps: textures.linen,
    color: 0xf4eee2,
    shininess: 14,
    metalness: 0.01,
    minnaertK: 1.8,
  });
  const wineWoodMat = createShaderLabMaterial(globals, {
    color: 0x2f1e15,
    shininess: 30,
    metalness: 0.05,
    minnaertK: 1.68,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfe4f2,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.1,
    depthWrite: false,
  });

  // =========================================================================
  // 1. TRUE 56 METRE × 56 METRE ARCHITECTURAL FLOOR PLAN (-28..+28 on X & Z)
  // =========================================================================
  // Base subfloor
  const subFloor = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), courtyardMat);
  subFloor.rotation.x = -Math.PI / 2;
  subFloor.position.y = -0.02;
  root.add(subFloor);

  // Show Kitchen slate tile floor (center/north: 36m × 22m)
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 22), kitchenFloorMat);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0.0, -13);
  kitchenFloor.receiveShadow = true;
  root.add(kitchenFloor);

  // Grand Dining Room oak parquet floor (full 56m × 28m south wing)
  const diningFloor = new THREE.Mesh(new THREE.PlaneGeometry(56, 28), diningFloorMat);
  diningFloor.rotation.x = -Math.PI / 2;
  diningFloor.position.set(0, 0.004, 12);
  diningFloor.receiveShadow = true;
  root.add(diningFloor);

  // Brass threshold inlay dividing kitchen & dining room
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(36, 0.025, 0.24), brassMat);
  threshold.position.set(0, 0.01, -2.0);
  root.add(threshold);

  // Subtle metre-grid perimeter curb (56m × 56m outer boundary walls)
  const wallH = 6.2;
  const wallThick = 0.6;
  // North kitchen backsplash wall
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(56, wallH, wallThick), wallTileMat);
  northWall.position.set(0, wallH / 2, -24.2);
  root.add(northWall);
  // West perimeter wall
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, 56), plasterWallMat);
  westWall.position.set(-28.0, wallH / 2, 0);
  root.add(westWall);
  // East perimeter wall
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallH, 56), plasterWallMat);
  eastWall.position.set(28.0, wallH / 2, 0);
  root.add(eastWall);
  // South grand twilight window wall (mullions + warm evening cityscape backing)
  const southLowWall = new THREE.Mesh(new THREE.BoxGeometry(56, 1.3, wallThick), plasterWallMat);
  southLowWall.position.set(0, 0.65, 26.2);
  root.add(southLowWall);
  for (let wx = -24; wx <= 24; wx += 8) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, wallH, 0.7), brassMat);
    pillar.position.set(wx, wallH / 2, 26.15);
    root.add(pillar);
  }
  const southGlass = new THREE.Mesh(new THREE.PlaneGeometry(54, wallH - 1.3), glassMat);
  southGlass.position.set(0, 1.3 + (wallH - 1.3) / 2, 26.15);
  southGlass.rotation.y = Math.PI;
  root.add(southGlass);

  // Exterior twilight balcony & distant city light strip beyond south window
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(56, 0.2, 4), courtyardMat);
  balcony.position.set(0, -0.05, 28.4);
  root.add(balcony);

  // Kitchen side wing dividers (separating pantry/courtyard wings while staying open to walk around)
  const westWingWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, wallH, 16), wallTileMat);
  westWingWall.position.set(-18, wallH / 2, -16);
  root.add(westWingWall);
  const eastWingWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, wallH, 16), wallTileMat);
  eastWingWall.position.set(18, wallH / 2, -16);
  root.add(eastWingWall);

  // Overhead brass architectural crown trim along kitchen wall
  const crown = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 0.24), brassMat);
  crown.position.set(0, 4.9, -23.8);
  root.add(crown);

  // =========================================================================
  // 2. GRAND SHOW KITCHEN STATIONS (Composite multi-part PBR + ShaderLab)
  // =========================================================================
  const makeStationRing = (id: StationId, colorHex: number): THREE.Mesh => {
    const info = STATIONS[id];
    const ringGeo = new THREE.RingGeometry(0.95, 1.18, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(info.x, 0.03, info.z);
    ring.userData.stationId = id;
    root.add(ring);
    return ring;
  };

  const stationRings: Record<StationId, THREE.Mesh> = {
    pantry: makeStationRing('pantry', 0x7cb9ff),
    prep: makeStationRing('prep', 0xd8a85c),
    range: makeStationRing('range', 0xff7e3b),
    oven: makeStationRing('oven', 0xff9d42),
    fryer: makeStationRing('fryer', 0xffcb57),
    plating: makeStationRing('plating', 0x8cd18e),
    pass: makeStationRing('pass', 0xf0c975),
  };

  const tagInteractive = (obj: THREE.Object3D, id: StationId) => {
    obj.traverse((child) => {
      child.userData.stationId = id;
    });
    interactiveMeshes.push(obj);
  };

  // --- STATION A: Walk-In Glass Cold Pantry (X: -12, Z: -17.5) ---
  const pantryGroup = new THREE.Group();
  const pantryBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 4.6), stainlessMat);
  pantryBase.position.set(-12.2, 1.9, -18.2);
  pantryGroup.add(pantryBase);
  // Illuminated glass cold showcase doors
  const pantryInterior = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 2.9, 0.4),
    createShaderLabMaterial(globals, {
      color: 0xdbeeff,
      emissionColor: 0x6ea8e6,
      emissionIntensity: 0.55,
    })
  );
  pantryInterior.position.set(-12.2, 1.95, -15.88);
  pantryGroup.add(pantryInterior);
  for (let i = -2; i <= 2; i += 2) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.2), stainlessMat);
    mullion.position.set(-12.2 + i, 1.85, -15.72);
    pantryGroup.add(mullion);
  }
  // Cold produce crates on pantry counter
  const produceCounter = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.96, 1.4), marbleMat);
  produceCounter.position.set(-11.2, 0.48, -14.8);
  pantryGroup.add(produceCounter);
  const crateColors = [0x4c8a3e, 0xc9422b, 0xe8b848, 0x8a3a52];
  for (let i = 0; i < 4; i++) {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.26, 0.72),
      createShaderLabMaterial(globals, { color: crateColors[i], minnaertK: 1.65 })
    );
    crate.position.set(-12.9 + i * 1.15, 1.09, -14.8);
    pantryGroup.add(crate);
  }
  tagInteractive(pantryGroup, 'pantry');
  root.add(pantryGroup);
  addCollider(-12.2, -17.5, 6.8, 5.2, 0.35);

  // --- STATION B: Walnut Prep Butcher Block Island (X: -5.2, Z: -11.5) ---
  const prepGroup = new THREE.Group();
  const prepBody = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.92, 1.9), darkCabinetMat);
  prepBody.position.set(-5.2, 0.46, -12.0);
  const prepTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.1), woodWalnutMat);
  prepTop.position.set(-5.2, 0.99, -12.0);
  prepGroup.add(prepBody, prepTop);
  // 2 cutting boards + chef knives + fresh herb bowls
  for (const bx of [-6.4, -4.0]) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.78), woodWalnutMat);
    board.position.set(bx, 1.09, -12.0);
    prepGroup.add(board);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.075), stainlessMat);
    blade.position.set(bx + 0.15, 1.13, -12.15);
    blade.rotation.y = 0.32;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.04), castIronMat);
    handle.position.set(bx - 0.12, 1.13, -12.06);
    handle.rotation.y = 0.32;
    prepGroup.add(blade, handle);
  }
  const herbBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.14, 16), marbleMat);
  herbBowl.position.set(-5.2, 1.13, -12.1);
  const herbs = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    createShaderLabMaterial(globals, { color: 0x4b8a38, minnaertK: 1.85 })
  );
  herbs.scale.set(1, 0.55, 1);
  herbs.position.set(-5.2, 1.2, -12.1);
  prepGroup.add(herbBowl, herbs);
  tagInteractive(prepGroup, 'prep');
  root.add(prepGroup);
  addCollider(-5.2, -12.0, 5.6, 2.1, 0.35);

  // --- STATION C: Six-Burner French Range & Sauté Line (X: 0, Z: -19.2) ---
  const rangeGroup = new THREE.Group();
  const rangeBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.98, 2.0), darkCabinetMat);
  rangeBody.position.set(0, 0.49, -19.4);
  const rangeTop = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.12, 2.15), stainlessMat);
  rangeTop.position.set(0, 1.02, -19.4);
  const brassRail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 6.8, 12), brassMat);
  brassRail.rotation.z = Math.PI / 2;
  brassRail.position.set(0, 0.96, -18.22);
  rangeGroup.add(rangeBody, rangeTop, brassRail);

  // 6 Cast-Iron Grates + Procedural Gas Flame Rings + Copper Sauté Pans
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const gx = -2.0 + col * 2.0;
      const gz = -18.95 - row * 0.88;
      const grate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.68), castIronMat);
      grate.position.set(gx, 1.11, gz);
      rangeGroup.add(grate);

      const fMat = createProceduralFlameMaterial(globals);
      flameMats.push(fMat);
      const flame = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), fMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(gx, 1.155, gz);
      rangeGroup.add(flame);

      // Sauté pan sitting on select burners
      if ((row === 0 && col < 2) || (row === 1 && col === 2)) {
        const pan = new THREE.Group();
        const panBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.12, 20), copperMat);
        const panHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.42, 8), brassMat);
        panHandle.rotation.x = Math.PI / 2.2;
        panHandle.position.set(0, 0.05, 0.44);
        pan.add(panBody, panHandle);
        pan.position.set(gx, 1.2, gz);
        rangeGroup.add(pan);
      }
    }
  }
  // Overhead Stainless Exhaust Hood + Range Power ShaderLab Digital Screen
  const hood = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.35, 2.5), stainlessMat);
  hood.position.set(0, 3.85, -19.5);
  const hoodBrass = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.14, 2.6), brassMat);
  hoodBrass.position.set(0, 3.16, -19.5);
  rangeGroup.add(hood, hoodBrass);

  const rangeScreenMat = createDigitalScreenMaterial(globals, 0xff9248, 7, 'level');
  const rangeScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.42), rangeScreenMat);
  rangeScreen.position.set(0, 3.45, -18.22);
  rangeGroup.add(rangeScreen);

  tagInteractive(rangeGroup, 'range');
  root.add(rangeGroup);
  addCollider(0, -19.4, 7.0, 2.2, 0.35);

  // --- STATION D: Dual Deck Convection Ovens with Live ShaderLab Screens (X: 6.8, Z: -19.2) ---
  const ovenGroup = new THREE.Group();
  const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.95, 2.1), stainlessMat);
  ovenBody.position.set(6.8, 1.475, -19.4);
  ovenGroup.add(ovenBody);

  const ovenCoilMat = createOvenCoilMaterial(globals);
  for (const dy of [0.92, 2.02]) {
    // Glowing interior cavity visible through dark glass door
    const cavity = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), ovenCoilMat);
    cavity.position.set(6.4, dy, -18.32);
    ovenGroup.add(cavity);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.86, 0.08), castIronMat);
    doorFrame.position.set(6.4, dy, -18.34);
    doorFrame.visible = false;
    ovenGroup.add(doorFrame);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.2, 10), brassMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(6.4, dy + 0.42, -18.18);
    ovenGroup.add(handle);
  }

  // Two crisp ShaderLab 7-Segment LED Oven Temperature Screens!
  const ovenScreenMat1 = createDigitalScreenMaterial(globals, 0xff7722, 215, 'temp');
  const ovenScreen1 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.44), ovenScreenMat1);
  ovenScreen1.position.set(8.35, 2.08, -18.33);
  const ovenScreenMat2 = createDigitalScreenMaterial(globals, 0xffaa33, 185, 'temp');
  const ovenScreen2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.44), ovenScreenMat2);
  ovenScreen2.position.set(8.35, 0.98, -18.33);
  ovenGroup.add(ovenScreen1, ovenScreen2);

  tagInteractive(ovenGroup, 'oven');
  root.add(ovenGroup);
  addCollider(6.8, -19.4, 4.4, 2.2, 0.35);

  // --- STATION E: Twin Commercial Deep Fryers with Live Timer Screens (X: 13.6, Z: -13.0) ---
  const fryerGroup = new THREE.Group();
  const fryerBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 4.2), stainlessMat);
  fryerBody.position.set(13.6, 0.525, -13.0);
  const fryerBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.15, 4.2), stainlessMat);
  fryerBack.position.set(14.45, 1.075, -13.0);
  fryerGroup.add(fryerBody, fryerBack);

  const oilMat = createShaderLabMaterial(globals, {
    color: 0xd99e26,
    shininess: 120,
    metalness: 0.25,
    emissionColor: 0xffaa22,
    emissionIntensity: 0.28,
  });
  for (const fz of [-13.95, -12.05]) {
    const vat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.25), oilMat);
    vat.position.set(13.3, 1.06, fz);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.92), brassMat);
    basket.position.set(13.3, 1.15, fz);
    fryerGroup.add(vat, basket);
  }

  // Two crisp ShaderLab 7-Segment LED Fryer Countdown Timer Screens!
  const fryerScreenMat1 = createDigitalScreenMaterial(globals, 0x38e58d, 95, 'timer');
  const fryerScreen1 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), fryerScreenMat1);
  fryerScreen1.rotation.y = -Math.PI / 2;
  fryerScreen1.position.set(14.21, 1.78, -13.95);
  const fryerScreenMat2 = createDigitalScreenMaterial(globals, 0xffb338, 42, 'timer');
  const fryerScreen2 = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), fryerScreenMat2);
  fryerScreen2.rotation.y = -Math.PI / 2;
  fryerScreen2.position.set(14.21, 1.78, -12.05);
  fryerGroup.add(fryerScreen1, fryerScreen2);

  tagInteractive(fryerGroup, 'fryer');
  root.add(fryerGroup);
  addCollider(13.6, -13.0, 2.2, 4.2, 0.35);

  // --- STATION F: Marble Plating & Garnish Line (X: 4.5, Z: -11.5) ---
  const platingGroup = new THREE.Group();
  const plateBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.92, 1.9), darkCabinetMat);
  plateBody.position.set(4.5, 0.46, -12.0);
  const plateTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 2.1), marbleMat);
  plateTop.position.set(4.5, 0.99, -12.0);
  platingGroup.add(plateBody, plateTop);
  // Stacks of porcelain dining plates
  const porcelainMat = createShaderLabMaterial(globals, {
    color: 0xf4f0e8,
    shininess: 92,
    metalness: 0.04,
    minnaertK: 1.32,
  });
  for (let s = 0; s < 3; s++) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.32, 24), porcelainMat);
    stack.position.set(2.9 + s * 0.82, 1.22, -12.0);
    platingGroup.add(stack);
  }
  tagInteractive(platingGroup, 'plating');
  root.add(platingGroup);
  addCollider(4.5, -12.0, 5.4, 2.1, 0.35);

  // --- STATION G: Grand Central Marble & Brass Pass Island + Service Bell (X: 0, Z: -3.6) ---
  const passGroup = new THREE.Group();
  const passBase = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.98, 2.1), darkCabinetMat);
  passBase.position.set(0, 0.49, -3.6);
  const passTop = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.16, 2.4), marbleMat);
  passTop.position.set(0, 1.06, -3.6);
  const passTrim = new THREE.Mesh(new THREE.BoxGeometry(11.25, 0.09, 2.45), brassMat);
  passTrim.position.set(0, 0.95, -3.6);
  passGroup.add(passBase, passTop, passTrim);

  // Overhead Brass Heat-Lamp Gantry + Procedural Emission Bulbs
  const lampPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 12);
  for (const px of [-4.6, 4.6]) {
    const post = new THREE.Mesh(lampPostGeo, brassMat);
    post.position.set(px, 2.34, -3.6);
    passGroup.add(post);
  }
  const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 0.36), brassMat);
  gantryBar.position.set(0, 3.52, -3.6);
  passGroup.add(gantryBar);

  const heatBulbMat = createShaderLabMaterial(globals, {
    color: 0xffd088,
    emissionColor: 0xff9d3b,
    emissionIntensity: 1.65,
  });
  for (let hx = -3.6; hx <= 3.6; hx += 1.8) {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.32, 16), copperMat);
    shade.position.set(hx, 3.24, -3.6);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), heatBulbMat);
    bulb.position.set(hx, 3.1, -3.6);
    passGroup.add(shade, bulb);
  }

  // Classic brass service bell on pass
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 16), castIronMat);
  bellBase.position.set(0.0, 1.16, -3.45);
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    brassMat
  );
  bellDome.position.set(0.0, 1.18, -3.45);
  passGroup.add(bellBase, bellDome);

  tagInteractive(passGroup, 'pass');
  root.add(passGroup);
  addCollider(0, -3.6, 11.2, 2.4, 0.35);

  // Hanging Brass Pot Rack over center kitchen with 12 hammered copper pans!
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.1, 1.6), brassMat);
  rackFrame.position.set(0, 4.35, -12.0);
  root.add(rackFrame);
  for (let i = 0; i < 8; i++) {
    const panGrp = new THREE.Group();
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.1, 18), copperMat);
    pan.rotation.x = Math.PI / 2;
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), brassMat);
    hook.position.y = 0.28;
    panGrp.add(pan, hook);
    panGrp.position.set(-4.2 + i * 1.2, 3.92, -12.0 + (i % 2 === 0 ? 0.55 : -0.55));
    copperPans.push(panGrp);
    root.add(panGrp);
  }

  // =========================================================================
  // 3. GRAND 56m DINING ROOM (16 Candlelit Tables, Wine Vault, Chandeliers)
  // =========================================================================
  const tablePositions: [number, number][] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const tx = -18 + col * 9;
      const tz = 4.2 + row * 7.2;
      if (row === 0 && col === 2) continue; // open grand center aisle from pass
      tablePositions.push([tx, tz]);
    }
  }
  const diners: CharacterRig[] = [];
  const attireColors = [0x1e2430, 0x3b222a, 0x223028, 0x2f2820, 0x383242];
  const skinTones = [0xe8c4a8, 0xc99672, 0x8f5f42, 0xf2d4bc, 0xa87654];

  const candleGlowMat = createShaderLabMaterial(globals, {
    color: 0xffd670,
    emissionColor: 0xff9d2e,
    emissionIntensity: 2.1,
  });

  tablePositions.forEach(([tx, tz], idx) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 0.78, 12), brassMat);
    ped.position.y = 0.39;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.18, 0.42, 24), linenMat);
    top.position.y = 0.74;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.04, 24), linenMat);
    rim.position.y = 0.94;
    tGroup.add(ped, top, rim);

    // Table candle
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 10), brassMat);
    holder.position.y = 1.02;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), candleGlowMat);
    flame.position.y = 1.14;
    candleFlames.push(flame);
    tGroup.add(holder, flame);

    // Velvet chairs (Minnaert limb darkening shines on these!)
    for (const side of [-1, 1]) {
      const chair = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.56), velvetChairMat);
      seat.position.y = 0.48;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.09), velvetChairMat);
      back.position.set(0, 0.82, -0.25);
      chair.add(seat, back);
      for (const lx of [-0.22, 0.22]) {
        for (const lz of [-0.22, 0.22]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.46, 6), brassMat);
          leg.position.set(lx, 0.23, lz);
          chair.add(leg);
        }
      }
      chair.position.set(side * 1.45, 0, 0);
      chair.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      tGroup.add(chair);

      // Populate seated fine-dining guests (with SSS skin!)
      if (idx % 2 === 0 || side === -1) {
        const guest = buildCharacter(globals, textures, {
          skinHex: skinTones[(idx + (side > 0 ? 1 : 0)) % skinTones.length],
          jacketHex: attireColors[(idx + (side > 0 ? 2 : 0)) % attireColors.length],
          apronHex: 0x222222,
          trousersHex: 0x161618,
          accentHex: 0xb88f4c,
          hasToque: false,
          hasClothApron: false,
          isSeated: true,
          scale: 0.94,
        });
        guest.group.position.set(side * 1.45, 0, 0);
        guest.group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        diners.push(guest);
        tGroup.add(guest.group);
      }
    }

    root.add(tGroup);
    addCollider(tx, tz, 2.5, 1.8, 0.25);
  });

  // Grand Sommelier Wine Vault Wall (West wall of dining room)
  const wineVault = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.2, 20.0), wineWoodMat);
  wineVault.position.set(-26.8, 2.6, 11.5);
  root.add(wineVault);
  const bottleMat = createShaderLabMaterial(globals, {
    color: 0x1c3a22,
    shininess: 110,
    metalness: 0.25,
  });
  for (let row = 0; row < 5; row++) {
    for (let z = 3.0; z <= 20.0; z += 1.7) {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 8), bottleMat);
      bottle.rotation.z = Math.PI / 2;
      bottle.position.set(-26.15, 0.95 + row * 0.85, z);
      root.add(bottle);
    }
  }

  // Grand Brass Ring Chandeliers over dining room
  for (const cx of [-11, 0, 11]) {
    const chan = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.08, 12, 36), brassMat);
    ring.rotation.x = Math.PI / 2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), brassMat);
    stem.position.y = 1.2;
    chan.add(ring, stem);
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), heatBulbMat);
      bulb.position.set(Math.cos(ang) * 2.1, 0.12, Math.sin(ang) * 2.1);
      chan.add(bulb);
    }
    chan.position.set(cx, 5.2, 10.5);
    root.add(chan);
  }

  // Potted architectural olive planters flanking grand dining room & courtyard
  const leafMat = createShaderLabMaterial(globals, {
    color: 0x45633f,
    shininess: 16,
    metalness: 0.02,
    minnaertK: 1.78,
  });
  for (const [px, pz] of [[-22, 1], [22, 1], [-22, 22], [22, 22]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 0.95, 14), castIronMat);
    pot.position.set(px, 0.475, pz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.8, 8), wineWoodMat);
    trunk.position.set(px, 1.65, pz);
    const crown1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), leafMat);
    crown1.position.set(px, 2.7, pz);
    const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), leafMat);
    crown2.position.set(px + 0.5, 2.4, pz - 0.3);
    root.add(pot, trunk, crown1, crown2);
    addCollider(px, pz, 1.2, 1.2, 0.2);
  }

  // =========================================================================
  // 4. REAL-TIME POINT LIGHTING RIG
  // =========================================================================
  const ptDefs: [number, number, number, number, number, number][] = [
    [0, 4.1, -3.6, 0xffb86b, 18, 22],    // Pass heat lamps
    [0, 3.0, -18.5, 0xff944d, 16, 18],   // Range hood
    [6.8, 2.4, -17.2, 0xff7b33, 14, 15], // Oven amber glow
    [-11.2, 3.2, -14.2, 0x8cc2ff, 12, 16],// Walk-in cool LED
    [12.5, 2.9, -13.0, 0xffd07a, 10, 14],// Fryer halogen
    [0, 5.2, 10.5, 0xffd9a0, 26, 36],    // Center chandelier
    [-11, 5.2, 10.5, 0xffcfa0, 18, 28],  // West chandelier
    [11, 5.2, 10.5, 0xffcfa0, 18, 28],   // East chandelier
  ];
  for (const [x, y, z, col, intensity, dist] of ptDefs) {
    const pl = new THREE.PointLight(col, intensity, dist, 1.6);
    pl.position.set(x, y, z);
    pointLights.push(pl);
    root.add(pl);
  }

  // =========================================================================
  // 5. ANIMATED KITCHEN STAFF (Sous Chefs + Dining Waiters with Cloth + SSS)
  // =========================================================================
  const sousChefs: CharacterRig[] = [];
  const sousConfigs: [number, number, number, number][] = [
    [-2.4, -17.4, 0, 0xd8a85c],
    [-8.0, -12.0, Math.PI * 0.4, 0x3b6e4c],
    [7.2, -12.0, -Math.PI * 0.4, 0x8a3a2a],
  ];
  sousConfigs.forEach(([sx, sz, rot, accent], i) => {
    const sc = buildCharacter(globals, textures, {
      skinHex: skinTones[(i + 1) % skinTones.length],
      jacketHex: 0xf0ece4,
      apronHex: 0x24282c,
      trousersHex: 0x1a1c20,
      accentHex: accent,
      hasToque: true,
      hasClothApron: true,
    });
    sc.group.position.set(sx, 0, sz);
    sc.group.rotation.y = rot;
    sousChefs.push(sc);
    root.add(sc.group);
  });

  const waiters: CharacterRig[] = [];
  for (let i = 0; i < 2; i++) {
    const w = buildCharacter(globals, textures, {
      skinHex: skinTones[(i + 3) % skinTones.length],
      jacketHex: 0x1a1d22,
      apronHex: 0xf2ede4,
      trousersHex: 0x121417,
      accentHex: 0xc99c54,
      hasToque: false,
      hasClothApron: true,
    });
    w.carriedPlate.visible = true;
    w.carriedCloche.visible = true;
    w.group.position.set(i === 0 ? -5.0 : 5.0, 0, 2.5 + i * 6.0);
    waiters.push(w);
    root.add(w.group);
  }

  // =========================================================================
  // 6. PROCEDURAL STEAM PARTICLES (Above range & fryer)
  // =========================================================================
  const steamGeo = new THREE.SphereGeometry(0.18, 8, 8);
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xf2ede4,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const steamParticles: SteamParticle[] = [];
  const steamOrigins = [
    new THREE.Vector3(-2.0, 1.35, -18.9),
    new THREE.Vector3(0.0, 1.35, -18.9),
    new THREE.Vector3(2.0, 1.35, -19.8),
    new THREE.Vector3(13.3, 1.25, -13.9),
  ];
  for (let i = 0; i < 18; i++) {
    const origin = steamOrigins[i % steamOrigins.length];
    const m = new THREE.Mesh(steamGeo, steamMat.clone());
    m.position.copy(origin);
    root.add(m);
    steamParticles.push({
      mesh: m,
      velY: 0.65 + Math.random() * 0.65,
      life: Math.random() * 2.2,
      maxLife: 2.2 + Math.random() * 0.9,
      origin: origin.clone(),
    });
  }

  return {
    root,
    colliders,
    stationRings,
    ovenScreenMat1,
    ovenScreenMat2,
    fryerScreenMat1,
    fryerScreenMat2,
    rangeScreenMat,
    ovenCoilMat,
    flameMats,
    pointLights,
    sousChefs,
    waiters,
    diners,
    steamParticles,
    copperPans,
    candleFlames,
    interactiveMeshes,
  };
}
