import * as THREE from 'three';
import { MaterialMapSet } from './textures';

/**
 * Shared dynamic uniform bank updated once per frame by the restaurant engine.
 * Implements ShaderLab-inspired Properties -> SubShader -> Pass concepts in WebGL GLSL:
 *  - Diffusion & Blinn-Phong Specularity Maps
 *  - Metalness Map & Fresnel Conductor Tint
 *  - Multi-stage TEV (Texture Environment) Lighting Combiner
 *  - Minnaert Limb-Darkening BRDF
 *  - Multi-Point Light Accumulation (up to 6 real kitchen lights)
 *  - Subsurface Scattering (SSS) for human skin
 *  - Procedural Emission & Digital 7-Segment LED Screens
 *  - CACAO-style screen-space AO post-processing shader
 */
export interface GlobalShaderUniforms {
  uTime: { value: number };
  uTevEnabled: { value: number };
  uTevContrast: { value: number };
  uCacaoStrength: { value: number };
  uMinnaertStrength: { value: number };
  uSssStrength: { value: number };
  uPointLightsEnabled: { value: number };
  uKeyDir: { value: THREE.Vector3 };
  uKeyColor: { value: THREE.Color };
  uAmbientSky: { value: THREE.Color };
  uAmbientGround: { value: THREE.Color };
  uFogColor: { value: THREE.Color };
  uFogNear: { value: number };
  uFogFar: { value: number };
  uPointPos: { value: THREE.Vector3[] };
  uPointColor: { value: THREE.Color[] };
}

export function createGlobalShaderUniforms(): GlobalShaderUniforms {
  return {
    uTime: { value: 0 },
    uTevEnabled: { value: 1.0 },
    uTevContrast: { value: 1.12 },
    uCacaoStrength: { value: 0.65 },
    uMinnaertStrength: { value: 0.42 },
    uSssStrength: { value: 0.85 },
    uPointLightsEnabled: { value: 1.0 },
    uKeyDir: { value: new THREE.Vector3(0.45, 0.82, 0.35).normalize() },
    uKeyColor: { value: new THREE.Color(0xfff1d6) },
    uAmbientSky: { value: new THREE.Color(0x7c90ad) },
    uAmbientGround: { value: new THREE.Color(0x3a2a1f) },
    uFogColor: { value: new THREE.Color(0x13161a) },
    uFogNear: { value: 26 },
    uFogFar: { value: 68 },
    uPointPos: {
      value: [
        new THREE.Vector3(0.0, 4.2, -5.8),   // Pass heat lamps
        new THREE.Vector3(0.0, 3.0, -16.8),  // French range warm hood
        new THREE.Vector3(6.8, 2.2, -16.0),  // Oven amber cavity glow
        new THREE.Vector3(-10.5, 3.2, -14.2),// Walk-in cool pantry LED
        new THREE.Vector3(11.4, 2.8, -13.0), // Fryer bay light
        new THREE.Vector3(0.0, 6.2, 9.0),    // Grand dining chandelier
      ],
    },
    uPointColor: {
      value: [
        new THREE.Color(0xffb56b), // Heat lamp amber
        new THREE.Color(0xff944d), // Range warm fire
        new THREE.Color(0xff7d33), // Oven glow
        new THREE.Color(0x88bfff), // Cold room cool blue
        new THREE.Color(0xffd07a), // Fryer halogen
        new THREE.Color(0xffd9a0), // Dining warm gold
      ],
    },
  };
}

/**
 * ShaderLab-inspired Surface Shader:
 *   Pass {
 *     DiffuseMap + BlinnSpecMap + MetalnessMap + AOMap
 *     TEV Stage 0: Albedo * (HemiAmbient + KeyDiffuse * Minnaert)
 *     TEV Stage 1: Blinn-Phong Halfway Specular * SpecularMap * Metalness Fresnel
 *     TEV Stage 2: 6x Point Light Inverse-Square Accumulation
 *     TEV Stage 3: Crevice AO Multiply + Procedural Emission + Distance Fog
 *   }
 */
