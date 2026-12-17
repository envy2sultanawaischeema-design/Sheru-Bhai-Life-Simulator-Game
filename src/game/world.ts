import * as THREE from 'three';
import {
  createBlackGoldMarbleTexture,
  createCashNoteTexture,
  createCourtyardStoneTexture,
  createGrassTexture,
  createMarbleTexture,
  createRoadTexture,
  createRunwayTexture,
  createSheruMarqueeTexture,
  createSkyDomeTexture,
} from './textures';

export interface WorldBoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface StuntRamp {
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  rotY: number;
}

export interface CashPickup {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  collectedAt: number | null;
}

export interface BuiltWorld {
  group: THREE.Group;
  skyDome: THREE.Mesh;
  colliders: WorldBoxCollider[];
  ramps: StuntRamp[];
  pickups: CashPickup[];
  fountainDrops: THREE.Points;
  leftGate: THREE.Mesh;
  rightGate: THREE.Mesh;
  gateCenter: THREE.Vector3;
  vaultCenter: THREE.Vector3;
  streetLights: THREE.Mesh[];
  groundHeightAt: (x: number, z: number) => number;
  getZoneName: (x: number, z: number) => string;
}

export function buildOpenWorld(maxAnisotropy: number): BuiltWorld {
  const group = new THREE.Group();
  const colliders: WorldBoxCollider[] = [];
  const ramps: StuntRamp[] = [];
  const pickups: CashPickup[] = [];
  const streetLights: THREE.Mesh[] = [];

  const grassTex = createGrassTexture(maxAnisotropy);
  const roadTex = createRoadTexture(maxAnisotropy);
  const stoneTex = createCourtyardStoneTexture(maxAnisotropy);
  const marbleTex = createMarbleTexture(maxAnisotropy);
  const blackGoldTex = createBlackGoldMarbleTexture(maxAnisotropy);
  const marqueeTex = createSheruMarqueeTexture(maxAnisotropy);
  const runwayTex = createRunwayTexture(maxAnisotropy);
  const cashTex = createCashNoteTexture(maxAnisotropy);
  const skyTex = createSkyDomeTexture();

  // 0. Painted Sky Dome with Cumulus Clouds
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(620, 32, 16),
    new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    })
  );
  group.add(skyDome);

  // 1. Ocean Perimeter
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.22,
      metalness: 0.1,
      clearcoat: 0.75,
    })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1.15;
  ocean.receiveShadow = true;
  group.add(ocean);

  // 2. Sandy Beach Island Base
  const beach = new THREE.Mesh(
    new THREE.CylinderGeometry(245, 255, 1.3, 48),
    new THREE.MeshStandardMaterial({color: 0xdcc593, roughness: 0.92})
  );
  beach.position.y = -0.68;
  beach.receiveShadow = true;
  group.add(beach);

  // 3. Smooth Lush Green Island Terrain
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(224, 228, 0.35, 48),
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  island.position.y = -0.175;
  island.receiveShadow = true;
  group.add(island);

  // 4. Paved Highway Network
  const addRoadSegment = (
    x: number,
    z: number,
    w: number,
    l: number,
    rotY = 0
  ) => {
    const tex = roadTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, Math.max(1, Math.round(l / 18)));
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(w, l),
      new THREE.MeshStandardMaterial({map: tex, roughness: 0.86})
    );
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rotY;
    road.position.set(x, 0.03, z);
    road.receiveShadow = true;
    group.add(road);
  };

  addRoadSegment(0, -145, 16, 260, Math.PI / 2);
  addRoadSegment(0, 145, 16, 260, Math.PI / 2);
  addRoadSegment(-138, 0, 16, 290, 0);
  addRoadSegment(78, 0, 16, 290, 0);
  addRoadSegment(0, 0, 15, 220, Math.PI / 2);
  addRoadSegment(0, 0, 15, 290, 0);

  // 5. Royal Hill Mansion Estate (-90, -90) — Ornate Travertine & Black-Gold Palace
  const mansionX = -90;
  const mansionZ = -90;

  // Paved Stone Driveway & Forecourt extending outside the gate
  const forecourt = new THREE.Mesh(
    new THREE.BoxGeometry(58, 0.14, 34),
    new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.72,
    })
  );
  forecourt.position.set(mansionX, 0.07, mansionZ + 52);
  forecourt.receiveShadow = true;
  group.add(forecourt);

  // Main Marble Courtyard Deck
  const mansionDeck = new THREE.Mesh(
    new THREE.BoxGeometry(84, 0.45, 80),
    new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.65,
      metalness: 0.04,
    })
  );
  mansionDeck.position.set(mansionX, 0.225, mansionZ);
  mansionDeck.receiveShadow = true;
  group.add(mansionDeck);

  // Ornate Perimeter Walls & Automated Sliding Gold Gates
  const travertineMat = new THREE.MeshStandardMaterial({
    color: 0xd9cebc,
    roughness: 0.62,
  });
  const warmPlasterMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.58,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a426,
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 0.5,
  });
  const blackMarbleMat = new THREE.MeshStandardMaterial({
    map: blackGoldTex,
    roughness: 0.25,
    metalness: 0.25,
  });
  const windowGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.5,
    roughness: 0.12,
    clearcoat: 1.0,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.18,
  });

  const addWall = (x: number, z: number, w: number, h: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), travertineMat);
    wall.position.set(x, 0.45 + h / 2, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      height: h,
    });
  };

  addWall(mansionX, mansionZ - 39.5, 84, 3.2, 1.2);
  addWall(mansionX - 41.5, mansionZ, 1.2, 3.2, 80);
  addWall(mansionX + 41.5, mansionZ, 1.2, 3.2, 80);
  addWall(mansionX - 25.5, mansionZ + 39.5, 33, 3.0, 1.2);
  addWall(mansionX + 25.5, mansionZ + 39.5, 33, 3.0, 1.2);

  // Gold Gate Pillars
  [-9.5, 9.5].forEach((ox) => {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 4.4, 2.2),
      travertineMat
    );
    pillar.position.set(mansionX + ox, 2.65, mansionZ + 39.5);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 2.6), goldMat);
    cap.position.set(mansionX + ox, 5.05, mansionZ + 39.5);
    group.add(pillar, cap);
  });

  // Automated Sliding Gold Gates
  const leftGate = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 2.8, 0.45),
    goldMat
  );
  leftGate.position.set(mansionX - 4.2, 1.85, mansionZ + 39.5);
  leftGate.castShadow = true;

  const rightGate = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 2.8, 0.45),
    goldMat
  );
  rightGate.position.set(mansionX + 4.2, 1.85, mansionZ + 39.5);
  rightGate.castShadow = true;
  group.add(leftGate, rightGate);

  const gateCenter = new THREE.Vector3(mansionX, 0, mansionZ + 39.5);

  // TWO-STORY MANSION PALACE (Back at z = mansionZ - 22)
  const villaZ = mansionZ - 22;
  const villa = new THREE.Mesh(
    new THREE.BoxGeometry(56, 15.5, 22),
    warmPlasterMat
  );
  villa.position.set(mansionX, 8.2, villaZ);
  villa.castShadow = true;
  villa.receiveShadow = true;
  group.add(villa);
  colliders.push({
    minX: mansionX - 28,
    maxX: mansionX + 28,
    minZ: villaZ - 11,
    maxZ: villaZ + 11,
    height: 16,
  });

  // Gold Cornice Roof Trim
  const villaRoof = new THREE.Mesh(
    new THREE.BoxGeometry(58, 1.1, 24),
    goldMat
  );
  villaRoof.position.set(mansionX, 16.5, villaZ);
  villaRoof.castShadow = true;
  group.add(villaRoof);

  // Center Black-Gold Marble Tower with "SHERU BHAI" Marquee
  const centerTower = new THREE.Mesh(
    new THREE.BoxGeometry(17.5, 19.5, 4.5),
    blackMarbleMat
  );
  centerTower.position.set(mansionX, 10.2, villaZ + 10.2);
  centerTower.castShadow = true;
  group.add(centerTower);

  // SHERU BHAI Marquee Billboard Face
  const marqueePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 8),
    new THREE.MeshStandardMaterial({
      map: marqueeTex,
      roughness: 0.35,
      metalness: 0.25,
    })
  );
  marqueePanel.position.set(mansionX, 14.5, villaZ + 12.52);
  group.add(marqueePanel);

  // Grand Pillared Portico & Warm Glowing Palace Doors
  const porticoRoof = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.9, 7.5),
    travertineMat
  );
  porticoRoof.position.set(mansionX, 8.6, villaZ + 13.8);
  porticoRoof.castShadow = true;
  const porticoTrim = new THREE.Mesh(
    new THREE.BoxGeometry(18.4, 0.35, 7.9),
    goldMat
  );
  porticoTrim.position.set(mansionX, 9.15, villaZ + 13.8);
  group.add(porticoRoof, porticoTrim);

  [-7.2, -3.4, 3.4, 7.2].forEach((ox) => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.58, 8.0, 14),
      travertineMat
    );
    col.position.set(mansionX + ox, 4.45, villaZ + 16.5);
    col.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 1.4), goldMat);
    base.position.set(mansionX + ox, 0.75, villaZ + 16.5);
    group.add(col, base);
  });

  const palaceDoor = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 6.2, 0.4),
    new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );
  palaceDoor.position.set(mansionX, 3.55, villaZ + 11.15);
  group.add(palaceDoor);

  // Palace Windows & Gold Balconies on Left and Right Wings
  [-21, -14, 14, 21].forEach((ox) => {
    // Ground floor tall window
    const w1 = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 5.2, 0.3),
      windowGlassMat
    );
    w1.position.set(mansionX + ox, 4.2, villaZ + 11.05);
    // Second floor tall window
    const w2 = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 4.8, 0.3),
      windowGlassMat
    );
    w2.position.set(mansionX + ox, 11.8, villaZ + 11.05);
    group.add(w1, w2);
  });

  [-17.5, 17.5].forEach((ox) => {
    const balconyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.35, 3.0),
      travertineMat
    );
    balconyFloor.position.set(mansionX + ox, 8.8, villaZ + 12.2);
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 1.0, 0.18),
      goldMat
    );
    rail.position.set(mansionX + ox, 9.45, villaZ + 13.6);
    group.add(balconyFloor, rail);
  });

  // Circular Courtyard Water Fountain (Right-center of driveway, just like reference!)
  const fountainX = mansionX + 14;
  const fountainZ = mansionZ + 14;
  const poolOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.6, 1.0, 28),
    travertineMat
  );
  poolOuter.position.set(fountainX, 0.95, fountainZ);
  poolOuter.castShadow = true;

  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 6.5, 0.85, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  poolWater.position.set(fountainX, 1.05, fountainZ);

  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 1.4, 2.2, 20),
    travertineMat
  );
  tier1.position.set(fountainX, 2.1, fountainZ);
  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 0.7, 2.0, 18),
    goldMat
  );
  tier2.position.set(fountainX, 3.6, fountainZ);
  group.add(poolOuter, poolWater, tier1, tier2);

  // Animated Water Fountain Droplets
  const dropCount = 120;
  const dropPositions = new Float32Array(dropCount * 3);
  for (let i = 0; i < dropCount; i++) {
    const a = (i / dropCount) * Math.PI * 2;
    const r = (i % 5) * 0.75;
    dropPositions[i * 3] = fountainX + Math.cos(a) * r;
    dropPositions[i * 3 + 1] = 1.6 + (i % 7) * 0.55;
    dropPositions[i * 3 + 2] = fountainZ + Math.sin(a) * r;
  }
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
  const fountainDrops = new THREE.Points(
    dropGeo,
    new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.35,
      transparent: true,
      opacity: 0.85,
    })
  );
  group.add(fountainDrops);

  // Gold Lion Monument Statue (Left Courtyard)
  const statX = mansionX - 18;
  const statZ = mansionZ + 12;
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.8, 2.2, 16),
    travertineMat
  );
  pedestal.position.set(statX, 1.55, statZ);
  pedestal.castShadow = true;
  const lionBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.4, 2.4),
    goldMat
  );
  lionBody.position.set(statX, 3.3, statZ);
  const lionHead = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 1),
    goldMat
  );
  lionHead.position.set(statX, 4.3, statZ + 1.0);
  group.add(pedestal, lionBody, lionHead);

  // Gold Vault Room (Right Courtyard)
  const vaultX = mansionX + 27;
  const vaultZ = mansionZ + 22;
  const vaultFloor = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.2, 13),
    goldMat
  );
  vaultFloor.position.set(vaultX, 0.52, vaultZ);
  group.add(vaultFloor);

  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -1; gz <= 1; gz++) {
      if (gx === 0 && gz === 0) continue;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.65, 0.65),
        goldMat
      );
      bar.position.set(vaultX + gx * 1.7, 0.94, vaultZ + gz * 2.1);
      bar.castShadow = true;
      group.add(bar);
    }
  }
  const vaultCenter = new THREE.Vector3(vaultX, 0.45, vaultZ);

  // Mansion Helipad
  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.12, 24),
    new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.72})
  );
  helipad.position.set(mansionX + 29, 0.5, mansionZ - 4);
  group.add(helipad);

  // 6. Airport Runway & Control Tower (East at x=138)
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 170),
    new THREE.MeshStandardMaterial({map: runwayTex, roughness: 0.82})
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(138, 0.04, 0);
  runway.receiveShadow = true;
  group.add(runway);

  const hangar = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 24, 16, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.6,
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
  );
  hangar.rotation.z = Math.PI / 2;
  hangar.rotation.y = Math.PI / 2;
  hangar.position.set(164, 0, -35);
  group.add(hangar);

  const controlTower = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 4.2, 24, 12),
    travertineMat
  );
  controlTower.position.set(162, 12, 32);
  controlTower.castShadow = true;
  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 4.0, 4.5, 12),
    windowGlassMat
  );
  towerCab.position.set(162, 25.5, 32);
  group.add(controlTower, towerCab);
  colliders.push({minX: 158, maxX: 166, minZ: 28, maxZ: 36, height: 28});

  // 7. City Downtown Skyscrapers & Police Station
  const addBuilding = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number
  ) => {
    const b = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.38,
        metalness: 0.25,
      })
    );
    b.position.set(x, h / 2, z);
    b.castShadow = true;
    b.receiveShadow = true;
    group.add(b);
    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      height: h,
    });
  };

  addBuilding(26, -42, 18, 36, 18, 0x334155);
  addBuilding(50, -45, 16, 48, 16, 0x1e293b);
  addBuilding(28, 38, 20, 30, 18, 0x475569);
  addBuilding(48, 44, 15, 22, 15, 0x64748b);
  addBuilding(-32, 38, 18, 28, 18, 0x334155);
  addBuilding(-34, -36, 16, 24, 16, 0x475569);

  // Police Station
  addBuilding(-105, 95, 28, 11, 20, 0x1e3a8a);
  const policeSign = new THREE.Mesh(
    new THREE.BoxGeometry(14, 2.2, 1.2),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.9,
    })
  );
  policeSign.position.set(-105, 12.2, 105);
  group.add(policeSign);

  // Stadium
  const stadiumWall = new THREE.Mesh(
    new THREE.CylinderGeometry(32, 34, 11, 28, 1, true),
    travertineMat
  );
  stadiumWall.position.set(18, 5.5, 105);
  const pitch = new THREE.Mesh(
    new THREE.CircleGeometry(29, 28),
    new THREE.MeshStandardMaterial({color: 0x15803d, roughness: 0.85})
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(18, 0.04, 105);
  group.add(stadiumWall, pitch);

  // Desi Village
  [
    [102, 92, 0xb45309],
    [116, 92, 0xb91c1c],
    [102, 114, 0x047857],
    [116, 114, 0x6d28d9],
  ].forEach(([x, z, color]) => {
    addBuilding(x, z, 8, 5.2, 8, color);
  });

  // 8. Stunt Ramps
  const addRamp = (x: number, z: number, rotY: number) => {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, 14), goldMat);
    ramp.position.set(x, 1.4, z);
    ramp.rotation.y = rotY;
    ramp.rotation.x = -0.22;
    ramp.castShadow = true;
    group.add(ramp);
    ramps.push({x, z, width: 8, length: 14, height: 3.1, rotY});
  };
  addRamp(0, -78, 0);
  addRamp(78, 55, 0);
  addRamp(138, 68, 0);

  // 9. Instanced Palm Trees around Beach, Boulevards & Mansion
  const palmCount = 108;
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.44, 7.8, 7);
  trunkGeo.translate(0, 3.9, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x78553a,
    roughness: 0.9,
  });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCount);
  trunks.castShadow = true;

  const crownGeo = new THREE.ConeGeometry(3.1, 2.1, 7);
  crownGeo.translate(0, 7.8, 0);
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.78,
  });
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, palmCount);
  crowns.castShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < palmCount; i++) {
    let px = 0;
    let pz = 0;
    if (i < 96) {
      const angle = (i / 96) * Math.PI * 2 + (i % 3) * 0.04;
      const radius = i < 64 ? 196 + (i % 5) * 4.5 : 162 + (i % 4) * 5;
      px = Math.cos(angle) * radius;
      pz = Math.sin(angle) * radius;
    } else {
      // Mansion flanking palms
      const idx = i - 96;
      const side = idx % 2 === 0 ? -1 : 1;
      px = mansionX + side * (36 + (idx % 3) * 2);
      pz = mansionZ - 18 + Math.floor(idx / 2) * 14;
    }
    const s = 0.85 + (i % 7) * 0.05;
    dummy.position.set(px, 0, pz);
    dummy.rotation.set(0, i * 0.6, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.32 + (i % 5) * 0.012, 0.58, 0.34 + (i % 4) * 0.035);
    crowns.setColorAt(i, tint);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);

  // 10. Streetlights
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.8,
  });
  for (let z = -120; z <= 120; z += 40) {
    [-11, 11].forEach((x) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 7.5, 8),
        poleMat
      );
      pole.position.set(x, 3.75, z);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 8, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfde047,
          emissiveIntensity: 0.2,
        })
      );
      bulb.position.set(x, 7.6, z);
      group.add(pole, bulb);
      streetLights.push(bulb);
    });
  }

  // 11. Collectible Cash Stacks
  const cashSpots: [number, number][] = [
    [-70, -78],
    [-90, -58],
    [0, -40],
    [0, 35],
    [40, 0],
    [78, -60],
    [78, 85],
    [138, -50],
    [138, 45],
    [-65, 85],
    [108, 102],
    [-138, 10],
    [18, 105],
    [0, -145],
  ];
  const cashGeo = new THREE.BoxGeometry(1.5, 0.75, 0.85);
  const cashMat = new THREE.MeshStandardMaterial({
    map: cashTex,
    emissive: 0x16a34a,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  cashSpots.forEach(([x, z]) => {
    const mesh = new THREE.Mesh(cashGeo, cashMat);
    mesh.position.set(x, 1.1, z);
    mesh.castShadow = true;
    group.add(mesh);
    pickups.push({mesh, x, z, collectedAt: null});
  });

  const groundHeightAt = (x: number, z: number) => {
    if (Math.abs(x - mansionX) <= 42 && Math.abs(z - mansionZ) <= 40) {
      return 0.45;
    }
    for (const r of ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      if (Math.abs(dx) <= r.width / 2 && Math.abs(dz) <= r.length / 2) {
        const t = (r.length / 2 - dz) / r.length;
        return Math.max(0, t * r.height);
      }
    }
    const dist = Math.hypot(x, z);
    if (dist > 224) return -0.5;
    return 0;
  };

  const getZoneName = (x: number, z: number) => {
    if (Math.hypot(x - mansionX, z - mansionZ) < 52) return 'Royal Hill Mansion';
    if (x > 115 && Math.abs(z) < 95) return 'Sheru International Airport';
    if (Math.hypot(x - -105, z - 95) < 34) return 'Police Precinct';
    if (Math.hypot(x - 18, z - 105) < 42) return 'Royal Cricket Stadium';
    if (x > 85 && z > 75) return 'Desi Village & Bazaar';
    if (Math.hypot(x, z) > 192) return 'Golden Sandy Beachfront';
    if (Math.abs(x) < 62 && Math.abs(z) < 62) return 'Downtown Sheru City';
    return 'Island Highway';
  };

  return {
    group,
    skyDome,
    colliders,
    ramps,
    pickups,
    fountainDrops,
    leftGate,
    rightGate,
    gateCenter,
    vaultCenter,
    streetLights,
    groundHeightAt,
    getZoneName,
  };
}
