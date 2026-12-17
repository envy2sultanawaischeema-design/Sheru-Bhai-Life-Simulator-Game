import * as THREE from 'three';
import {CharacterId, VehicleType, WardrobeConfig} from './types';

export interface SheruActorRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  headGroup: THREE.Group;
  maneMesh: THREE.Mesh;
  suitMeshes: THREE.Mesh[];
  trimMeshes: THREE.Mesh[];
  aviatorGroup: THREE.Group;
  diamondSpecsGroup: THREE.Group;
  goldCrownGroup: THREE.Group;
  diamondCrownGroup: THREE.Group;
  capGroup: THREE.Group;
}

export interface BodyguardRig {
  group: THREE.Group;
  kind: 'tiger' | 'rhino';
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
}

export interface VehicleRig {
  group: THREE.Group;
  type: VehicleType;
  wheels: THREE.Object3D[];
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  headlights: THREE.Mesh[];
  chassisGroup: THREE.Group;
}

export interface PoliceRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  redBeacon: THREE.Mesh;
  blueBeacon: THREE.Mesh;
}

function makeGoldMat() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf5c542,
    metalness: 0.94,
    roughness: 0.16,
    anisotropy: 0.7,
    clearcoat: 0.5,
  });
}

function makeDiamondMat() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    metalness: 0.3,
    roughness: 0.08,
    clearcoat: 1.0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
  });
}

export function createSheruBhaiModel(
  shadowTex: THREE.CanvasTexture
): SheruActorRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.52,
    metalness: 0.08,
  });
  const trimMat = makeGoldMat();
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xfafaf9,
    roughness: 0.78,
    metalness: 0.02,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.85,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.35,
  });

  const suitMeshes: THREE.Mesh[] = [];
  const trimMeshes: THREE.Mesh[] = [];

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.92, 0.44),
    suitMat
  );
  torso.position.y = 1.42;
  torso.castShadow = true;
  bodyRoot.add(torso);
  suitMeshes.push(torso);

  const shirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.58, 0.06),
    shirtMat
  );
  shirt.position.set(0, 1.52, 0.21);
  bodyRoot.add(shirt);

  const goldChain = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.03, 10, 24),
    trimMat
  );
  goldChain.rotation.x = Math.PI * 0.42;
  goldChain.position.set(0, 1.72, 0.14);
  bodyRoot.add(goldChain);
  trimMeshes.push(goldChain);

  [-0.1, 0.1].forEach((x) => {
    const lapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.52, 0.04),
      trimMat
    );
    lapel.position.set(x, 1.54, 0.22);
    lapel.rotation.z = x > 0 ? -0.18 : 0.18;
    bodyRoot.add(lapel);
    trimMeshes.push(lapel);
  });

  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.96, 0);

    const trouser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.13, 0.82, 12),
      suitMat
    );
    trouser.position.y = -0.41;
    trouser.castShadow = true;
    pivot.add(trouser);
    suitMeshes.push(trouser);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.4),
      shoeMat
    );
    shoe.position.set(0, -0.88, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);

    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.05, 0.04),
      trimMat
    );
    buckle.position.set(0, -0.82, 0.22);
    pivot.add(buckle);
    trimMeshes.push(buckle);

    return pivot;
  };

  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);
  bodyRoot.add(leftLeg, rightLeg);

  const makeArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.82, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.11, 0.72, 12),
      suitMat
    );
    sleeve.position.y = -0.34;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    suitMeshes.push(sleeve);

    const watch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.06, 12),
      trimMat
    );
    watch.position.y = -0.64;
    pivot.add(watch);
    trimMeshes.push(watch);

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10),
      whiteFurMat
    );
    paw.position.y = -0.75;
    pivot.add(paw);

    return pivot;
  };

  const leftArm = makeArm(-0.5);
  const rightArm = makeArm(0.5);
  bodyRoot.add(leftArm, rightArm);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.22, 0.02);
  bodyRoot.add(headGroup);

  const maneMesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.46, 1),
    maneMat
  );
  maneMesh.position.set(0, 0.02, -0.08);
  maneMesh.scale.set(1.06, 1.12, 0.92);
  maneMesh.castShadow = true;
  headGroup.add(maneMesh);

  const face = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 14),
    whiteFurMat
  );
  face.position.set(0, 0, 0.08);
  face.castShadow = true;
  headGroup.add(face);

  const snout = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.18, 0.24),
    whiteFurMat
  );
  snout.position.set(0, -0.08, 0.31);
  headGroup.add(snout);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({color: 0x334155, roughness: 0.35})
  );
  nose.position.set(0, -0.02, 0.43);
  headGroup.add(nose);

  [-0.26, 0.26].forEach((x) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      whiteFurMat
    );
    ear.position.set(x, 0.3, 0.05);
    headGroup.add(ear);
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.15,
  });
  [-0.11, 0.11].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), eyeMat);
    eye.position.set(x, 0.07, 0.35);
    headGroup.add(eye);
  });

  const aviatorGroup = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.8,
    roughness: 0.08,
    clearcoat: 1,
  });
  [-0.12, 0.12].forEach((x) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.015, 8, 18),
      trimMat
    );
    rim.position.set(x, 0.07, 0.41);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.082, 16), lensMat);
    lens.position.set(x, 0.07, 0.412);
    aviatorGroup.add(rim, lens);
  });
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.018, 0.02),
    trimMat
  );
  bridge.position.set(0, 0.09, 0.41);
  aviatorGroup.add(bridge);
  headGroup.add(aviatorGroup);

  const diamondSpecsGroup = new THREE.Group();
  const dMat = makeDiamondMat();
  [-0.12, 0.12].forEach((x) => {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.11, 0.025),
      dMat
    );
    frame.position.set(x, 0.07, 0.41);
    diamondSpecsGroup.add(frame);
  });
  diamondSpecsGroup.visible = false;
  headGroup.add(diamondSpecsGroup);

  const makeCrown = (mat: THREE.Material) => {
    const crown = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.12, 16),
      mat
    );
    band.position.y = 0.41;
    crown.add(band);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), mat);
      spike.position.set(
        Math.cos(angle) * 0.2,
        0.52,
        Math.sin(angle) * 0.2
      );
      crown.add(spike);
    }
    return crown;
  };

  const goldCrownGroup = makeCrown(trimMat);
  const diamondCrownGroup = makeCrown(dMat);
  diamondCrownGroup.visible = false;
  headGroup.add(goldCrownGroup, diamondCrownGroup);

  const capGroup = new THREE.Group();
  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({color: 0x111827, roughness: 0.6})
  );
  capDome.position.set(0, 0.24, 0.06);
  const capBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.03, 16, 1, false, -0.8, 1.6),
    trimMat
  );
  capBrim.position.set(0, 0.25, 0.22);
  capGroup.add(capDome, capBrim);
  capGroup.visible = false;
  headGroup.add(capGroup);

  return {
    group,
    bodyRoot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    headGroup,
    maneMesh,
    suitMeshes,
    trimMeshes,
    aviatorGroup,
    diamondSpecsGroup,
    goldCrownGroup,
    diamondCrownGroup,
    capGroup,
  };
}

