import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GameAudio} from './audio';
import {
  applyCharacterAndWardrobe,
  BodyguardRig,
  createBodyguardModel,
  createPoliceCarModel,
  createSheruBhaiModel,
  createVehicleModel,
  PoliceRig,
  SheruActorRig,
  VehicleRig,
} from './models';
import {
  createCashNoteTexture,
  createContactShadowTexture,
} from './textures';
import {
  CharacterId,
  GameHudState,
  MobileInputState,
  VEHICLE_SPECS,
  VehicleType,
  WardrobeConfig,
  WeatherPreset,
} from './types';
import {buildOpenWorld, BuiltWorld} from './world';

interface ActiveVehicleEntity {
  id: number;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  vy: number;
  pitch: number;
  roll: number;
}

interface CashBillParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  life: number;
}

interface PoliceUnit {
  rig: PoliceRig;
  x: number;
  z: number;
  yaw: number;
  speed: number;
}

// Pre-allocated Zero-GC math helpers
const _camDesiredPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();

export class SheruGameEngine {
  private container: HTMLElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private world!: BuiltWorld;
  private audio = new GameAudio();
  private isSoftwareGl = false;
  private disposed = false;
  private frameId = 0;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog!: THREE.FogExp2;

  private sheru!: SheruActorRig;
  private bodyguards: BodyguardRig[] = [];
  private bodyguardsActive = false;

  private vehicles: ActiveVehicleEntity[] = [];
  private nextVehicleId = 1;
  private activeVehicle: ActiveVehicleEntity | null = null;
  private policeUnits: PoliceUnit[] = [];

  private cashTex!: THREE.CanvasTexture;
  private shadowTex!: THREE.CanvasTexture;
  private cashBills: CashBillParticle[] = [];
  private rainPoints: THREE.Points | null = null;

  // Player kinematic state (starting just outside Royal Hill Mansion gates facing south-east)
  private playerX = -90;
  private playerY = 0.45;
  private playerZ = -48;
  private playerYaw = 0;
  private playerVy = 0;
  private walkPhase = 0;
  private camYaw = 0;
  private camPitch = 0.28;
  private isDraggingCamera = false;

  // Progression & game state
  private cash = 12_500_000;
  private wantedStars = 0;
  private wantedCooldown = 0;
  private weather: WeatherPreset = 'sunny';
  private character: CharacterId = 'sheru';
  private wardrobe: WardrobeConfig = {
    suit: 'white-gold',
    eyewear: 'gold-aviators',
    headwear: 'gold-crown',
  };

