import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { KitchenAudioEngine } from './audio';
import { animateCharacter, buildCharacter, CharacterRig } from './characters';
import { pickRandomRecipe, RECIPES } from './recipes';
import { buildRestaurantWorld, RestaurantWorld } from './restaurantScene';
import { CACAOShader, createGlobalShaderUniforms, GlobalShaderUniforms } from './shaders';
import { createKitchenTextureLibrary, KitchenTextureLibrary } from './textures';
import {
  ActiveOrder,
  Difficulty,
  GamePhase,
  GraphicsSettings,
  HudSnapshot,
  Recipe,
  STATIONS,
  STATION_ORDER,
  StationId,
} from './types';

const _vec3 = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const BEST_CASH_KEY = 'maison_verre_best_cash_v1';

export class RestaurantGameEngine {
  private readonly container: HTMLElement;
  private readonly onSnapshot: (snap: HudSnapshot) => void;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly globals: GlobalShaderUniforms;
  private readonly textures: KitchenTextureLibrary;
  private readonly world: RestaurantWorld;
  private readonly player: CharacterRig;
  private readonly audio: KitchenAudioEngine;
  private composer: EffectComposer | null = null;
  private cacaoPass: ShaderPass | null = null;

  private readonly keys = new Set<string>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();

  private frameId = 0;
  private lastTime = 0;
  private elapsedTime = 0;
  private lastHudPush = 0;
  private disposed = false;

  // Player state
  private playerX = 0;
  private playerZ = -8.2;
  private playerYaw = Math.PI;
  private autoTarget: { x: number; z: number; stationId: StationId } | null = null;
  private camYawOffset = 0;
  private camZoom = 1.0;
  private isDraggingCam = false;
  private lastPointerX = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;

  // Game state
  private phase: GamePhase = 'title';
  private shiftMode: 'shift' | 'endless' = 'shift';
  private shiftTimeLeft = 240; // 4-minute dinner service
  private cash = 0;
  private bestCash = 0;
  private stars = 4.2;
  private servedCount = 0;
  private failedCount = 0;
  private streak = 0;
  private difficultyFilter: 'All' | Difficulty = 'All';
  private activeOrders: ActiveOrder[] = [];
  private selectedOrderId: string | null = null;
  private carriedOrderId: string | null = null;
  private orderSeq = 1;
  private spawnCooldown = 2.5;
  private feedback: { label: string; tone: 'gold' | 'green' | 'red'; until: number } | null = null;
  private lastServedText: string | null = null;
  private actionPulseUntil = 0;
  private ovenDisplayTemp = 205;
  private fryerDisplaySec = 75;
  private burnerPower = 7;

  private graphics: GraphicsSettings = {
    tevEnabled: true,
    tevContrast: 1.12,
    cacaoEnabled: true,
    cacaoStrength: 0.65,
    minnaertStrength: 0.42,
    sssStrength: 0.85,
    pointLightsEnabled: true,
    clothPhysicsEnabled: true,
    audioMuted: false,
    cameraMode: 'chase',
  };

  constructor(container: HTMLElement, onSnapshot: (snap: HudSnapshot) => void) {
    this.container = container;
    this.onSnapshot = onSnapshot;

    try {
      this.bestCash = Number(localStorage.getItem(BEST_CASH_KEY) || '0') || 0;
    } catch {
      this.bestCash = 0;
    }

    // Software WebGL detection (only for rendering cost, never scene content)
    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x13161a);
    this.scene.fog = new THREE.Fog(0x13161a, 28, 72);