export function applyCharacterAndWardrobe(
  rig: SheruActorRig,
  character: CharacterId,
  wardrobe: WardrobeConfig
) {
  if (character === 'chhotu') {
    rig.bodyRoot.scale.setScalar(0.68);
    rig.maneMesh.visible = false;
  } else if (character === 'sherni') {
    rig.bodyRoot.scale.set(0.94, 0.96, 0.92);
    rig.maneMesh.visible = false;
  } else {
    rig.bodyRoot.scale.setScalar(1.0);
    rig.maneMesh.visible = true;
  }

  const suitColor =
    wardrobe.suit === 'black-premium'
      ? 0x18181b
      : wardrobe.suit === 'white-classic'
      ? 0xf1f5f9
      : 0xffffff;

  const trimColor =
    wardrobe.suit === 'white-classic' ? 0xcbd5e1 : 0xf5c542;

  rig.suitMeshes.forEach((m) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.color.setHex(suitColor);
  });
  rig.trimMeshes.forEach((m) => {
    const mat = m.material as THREE.MeshStandardMaterial;
    mat.color.setHex(trimColor);
  });

  rig.aviatorGroup.visible = wardrobe.eyewear === 'gold-aviators';
  rig.diamondSpecsGroup.visible = wardrobe.eyewear === 'diamond-specs';

  rig.goldCrownGroup.visible = wardrobe.headwear === 'gold-crown';
  rig.diamondCrownGroup.visible = wardrobe.headwear === 'diamond-crown';
  rig.capGroup.visible = wardrobe.headwear === 'desi-cap';
}