  private keys = new Set<string>();
  private mobileInput: MobileInputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    ascend: false,
    descend: false,
  };

  private clock = new THREE.Clock();
  private elapsed = 0;
  private lastHudPush = 0;
  private vaultTick = 0;
  private toastMsg: string | null = null;
  private toastTimer = 0;
  private snapshotDataUrl: string | null = null;

  private onHudUpdate: (state: GameHudState) => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (state: GameHudState) => void
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.init();
  }

  private detectSoftwareWebGL(): boolean {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private init() {
    this.isSoftwareGl = this.detectSoftwareWebGL();

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      this.pushHud({webglError: 'WebGL is unavailable in this browser.'});
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xbae6fd, 0.0022);
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x7dd3fc);

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.25, 900);

    // Studio Environment Reflections for Gold, Diamond, and Clearcoat Paint
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    // Warm Key Light + Cool Hemisphere Fill
    this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    this.sunLight.position.set(110, 140, 85);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.left = -160;
    this.sunLight.shadow.camera.right = 160;
    this.sunLight.shadow.camera.top = 160;
    this.sunLight.shadow.camera.bottom = -160;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 420;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.shadowTex = createContactShadowTexture();
    this.cashTex = createCashNoteTexture(maxAnisotropy);

    // Build Open-World Island
    this.world = buildOpenWorld(maxAnisotropy);
    this.scene.add(this.world.group);

    // Build Sheru Bhai
    this.sheru = createSheruBhaiModel(this.shadowTex);
    this.sheru.group.position.set(this.playerX, this.playerY, this.playerZ);
    applyCharacterAndWardrobe(this.sheru, this.character, this.wardrobe);
    this.scene.add(this.sheru.group);

    // Build Tiger & Rhino Bodyguards (initially hidden until recruited)
    const tiger = createBodyguardModel('tiger', this.shadowTex);
    const rhino = createBodyguardModel('rhino', this.shadowTex);
    tiger.group.visible = false;
    rhino.group.visible = false;
    this.scene.add(tiger.group, rhino.group);
    this.bodyguards.push(tiger, rhino);

    // Spawn Initial Luxury Garage Fleet around the Island
    this.spawnVehicleAt('hypercar', -82, -46, Math.PI * 0.2);
    this.spawnVehicleAt('diamond-car', -98, -76, Math.PI * 0.15);
    this.spawnVehicleAt('suv', -74, -84, 0);
    this.spawnVehicleAt('helicopter', -68, -94, 0);
    this.spawnVehicleAt('formula', 18, 68, Math.PI / 2);
    this.spawnVehicleAt('superbike', 12, -12, 0);
    this.spawnVehicleAt('jet', 138, -62, 0);

    // Spawn 2 Patrolling Police Cruisers
    [-95, 55].forEach((px, idx) => {
      const rig = createPoliceCarModel(this.shadowTex);
      const pz = idx === 0 ? 78 : -145;
      rig.group.position.set(px, 0, pz);
      this.scene.add(rig.group);
      this.policeUnits.push({rig, x: px, z: pz, yaw: 0, speed: 0});
    });

    // Rain Particle System
    this.initRainSystem();

    // Events
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.applyWeather('sunny');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.showToast('Welcome to Royal Hill, Sheru Bhai!');
    this.pushHud();
    this.startLoop();
  }

  private initRainSystem() {
    const count = 520;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 1] = Math.random() * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  private spawnVehicleAt(
    type: VehicleType,
    x: number,
    z: number,
    yaw: number
  ): ActiveVehicleEntity {
    const rig = createVehicleModel(type, this.shadowTex);
    const y = this.world.groundHeightAt(x, z);
    rig.group.position.set(x, y, z);
    rig.group.rotation.y = yaw;
    this.scene.add(rig.group);
    const entity: ActiveVehicleEntity = {
      id: this.nextVehicleId++,
      rig,
      x,
      y,
      z,
      yaw,
      speed: 0,
      vy: 0,
      pitch: 0,
      roll: 0,
    };
    this.vehicles.push(entity);
    return entity;
  }

  // Public Interactive Commands
  public summonVehicle(type: VehicleType) {
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const dist = 7.5;
    const sx = this.playerX + Math.sin(this.playerYaw) * dist;
    const sz = this.playerZ + Math.cos(this.playerYaw) * dist;
    const spawned = this.spawnVehicleAt(type, sx, sz, this.playerYaw + Math.PI / 2);
    spawned.y += 1.5; // Dramatic drop-in
    this.audio.playClick();
    this.showToast(`${VEHICLE_SPECS[type].name} delivered!`);
    this.pushHud();
  }

  public toggleEnterExitVehicle() {
    if (this.activeVehicle) {
      this.exitVehicle();
      return;
    }
    const nearest = this.findNearestVehicle();
    if (!nearest) {
      this.showToast('Koi gadi kareeb nahi — Phone se summon karein!');
      return;
    }
    this.activeVehicle = nearest;
    this.sheru.group.visible = false;
    this.audio.playClick();
    this.showToast(`Driving ${VEHICLE_SPECS[nearest.rig.type].name}`);
    this.pushHud();
  }

  private exitVehicle() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    this.playerX = v.x + Math.cos(v.yaw) * 3.2;
    this.playerZ = v.z - Math.sin(v.yaw) * 3.2;
    this.playerY = Math.max(v.y, this.world.groundHeightAt(this.playerX, this.playerZ));
    this.playerYaw = v.yaw;
    this.playerVy = 0;
    this.activeVehicle = null;
    this.sheru.group.visible = true;
    this.sheru.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.audio.playClick();
    this.pushHud();
  }

  public makeItRain() {
    this.audio.playMakeItRain();
    const originX = this.activeVehicle ? this.activeVehicle.x : this.playerX;
    const originY = (this.activeVehicle ? this.activeVehicle.y : this.playerY) + 3.2;
    const originZ = this.activeVehicle ? this.activeVehicle.z : this.playerZ;

    const noteGeo = new THREE.PlaneGeometry(0.65, 0.34);
    const noteMat = new THREE.MeshBasicMaterial({
      map: this.cashTex,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 42; i++) {
      if (this.cashBills.length > 160) break;
      const mesh = new THREE.Mesh(noteGeo, noteMat);
      mesh.position.set(
        originX + (Math.random() - 0.5) * 1.4,
        originY + Math.random() * 1.2,
        originZ + (Math.random() - 0.5) * 1.4
      );
      this.scene.add(mesh);
      this.cashBills.push({
        mesh,
        vx: (Math.random() - 0.5) * 7,
        vy: 3.5 + Math.random() * 4.5,
        vz: (Math.random() - 0.5) * 7,
        rx: (Math.random() - 0.5) * 8,
        ry: (Math.random() - 0.5) * 8,
        life: 3.2 + Math.random() * 1.2,
      });
    }
    this.showToast('Paisa hi paisa! Make It Rain!');
  }

  public honkOrBoost() {
    this.audio.playHonk();
    if (this.activeVehicle) {
      const spec = VEHICLE_SPECS[this.activeVehicle.rig.type];
      const maxSpeedMs = spec.topSpeedKmh / 3.6;
      this.activeVehicle.speed = Math.min(
        maxSpeedMs * 1.15,
        this.activeVehicle.speed + 12
      );
      this.showToast('Nitro Boost!');
    }
  }

  public setWardrobe(next: WardrobeConfig) {
    this.wardrobe = next;
    applyCharacterAndWardrobe(this.sheru, this.character, this.wardrobe);
    this.audio.playClick();
    this.pushHud();
  }

  public setCharacter(next: CharacterId) {
    this.character = next;
    applyCharacterAndWardrobe(this.sheru, this.character, this.wardrobe);
    this.audio.playClick();
    const label =
      next === 'sheru'
        ? 'Sheru Bhai'
        : next === 'sherni'
        ? 'Sherni Boss'
        : 'Chhotu Sheru';
    this.showToast(`Switched to ${label}`);
    this.pushHud();
  }

  public toggleBodyguards() {
    this.bodyguardsActive = !this.bodyguardsActive;
    this.bodyguards.forEach((bg, idx) => {
      bg.group.visible = this.bodyguardsActive && !this.activeVehicle;
      if (this.bodyguardsActive) {
        const offset = idx === 0 ? -2.2 : 2.2;
        bg.group.position.set(
          this.playerX + offset,
          this.playerY,
          this.playerZ - 2.4
        );
      }
    });
    this.audio.playClick();
    this.showToast(
      this.bodyguardsActive
        ? 'Tiger & Rhino Bodyguards on duty!'
        : 'Bodyguards dismissed'
    );
    this.pushHud();
  }

  public applyWeather(preset: WeatherPreset) {
    this.weather = preset;
    if (this.rainPoints) {
      this.rainPoints.visible = preset === 'rain';
    }
    if (preset === 'sunny') {
      this.scene.background = new THREE.Color(0x7dd3fc);
      this.fog.color.setHex(0xbae6fd);
      this.fog.density = 0.0019;
      this.sunLight.color.setHex(0xfffbeb);
      this.sunLight.intensity = 1.85;
      this.sunLight.position.set(110, 140, 85);
      this.hemiLight.intensity = 0.72;
    } else if (preset === 'sunset') {
      this.scene.background = new THREE.Color(0xfb923c);
      this.fog.color.setHex(0xfdba74);
      this.fog.density = 0.0024;
      this.sunLight.color.setHex(0xfed7aa);
      this.sunLight.intensity = 1.55;
      this.sunLight.position.set(-140, 55, 65);
      this.hemiLight.intensity = 0.55;
    } else if (preset === 'rain') {
      this.scene.background = new THREE.Color(0x475569);
      this.fog.color.setHex(0x64748b);
      this.fog.density = 0.0042;
      this.sunLight.color.setHex(0xcbd5e1);
      this.sunLight.intensity = 0.95;
      this.sunLight.position.set(70, 120, 60);
      this.hemiLight.intensity = 0.58;
    } else {
      // Night
      this.scene.background = new THREE.Color(0x020617);
      this.fog.color.setHex(0x0f172a);
      this.fog.density = 0.0034;
      this.sunLight.color.setHex(0x93c5fd);
      this.sunLight.intensity = 0.6;
      this.sunLight.position.set(-80, 110, -70);
      this.hemiLight.intensity = 0.38;
    }

    // Toggle Streetlight Glow
    const bulbEmissive = preset === 'night' || preset === 'sunset' ? 1.8 : 0.2;
    this.world.streetLights.forEach((b) => {
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = bulbEmissive;
    });

    this.pushHud();
  }

  public toggleMute() {
    this.audio.setMuted(!this.audio.isMuted());
    this.pushHud();
  }

  public captureSnapshot() {
    // Must render right before toDataURL because drawingBuffer clears after present
    this.renderer.render(this.scene, this.camera);
    try {
      this.snapshotDataUrl = this.renderer.domElement.toDataURL('image/png');
      this.audio.playClick();
      this.showToast('Sheru Snap saved to Phone!');
      this.pushHud();
    } catch {
      this.showToast('Snapshot failed');
    }
  }

  public clearSnapshot() {
    this.snapshotDataUrl = null;
    this.pushHud();
  }

  public setMobileInput(partial: Partial<MobileInputState>) {
    Object.assign(this.mobileInput, partial);
  }

  public triggerJump() {
    if (!this.activeVehicle) {
      const ground = this.world.groundHeightAt(this.playerX, this.playerZ);
      if (this.playerY <= ground + 0.08) {
        this.playerVy = 9.5;
      }
    }
  }

  private showToast(msg: string) {
    this.toastMsg = msg;
    this.toastTimer = 2.8;
  }

  private findNearestVehicle(): ActiveVehicleEntity | null {
    let best: ActiveVehicleEntity | null = null;
    let bestDist = 6.2;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.playerX, v.z - this.playerZ);
      if (d < bestDist) {
        bestDist = d;
        best = v;
      }
    }
    return best;
  }

  private resolveCollisions(x: number, z: number, radius: number): [number, number] {
    let nx = x;
    let nz = z;
    for (const c of this.world.colliders) {
      const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = radius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      }
    }
    // Keep inside island shoreline unless flying
    if (!this.activeVehicle || !VEHICLE_SPECS[this.activeVehicle.rig.type].isAircraft) {
      const r = Math.hypot(nx, nz);
      if (r > 228) {
        nx = (nx / r) * 228;
        nz = (nz / r) * 228;
      }
    }
    return [nx, nz];
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += dt;

      this.updateSimulation(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateSimulation(dt: number) {
    const forwardIn =
      this.keys.has('KeyW') ||
      this.keys.has('ArrowUp') ||
      this.mobileInput.forward;
    const backwardIn =
      this.keys.has('KeyS') ||
      this.keys.has('ArrowDown') ||
      this.mobileInput.backward;
    const leftIn =
      this.keys.has('KeyA') ||
      this.keys.has('ArrowLeft') ||
      this.mobileInput.left;
    const rightIn =
      this.keys.has('KeyD') ||
      this.keys.has('ArrowRight') ||
      this.mobileInput.right;
    const sprintIn = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const ascendIn = this.keys.has('Space') || this.keys.has('KeyQ') || this.mobileInput.ascend;
    const descendIn = this.keys.has('KeyC') || this.keys.has('KeyZ') || this.mobileInput.descend;

    // 1. Update Active Vehicle or On-Foot Sheru Bhai
    let speedKmh = 0;
    let subjectX = this.playerX;
    let subjectY = this.playerY;
    let subjectZ = this.playerZ;
    let subjectYaw = this.playerYaw;

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const spec = VEHICLE_SPECS[v.rig.type];
      const maxSpeedMs = spec.topSpeedKmh / 3.6;

      if (forwardIn) v.speed += spec.acceleration * dt;
      else if (backwardIn) v.speed -= spec.acceleration * 0.7 * dt;
      else v.speed *= Math.exp(-2.2 * dt);

      v.speed = THREE.MathUtils.clamp(v.speed, -maxSpeedMs * 0.35, maxSpeedMs);

      const steerInput = (leftIn ? 1 : 0) - (rightIn ? 1 : 0);
      if (spec.isAircraft) {
        const turnRate = v.rig.type === 'jet' ? 1.55 : 1.95;
        v.yaw += steerInput * turnRate * dt;
        if (ascendIn) v.vy = THREE.MathUtils.damp(v.vy, 16, 4, dt);
        else if (descendIn) v.vy = THREE.MathUtils.damp(v.vy, -14, 4, dt);
        else v.vy = THREE.MathUtils.damp(v.vy, 0, 5, dt);

        v.y += v.vy * dt;
        const ground = this.world.groundHeightAt(v.x, v.z);
        if (v.y < ground) {
          v.y = ground;
          v.vy = 0;
        }
        v.y = Math.min(v.y, 130);

        v.x += Math.sin(v.yaw) * v.speed * dt;
        v.z += Math.cos(v.yaw) * v.speed * dt;

        // Aircraft banking & pitch
        const targetRoll = -steerInput * 0.42 * (Math.abs(v.speed) / maxSpeedMs + 0.25);
        const targetPitch = v.rig.type === 'helicopter' ? (v.speed / maxSpeedMs) * 0.22 : -v.vy * 0.02;
        v.roll = THREE.MathUtils.damp(v.roll, targetRoll, 6, dt);
        v.pitch = THREE.MathUtils.damp(v.pitch, targetPitch, 6, dt);
        v.rig.chassisGroup.rotation.z = v.roll;
        v.rig.chassisGroup.rotation.x = v.pitch;

        if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += 22 * dt;
        if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += 28 * dt;
      } else {
        const steerStrength = Math.min(1, Math.abs(v.speed) / 6 + 0.18);
        const dirSign = v.speed >= -0.5 ? 1 : -1;
        v.yaw += steerInput * 2.35 * steerStrength * dirSign * dt;

        const nextX = v.x + Math.sin(v.yaw) * v.speed * dt;
        const nextZ = v.z + Math.cos(v.yaw) * v.speed * dt;
        const [rx, rz] = this.resolveCollisions(nextX, nextZ, 1.9);
        v.x = rx;
        v.z = rz;

        const ground = this.world.groundHeightAt(v.x, v.z);
        if (v.y > ground + 0.05) {
          v.vy -= 22 * dt;
          v.y += v.vy * dt;
          if (v.y <= ground) {
            v.y = ground;
            v.vy = 0;
          }
        } else {
          if (ground > v.y + 0.2 && Math.abs(v.speed) > 18) {
            v.vy = Math.abs(v.speed) * 0.26; // Stunt ramp launch!
          }
          v.y = ground;
        }

        // Spin wheels & superbike lean
        v.rig.wheels.forEach((w) => {
          w.rotation.x += (v.speed / 0.45) * dt;
        });
        if (v.rig.type === 'superbike') {
          v.rig.chassisGroup.rotation.z = THREE.MathUtils.damp(
            v.rig.chassisGroup.rotation.z,
            -steerInput * 0.36 * steerStrength,
            8,
            dt
          );
        }
      }

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.y = v.yaw;

      this.playerX = v.x;
      this.playerY = v.y;
      this.playerZ = v.z;
      this.playerYaw = v.yaw;
      speedKmh = Math.round(Math.abs(v.speed) * 3.6);

      // Speeding triggers Wanted Stars!
      if (speedKmh > 175 && this.wantedStars < 2 && Math.random() < dt * 0.35) {
        this.wantedStars = Math.min(5, this.wantedStars + 1);
        this.wantedCooldown = 14;
        this.showToast('Overspeeding! Police alert!');
      }
    } else {
      // On-Foot Sheru Bhai Movement
      const moveZ = (forwardIn ? 1 : 0) - (backwardIn ? 1 : 0);
      const turnX = (leftIn ? 1 : 0) - (rightIn ? 1 : 0);
      this.playerYaw += turnX * 2.8 * dt;

      const walkSpeed = sprintIn ? 14.5 : 8.2;
      const vx = Math.sin(this.playerYaw) * moveZ * walkSpeed;
      const vz = Math.cos(this.playerYaw) * moveZ * walkSpeed;

      const [rx, rz] = this.resolveCollisions(
        this.playerX + vx * dt,
        this.playerZ + vz * dt,
        0.75
      );
      this.playerX = rx;
      this.playerZ = rz;

      const ground = this.world.groundHeightAt(this.playerX, this.playerZ);
      this.playerVy -= 24 * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= ground) {
        this.playerY = ground;
        this.playerVy = 0;
      }

      // Limb Walk Cycle Animation
      const isMoving = Math.abs(moveZ) > 0.01;
      if (isMoving) {
        this.walkPhase += dt * (sprintIn ? 14 : 9.5);
        const swing = Math.sin(this.walkPhase) * 0.65;
        this.sheru.leftLeg.rotation.x = swing;
        this.sheru.rightLeg.rotation.x = -swing;
        this.sheru.leftArm.rotation.x = -swing * 0.75;
        this.sheru.rightArm.rotation.x = swing * 0.75;
      } else {
        this.sheru.leftLeg.rotation.x = THREE.MathUtils.damp(this.sheru.leftLeg.rotation.x, 0, 10, dt);
        this.sheru.rightLeg.rotation.x = THREE.MathUtils.damp(this.sheru.rightLeg.rotation.x, 0, 10, dt);
        this.sheru.leftArm.rotation.x = THREE.MathUtils.damp(this.sheru.leftArm.rotation.x, 0, 10, dt);
        this.sheru.rightArm.rotation.x = THREE.MathUtils.damp(this.sheru.rightArm.rotation.x, 0, 10, dt);
      }

      this.sheru.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.sheru.group.rotation.y = this.playerYaw;
      speedKmh = isMoving ? Math.round(walkSpeed * 3.6) : 0;
    }

    subjectX = this.playerX;
    subjectY = this.playerY;
    subjectZ = this.playerZ;
    subjectYaw = this.playerYaw;

    // 2. Bodyguard Formation Follow
    if (this.bodyguardsActive) {
      this.bodyguards.forEach((bg, idx) => {
        bg.group.visible = !this.activeVehicle;
        if (!bg.group.visible) return;
        const sideOffset = idx === 0 ? -2.2 : 2.2;
        const backOffset = -2.4;
        const targetX =
          subjectX +
          Math.cos(subjectYaw) * sideOffset +
          Math.sin(subjectYaw) * backOffset;
        const targetZ =
          subjectZ -
          Math.sin(subjectYaw) * sideOffset +
          Math.cos(subjectYaw) * backOffset;
        const dx = targetX - bg.group.position.x;
        const dz = targetZ - bg.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.25) {
          const step = Math.min(dist, 12.5 * dt);
          bg.group.position.x += (dx / dist) * step;
          bg.group.position.z += (dz / dist) * step;
          bg.group.rotation.y = Math.atan2(dx, dz);
          const swing = Math.sin(this.elapsed * 10 + idx) * 0.55;
          bg.leftLeg.rotation.x = swing;
          bg.rightLeg.rotation.x = -swing;
          bg.leftArm.rotation.x = -swing * 0.7;
          bg.rightArm.rotation.x = swing * 0.7;
        }
        bg.group.position.y = this.world.groundHeightAt(
          bg.group.position.x,
          bg.group.position.z
        );
      });
    }

    // 3. Mansion Sliding Gold Gates Automation
    const gateDist = Math.hypot(
      subjectX - this.world.gateCenter.x,
      subjectZ - this.world.gateCenter.z
    );
    const gateOpenOffset = gateDist < 16 ? 7.5 : 0;
    this.world.leftGate.position.x = THREE.MathUtils.damp(
      this.world.leftGate.position.x,
      -90 - 4.0 - gateOpenOffset,
      6,
      dt
    );
    this.world.rightGate.position.x = THREE.MathUtils.damp(
      this.world.rightGate.position.x,
      -90 + 4.0 + gateOpenOffset,
      6,
      dt
    );

    // 4. Mansion Gold Vault Passive Income
    const inVault =
      Math.hypot(
        subjectX - this.world.vaultCenter.x,
        subjectZ - this.world.vaultCenter.z
      ) < 7.5 && subjectY < 3;
    if (inVault) {
      this.vaultTick += dt;
      if (this.vaultTick >= 1.2) {
        this.vaultTick = 0;
        this.cash += 25000;
        this.audio.playCashChime();
      }
      if (this.wantedStars > 0) {
        this.wantedStars = 0;
        this.showToast('Safe inside Royal Vault — Wanted cleared!');
      }
    }

    // 5. Cash Pickups Spin & Collect
    for (const p of this.world.pickups) {
      if (p.collectedAt !== null) {
        if (this.elapsed - p.collectedAt > 20) {
          p.collectedAt = null;
          p.mesh.visible = true;
        }
        continue;
      }
      p.mesh.rotation.y += 2.2 * dt;
      p.mesh.position.y = 1.15 + Math.sin(this.elapsed * 3 + p.x) * 0.22;
      if (Math.hypot(subjectX - p.x, subjectZ - p.z) < 3.0 && subjectY < 4) {
        p.collectedAt = this.elapsed;
        p.mesh.visible = false;
        this.cash += 50000;
        this.audio.playCashChime();
        this.showToast('+$50,000 Cash Collected!');
      }
    }

    // 6. Make It Rain Cash Particles
    for (let i = this.cashBills.length - 1; i >= 0; i--) {
      const b = this.cashBills[i];
      b.life -= dt;
      b.vy -= 5.8 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.rotation.x += b.rx * dt;
      b.mesh.rotation.y += b.ry * dt;
      if (b.life <= 0 || b.mesh.position.y < -0.5) {
        this.scene.remove(b.mesh);
        this.cashBills.splice(i, 1);
      }
    }

    // 7. Rain Weather Animation
    if (this.rainPoints && this.rainPoints.visible) {
      this.rainPoints.position.set(subjectX, 0, subjectZ);
      const posAttr = this.rainPoints.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - 34 * dt;
        if (y < 0) y = 40;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    // 8. Police Chase & Patrol AI
    for (const cop of this.policeUnits) {
      const flash = Math.floor(this.elapsed * 8) % 2 === 0;
      (cop.rig.redBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
        this.wantedStars > 0 && flash ? 2.4 : 0.3;
      (cop.rig.blueBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
        this.wantedStars > 0 && !flash ? 2.4 : 0.3;

      if (this.wantedStars > 0) {
        const dx = subjectX - cop.x;
        const dz = subjectZ - cop.z;
        const dist = Math.hypot(dx, dz);
        const targetYaw = Math.atan2(dx, dz);
        cop.yaw = targetYaw;
        const chaseSpeed = 16 + this.wantedStars * 3;
        if (dist > 6.5) {
          cop.x += Math.sin(cop.yaw) * chaseSpeed * dt;
          cop.z += Math.cos(cop.yaw) * chaseSpeed * dt;
        }
        cop.rig.wheels.forEach((w) => (w.rotation.x += chaseSpeed * dt));
      } else {
        // Gentle patrol loop on highway
        cop.yaw += 0.28 * dt;
        cop.x += Math.sin(cop.yaw) * 8 * dt;
        cop.z += Math.cos(cop.yaw) * 8 * dt;
        cop.rig.wheels.forEach((w) => (w.rotation.x += 8 * dt));
      }
      cop.rig.group.position.set(
        cop.x,
        this.world.groundHeightAt(cop.x, cop.z),
        cop.z
      );
      cop.rig.group.rotation.y = cop.yaw;
    }

    if (this.wantedStars > 0) {
      this.wantedCooldown -= dt;
      if (this.wantedCooldown <= 0) {
        this.wantedStars = Math.max(0, this.wantedStars - 1);
        this.wantedCooldown = 10;
      }
    }

    // 9. Smooth Third-Person Chase Camera with Dynamic Speed FOV
    const isAircraft =
      this.activeVehicle && VEHICLE_SPECS[this.activeVehicle.rig.type].isAircraft;
    const followDist = this.activeVehicle ? (isAircraft ? 16.5 : 10.5) : 7.0;
    const followHeight = this.activeVehicle ? (isAircraft ? 5.6 : 3.8) : 3.2;

    const effectiveYaw = this.isDraggingCamera
      ? subjectYaw + this.camYaw
      : subjectYaw + this.camYaw;

    _camDesiredPos.set(
      subjectX - Math.sin(effectiveYaw) * followDist,
      subjectY + followHeight + Math.sin(this.camPitch) * 3.5,
      subjectZ - Math.cos(effectiveYaw) * followDist
    );

    const dampLambda = this.activeVehicle ? 6.5 : 9.0;
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      _camDesiredPos.x,
      dampLambda,
      dt
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      Math.max(_camDesiredPos.y, 1.2),
      dampLambda,
      dt
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      _camDesiredPos.z,
      dampLambda,
      dt
    );

    _camLookTarget.set(subjectX, subjectY + 1.8, subjectZ);
    this.camera.lookAt(_camLookTarget);

    // Dynamic Speed FOV Widening
    const targetFov = 62 + Math.min(18, speedKmh * 0.06);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
      this.camera.updateProjectionMatrix();
    }

    // Keep shadow frustum centered near player
    this.sunLight.target.position.set(subjectX, 0, subjectZ);
    this.sunLight.position.set(subjectX + 95, 130, subjectZ + 75);

    // 10. Continuous Web Audio Update
    const speedRatio = this.activeVehicle
      ? Math.abs(this.activeVehicle.speed) /
        (VEHICLE_SPECS[this.activeVehicle.rig.type].topSpeedKmh / 3.6)
      : 0;
    this.audio.updateContinuous(
      speedRatio,
      !!this.activeVehicle,
      !!isAircraft,
      this.wantedStars,
      this.elapsed
    );

    // Toast timer & throttled HUD sync
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastMsg = null;
      }
    }

    if (this.elapsed - this.lastHudPush > 0.1) {
      this.lastHudPush = this.elapsed;
      this.pushHud({
        speedKmh,
        altitudeM: Math.max(0, Math.round(subjectY)),
        isVaultActive: inVault,
      });
    }
  }

  private pushHud(overrides: Partial<GameHudState> = {}) {
    const nearby = this.activeVehicle ? null : this.findNearestVehicle();
    this.onHudUpdate({
      cash: this.cash,
      wantedStars: this.wantedStars,
      speedKmh: overrides.speedKmh ?? 0,
      altitudeM: overrides.altitudeM ?? Math.max(0, Math.round(this.playerY)),
      zoneName: this.world
        ? this.world.getZoneName(this.playerX, this.playerZ)
        : 'Royal Hill Mansion',
      character: this.character,
      bodyguardsActive: this.bodyguardsActive,
      activeVehicle: this.activeVehicle ? this.activeVehicle.rig.type : null,
      nearbyVehicle: nearby ? nearby.rig.type : null,
      isVaultActive: overrides.isVaultActive ?? false,
      weather: this.weather,
      wardrobe: this.wardrobe,
      isMuted: this.audio.isMuted(),
      webglError: overrides.webglError ?? null,
      lastToast: this.toastMsg,
      snapshotDataUrl: this.snapshotDataUrl,
    });
  }

  private handleResize = () => {
    if (!this.renderer || !this.camera) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
        e.code
      )
    ) {
      e.preventDefault();
    }
    this.keys.add(e.code);

    if (e.code === 'KeyE') this.toggleEnterExitVehicle();
    if (e.code === 'KeyR') this.makeItRain();
    if (e.code === 'Space' && !this.activeVehicle) this.triggerJump();
    if (e.code === 'KeyF') this.honkOrBoost();
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (e.button === 0) {
      this.isDraggingCamera = true;
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.isDraggingCamera) return;
    this.camYaw -= e.movementX * 0.0055;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + e.movementY * 0.004,
      -0.1,
      0.85
    );
  };

  private handlePointerUp = () => {
    this.isDraggingCamera = false;
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.pushHud({webglError: 'WebGL context lost — attempting restore...'});
  };

  private handleContextRestored = () => {
    this.pushHud({webglError: null});
    this.startLoop();
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('pointerdown', this.handlePointerDown);
      canvas.removeEventListener('webglcontextlost', this.handleContextLost);
      canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

      this.scene?.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      this.renderer.dispose();
      canvas.remove();
    }

    this.audio.dispose();
  }
}