export interface ShaderLabOptions {
  maps?: MaterialMapSet;
  color?: number;
  specularColor?: number;
  shininess?: number;
  metalness?: number;
  minnaertK?: number;
  aoIntensity?: number;
  emissionColor?: number;
  emissionIntensity?: number;
  uvScale?: [number, number];
  side?: THREE.Side;
}

const WHITE_TEX = (() => {
  const data = new Uint8Array([255, 255, 255, 255]);
  const t = new THREE.DataTexture(data, 1, 1);
  t.needsUpdate = true;
  return t;
})();

const BLACK_TEX = (() => {
  const data = new Uint8Array([0, 0, 0, 255]);
  const t = new THREE.DataTexture(data, 1, 1);
  t.needsUpdate = true;
  return t;
})();

export function createShaderLabMaterial(
  globals: GlobalShaderUniforms,
  opts: ShaderLabOptions = {}
): THREE.ShaderMaterial {
  const maps = opts.maps;
  const repeat = opts.uvScale ?? [1, 1];
  return new THREE.ShaderMaterial({
    side: opts.side ?? THREE.FrontSide,
    uniforms: {
      uTime: globals.uTime,
      uTevEnabled: globals.uTevEnabled,
      uTevContrast: globals.uTevContrast,
      uCacaoStrength: globals.uCacaoStrength,
      uMinnaertStrength: globals.uMinnaertStrength,
      uPointLightsEnabled: globals.uPointLightsEnabled,
      uKeyDir: globals.uKeyDir,
      uKeyColor: globals.uKeyColor,
      uAmbientSky: globals.uAmbientSky,
      uAmbientGround: globals.uAmbientGround,
      uFogColor: globals.uFogColor,
      uFogNear: globals.uFogNear,
      uFogFar: globals.uFogFar,
      uPointPos: globals.uPointPos,
      uPointColor: globals.uPointColor,

      uDiffuseMap: { value: maps ? maps.diffuse : WHITE_TEX },
      uSpecularMap: { value: maps ? maps.specular : WHITE_TEX },
      uMetalnessMap: { value: maps ? maps.metalness : BLACK_TEX },
      uAoMap: { value: maps ? maps.ao : WHITE_TEX },
      uHasMaps: { value: maps ? 1.0 : 0.0 },
      uUvScale: { value: new THREE.Vector2(repeat[0], repeat[1]) },
      uColor: { value: new THREE.Color(opts.color ?? 0xffffff) },
      uSpecColor: { value: new THREE.Color(opts.specularColor ?? 0xfff5e4) },
      uShininess: { value: opts.shininess ?? 56.0 },
      uMetalness: { value: opts.metalness ?? (maps ? 1.0 : 0.08) },
      uMinnaertK: { value: opts.minnaertK ?? 1.48 },
      uAoIntensity: { value: opts.aoIntensity ?? 0.65 },
      uEmissionColor: { value: new THREE.Color(opts.emissionColor ?? 0x000000) },
      uEmissionIntensity: { value: opts.emissionIntensity ?? 0.0 },
    },
    vertexShader: /* glsl */ `
      uniform vec2 uUvScale;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv * uUvScale;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uTevEnabled;
      uniform float uTevContrast;
      uniform float uCacaoStrength;
      uniform float uMinnaertStrength;
      uniform float uPointLightsEnabled;
      uniform vec3 uKeyDir;
      uniform vec3 uKeyColor;
      uniform vec3 uAmbientSky;
      uniform vec3 uAmbientGround;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform vec3 uPointPos[6];
      uniform vec3 uPointColor[6];

      uniform sampler2D uDiffuseMap;
      uniform sampler2D uSpecularMap;
      uniform sampler2D uMetalnessMap;
      uniform sampler2D uAoMap;
      uniform float uHasMaps;
      uniform vec3 uColor;
      uniform vec3 uSpecColor;
      uniform float uShininess;
      uniform float uMetalness;
      uniform float uMinnaertK;
      uniform float uAoIntensity;
      uniform vec3 uEmissionColor;
      uniform float uEmissionIntensity;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // Minnaert limb-darkening BRDF for matte velvet / cast iron / ceramic depth
      float minnaertFactor(vec3 N, vec3 L, vec3 V, float k) {
        float ndl = max(dot(N, L), 0.001);
        float ndv = max(dot(N, V), 0.001);
        return clamp(pow(ndl, k) * pow(ndv, max(k - 1.0, 0.0)), 0.0, 1.35);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uKeyDir);

        // Sample ShaderLab Diffusion, Blinn Specularity, Metalness & AO Maps
        vec3 diffTex = mix(vec3(1.0), texture2D(uDiffuseMap, vUv).rgb, uHasMaps);
        // Approximate sRGB -> linear
        diffTex = pow(diffTex, vec3(2.0));
        vec3 albedo = diffTex * uColor;
        float specMask = mix(0.35, texture2D(uSpecularMap, vUv).r, uHasMaps);
        float metalMask = clamp(mix(uMetalness, texture2D(uMetalnessMap, vUv).r * uMetalness, uHasMaps), 0.0, 1.0);
        float aoTex = mix(1.0, texture2D(uAoMap, vUv).r, uHasMaps);

        // Ground contact / analytic height-based crevice AO (CACAO approximation)
        float floorAO = smoothstep(-0.02, 0.85, vWorldPos.y);
        float combinedAO = mix(1.0, aoTex * mix(0.56, 1.0, floorAO), uAoIntensity * (0.4 + 0.6 * uCacaoStrength));

        // Hemisphere fill
        float hemiMix = N.y * 0.5 + 0.5;
        vec3 ambient = mix(uAmbientGround, uAmbientSky, hemiMix) * 0.72;

        // Key light diffuse + Minnaert limb-darkening
        float ndl = max(dot(N, L), 0.0);
        float minnaert = minnaertFactor(N, L, V, uMinnaertK);
        float diffTerm = mix(ndl, minnaert, uMinnaertStrength * (1.0 - metalMask * 0.75));

        // Blinn-Phong Specularity (halfway vector H)
        vec3 H = normalize(L + V);
        float specExp = mix(uShininess * 0.55, uShininess * 1.45, metalMask);
        float blinnSpec = pow(max(dot(N, H), 0.0), specExp) * specMask;
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        vec3 conductorTint = mix(uSpecColor, albedo, metalMask * 0.85);
        vec3 specKey = conductorTint * blinnSpec * uKeyColor * (0.65 + 1.15 * metalMask + 0.35 * fresnel);

        // TEV Stage 0: Diffuse Base * (Ambient + Key)
        vec3 stage0 = albedo * (1.0 - metalMask * 0.55) * (ambient + uKeyColor * diffTerm * 0.92);

        // TEV Stage 1: Specular + Fake Studio Environment Sheen for Metalness
        vec3 R = reflect(-V, N);
        float envSky = smoothstep(-0.2, 0.85, R.y);
        vec3 envRefl = mix(vec3(0.11, 0.08, 0.06), vec3(0.72, 0.65, 0.54), envSky)
                     + vec3(0.95, 0.78, 0.52) * pow(max(dot(R, L), 0.0), 10.0) * 0.45;
        vec3 stage1 = specKey + envRefl * mix(0.08, 0.95, metalMask) * mix(vec3(1.0), albedo, metalMask) * (0.35 + 0.65 * fresnel);

        // TEV Stage 2: Multi-Point Light Accumulation (Heat lamps, Range, Oven, Cold Room, Fryer, Chandelier)
        vec3 stage2 = vec3(0.0);
        if (uPointLightsEnabled > 0.5) {
          for (int i = 0; i < 6; i++) {
            vec3 toLight = uPointPos[i] - vWorldPos;
            float dist = length(toLight);
            vec3 pDir = toLight / max(dist, 0.001);
            float att = 1.0 / (1.0 + 0.075 * dist + 0.022 * dist * dist);
            float pNdl = max(dot(N, pDir), 0.0);
            float pMin = mix(pNdl, minnaertFactor(N, pDir, V, uMinnaertK), uMinnaertStrength * 0.65);
            vec3 pH = normalize(pDir + V);
            float pSpec = pow(max(dot(N, pH), 0.0), max(12.0, specExp * 0.7)) * specMask;
            stage2 += uPointColor[i] * att * (
              albedo * (1.0 - metalMask * 0.5) * pMin * 1.45 +
              conductorTint * pSpec * (0.45 + 0.85 * metalMask)
            );
          }
        }

        // TEV Stage 3: Multi-stage combiner vs Standard fallback
        vec3 tevCombined = (stage0 + stage2) * combinedAO + stage1 * mix(0.65, 1.0, combinedAO);
        // Subtle S-curve tone lift mimicking GameCube TEV color combiner stage
        vec3 tevGraded = clamp((tevCombined - 0.5) * uTevContrast + 0.5, 0.0, 4.0);
        tevGraded = pow(max(tevGraded, vec3(0.0)), vec3(0.95));

        vec3 stdFlat = (albedo * (ambient + uKeyColor * ndl * 0.85) + specKey) * 0.92;
        vec3 color = mix(stdFlat, mix(tevCombined, tevGraded, 0.35), uTevEnabled);

        // Procedural emission
        color += uEmissionColor * uEmissionIntensity;

        // Back-lit linear -> sRGB approximation + ACES filmic feel
        color = color / (color + vec3(0.75));
        color = pow(max(color, vec3(0.0)), vec3(1.0 / 2.05));

        // Distance Fog matching dining room twilight backdrop
        float viewDist = length(cameraPosition - vWorldPos);
        float fogFactor = smoothstep(uFogNear, uFogFar, viewDist);
        color = mix(color, uFogColor, fogFactor);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/**
 * Subsurface Scattering (SSS) Skin Shader for Chefs, Waiters, and Diners
 * Uses wrapped diffuse lighting + view-dependent warm blood translucency under kitchen heat lamps.
 */
export function createSSSSkinMaterial(
  globals: GlobalShaderUniforms,
  skinColorHex: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uKeyDir: globals.uKeyDir,
      uKeyColor: globals.uKeyColor,
      uAmbientSky: globals.uAmbientSky,
      uAmbientGround: globals.uAmbientGround,
      uSssStrength: globals.uSssStrength,
      uPointPos: globals.uPointPos,
      uPointColor: globals.uPointColor,
      uPointLightsEnabled: globals.uPointLightsEnabled,
      uFogColor: globals.uFogColor,
      uFogNear: globals.uFogNear,
      uFogFar: globals.uFogFar,
      uSkinColor: { value: new THREE.Color(skinColorHex) },
      uScatterColor: { value: new THREE.Color(0xd94b2b) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uKeyDir;
      uniform vec3 uKeyColor;
      uniform vec3 uAmbientSky;
      uniform vec3 uAmbientGround;
      uniform float uSssStrength;
      uniform vec3 uPointPos[6];
      uniform vec3 uPointColor[6];
      uniform float uPointLightsEnabled;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform vec3 uSkinColor;
      uniform vec3 uScatterColor;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uKeyDir);

        // Wrapped diffuse scattering
        float wrap = 0.52 * uSssStrength;
        float ndl = dot(N, L);
        float diffWrap = max(0.0, (ndl + wrap) / (1.0 + wrap));

        // Terminator crimson blood-scatter band
        float scatterBand = exp(-pow((ndl + 0.12) * 3.1, 2.0)) * uSssStrength;
        // Back-lit subsurface glow through ears / cheekbones
        float backLight = pow(clamp(dot(V, -L), 0.0, 1.0), 3.0) * (1.0 - max(0.0, dot(N, V))) * uSssStrength;

        vec3 ambient = mix(uAmbientGround, uAmbientSky, N.y * 0.5 + 0.5) * 0.8;
        vec3 color = uSkinColor * (ambient + uKeyColor * diffWrap * 0.95);
        color += uScatterColor * (scatterBand * 0.28 + backLight * 0.55) * uKeyColor;

        // Soft oily skin specular sheen
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.18;
        color += vec3(1.0, 0.94, 0.88) * spec;

        // Warm kitchen point lights SSS contribution
        if (uPointLightsEnabled > 0.5) {
          for (int i = 0; i < 4; i++) {
            vec3 toL = uPointPos[i] - vWorldPos;
            float dist = length(toL);
            vec3 pL = toL / max(dist, 0.001);
            float att = 1.0 / (1.0 + 0.11 * dist + 0.03 * dist * dist);
            float pWrap = max(0.0, (dot(N, pL) + wrap) / (1.0 + wrap));
            color += uPointColor[i] * att * (uSkinColor * pWrap * 0.9 + uScatterColor * (1.0 - abs(dot(N, pL))) * 0.18 * uSssStrength);
          }
        }

        // Rim grazing Minnaert softness
        float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
        color += uScatterColor * rim * 0.12 * uSssStrength;

        float fogFactor = smoothstep(uFogNear, uFogFar, length(cameraPosition - vWorldPos));
        color = mix(color, uFogColor, fogFactor);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/**
 * ShaderLab-style 7-Segment LED Digital Screen Shader
 * Used directly on 3D Convection Ovens (temperature e.g. 215°C),
 * Deep Fryers (countdown timer e.g. 01:42), and French Range heat readout.
 * Zero 2D Canvas redraws per frame!
 */
export function createDigitalScreenMaterial(
  globals: GlobalShaderUniforms,
  tintHex: number,
  initialValue: number,
  mode: 'temp' | 'timer' | 'level'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: globals.uTime,
      uValue: { value: initialValue }, // temp in C, timer in seconds, or level 0..9
      uMode: { value: mode === 'temp' ? 0 : mode === 'timer' ? 1 : 2 },
      uTint: { value: new THREE.Color(tintHex) },
      uActive: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform float uValue;
      uniform float uMode;
      uniform vec3 uTint;
      uniform float uActive;
      varying vec2 vUv;

      float segBox(vec2 p, vec2 size) {
        vec2 d = abs(p) - size;
        return 1.0 - smoothstep(0.0, 0.025, max(d.x, d.y));
      }

      // Crisp 7-segment digit renderer for 0..9
      float digit7Seg(vec2 uv, int n) {
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
        vec2 p = uv - 0.5;
        float w = 0.24;
        float t = 0.055;
        float sA = segBox(p - vec2(0.0,  0.34), vec2(w, t));
        float sB = segBox(p - vec2(0.24, 0.17), vec2(t, 0.15));
        float sC = segBox(p - vec2(0.24,-0.17), vec2(t, 0.15));
        float sD = segBox(p - vec2(0.0, -0.34), vec2(w, t));
        float sE = segBox(p - vec2(-0.24,-0.17), vec2(t, 0.15));
        float sF = segBox(p - vec2(-0.24, 0.17), vec2(t, 0.15));
        float sG = segBox(p - vec2(0.0,  0.00), vec2(w, t));

        float on = 0.0;
        if (n == 0) on = max(max(max(sA,sB),max(sC,sD)),max(sE,sF));
        else if (n == 1) on = max(sB, sC);
        else if (n == 2) on = max(max(sA,sB),max(max(sG,sE),sD));
        else if (n == 3) on = max(max(sA,sB),max(max(sG,sC),sD));
        else if (n == 4) on = max(max(sF,sG),max(sB,sC));
        else if (n == 5) on = max(max(sA,sF),max(max(sG,sC),sD));
        else if (n == 6) on = max(max(max(sA,sF),max(sE,sD)),max(sC,sG));
        else if (n == 7) on = max(max(sA,sB),sC);
        else if (n == 8) on = max(max(max(sA,sB),max(sC,sD)),max(max(sE,sF),sG));
        else if (n == 9) on = max(max(max(sA,sB),max(sC,sD)),max(sF,sG));
        return on;
      }

      void main() {
        // Dark anodized glass display backing
        vec3 bg = vec3(0.03, 0.04, 0.045);
        // Subtle LED dot-matrix grid
        float scan = 0.88 + 0.12 * sin(vUv.y * 110.0);
        float border = smoothstep(0.0, 0.04, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));

        float lit = 0.0;
        float ghost = 0.0;

        if (uMode < 0.5) {
          // Temperature mode: e.g. 215°
          float val = clamp(uValue, 0.0, 999.0);
          int d2 = int(floor(val / 100.0));
          int d1 = int(floor(mod(val, 100.0) / 10.0));
          int d0 = int(floor(mod(val, 10.0)));
          vec2 u2 = vec2((vUv.x - 0.06) * 4.4, (vUv.y - 0.15) * 1.45);
          vec2 u1 = vec2((vUv.x - 0.29) * 4.4, (vUv.y - 0.15) * 1.45);
          vec2 u0 = vec2((vUv.x - 0.52) * 4.4, (vUv.y - 0.15) * 1.45);
          lit = max(max(digit7Seg(u2, d2), digit7Seg(u1, d1)), digit7Seg(u0, d0));
          ghost = max(max(digit7Seg(u2, 8), digit7Seg(u1, 8)), digit7Seg(u0, 8)) * 0.08;
          // Degree ring icon
          vec2 dp = (vUv - vec2(0.82, 0.68)) * vec2(1.0, 0.58);
          float deg = smoothstep(0.065, 0.05, abs(length(dp) - 0.052));
          lit = max(lit, deg);
        } else if (uMode < 1.5) {
          // Timer mode: MM:SS
          float sec = max(0.0, uValue);
          int m = int(floor(sec / 60.0));
          int s = int(floor(mod(sec, 60.0)));
          int d3 = int(floor(float(m) / 10.0));
          int d2 = int(floor(mod(float(m), 10.0)));
          int d1 = int(floor(float(s) / 10.0));
          int d0 = int(floor(mod(float(s), 10.0)));
          vec2 u3 = vec2((vUv.x - 0.05) * 5.2, (vUv.y - 0.16) * 1.48);
          vec2 u2 = vec2((vUv.x - 0.26) * 5.2, (vUv.y - 0.16) * 1.48);
          vec2 u1 = vec2((vUv.x - 0.54) * 5.2, (vUv.y - 0.16) * 1.48);
          vec2 u0 = vec2((vUv.x - 0.75) * 5.2, (vUv.y - 0.16) * 1.48);
          lit = max(max(digit7Seg(u3, d3), digit7Seg(u2, d2)), max(digit7Seg(u1, d1), digit7Seg(u0, d0)));
          ghost = max(max(digit7Seg(u3, 8), digit7Seg(u2, 8)), max(digit7Seg(u1, 8), digit7Seg(u0, 8))) * 0.07;
          // Blinking colon
          float blink = step(0.4, fract(uTime * 1.0));
          float colDot = max(
            smoothstep(0.032, 0.018, length((vUv - vec2(0.495, 0.62)) * vec2(1.0, 0.55))),
            smoothstep(0.032, 0.018, length((vUv - vec2(0.495, 0.36)) * vec2(1.0, 0.55)))
          );
          lit = max(lit, colDot * mix(0.25, 1.0, blink));
        } else {
          // Power level bar + single digit (e.g. range burner)
          int lvl = int(clamp(uValue, 0.0, 9.0));
          vec2 u0 = vec2((vUv.x - 0.12) * 3.8, (vUv.y - 0.16) * 1.45);
          lit = digit7Seg(u0, lvl);
          ghost = digit7Seg(u0, 8) * 0.08;
          if (vUv.x > 0.45 && vUv.x < 0.90 && vUv.y > 0.2 && vUv.y < 0.8) {
            float barX = (vUv.x - 0.45) / 0.45;
            float activeBar = step(barX, uValue / 9.0) * step(0.08, fract(barX * 6.0));
            lit = max(lit, activeBar * 0.9);
          }
        }

        // Subtle phosphor flicker + glass diagonal reflection
        float flicker = 0.96 + 0.04 * sin(uTime * 18.0);
        float glare = pow(max(0.0, 1.0 - abs((vUv.x + vUv.y * 0.6) - 0.95) * 2.5), 4.0) * 0.14;
        vec3 segCol = uTint * (lit * 1.45 * flicker * uActive + ghost);
        vec3 col = (bg + segCol) * scan * (0.45 + 0.55 * border) + vec3(glare);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Procedural Emission Shader for Gas Stove Flame Rings & Glowing Heating Coils
 */
export function createProceduralFlameMaterial(globals: GlobalShaderUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: globals.uTime,
      uIntensity: { value: 0.75 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float petals = 0.5 + 0.5 * sin(ang * 14.0 + uTime * 9.0);
        float ring = exp(-pow((r - (0.62 + 0.06 * petals)) * 7.5, 2.0));
        float flick = 0.8 + 0.2 * sin(uTime * 17.0 + ang * 3.0);
        vec3 blueFlame = vec3(0.18, 0.58, 1.0);
        vec3 amberTip = vec3(1.0, 0.58, 0.16);
        vec3 col = mix(blueFlame, amberTip, smoothstep(0.60, 0.82, r) * 0.75);
        float alpha = ring * flick * uIntensity;
        gl_FragColor = vec4(col * alpha * 1.4, alpha);
      }
    `,
  });
}

