import * as THREE from 'three';
import { ClothSolver } from './clothPhysics';
import { createShaderLabMaterial, createSSSSkinMaterial, GlobalShaderUniforms } from './shaders';
import { KitchenTextureLibrary } from './textures';

export interface CharacterRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  headGroup: THREE.Group;
  apronCloth?: ClothSolver;
  towelCloth?: ClothSolver;
  carrySlot: THREE.Group;
  carriedPlate: THREE.Group;
  carriedFood: THREE.Mesh;
  carriedSauce: THREE.Mesh;
  carriedCloche: THREE.Mesh;
  walkPhase: number;
  baseY: number;
}

export interface CharacterOptions {
  skinHex: number;
  jacketHex: number;
  apronHex: number;
  trousersHex: number;
  accentHex: number;
  hasToque: boolean;
  hasClothApron: boolean;
  isSeated?: boolean;
  scale?: number;
}

export function buildCharacter(
  globals: GlobalShaderUniforms,
  textures: KitchenTextureLibrary,
  opts: CharacterOptions
): CharacterRig {
  const group = new THREE.Group();
  const s = opts.scale ?? 1.0;
  group.scale.setScalar(s);

  const skinMat = createSSSSkinMaterial(globals, opts.skinHex);
  const jacketMat = createShaderLabMaterial(globals, {
    maps: textures.linen,
    color: opts.jacketHex,
    shininess: 18,
    metalness: 0.02,
    minnaertK: 1.75,
    aoIntensity: 0.55,
  });
  const trousersMat = createShaderLabMaterial(globals, {
    color: opts.trousersHex,
    shininess: 14,
    metalness: 0.03,
    minnaertK: 1.85,
    aoIntensity: 0.65,
  });
  const apronMat = createShaderLabMaterial(globals, {
    maps: textures.linen,
    color: opts.apronHex,
    shininess: 16,
    metalness: 0.01,
    minnaertK: 1.9,
    aoIntensity: 0.5,
    side: THREE.DoubleSide,
  });
  const accentMat = createShaderLabMaterial(globals, {
    color: opts.accentHex,
    shininess: 22,
    metalness: 0.05,
    minnaertK: 1.7,
  });
  const shoeMat = createShaderLabMaterial(globals, {
    color: 0x1e1a18,
    shininess: 68,
    metalness: 0.15,
    minnaertK: 1.35,
  });
  const brassMat = createShaderLabMaterial(globals, {
    maps: textures.brass,
    color: 0xe6c17a,
    shininess: 96,
    metalness: 0.92,
    minnaertK: 1.1,
  });
  const hairMat = createShaderLabMaterial(globals, {
    color: 0x261d17,
    shininess: 24,
    metalness: 0.06,
    minnaertK: 1.65,
  });

  // Ground contact shadow
  const shadowGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  const hipY = opts.isSeated ? 0.52 : 0.88;

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, hipY, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, hipY, 0);

  const thighGeo = new THREE.CylinderGeometry(0.095, 0.082, 0.78, 12);
  const shoeGeo = new THREE.BoxGeometry(0.15, 0.1, 0.28);

  const lLegMesh = new THREE.Mesh(thighGeo, trousersMat);
  lLegMesh.position.y = -0.39;
  const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
  lShoe.position.set(0, -0.82, 0.06);
  leftLeg.add(lLegMesh, lShoe);

  const rLegMesh = new THREE.Mesh(thighGeo, trousersMat);
  rLegMesh.position.y = -0.39;
  const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rShoe.position.set(0, -0.82, 0.06);
  rightLeg.add(rLegMesh, rShoe);

  if (opts.isSeated) {
    leftLeg.rotation.x = -Math.PI / 2;
    rightLeg.rotation.x = -Math.PI / 2;
  }
  group.add(leftLeg, rightLeg);

  // Torso (double-breasted fine dining jacket)
  const torsoGeo = new THREE.CylinderGeometry(0.24, 0.21, 0.68, 16);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.set(0, hipY + 0.34, 0);
  torso.scale.set(1.18, 1.0, 0.82);
  group.add(torso);

  // Double-breasted brass buttons
  const btnGeo = new THREE.SphereGeometry(0.018, 8, 8);
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const btn = new THREE.Mesh(btnGeo, brassMat);
      btn.position.set(side * 0.065, hipY + 0.22 + row * 0.14, 0.185);
      group.add(btn);
    }
  }

  // Waist sash / neckerchief collar
  const collarGeo = new THREE.TorusGeometry(0.14, 0.036, 10, 18);
  const collar = new THREE.Mesh(collarGeo, accentMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, hipY + 0.68, 0.02);
  group.add(collar);

  const beltGeo = new THREE.BoxGeometry(0.46, 0.07, 0.35);
  const belt = new THREE.Mesh(beltGeo, apronMat);
  belt.position.set(0, hipY + 0.03, 0.01);
  group.add(belt);

  // Dynamic Verlet Cloth Apron
  let apronCloth: ClothSolver | undefined;
  let towelCloth: ClothSolver | undefined;
  if (opts.hasClothApron && !opts.isSeated) {
    apronCloth = new ClothSolver(0.48, 0.68, 6, 8);
    const apronMesh = new THREE.Mesh(apronCloth.geometry, apronMat);
    apronMesh.position.set(0, hipY + 0.04, 0.175);
    group.add(apronMesh);

    // Side chef towel hanging from waist
    towelCloth = new ClothSolver(0.14, 0.34, 4, 6);
    const towelMesh = new THREE.Mesh(towelCloth.geometry, accentMat);
    towelMesh.position.set(0.24, hipY + 0.03, 0.08);
    towelMesh.rotation.y = Math.PI / 2.2;
    group.add(towelMesh);
  }

  // Arms + SSS Hands
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, hipY + 0.6, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, hipY + 0.6, 0);

  const sleeveGeo = new THREE.CylinderGeometry(0.078, 0.068, 0.54, 12);
  const handGeo = new THREE.SphereGeometry(0.064, 12, 12);

  const lSleeve = new THREE.Mesh(sleeveGeo, jacketMat);
  lSleeve.position.y = -0.27;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.56;
  leftArm.add(lSleeve, lHand);

  const rSleeve = new THREE.Mesh(sleeveGeo, jacketMat);
  rSleeve.position.y = -0.27;
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.56;
  rightArm.add(rSleeve, rHand);

  group.add(leftArm, rightArm);

  // Head with Subsurface Scattering Skin + Ears + Hair + Chef Toque
  const headGroup = new THREE.Group();
  headGroup.position.set(0, hipY + 0.72, 0);

  const neckGeo = new THREE.CylinderGeometry(0.075, 0.082, 0.14, 12);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 0.02;
  headGroup.add(neck);

  const skullGeo = new THREE.SphereGeometry(0.17, 20, 18);
  const skull = new THREE.Mesh(skullGeo, skinMat);
  skull.position.y = 0.2;
  skull.scale.set(0.92, 1.05, 0.96);
  headGroup.add(skull);

  // Ears (prime SSS translucency silhouettes!)
  const earGeo = new THREE.SphereGeometry(0.04, 10, 10);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.158, 0.19, -0.01);
    ear.scale.set(0.5, 1.0, 0.8);
    headGroup.add(ear);
  }

  // Subtle nose & brows
  const noseGeo = new THREE.ConeGeometry(0.028, 0.07, 8);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.19, 0.165);
  headGroup.add(nose);

  const eyeGeo = new THREE.SphereGeometry(0.018, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.056, 0.22, 0.142);
    headGroup.add(eye);
  }

  // Hair cap
  const hairGeo = new THREE.SphereGeometry(0.172, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.set(0, 0.22, -0.012);
  hair.rotation.x = -0.2;
  headGroup.add(hair);

  // Iconic pleated Chef Toque
  if (opts.hasToque) {
    const toqueBandGeo = new THREE.CylinderGeometry(0.17, 0.162, 0.16, 18);
    const toqueBand = new THREE.Mesh(toqueBandGeo, apronMat);
    toqueBand.position.y = 0.36;
    headGroup.add(toqueBand);

    const toquePuffGeo = new THREE.SphereGeometry(0.195, 18, 14);
    const toquePuff = new THREE.Mesh(toquePuffGeo, apronMat);
    toquePuff.position.y = 0.49;
    toquePuff.scale.set(1.06, 0.72, 1.06);
    headGroup.add(toquePuff);
  }

  group.add(headGroup);

  // Carry slot in front of chef for ingredients / sizzling pans / finished plated dish
  const carrySlot = new THREE.Group();
  carrySlot.position.set(0, hipY + 0.32, 0.52);
  group.add(carrySlot);

  const carriedPlate = new THREE.Group();
  carriedPlate.visible = false;

  const plateMat = createShaderLabMaterial(globals, {
    color: 0xf4f0e8,
    shininess: 88,
    metalness: 0.05,
    minnaertK: 1.35,
  });
  const plateBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.04, 24), plateMat);
  carriedPlate.add(plateBase);

  const foodMat = createShaderLabMaterial(globals, {
    color: 0xc96236,
    shininess: 42,
    metalness: 0.04,
    minnaertK: 1.55,
  });
  const carriedFood = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), foodMat);
  carriedFood.scale.set(1.25, 0.55, 1.0);
  carriedFood.position.y = 0.065;
  carriedPlate.add(carriedFood);

  const sauceMat = createShaderLabMaterial(globals, {
    color: 0x4b7834,
    shininess: 72,
    metalness: 0.08,
    minnaertK: 1.25,
  });
  const carriedSauce = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 22), sauceMat);
  carriedSauce.rotation.x = Math.PI / 2;
  carriedSauce.position.y = 0.032;
  carriedPlate.add(carriedSauce);

  // Silver cloche dome (shown for waiters serving dining room)
  const clocheMat = createShaderLabMaterial(globals, {
    maps: textures.stainless,
    color: 0xebeef2,
    shininess: 110,
    metalness: 0.96,
    minnaertK: 1.05,
  });
  const carriedCloche = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    clocheMat
  );
  carriedCloche.position.y = 0.02;
  carriedCloche.visible = false;
  carriedPlate.add(carriedCloche);

  carrySlot.add(carriedPlate);

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    headGroup,
    apronCloth,
    towelCloth,
    carrySlot,
    carriedPlate,
    carriedFood,
    carriedSauce,
    carriedCloche,
    walkPhase: Math.random() * Math.PI * 2,
    baseY: 0,
  };
}