    this.camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.2,
      120
    );
    this.camera.position.set(0, 10.5, 4.5);

    // Zero-dependency procedural studio environment reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Base warm/cool rig matching ShaderLab uniforms
    const hemi = new THREE.HemisphereLight(0x88a0c0, 0x3a2a1f, 0.85);
    this.scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.45);
    keyLight.position.set(16, 26, 14);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -26;
      keyLight.shadow.camera.right = 26;
      keyLight.shadow.camera.top = 26;
      keyLight.shadow.camera.bottom = -26;
      keyLight.shadow.bias = -0.0005;
    }
    this.scene.add(keyLight);

    // Shaders, Textures & 56m Restaurant World
    this.globals = createGlobalShaderUniforms();
    this.textures = createKitchenTextureLibrary(this.renderer.capabilities.getMaxAnisotropy());
    this.world = buildRestaurantWorld(this.globals, this.textures);
    this.scene.add(this.world.root);

    // Player Executive Chef (SSS skin + animated Verlet cloth apron & towel)
    this.player = buildCharacter(this.globals, this.textures, {
      skinHex: 0xe6bf9f,
      jacketHex: 0xf7f3eb,
      apronHex: 0x1d2326,
      trousersHex: 0x15171a,
      accentHex: 0xc99c54,
      hasToque: true,
      hasClothApron: true,
      scale: 1.06,
    });
    this.player.group.position.set(this.playerX, 0, this.playerZ);
    this.player.group.rotation.y = this.playerYaw;
    this.scene.add(this.player.group);

    // CACAO Screen-Space Ambient Occlusion post-pass on real GPUs
    if (!this.isSoftwareGl) {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.cacaoPass = new ShaderPass(CACAOShader);
      this.cacaoPass.uniforms.uResolution.value.set(w, h);
      this.cacaoPass.uniforms.uStrength.value = this.graphics.cacaoStrength;
      this.composer.addPass(this.cacaoPass);
    }

    this.audio = new KitchenAudioEngine();

    // Seed initial preview orders so kitchen feels alive even on title screen
    this.spawnOrder();
    this.spawnOrder();
    this.selectedOrderId = this.activeOrders[0]?.orderId ?? null;

    this.bindEvents();
    this.applyGraphicsUniforms();
    this.pushSnapshot(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTime = performance.now();
    this.scheduleNextTick();
  }

  public startService(mode: 'shift' | 'endless' = 'shift'): void {
    this.audio.unlock();
    this.shiftMode = mode;
    this.phase = 'playing';
    this.shiftTimeLeft = 240;
    this.cash = 0;
    this.stars = 4.2;
    this.servedCount = 0;
    this.failedCount = 0;
    this.streak = 0;
    this.carriedOrderId = null;
    this.activeOrders = [];
    this.lastServedText = null;
    this.feedback = null;
    this.playerX = 0;
    this.playerZ = -8.2;
    this.autoTarget = null;
    this.spawnOrder();
    this.spawnOrder();
    this.spawnOrder();
    this.selectedOrderId = this.activeOrders[0]?.orderId ?? null;
    this.audio.playServiceBell();
    this.pushSnapshot(true);
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.audio.setCookingLoops(0, 0);
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTime = performance.now();
    }
    this.pushSnapshot(true);
  }

  public setDifficultyFilter(filter: 'All' | Difficulty): void {
    this.difficultyFilter = filter;
    this.pushSnapshot(true);
  }

  public selectOrder(orderId: string): void {
    this.selectedOrderId = orderId;
    this.pushSnapshot(true);
  }

  public queueSpecificRecipe(recipeId: number): void {
    this.audio.unlock();
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const order = this.createOrder(recipe);
    if (this.activeOrders.length >= 5) {
      this.activeOrders.pop();
    }
    this.activeOrders.unshift(order);
    this.selectedOrderId = order.orderId;
    if (this.phase === 'title') {
      this.phase = 'playing';
    }
    this.audio.playNewOrder();
    this.showFeedback(`Queued: ${recipe.name}`, 'gold', 2.0);
    this.pushSnapshot(true);
  }

  public updateGraphics(patch: Partial<GraphicsSettings>): void {
    this.graphics = { ...this.graphics, ...patch };
    this.applyGraphicsUniforms();
    if (patch.audioMuted !== undefined) {
      this.audio.setMuted(patch.audioMuted);
    }
    this.pushSnapshot(true);
  }

  public jumpToStation(stationId: StationId): void {
    this.audio.unlock();
    const st = STATIONS[stationId];
    this.autoTarget = { x: st.x, z: st.z, stationId };
    this.pushSnapshot(true);
  }

  public triggerInteract(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    const station = this.getNearbyStation();
    if (station) {
      this.interactWithStation(station);
      return;
    }
    // If not beside a station, walk toward the next required station for selected order
    const order = this.getSelectedOrder();
    if (order) {
      const nextSt = this.getOrderTargetStation(order);
      if (nextSt) this.jumpToStation(nextSt);
    }
  }

  private getOrderTargetStation(order: ActiveOrder): StationId | null {
    switch (order.stage) {
      case 'queued':
      case 'to_pantry':
        return 'pantry';
      case 'to_prep':
      case 'chopping':
        return 'prep';
      case 'to_cook':
      case 'cooking':
      case 'ready_to_pull':
      case 'burnt':
        return order.recipe.cookMethod === 'cold' ? 'plating' : order.recipe.cookMethod;
      case 'to_plating':
        return 'plating';
      case 'to_pass':
        return 'pass';
      default:
        return null;
    }
  }

  private getSelectedOrder(): ActiveOrder | null {
    if (this.selectedOrderId) {
      const found = this.activeOrders.find((o) => o.orderId === this.selectedOrderId);
      if (found) return found;
    }
    return this.activeOrders[0] ?? null;
  }

  private getNearbyStation(): StationId | null {
    let best: StationId | null = null;
    let bestD = Infinity;
    for (const id of STATION_ORDER) {
      const st = STATIONS[id];
      const d = Math.hypot(this.playerX - st.x, this.playerZ - st.z);
      if (d <= st.interactRadius && d < bestD) {
        best = id;
        bestD = d;
      }
    }
    return best;
  }

  private interactWithStation(station: StationId): void {
    // Prefer carried order or selected order or any order needing this station
    let order =
      this.activeOrders.find((o) => o.orderId === this.carriedOrderId) ??
      this.getSelectedOrder();

    if (!order) return;

    // 1. Pantry Pickup
    if (station === 'pantry') {
      const candidate =
        (order.stage === 'queued' || order.stage === 'to_pantry')
          ? order
          : this.activeOrders.find((o) => o.stage === 'queued' || o.stage === 'to_pantry');
      if (candidate) {
        candidate.stage = 'to_prep';
        this.carriedOrderId = candidate.orderId;
        this.selectedOrderId = candidate.orderId;
        this.actionPulseUntil = this.elapsedTime + 0.35;
        this.audio.playPickup();
        this.showFeedback(`Gathered ${candidate.recipe.ingredients[0]}`, 'gold', 1.4);
        this.pushSnapshot(true);
      } else {
        this.showFeedback('Ingredients already prepped', 'gold', 1.2);
      }
      return;
    }

    // 2. Prep Block Chopping
    if (station === 'prep') {
      const candidate =
        order.stage === 'to_prep' || order.stage === 'chopping'
          ? order
          : this.activeOrders.find((o) => o.stage === 'to_prep' || o.stage === 'chopping');
      if (!candidate) {
        this.showFeedback('Grab ingredients at Pantry first', 'red', 1.4);
        return;
      }
      candidate.stage = 'chopping';
      candidate.chopProgress += 1;
      this.selectedOrderId = candidate.orderId;
      this.carriedOrderId = candidate.orderId;
      this.actionPulseUntil = this.elapsedTime + 0.25;
      this.audio.playChop();

      if (candidate.chopProgress >= candidate.recipe.chopCount) {
        candidate.stage = candidate.recipe.cookMethod === 'cold' ? 'to_plating' : 'to_cook';
        this.showFeedback(
          candidate.recipe.cookMethod === 'cold' ? 'Prepped! Take to Plating' : `Prepped! Take to ${candidate.recipe.cookMethod.toUpperCase()}`,
          'green',
          1.7
        );
      }
      this.pushSnapshot(true);
      return;
    }

    // 3. Hot Cooking Stations (Range / Oven / Fryer)
    if (station === 'range' || station === 'oven' || station === 'fryer') {
      // Check if an order is actively cooking on this station to pull
      const cookingHere = this.activeOrders.find(
        (o) =>
          o.recipe.cookMethod === station &&
          (o.stage === 'cooking' || o.stage === 'ready_to_pull' || o.stage === 'burnt')
      );
      if (cookingHere) {
        const ratio = cookingHere.cookElapsed / Math.max(0.5, cookingHere.recipe.cookTimeSec);
        if (ratio < 0.45) {
          this.showFeedback('Still raw — keep cooking!', 'red', 1.2);
          return;
        }
        if (ratio <= 1.18) {
          // Golden window!
          const distFromIdeal = Math.abs(ratio - 0.96);
          cookingHere.cookQuality = Math.max(0.55, 1.0 - distFromIdeal * 1.4);
          cookingHere.stage = 'to_plating';
          this.carriedOrderId = cookingHere.orderId;
          this.selectedOrderId = cookingHere.orderId;
          this.audio.playOvenDing();
          this.showFeedback(
            cookingHere.cookQuality > 0.88 ? 'Perfect cook! Plate it' : 'Good cook! Take to Plating',
            cookingHere.cookQuality > 0.88 ? 'gold' : 'green',
            1.6
          );
        } else {
          // Burnt — salvageable for reduced stars
          cookingHere.cookQuality = 0.25;
          cookingHere.stage = 'to_plating';
          this.carriedOrderId = cookingHere.orderId;
          this.selectedOrderId = cookingHere.orderId;
          this.audio.playBurnWarning();
          this.showFeedback('Overcooked! Plate carefully', 'red', 1.6);
        }
        this.pushSnapshot(true);
        return;
      }

      // Otherwise start cooking a prepped order matching this station
      const readyToCook = this.activeOrders.find(
        (o) => o.stage === 'to_cook' && o.recipe.cookMethod === station
      );
      if (readyToCook) {
        readyToCook.stage = 'cooking';
        readyToCook.cookElapsed = 0;
        this.selectedOrderId = readyToCook.orderId;
        this.carriedOrderId = null;
        this.audio.playPickup();
        this.showFeedback(`Cooking at ${readyToCook.recipe.targetTempC}°C`, 'gold', 1.5);
        this.pushSnapshot(true);
      } else {
        this.showFeedback(`No ${station} dish ready yet`, 'red', 1.2);
      }
      return;
    }

    // 4. Plating Line
    if (station === 'plating') {
      const candidate =
        order.stage === 'to_plating'
          ? order
          : this.activeOrders.find((o) => o.stage === 'to_plating');
      if (!candidate) {
        this.showFeedback('Cook the dish before plating', 'red', 1.3);
        return;
      }
      if (candidate.recipe.cookMethod === 'cold') {
        candidate.cookQuality = 0.96;
      }
      candidate.stage = 'to_pass';
      this.carriedOrderId = candidate.orderId;
      this.selectedOrderId = candidate.orderId;
      this.actionPulseUntil = this.elapsedTime + 0.35;
      this.audio.playPlate();
      this.showFeedback(`Garnished with ${candidate.recipe.garnish}`, 'green', 1.5);
      this.pushSnapshot(true);
      return;
    }

    // 5. Service Pass ("Order up!")
    if (station === 'pass') {
      const candidate =
        order.stage === 'to_pass'
          ? order
          : this.activeOrders.find((o) => o.stage === 'to_pass');
      if (!candidate) {
        this.showFeedback('Plate a dish before ringing the bell', 'red', 1.3);
        return;
      }

      const timeBonus = candidate.patienceLeft / candidate.patienceMax;
      const qualityMult = 0.5 + candidate.cookQuality * 0.7;
      const tip = Math.round(candidate.recipe.price * (timeBonus * 0.35 + (this.streak * 0.04)));
      const earned = Math.round(candidate.recipe.price * qualityMult + tip);

      this.cash += earned;
      if (this.cash > this.bestCash) {
        this.bestCash = this.cash;
        try {
          localStorage.setItem(BEST_CASH_KEY, String(this.bestCash));
        } catch {
          // ignore storage quota
        }
      }
      this.servedCount += 1;
      if (candidate.cookQuality > 0.75) {
        this.streak += 1;
        this.stars = Math.min(5.0, Number((this.stars + 0.08).toFixed(2)));
        this.audio.playPerfect();
      } else {
        this.streak = 0;
        this.stars = Math.max(1.0, Number((this.stars - 0.12).toFixed(2)));
      }
      this.audio.playServiceBell();

      this.lastServedText = `Served ${candidate.recipe.name} · +$${earned}`;
      this.showFeedback(`Order up! +$${earned}`, 'gold', 2.2);

      this.activeOrders = this.activeOrders.filter((o) => o.orderId !== candidate.orderId);
      if (this.carriedOrderId === candidate.orderId) this.carriedOrderId = null;
      this.selectedOrderId = this.activeOrders[0]?.orderId ?? null;
      this.spawnCooldown = Math.min(this.spawnCooldown, 1.8);
      this.pushSnapshot(true);
    }
  }

  private showFeedback(label: string, tone: 'gold' | 'green' | 'red', durationSec: number): void {
    this.feedback = { label, tone, until: this.elapsedTime + durationSec };
  }

  private createOrder(recipe: Recipe): ActiveOrder {
    const id = `ORD-${this.orderSeq++}`;
    return {
      orderId: id,
      tableNumber: 1 + Math.floor(Math.random() * 14),
      recipe,
      createdAt: this.elapsedTime,
      patienceMax: recipe.patienceSec,
      patienceLeft: recipe.patienceSec,
      stepIndex: 0,
      stage: 'to_pantry',
      chopProgress: 0,
      cookElapsed: 0,
      cookQuality: 0.9,
    };
  }

  private spawnOrder(): void {
    const exclude = this.activeOrders.map((o) => o.recipe.id);
    const r = pickRandomRecipe(this.difficultyFilter, exclude);
    const order = this.createOrder(r);
    this.activeOrders.push(order);
    if (!this.selectedOrderId) this.selectedOrderId = order.orderId;
    if (this.phase === 'playing') {
      this.audio.playNewOrder();
    }
  }

  private applyGraphicsUniforms(): void {
    this.globals.uTevEnabled.value = this.graphics.tevEnabled ? 1.0 : 0.0;
    this.globals.uTevContrast.value = this.graphics.tevContrast;
    this.globals.uCacaoStrength.value = this.graphics.cacaoEnabled ? this.graphics.cacaoStrength : 0.0;
    this.globals.uMinnaertStrength.value = this.graphics.minnaertStrength;
    this.globals.uSssStrength.value = this.graphics.sssStrength;
    this.globals.uPointLightsEnabled.value = this.graphics.pointLightsEnabled ? 1.0 : 0.0;
    if (this.cacaoPass) {
      this.cacaoPass.uniforms.uStrength.value = this.graphics.cacaoEnabled ? this.graphics.cacaoStrength : 0.0;
    }
    for (const pl of this.world.pointLights) {
      pl.visible = this.graphics.pointLightsEnabled;
    }
  }

  private resolveCollision(nx: number, nz: number): [number, number] {
    let x = Math.max(-26.5, Math.min(26.5, nx));
    let z = Math.max(-22.2, Math.min(24.5, nz));
    for (const c of this.world.colliders) {
      if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) {
        const dxL = Math.abs(x - c.minX);
        const dxR = Math.abs(c.maxX - x);
        const dzT = Math.abs(z - c.minZ);
        const dzB = Math.abs(c.maxZ - z);
        const minPen = Math.min(dxL, dxR, dzT, dzB);
        if (minPen === dxL) x = c.minX;
        else if (minPen === dxR) x = c.maxX;
        else if (minPen === dzT) z = c.minZ;
        else z = c.maxZ;
      }
    }
    return [x, z];
  }

  private updateSimulation(dt: number): void {
    this.elapsedTime += dt;
    this.globals.uTime.value = this.elapsedTime;

    // Movement input
    let moveX = 0;
    let moveZ = 0;
    if (this.phase === 'playing') {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
      if (this.keys.has('KeyQ')) this.camYawOffset -= dt * 1.4;
      if (this.keys.has('KeyE')) this.camYawOffset += dt * 1.4;

      if (moveX !== 0 || moveZ !== 0) {
        this.autoTarget = null;
      } else if (this.autoTarget) {
        const dx = this.autoTarget.x - this.playerX;
        const dz = this.autoTarget.z - this.playerZ;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.85) {
          const stId = this.autoTarget.stationId;
          this.autoTarget = null;
          this.interactWithStation(stId);
        } else {
          moveX = dx / dist;
          moveZ = dz / dist;
        }
      }
    }

    const moveLen = Math.hypot(moveX, moveZ);
    const speed = 7.4;
    let vx = 0;
    let vz = 0;
    if (moveLen > 0.01) {
      vx = (moveX / moveLen) * speed;
      vz = (moveZ / moveLen) * speed;
      const [nx, nz] = this.resolveCollision(this.playerX + vx * dt, this.playerZ + vz * dt);
      this.playerX = nx;
      this.playerZ = nz;
      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);
      this.audio.playFootstep();
    }

    this.player.group.position.x = this.playerX;
    this.player.group.position.z = this.playerZ;
    this.player.group.rotation.y = this.playerYaw;

    // Show carried dish on player's hands
    const carriedOrder = this.activeOrders.find((o) => o.orderId === this.carriedOrderId);
    this.player.carriedPlate.visible = !!carriedOrder;
    if (carriedOrder) {
      const fMat = this.player.carriedFood.material as THREE.ShaderMaterial;
      const sMat = this.player.carriedSauce.material as THREE.ShaderMaterial;
      fMat.uniforms.uColor.value.setHex(carriedOrder.recipe.colorHex);
      sMat.uniforms.uColor.value.setHex(carriedOrder.recipe.accentHex);
      this.player.carriedSauce.visible =
        carriedOrder.stage === 'to_pass' || carriedOrder.stage === 'to_plating';
    }

    // Local velocity for cloth apron physics
    const cosY = Math.cos(this.playerYaw);
    const sinY = Math.sin(this.playerYaw);
    const localVelZ = vx * sinY + vz * cosY;
    const localVelX = vx * cosY - vz * sinY;

    animateCharacter(
      this.player,
      dt,
      this.elapsedTime,
      moveLen > 0.01 ? speed : 0,
      localVelX,
      localVelZ,
      !!carriedOrder,
      this.elapsedTime < this.actionPulseUntil,
      this.graphics.clothPhysicsEnabled
    );

    // Animate sous chefs working along the line
    this.world.sousChefs.forEach((sc, i) => {
      const pulse = Math.sin(this.elapsedTime * 1.4 + i * 2.1) > 0.25;
      animateCharacter(
        sc,
        dt,
        this.elapsedTime + i * 1.7,
        0.5,
        Math.sin(this.elapsedTime * 1.8 + i) * 0.4,
        0,
        false,
        pulse,
        this.graphics.clothPhysicsEnabled
      );
    });

    // Animate dining room waiters gliding smoothly along aisles
    this.world.waiters.forEach((w, i) => {
      const t = this.elapsedTime * 0.28 + i * Math.PI;
      const wx = Math.sin(t) * 8.5;
      const wz = 4.5 + i * 7.0 + Math.cos(t * 2) * 2.5;
      const dx = wx - w.group.position.x;
      const dz = wz - w.group.position.z;
      w.group.position.x = wx;
      w.group.position.z = wz;
      w.group.rotation.y = Math.atan2(dx, dz);
      animateCharacter(
        w,
        dt,
        this.elapsedTime + i * 2.0,
        3.2,
        0,
        2.5,
        true,
        false,
        this.graphics.clothPhysicsEnabled
      );
    });

    // Subtle seated guest conversation animation
    this.world.diners.forEach((d, i) => {
      d.headGroup.rotation.y = Math.sin(this.elapsedTime * 0.7 + i * 1.3) * 0.2;
      d.headGroup.rotation.x = Math.sin(this.elapsedTime * 1.1 + i * 0.9) * 0.05;
    });

    // Subtle copper pan sway + candle flicker
    this.world.copperPans.forEach((p, i) => {
      p.rotation.z = Math.sin(this.elapsedTime * 0.8 + i) * 0.035;
    });
    this.world.candleFlames.forEach((f, i) => {
      const sc = 0.88 + Math.sin(this.elapsedTime * 12.0 + i * 2.7) * 0.16;
      f.scale.set(1, sc, 1);
    });

    // Steam particles rising above burners & fryers
    for (const sp of this.world.steamParticles) {
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.life = 0;
        sp.mesh.position.copy(sp.origin);
        sp.mesh.position.x += (Math.random() - 0.5) * 0.35;
        sp.mesh.position.z += (Math.random() - 0.5) * 0.35;
      }
      const p = sp.life / sp.maxLife;
      sp.mesh.position.y += sp.velY * dt;
      sp.mesh.scale.setScalar(0.55 + p * 1.35);
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.16;
    }

    // Active orders & cooking progress
    let activeOvenTemp = 205 + Math.sin(this.elapsedTime * 0.4) * 3;
    let activeFryerSec = 95;
    let activeRangeActive = 0;
    let activeFryerActive = 0;

    if (this.phase === 'playing') {
      if (this.shiftMode === 'shift') {
        this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - dt);
        if (this.shiftTimeLeft <= 0) {
          this.phase = 'shift_end';
          this.audio.setCookingLoops(0, 0);
          this.audio.playServiceBell();
          this.pushSnapshot(true);
        }
      }

      // Auto-spawn randomized orders from 200-recipe pool
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0 && this.activeOrders.length < 4) {
        this.spawnOrder();
        this.spawnCooldown = Math.max(7.0, 14.0 - this.servedCount * 0.35);
      }

      for (const order of [...this.activeOrders]) {
        order.patienceLeft -= dt;
        if (order.patienceLeft <= 0) {
          this.failedCount += 1;
          this.streak = 0;
          this.stars = Math.max(1.0, Number((this.stars - 0.25).toFixed(2)));
          this.activeOrders = this.activeOrders.filter((o) => o.orderId !== order.orderId);
          if (this.carriedOrderId === order.orderId) this.carriedOrderId = null;
          if (this.selectedOrderId === order.orderId) {
            this.selectedOrderId = this.activeOrders[0]?.orderId ?? null;
          }
          this.audio.playBurnWarning();
          this.showFeedback(`Table ${order.tableNumber} walked out`, 'red', 2.0);
          continue;
        }

        if (order.stage === 'cooking' || order.stage === 'ready_to_pull' || order.stage === 'burnt') {
          order.cookElapsed += dt;
          const ratio = order.cookElapsed / Math.max(0.5, order.recipe.cookTimeSec);
          if (ratio >= 0.8 && ratio <= 1.18 && order.stage === 'cooking') {
            order.stage = 'ready_to_pull';
            this.audio.playOvenDing();
          } else if (ratio > 1.18 && order.stage !== 'burnt') {
            order.stage = 'burnt';
            this.audio.playBurnWarning();
          }
          if (order.recipe.cookMethod === 'oven') {
            activeOvenTemp = order.recipe.targetTempC;
          } else if (order.recipe.cookMethod === 'fryer') {
            activeFryerSec = Math.max(0, order.recipe.cookTimeSec - order.cookElapsed);
            activeFryerActive = 1;
          } else if (order.recipe.cookMethod === 'range') {
            activeRangeActive = 1;
          }
        }
      }
    }

    // Update live Tone.js cooking audio loops
    this.audio.setCookingLoops(activeRangeActive, activeFryerActive);

    // Update live ShaderLab 7-Segment LED Screens!
    this.ovenDisplayTemp = Math.round(activeOvenTemp);
    this.fryerDisplaySec = Math.max(0, Math.round(activeFryerSec));
    this.burnerPower = activeRangeActive ? 9 : 6;
    this.world.ovenScreenMat1.uniforms.uValue.value = this.ovenDisplayTemp;
    this.world.ovenScreenMat2.uniforms.uValue.value = 180 + Math.sin(this.elapsedTime * 0.5) * 4;
    this.world.fryerScreenMat1.uniforms.uValue.value = this.fryerDisplaySec;
    this.world.fryerScreenMat2.uniforms.uValue.value = Math.max(
      0,
      Math.floor(42 + Math.sin(this.elapsedTime * 0.25) * 18)
    );
    this.world.rangeScreenMat.uniforms.uValue.value = this.burnerPower;
    this.world.ovenCoilMat.uniforms.uHeat.value = 0.58 + activeRangeActive * 0.2 + Math.sin(this.elapsedTime * 2) * 0.1;

    // Highlight active target station ring in 3D space
    const targetOrder = this.getSelectedOrder();
    const targetSt = targetOrder ? this.getOrderTargetStation(targetOrder) : null;
    for (const id of STATION_ORDER) {
      const ring = this.world.stationRings[id];
      const mat = ring.material as THREE.MeshBasicMaterial;
      const isTarget = id === targetSt && this.phase === 'playing';
      const pulse = 1 + Math.sin(this.elapsedTime * 6.0) * 0.1;
      ring.scale.setScalar(isTarget ? pulse * 1.18 : 1.0);
      mat.opacity = isTarget ? 0.88 : 0.26;
    }

    // Smooth cinematic camera choreography
    if (this.phase === 'title') {
      const a = this.elapsedTime * 0.16;
      _targetCam.set(Math.sin(a) * 14, 7.6 + Math.sin(a * 0.6) * 0.8, -1.5 + Math.cos(a) * 7.0);
      _targetLook.set(0, 1.5, -13.5);
    } else if (this.graphics.cameraMode === 'overview') {
      _targetCam.set(Math.sin(this.camYawOffset) * 28 * this.camZoom, 24 * this.camZoom, -2 + Math.cos(this.camYawOffset) * 28 * this.camZoom);
      _targetLook.set(0, 0.5, -3.5);
    } else if (this.graphics.cameraMode === 'dining') {
      _targetCam.set(Math.sin(this.camYawOffset) * 18, 6.4, 21.5);
      _targetLook.set(0, 2.0, -8.5);
    } else if (this.graphics.cameraMode === 'station') {
      const st = targetSt ? STATIONS[targetSt] : STATIONS.range;
      _targetCam.set(st.x + Math.sin(this.camYawOffset) * 5.2, 4.4, st.z + Math.cos(this.camYawOffset) * 6.2);
      _targetLook.set(st.x, 1.25, st.z - 1.5);
    } else {
      // Smooth third-person chef chase cam
      const dist = 10.2 * this.camZoom;
      _targetCam.set(
        this.playerX + Math.sin(this.camYawOffset) * dist,
        7.4 * this.camZoom,
        this.playerZ + Math.cos(this.camYawOffset) * dist
      );
      _targetLook.set(this.playerX, 1.35, this.playerZ - 1.2);
    }

    const damp = 1 - Math.exp(-dt * 6.0);
    this.camera.position.lerp(_targetCam, damp);
    _vec3.copy(_targetLook);
    this.camera.lookAt(_vec3);
  }

  private renderFrame(): void {
    if (this.composer && this.graphics.cacaoEnabled && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private scheduleNextTick(): void {
    if (this.disposed) return;
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      this.updateSimulation(dt);
      this.renderFrame();

      if (now - this.lastHudPush > 110) {
        this.pushSnapshot(false);
        this.lastHudPush = now;
      }

      if (this.isSoftwareGl) {
        const gl = this.renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (this.disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            this.frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            this.frameId = window.setTimeout(tick, 80);
          }
        };
        this.frameId = window.setTimeout(poll, 5);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private pushSnapshot(force: boolean): void {
    if (this.disposed && !force) return;
    const carried = this.activeOrders.find((o) => o.orderId === this.carriedOrderId);
    const activeCooking = this.activeOrders.find(
      (o) => o.stage === 'cooking' || o.stage === 'ready_to_pull' || o.stage === 'burnt'
    );
    const activeChop = this.activeOrders.find((o) => o.stage === 'chopping');
    const fb =
      this.feedback && this.elapsedTime < this.feedback.until
        ? { label: this.feedback.label, tone: this.feedback.tone }
        : null;

    this.onSnapshot({
      phase: this.phase,
      cash: this.cash,
      stars: this.stars,
      servedCount: this.servedCount,
      failedCount: this.failedCount,
      streak: this.streak,
      bestCash: this.bestCash,
      shiftTimeLeft: this.shiftTimeLeft,
      shiftMode: this.shiftMode,
      activeOrders: this.activeOrders.map((o) => ({ ...o })),
      selectedOrderId: this.selectedOrderId,
      playerX: this.playerX,
      playerZ: this.playerZ,
      nearbyStation: this.getNearbyStation(),
      carriedItem: carried ? carried.recipe.name : null,
      carriedStage: carried ? carried.stage : null,
      cookFeedback: fb,
      ovenTempC: this.ovenDisplayTemp,
      fryerTimerSec: this.fryerDisplaySec,
      burnerPower: this.burnerPower,
      lastServedText: this.lastServedText,
      difficultyFilter: this.difficultyFilter,
      cookActive: activeCooking
        ? {
            station: activeCooking.recipe.cookMethod === 'cold' ? 'plating' : activeCooking.recipe.cookMethod,
            recipeName: activeCooking.recipe.name,
            progress: activeCooking.cookElapsed / Math.max(0.5, activeCooking.recipe.cookTimeSec),
            goldenStart: 0.8,
            goldenEnd: 1.18,
            tempC: activeCooking.recipe.targetTempC,
            remainingSec: Math.max(0, activeCooking.recipe.cookTimeSec - activeCooking.cookElapsed),
            isOvercooked: activeCooking.stage === 'burnt',
          }
        : null,
      chopActive: activeChop
        ? {
            recipeName: activeChop.recipe.name,
            done: activeChop.chopProgress,
            total: activeChop.recipe.chopCount,
          }
        : null,
    });
  }

  private readonly handleKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
    if (e.code === 'Space' && this.phase === 'playing') {
      e.preventDefault();
      this.triggerInteract();
    } else if (e.code === 'KeyF' && this.phase === 'playing') {
      this.triggerInteract();
    }
  };

  private readonly handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private readonly handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.cacaoPass) this.cacaoPass.uniforms.uResolution.value.set(w, h);
  };

  private readonly handlePointerDown = (e: PointerEvent) => {
    this.isDraggingCam = true;
    this.lastPointerX = e.clientX;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
  };

  private readonly handlePointerMove = (e: PointerEvent) => {
    if (!this.isDraggingCam) return;
    const dx = e.clientX - this.lastPointerX;
    this.lastPointerX = e.clientX;
    this.camYawOffset -= dx * 0.006;
  };

  private readonly handlePointerUp = (e: PointerEvent) => {
    this.isDraggingCam = false;
    const moved = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
    if (moved < 6 && this.phase === 'playing') {
      // Raycast click on 3D kitchen station
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.world.interactiveMeshes, true);
      if (hits.length > 0) {
        const stId = hits[0].object.userData.stationId as StationId | undefined;
        if (stId) {
          this.jumpToStation(stId);
        }
      }
    }
  };

  private readonly handleWheel = (e: WheelEvent) => {
    this.camZoom = Math.max(0.65, Math.min(1.65, this.camZoom + e.deltaY * 0.0008));
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    el.addEventListener('wheel', this.handleWheel, { passive: true });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    el.removeEventListener('wheel', this.handleWheel);

    this.player.apronCloth?.dispose();
    this.player.towelCloth?.dispose();
    this.world.sousChefs.forEach((s) => {
      s.apronCloth?.dispose();
      s.towelCloth?.dispose();
    });
    this.world.waiters.forEach((w) => {
      w.apronCloth?.dispose();
      w.towelCloth?.dispose();
    });
    this.textures.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    if (el.parentNode) el.parentNode.removeChild(el);
  }
}
