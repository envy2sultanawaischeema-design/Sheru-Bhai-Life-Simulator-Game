import * as THREE from 'three';
import {
  createCashNoteTexture,
  createGrassTexture,
  createMarbleTexture,
  createRoadTexture,
  createRunwayTexture,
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
  colliders: WorldBoxCollider[];
  ramps: StuntRamp[];
  pickups: CashPickup[];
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
  const marbleTex = createMarbleTexture(maxAnisotropy);
  const runwayTex = createRunwayTexture(maxAnisotropy);
  const cashTex = createCashNoteTexture(maxAnisotropy);

  // 1. Ocean Perimeter
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.85,
    })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1.15;
  ocean.receiveShadow = true;
  group.add(ocean);

  // 2. Sandy Beach Island Base
  const beach = new THREE.Mesh(
    new THREE.CylinderGeometry(245, 255, 1.3, 48),
    new THREE.MeshStandardMaterial({color: 0xe7d3a3, roughness: 0.92})
  );
  beach.position.y = -0.68;
  beach.receiveShadow = true;
  group.add(beach);

  // 3. Lush Green Island Terrain
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(224, 228, 0.35, 48),
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  island.position.y = -0.175;
  island.receiveShadow = true;
  group.add(island);

  // 4. Paved Highway Network (offset y >= 0.03 to prevent Z-fighting)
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
      new THREE.MeshStandardMaterial({map: tex, roughness: 0.82})
    );
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rotY;
    road.position.set(x, 0.03, z);
    road.receiveShadow = true;
    group.add(road);
  };

  // Outer Island Highway Ring & Main Cross Boulevards
  addRoadSegment(0, -145, 16, 260, Math.PI / 2);
  addRoadSegment(0, 145, 16, 260, Math.PI / 2);
  addRoadSegment(-138, 0, 16, 290, 0);
  addRoadSegment(78, 0, 16, 290, 0);
  addRoadSegment(0, 0, 15, 220, Math.PI / 2);
  addRoadSegment(0, 0, 15, 290, 0);

  // 5. Royal Hill Mansion (North-West at -90, -90)
  const mansionX = -90;
  const mansionZ = -90;

  const mansionDeck = new THREE.Mesh(
    new THREE.BoxGeometry(74, 0.45, 74),
    new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.28,
      metalness: 0.05,
    })
  );
  mansionDeck.position.set(mansionX, 0.225, mansionZ);
  mansionDeck.receiveShadow = true;
  group.add(mansionDeck);

  // Gold Estate Perimeter Walls + Sliding Gates at South entrance (z = mansionZ + 37)
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5c542,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.5,
  });

  const addWall = (x: number, z: number, w: number, h: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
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

  addWall(mansionX, mansionZ - 36.5, 74, 3.2, 1.2); // North
  addWall(mansionX - 36.5, mansionZ, 1.2, 3.2, 74); // West
  addWall(mansionX + 36.5, mansionZ, 1.2, 3.2, 74); // East
  addWall(mansionX - 22.5, mansionZ + 36.5, 29, 3.2, 1.2); // South Left
  addWall(mansionX + 22.5, mansionZ + 36.5, 29, 3.2, 1.2); // South Right

  // Automated Sliding Gold Gates
  const leftGate = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 3.0, 0.5),
    goldMat
  );
  leftGate.position.set(mansionX - 4.0, 1.95, mansionZ + 36.5);
  leftGate.castShadow = true;

  const rightGate = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 3.0, 0.5),
    goldMat
  );
  rightGate.position.set(mansionX + 4.0, 1.95, mansionZ + 36.5);
  rightGate.castShadow = true;
  group.add(leftGate, rightGate);

  const gateCenter = new THREE.Vector3(mansionX, 0, mansionZ + 36.5);

  // Mansion Villa Main Building
  const villa = new THREE.Mesh(
    new THREE.BoxGeometry(42, 12, 20),
    new THREE.MeshStandardMaterial({color: 0xfefefe, roughness: 0.38})
  );
  villa.position.set(mansionX, 6.45, mansionZ - 20);
  villa.castShadow = true;
  villa.receiveShadow = true;
  group.add(villa);
  colliders.push({
    minX: mansionX - 21,
    maxX: mansionX + 21,
    minZ: mansionZ - 30,
    maxZ: mansionZ - 10,
    height: 12,
  });

  const villaRoof = new THREE.Mesh(
    new THREE.BoxGeometry(44, 1.2, 22),
    goldMat
  );
  villaRoof.position.set(mansionX, 13.0, mansionZ - 20);
  villaRoof.castShadow = true;
  group.add(villaRoof);

  // Royal Columns
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.7, 11.8, 12),
      goldMat
    );
    col.position.set(mansionX + i * 5.8, 6.35, mansionZ - 9.2);
    col.castShadow = true;
    group.add(col);
  }

  // Swimming Pool Deck
  const poolWater = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 11),
    new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      roughness: 0.1,
      clearcoat: 1,
    })
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(mansionX - 18, 0.48, mansionZ + 8);
  group.add(poolWater);

  // Gold Lion Monument Statue (Centerpiece on Pedestal)
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 3.0, 2.2, 16),
    new THREE.MeshStandardMaterial({map: marbleTex, roughness: 0.3})
  );
  pedestal.position.set(mansionX, 1.55, mansionZ + 6);
  pedestal.castShadow = true;
  const lionBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.5, 2.6),
    goldMat
  );
  lionBody.position.set(mansionX, 3.4, mansionZ + 6);
  const lionHead = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 1),
    goldMat
  );
  lionHead.position.set(mansionX, 4.4, mansionZ + 7.1);
  group.add(pedestal, lionBody, lionHead);

  // Gold Vault Room (Right side of Mansion Courtyard)
  const vaultX = mansionX + 20;
  const vaultZ = mansionZ + 12;
  const vaultFloor = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.2, 14),
    goldMat
  );
  vaultFloor.position.set(vaultX, 0.52, vaultZ);
  group.add(vaultFloor);

  // Gold Bullion Stacks inside Vault
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -1; gz <= 1; gz++) {
      if (gx === 0 && gz === 0) continue;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.7, 0.7),
        goldMat
      );
      bar.position.set(vaultX + gx * 1.8, 0.96, vaultZ + gz * 2.2);
      bar.castShadow = true;
      group.add(bar);
    }
  }
  const vaultCenter = new THREE.Vector3(vaultX, 0.45, vaultZ);

  // Mansion Helipad
  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 7.5, 0.12, 24),
    new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.7})
  );
  helipad.position.set(mansionX + 22, 0.5, mansionZ - 4);
  group.add(helipad);

  // 6. Airport Runway & Control Tower (East at x=138)
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 170),
    new THREE.MeshStandardMaterial({map: runwayTex, roughness: 0.8})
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
    new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.5})
  );
  controlTower.position.set(162, 12, 32);
  controlTower.castShadow = true;
  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 4.0, 4.5, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      metalness: 0.4,
      roughness: 0.1,
    })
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
        roughness: 0.35,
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

  // City Towers
  addBuilding(26, -42, 18, 36, 18, 0x334155);
  addBuilding(50, -45, 16, 48, 16, 0x1e293b);
  addBuilding(28, 38, 20, 30, 18, 0x475569);
  addBuilding(48, 44, 15, 22, 15, 0x64748b);
  addBuilding(-32, 38, 18, 28, 18, 0x334155);
  addBuilding(-34, -36, 16, 24, 16, 0x475569);

  // Police Station (South-West at -105, 95)
  addBuilding(-105, 95, 28, 11, 20, 0x1e3a8a);
  const policeSign = new THREE.Mesh(
    new THREE.BoxGeometry(14, 2.2, 1.2),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 1.1,
    })
  );
  policeSign.position.set(-105, 12.2, 105);
  group.add(policeSign);

  // Stadium (South-Central at 18, 105)
  const stadiumWall = new THREE.Mesh(
    new THREE.CylinderGeometry(32, 34, 11, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.5,
      side: THREE.DoubleSide,
    })
  );
  stadiumWall.position.set(18, 5.5, 105);
  const pitch = new THREE.Mesh(
    new THREE.CircleGeometry(29, 28),
    new THREE.MeshStandardMaterial({color: 0x15803d, roughness: 0.85})
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(18, 0.04, 105);
  group.add(stadiumWall, pitch);

  // Desi Village Market Stalls (South-East at 105, 105)
  [
    [102, 92, 0xd97706],
    [116, 92, 0xdc2626],
    [102, 114, 0x059669],
    [116, 114, 0x7c3aed],
  ].forEach(([x, z, color]) => {
    addBuilding(x, z, 8, 5.2, 8, color);
  });

  // 8. Stunt Ramps
  const addRamp = (x: number, z: number, rotY: number) => {
    const rampGeo = new THREE.BoxGeometry(8, 0.5, 14);
    const ramp = new THREE.Mesh(rampGeo, goldMat);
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

  // 9. Instanced Palm Trees around Beach & Boulevards
  const palmCount = 96;
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.48, 7.5, 7);
  trunkGeo.translate(0, 3.75, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x78553a,
    roughness: 0.9,
  });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmCount);
  trunks.castShadow = true;

  const crownGeo = new THREE.ConeGeometry(3.2, 2.2, 7);
  crownGeo.translate(0, 7.6, 0);
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.78,
  });
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, palmCount);
  crowns.castShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < palmCount; i++) {
    const angle = (i / palmCount) * Math.PI * 2 + (i % 3) * 0.04;
    const radius = i < 64 ? 196 + (i % 5) * 4.5 : 162 + (i % 4) * 5;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    const s = 0.85 + (i % 7) * 0.05;
    dummy.position.set(px, 0, pz);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.32 + (i % 5) * 0.012, 0.62, 0.36 + (i % 4) * 0.04);
    crowns.setColorAt(i, tint);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);

  // 10. Streetlights (glow during Night / Sunset)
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

  // 11. Collectible Cash Stacks across the Island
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
    emissiveIntensity: 0.35,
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
    // Royal Hill Mansion marble deck elevation
    if (
      Math.abs(x - mansionX) <= 37 &&
      Math.abs(z - mansionZ) <= 37
    ) {
      return 0.45;
    }
    // Check ramps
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
    if (Math.hypot(x - mansionX, z - mansionZ) < 46) return 'Royal Hill Mansion';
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
    colliders,
    ramps,
    pickups,
    leftGate,
    rightGate,
    gateCenter,
    vaultCenter,
    streetLights,
    groundHeightAt,
    getZoneName,
  };
}