/**
 * Procedural Emission Shader for Oven Cavity Radiant Coil Glow
 */
export function createOvenCoilMaterial(globals: GlobalShaderUniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: globals.uTime,
      uHeat: { value: 0.55 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform float uHeat;
      varying vec2 vUv;
      void main() {
        float pulse = 0.86 + 0.14 * sin(uTime * 2.6);
        float glow = smoothstep(0.0, 0.6, vUv.y) * smoothstep(1.0, 0.25, abs(vUv.x - 0.5) * 1.9);
        vec3 cold = vec3(0.18, 0.06, 0.03);
        vec3 hot = vec3(1.2, 0.42, 0.12);
        vec3 col = mix(cold, hot, clamp(uHeat * pulse * (0.45 + 0.65 * glow), 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * CACAO (Combined Adaptive Compute Ambient Occlusion) Screen-Space Post-Process Shader
 * Applied cleanly when GPU hardware WebGL is active (auto-skipped on software WebGL).
 */
export const CACAOShader = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uStrength: { value: 0.65 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uStrength;
    varying vec2 vUv;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    void main() {
      vec4 center = texture2D(tDiffuse, vUv);
      if (uStrength <= 0.01) {
        gl_FragColor = center;
        return;
      }

      // Edge-aware adaptive crevice AO (fast 8-tap radial golden-angle kernel)
      vec2 texel = 1.6 / max(uResolution, vec2(1.0));
      float cL = luma(center.rgb);
      float occ = 0.0;
      float angles[8];
      angles[0] = 0.0; angles[1] = 0.785; angles[2] = 1.571; angles[3] = 2.356;
      angles[4] = 3.141; angles[5] = 3.927; angles[6] = 4.712; angles[7] = 5.498;
      for (int i = 0; i < 8; i++) {
        vec2 dir = vec2(cos(angles[i]), sin(angles[i]));
        float s1 = luma(texture2D(tDiffuse, vUv + dir * texel).rgb);
        float s2 = luma(texture2D(tDiffuse, vUv + dir * texel * 2.4).rgb);
        float darker = max(0.0, cL - min(s1, s2));
        occ += clamp(darker * 2.1, 0.0, 0.35);
      }
      // Subtle radial vignette matching luxury dining lighting
      vec2 vigUv = vUv - 0.5;
      float vig = 1.0 - dot(vigUv, vigUv) * 0.42;
      float ao = clamp(1.0 - (occ * 0.14 * uStrength), 0.72, 1.0);
      gl_FragColor = vec4(center.rgb * ao * mix(1.0, vig, uStrength * 0.45), center.a);
    }
  `,
};