export function createBodyguardModel(
  kind: 'tiger' | 'rhino',
  shadowTex: THREE.CanvasTexture
): BodyguardRig {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const blackSuit = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.12,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: kind === 'tiger' ? 0xea580c : 0x64748b,
    roughness: 0.75,
  });
  const shadesMat = new THREE.MeshStandardMaterial({
    color: 0x020617,
    metalness: 0.85,
    roughness: 0.1,
  });

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(kind === 'rhino' ? 0.94 : 0.8, 0.96, 0.5),
    blackSuit
  );
  torso.position.y = 1.44;
  torso.castShadow = true;
  group.add(torso);

  const tie = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.52, 0.05),
    makeGoldMat()
  );
  tie.position.set(0, 1.5, 0.25);
  group.add(tie);

  const makeLimb = (x: number, y: number, radius: number, len: number, mat: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.88, len, 10),
      mat
    );
    mesh.position.y = -len * 0.5;
    mesh.castShadow = true;
    pivot.add(mesh);
    return pivot;
  };

  const leftLeg = makeLimb(-0.22, 0.96, 0.15, 0.92, blackSuit);
  const rightLeg = makeLimb(0.22, 0.96, 0.15, 0.92, blackSuit);
  const leftArm = makeLimb(-0.54, 1.84, 0.13, 0.78, blackSuit);
  const rightArm = makeLimb(0.54, 1.84, 0.13, 0.78, blackSuit);
  group.add(leftLeg, rightLeg, leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), furMat);
  head.position.set(0, 2.2, 0.04);
  head.castShadow = true;
  group.add(head);

  const shades = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.12, 0.06),
    shadesMat
  );
  shades.position.set(0, 2.24, 0.34);
  group.add(shades);

  if (kind === 'rhino') {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.36, 8),
      new THREE.MeshStandardMaterial({color: 0xe2e8f0, roughness: 0.4})
    );
    horn.rotation.x = Math.PI * 0.35;
    horn.position.set(0, 2.15, 0.44);
    group.add(horn);
  } else {
    [-0.22, 0.22].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), furMat);
      ear.position.set(x, 2.48, 0.04);
      group.add(ear);
    });
  }

  return {group, kind, leftArm, rightArm, leftLeg, rightLeg};
}

function makeWheel(radius: number, width: number): THREE.Group {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 18),
    new THREE.MeshStandardMaterial({color: 0x111827, roughness: 0.85})
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.02, 12),
    makeGoldMat()
  );
  rim.rotation.z = Math.PI / 2;

  wheel.add(tire, rim);
  return wheel;
}

