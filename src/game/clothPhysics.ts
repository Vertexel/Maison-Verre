import * as THREE from 'three';

/**
 * High-performance C++-style typed-array Verlet cloth solver.
 * Zero heap allocations per frame — operates directly on Float32Array buffers
 * to drive chef aprons, hanging dish towels, and pleated server sashes with
 * inertia, gravity, airflow turbulence, and body/leg pushback constraints.
 */
export class ClothSolver {
  public readonly cols: number;
  public readonly rows: number;
  public readonly count: number;
  public readonly geometry: THREE.BufferGeometry;

  private readonly pos: Float32Array;
  private readonly prevPos: Float32Array;
  private readonly pinned: Uint8Array;
  private readonly restX: number;
  private readonly restY: number;
  private readonly restDiag: number;
  private readonly posAttr: THREE.BufferAttribute;

  constructor(width: number, height: number, cols = 6, rows = 8) {
    this.cols = cols;
    this.rows = rows;
    this.count = cols * rows;
    this.restX = width / (cols - 1);
    this.restY = height / (rows - 1);
    this.restDiag = Math.hypot(this.restX, this.restY);

    this.pos = new Float32Array(this.count * 3);
    this.prevPos = new Float32Array(this.count * 3);
    this.pinned = new Uint8Array(this.count);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = (c / (cols - 1) - 0.5) * width;
        const y = -(r / (rows - 1)) * height;
        const z = 0;
        this.pos[idx * 3] = x;
        this.pos[idx * 3 + 1] = y;
        this.pos[idx * 3 + 2] = z;
        this.prevPos[idx * 3] = x;
        this.prevPos[idx * 3 + 1] = y;
        this.prevPos[idx * 3 + 2] = z;
        if (r === 0) {
          this.pinned[idx] = 1;
        }
      }
    }

    const uvs = new Float32Array(this.count * 2);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        uvs[idx * 2] = c / (cols - 1);
        uvs[idx * 2 + 1] = 1 - r / (rows - 1);
      }
    }

    const indices: number[] = [];
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = a + cols;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }

    this.geometry = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.pos, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', this.posAttr);
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);
    this.geometry.computeVertexNormals();
  }

  public step(
    dt: number,
    time: number,
    localSpeedZ: number,
    localSpeedX: number,
    legSwing: number,
    windStrength = 0.25
  ): void {
    const dtClamped = Math.min(dt, 0.033);
    const dt2 = dtClamped * dtClamped;
    const damping = 0.91;
    const gravity = -9.8;

    const p = this.pos;
    const pp = this.prevPos;

    // 1. Verlet Integration with airflow & movement inertia
    for (let i = 0; i < this.count; i++) {
      if (this.pinned[i]) continue;
      const i3 = i * 3;
      const x = p[i3];
      const y = p[i3 + 1];
      const z = p[i3 + 2];

      const vx = (x - pp[i3]) * damping;
      const vy = (y - pp[i3 + 1]) * damping;
      const vz = (z - pp[i3 + 2]) * damping;

      pp[i3] = x;
      pp[i3 + 1] = y;
      pp[i3 + 2] = z;

      const wave =
        Math.sin(time * 4.2 + x * 6.5 + y * 5.0) * windStrength +
        Math.cos(time * 2.3 + y * 8.0) * windStrength * 0.45;
      const legPush = Math.max(0, legSwing * 0.85 * Math.sin(x * 8.0 + 0.5));

      const ax = -localSpeedX * 2.4 + wave * 0.35;
      const ay = gravity;
      const az = -localSpeedZ * 3.8 + wave + legPush * 2.0;

      p[i3] = x + vx + ax * dt2;
      p[i3 + 1] = y + vy + ay * dt2;
      p[i3 + 2] = z + vz + az * dt2;
    }

    // 2. Iterative Distance Constraints (Structural + Shear)
    const iterations = 4;
    for (let it = 0; it < iterations; it++) {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const a = r * this.cols + c;
          if (c < this.cols - 1) this.solveConstraint(a, a + 1, this.restX);
          if (r < this.rows - 1) this.solveConstraint(a, a + this.cols, this.restY);
          if (c < this.cols - 1 && r < this.rows - 1) {
            this.solveConstraint(a, a + this.cols + 1, this.restDiag);
          }
        }
      }
      // 3. Keep apron outside thigh/leg plane (+Z is forward)
      for (let i = 0; i < this.count; i++) {
        const i3 = i * 3;
        if (p[i3 + 2] < 0.015) p[i3 + 2] = 0.015;
      }
    }

    this.posAttr.needsUpdate = true;
    this.geometry.computeVertexNormals();
  }

  private solveConstraint(a: number, b: number, restLen: number): void {
    const p = this.pos;
    const a3 = a * 3;
    const b3 = b * 3;
    const dx = p[b3] - p[a3];
    const dy = p[b3 + 1] - p[a3 + 1];
    const dz = p[b3 + 2] - p[a3 + 2];
    const dist = Math.hypot(dx, dy, dz) || 0.0001;
    const diff = (dist - restLen) / dist;

    const pinA = this.pinned[a];
    const pinB = this.pinned[b];
    if (pinA && pinB) return;

    if (pinA) {
      p[b3] -= dx * diff;
      p[b3 + 1] -= dy * diff;
      p[b3 + 2] -= dz * diff;
    } else if (pinB) {
      p[a3] += dx * diff;
      p[a3 + 1] += dy * diff;
      p[a3 + 2] += dz * diff;
    } else {
      const half = diff * 0.5;
      p[a3] += dx * half;
      p[a3 + 1] += dy * half;
      p[a3 + 2] += dz * half;
      p[b3] -= dx * half;
      p[b3 + 1] -= dy * half;
      p[b3 + 2] -= dz * half;
    }
  }

  public dispose(): void {
    this.geometry.dispose();
  }
}