export function animateCharacter(
  rig: CharacterRig,
  dt: number,
  time: number,
  moveSpeed: number,
  localVelX: number,
  localVelZ: number,
  isCarrying: boolean,
  isActionPulse: boolean,
  clothEnabled: boolean
): void {
  const speedRatio = Math.min(1, moveSpeed / 6.5);
  rig.walkPhase += dt * (2.5 + speedRatio * 10.5);

  const legSwing = Math.sin(rig.walkPhase) * 0.62 * speedRatio;
  rig.leftLeg.rotation.x = legSwing;
  rig.rightLeg.rotation.x = -legSwing;

  if (isCarrying) {
    rig.leftArm.rotation.x = -1.05 + Math.sin(time * 5.0) * 0.04;
    rig.rightArm.rotation.x = -1.05 - Math.sin(time * 5.0) * 0.04;
    rig.leftArm.rotation.z = 0.16;
    rig.rightArm.rotation.z = -0.16;
  } else if (isActionPulse) {
    rig.rightArm.rotation.x = -1.1 + Math.sin(time * 22.0) * 0.55;
    rig.leftArm.rotation.x = -0.85;
  } else {
    rig.leftArm.rotation.x = -legSwing * 0.72 + Math.sin(time * 1.6) * 0.04;
    rig.rightArm.rotation.x = legSwing * 0.72 - Math.sin(time * 1.6) * 0.04;
    rig.leftArm.rotation.z = 0.06;
    rig.rightArm.rotation.z = -0.06;
  }

  // Subtle breathing + head bob
  rig.headGroup.rotation.y = Math.sin(time * 1.1 + rig.walkPhase * 0.25) * 0.08 * (1 - speedRatio * 0.5);
  rig.group.position.y = rig.baseY + Math.abs(Math.sin(rig.walkPhase)) * 0.055 * speedRatio;

  if (clothEnabled) {
    rig.apronCloth?.step(dt, time, localVelZ, localVelX, legSwing, 0.22 + speedRatio * 0.35);
    rig.towelCloth?.step(dt, time, localVelZ * 0.8, localVelX * 1.2, legSwing * 0.5, 0.32);
  }
}