export function createVehicleModel(
  type: VehicleType,
  shadowTex: THREE.CanvasTexture
): VehicleRig {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const wheels: THREE.Object3D[] = [];
  const headlights: THREE.Mesh[] = [];

  const goldMat = makeGoldMat();
  const diamondMat = makeDiamondMat();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.3,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.9,
  });

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(type === 'helicopter' || type === 'jet' ? 7 : 4.2, 6.2),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  group.add(contactShadow);

  if (type === 'hypercar' || type === 'diamond-car') {
    const isDiamond = type === 'diamond-car';
    const paint = isDiamond
      ? diamondMat
      : new THREE.MeshPhysicalMaterial({
          color: 0xf8fafc,
          metalness: 0.45,
          roughness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
        });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 4.7), paint);
    body.position.y = 0.62;
    body.castShadow = true;

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.52, 2.1), glassMat);
    cabin.position.set(0, 1.12, -0.15);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.04, 4.72),
      goldMat
    );
    stripe.position.set(0, 0.94, 0);

    const splitter = new THREE.Mesh(
      new THREE.BoxGeometry(2.28, 0.1, 0.5),
      goldMat
    );
    splitter.position.set(0, 0.3, 2.25);

    const wingPylon = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.35, 0.15),
      goldMat
    );
    wingPylon.position.set(0, 1.02, -2.1);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 0.48), goldMat);
    wing.position.set(0, 1.22, -2.15);

    [
      [-0.78, 0.58, 2.36],
      [0.78, 0.58, 2.36],
    ].forEach(([x, y, z]) => {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.14, 0.08),
        headlightMat
      );
      hl.position.set(x, y, z);
      chassisGroup.add(hl);
      headlights.push(hl);
    });

    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.12, 0.08),
      taillightMat
    );
    tail.position.set(0, 0.68, -2.36);

    chassisGroup.add(body, cabin, stripe, splitter, wingPylon, wing, tail);

    [
      [-1.08, 0.42, 1.48],
      [1.08, 0.42, 1.48],
      [-1.08, 0.42, -1.48],
      [1.08, 0.42, -1.48],
    ].forEach(([x, y, z]) => {
      const w = makeWheel(0.42, 0.34);
      w.position.set(x, y, z);
      chassisGroup.add(w);
      wheels.push(w);
    });
  } else if (type === 'suv') {
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.65,
      roughness: 0.2,
      clearcoat: 0.9,
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.95, 4.8), paint);
    hull.position.y = 0.95;
    hull.castShadow = true;

    const topCabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.85, 3.1),
      paint
    );
    topCabin.position.set(0, 1.82, -0.5);
    topCabin.castShadow = true;

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.68, 3.14),
      glassMat
    );
    windshield.position.set(0, 1.8, -0.5);

    const bullbar = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.45, 0.22),
      goldMat
    );
    bullbar.position.set(0, 0.9, 2.46);

    const roofRack = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.08, 2.4),
      goldMat
    );
    roofRack.position.set(0, 2.28, -0.5);

    [-0.82, 0.82].forEach((x) => {
      const hl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12),
        headlightMat
      );
      hl.rotation.x = Math.PI / 2;
      hl.position.set(x, 0.98, 2.42);
      chassisGroup.add(hl);
      headlights.push(hl);
    });

    chassisGroup.add(hull, topCabin, windshield, bullbar, roofRack);

    [
      [-1.16, 0.52, 1.55],
      [1.16, 0.52, 1.55],
      [-1.16, 0.52, -1.55],
      [1.16, 0.52, -1.55],
    ].forEach(([x, y, z]) => {
      const w = makeWheel(0.52, 0.38);
      w.position.set(x, y, z);
      chassisGroup.add(w);
      wheels.push(w);
    });
  } else if (type === 'formula') {
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      metalness: 0.4,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const monocoque = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.48, 4.4),
      paint
    );
    monocoque.position.y = 0.52;
    monocoque.castShadow = true;

    const sidepods = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.38, 1.9),
      goldMat
    );
    sidepods.position.set(0, 0.48, -0.2);

    const frontWing = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.08, 0.55),
      goldMat
    );
    frontWing.position.set(0, 0.28, 2.25);

    const rearWing = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 0.48, 0.38),
      paint
    );
    rearWing.position.set(0, 1.05, -2.08);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.05, 8, 16, Math.PI),
      goldMat
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 0.85, 0.25);

    chassisGroup.add(monocoque, sidepods, frontWing, rearWing, halo);

    [
      [-1.12, 0.44, 1.55],
      [1.12, 0.44, 1.55],
      [-1.18, 0.48, -1.55],
      [1.18, 0.48, -1.55],
    ].forEach(([x, y, z], idx) => {
      const w = makeWheel(idx > 1 ? 0.48 : 0.44, 0.44);
      w.position.set(x, y, z);
      chassisGroup.add(w);
      wheels.push(w);
    });
  } else if (type === 'superbike') {
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.75,
      roughness: 0.16,
      clearcoat: 1.0,
    });
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.56, 1.85),
      paint
    );
    frame.position.set(0, 0.74, 0);
    frame.castShadow = true;

    const fairing = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.45, 0.82),
      goldMat
    );
    fairing.position.set(0, 0.92, 0.65);
    fairing.rotation.x = -0.35;

    const windscreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.3, 0.06),
      glassMat
    );
    windscreen.position.set(0, 1.18, 0.82);
    windscreen.rotation.x = -0.6;

    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.85, 10),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.32, 0.55, -0.75);

    const hl = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      headlightMat
    );
    hl.position.set(0, 0.92, 1.06);
    headlights.push(hl);

    chassisGroup.add(frame, fairing, windscreen, exhaust, hl);

    [0.95, -0.95].forEach((z) => {
      const w = makeWheel(0.4, 0.24);
      w.position.set(0, 0.4, z);
      chassisGroup.add(w);
      wheels.push(w);
    });
  } else if (type === 'helicopter') {
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.35,
      roughness: 0.2,
      clearcoat: 0.9,
    });

    const fuselage = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 18, 14),
      paint
    );
    fuselage.scale.set(0.95, 0.95, 1.65);
    fuselage.position.set(0, 1.55, 0.3);
    fuselage.castShadow = true;

    const cockpit = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 16, 12),
      glassMat
    );
    cockpit.scale.set(0.92, 0.85, 1.15);
    cockpit.position.set(0, 1.62, 0.95);

    const tailBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.36, 4.2, 12),
      goldMat
    );
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 1.65, -2.5);
    tailBoom.castShadow = true;

    [-0.95, 0.95].forEach((x) => {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8),
        goldMat
      );
      skid.rotation.x = Math.PI / 2;
      skid.position.set(x, 0.14, 0.2);
      const strutF = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8),
        goldMat
      );
      strutF.position.set(x * 0.85, 0.55, 1.0);
      strutF.rotation.z = x > 0 ? 0.25 : -0.25;
      const strutB = strutF.clone();
      strutB.position.z = -0.6;
      chassisGroup.add(skid, strutF, strutB);
    });

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.95, 0.2);
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.14, 0.45, 10),
      goldMat
    );
    const blade1 = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.04, 0.26),
      new THREE.MeshStandardMaterial({color: 0x0f172a, roughness: 0.4})
    );
    blade1.position.y = 0.2;
    const blade2 = blade1.clone();
    blade2.rotation.y = Math.PI / 2;
    mainRotor.add(mast, blade1, blade2);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.24, 1.78, -4.45);
    const tBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 1.35, 0.14),
      goldMat
    );
    tailRotor.add(tBlade);

    chassisGroup.add(fuselage, cockpit, tailBoom, mainRotor, tailRotor);
    return {
      group,
      type,
      wheels,
      mainRotor,
      tailRotor,
      headlights,
      chassisGroup,
    };
  } else if (type === 'jet') {
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 0.8,
    });
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.6, 14),
      goldMat
    );
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.15, 2.45);

    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.72, 4.4, 14),
      paint
    );
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, 1.15, -0.8);
    fuselage.castShadow = true;

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 14, 12),
      glassMat
    );
    canopy.scale.set(0.85, 0.7, 2.2);
    canopy.position.set(0, 1.65, 0.9);

    const deltaWing = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.1, 2.6),
      paint
    );
    deltaWing.position.set(0, 1.05, -0.8);
    deltaWing.castShadow = true;

    [-0.85, 0.85].forEach((x) => {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 1.25, 1.2),
        goldMat
      );
      fin.position.set(x, 1.72, -2.2);
      fin.rotation.z = x > 0 ? -0.25 : 0.25;
      chassisGroup.add(fin);
    });

    const burner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.35, 0.4, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.8,
      })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(0, 1.15, -3.1);

    chassisGroup.add(nose, fuselage, canopy, deltaWing, burner);
  }

  return {
    group,
    type,
    wheels,
    headlights,
    chassisGroup,
  };
}

export function createPoliceCarModel(
  shadowTex: THREE.CanvasTexture
): PoliceRig {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 5.6),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.28,
    metalness: 0.4,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 4.4), blackMat);
  body.position.y = 0.72;
  body.castShadow = true;

  const doorStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.68, 1.8),
    whiteMat
  );
  doorStripe.position.y = 0.73;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.56, 2.0),
    whiteMat
  );
  cabin.position.set(0, 1.32, -0.15);

  const redBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.16, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
    })
  );
  redBeacon.position.set(-0.28, 1.68, -0.1);

  const blueBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.16, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.5,
    })
  );
  blueBeacon.position.set(0.28, 1.68, -0.1);

  group.add(body, doorStripe, cabin, redBeacon, blueBeacon);

  [
    [-1.05, 0.42, 1.4],
    [1.05, 0.42, 1.4],
    [-1.05, 0.42, -1.4],
    [1.05, 0.42, -1.4],
  ].forEach(([x, y, z]) => {
    const w = makeWheel(0.42, 0.3);
    w.position.set(x, y, z);
    group.add(w);
    wheels.push(w);
  });

  return {group, wheels, redBeacon, blueBeacon};
}
