import * as THREE from 'three';
import {CharacterId, VehicleType, WardrobeConfig, WeaponStyle} from './types';

export interface SheruActorRig {
  group: THREE.Group;
  bodyRoot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  headGroup: THREE.Group;
  maneGroup: THREE.Group;
  suitMeshes: THREE.Mesh[];
  trimMeshes: THREE.Mesh[];
  aviatorGroup: THREE.Group;
  diamondSpecsGroup: THREE.Group;
  goldCrownGroup: THREE.Group;
  diamondCrownGroup: THREE.Group;
  capGroup: THREE.Group;
  blasterGroup: THREE.Group;
  blasterBodyMesh: THREE.Mesh;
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
    color: 0xd9a426,
    metalness: 0.92,
    roughness: 0.18,
    anisotropy: 0.6,
    clearcoat: 0.6,
  });
}

function makeDiamondMat() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    metalness: 0.45,
    roughness: 0.1,
    clearcoat: 1.0,
    emissive: 0x0284c7,
    emissiveIntensity: 0.15,
  });
}

export function createSheruBhaiModel(
  shadowTex: THREE.CanvasTexture
): SheruActorRig {
  const group = new THREE.Group();
  const bodyRoot = new THREE.Group();
  group.add(bodyRoot);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  // Calibrated ivory-cream suit (rich fabric roughness, never blows out)
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xe8e2d5,
    roughness: 0.62,
    metalness: 0.04,
  });
  const trimMat = makeGoldMat();
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.55,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    roughness: 0.82,
    metalness: 0.02,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0xd6c7ae,
    roughness: 0.88,
  });
  const maneOuterMat = new THREE.MeshStandardMaterial({
    color: 0xc2af8e,
    roughness: 0.9,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.25,
    metalness: 0.35,
  });

  const suitMeshes: THREE.Mesh[] = [];
  const trimMeshes: THREE.Mesh[] = [];

  // Broad-shouldered tailored blazer torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.94, 0.46),
    suitMat
  );
  torso.position.y = 1.42;
  torso.castShadow = true;
  bodyRoot.add(torso);
  suitMeshes.push(torso);

  // Tailored suit coat skirt / lower hem
  const coatHem = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.26, 0.48),
    suitMat
  );
  coatHem.position.set(0, 0.96, 0);
  coatHem.castShadow = true;
  bodyRoot.add(coatHem);
  suitMeshes.push(coatHem);

  // Shirt V & Gold Lion Medallion Chain
  const shirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.56, 0.06),
    shirtMat
  );
  shirt.position.set(0, 1.52, 0.22);
  bodyRoot.add(shirt);

  const goldChain = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.026, 10, 24),
    trimMat
  );
  goldChain.rotation.x = Math.PI * 0.42;
  goldChain.position.set(0, 1.72, 0.16);
  bodyRoot.add(goldChain);
  trimMeshes.push(goldChain);

  const medallion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14),
    trimMat
  );
  medallion.rotation.x = Math.PI / 2;
  medallion.position.set(0, 1.52, 0.26);
  bodyRoot.add(medallion);
  trimMeshes.push(medallion);

  // Ornate Gold Lapel Trim & Pockets
  [-0.12, 0.12].forEach((x) => {
    const lapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.54, 0.04),
      trimMat
    );
    lapel.position.set(x, 1.54, 0.23);
    lapel.rotation.z = x > 0 ? -0.18 : 0.18;
    bodyRoot.add(lapel);
    trimMeshes.push(lapel);
  });

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.87, 0.07, 0.49),
    shoeMat
  );
  belt.position.set(0, 1.0, 0);
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.09, 0.05),
    trimMat
  );
  buckle.position.set(0, 1.0, 0.24);
  bodyRoot.add(belt, buckle);
  trimMeshes.push(buckle);

  // Articulated Legs
  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.96, 0);

    const trouser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.13, 0.82, 12),
      suitMat
    );
    trouser.position.y = -0.41;
    trouser.castShadow = true;
    pivot.add(trouser);
    suitMeshes.push(trouser);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.42),
      shoeMat
    );
    shoe.position.set(0, -0.88, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);

    const shoeBuckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.05, 0.04),
      trimMat
    );
    shoeBuckle.position.set(0, -0.82, 0.23);
    pivot.add(shoeBuckle);
    trimMeshes.push(shoeBuckle);

    return pivot;
  };

  const leftLeg = makeLeg(-0.21);
  const rightLeg = makeLeg(0.21);
  bodyRoot.add(leftLeg, rightLeg);

  // Articulated Arms with Gold Cuffs
  const makeArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.82, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.115, 0.72, 12),
      suitMat
    );
    sleeve.position.y = -0.34;
    sleeve.castShadow = true;
    pivot.add(sleeve);
    suitMeshes.push(sleeve);

    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.128, 0.075, 12),
      trimMat
    );
    cuff.position.y = -0.64;
    pivot.add(cuff);
    trimMeshes.push(cuff);

    const paw = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 10),
      whiteFurMat
    );
    paw.position.y = -0.75;
    pivot.add(paw);

    return pivot;
  };

  const leftArm = makeArm(-0.54);
  const rightArm = makeArm(0.54);
  bodyRoot.add(leftArm, rightArm);

  // Equipped Royal Blaster attached to right paw
  const blasterGroup = new THREE.Group();
  blasterGroup.position.set(0, -0.74, 0.18);
  const blasterBodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.18, 0.56),
    makeGoldMat()
  );
  const blasterCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
    })
  );
  blasterCore.rotation.x = Math.PI / 2;
  blasterCore.position.y = 0.04;
  blasterGroup.add(blasterBodyMesh, blasterCore);
  blasterGroup.visible = false;
  rightArm.add(blasterGroup);

  // Sculpted White Lion Head + Layered Radial Mane
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.24, 0.02);
  bodyRoot.add(headGroup);

  const maneGroup = new THREE.Group();
  headGroup.add(maneGroup);

  // Inner thick mane collar
  const innerMane = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.46, 1),
    maneMat
  );
  innerMane.position.set(0, 0.01, -0.06);
  innerMane.scale.set(1.12, 1.18, 0.92);
  innerMane.castShadow = true;
  maneGroup.add(innerMane);

  // 16 Radial Sculpted Mane Tuft Petals framing the Lion face!
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tuft = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.34, 6),
      i % 2 === 0 ? maneMat : maneOuterMat
    );
    tuft.position.set(
      Math.cos(a) * 0.42,
      Math.sin(a) * 0.45 + 0.02,
      -0.06
    );
    tuft.rotation.z = a - Math.PI / 2;
    tuft.rotation.x = 0.18;
    tuft.castShadow = true;
    maneGroup.add(tuft);
  }

  // Sculpted Face Cranium & Cheekbones
  const face = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 18, 14),
    whiteFurMat
  );
  face.scale.set(0.96, 1.04, 1.05);
  face.position.set(0, 0.02, 0.09);
  face.castShadow = true;
  headGroup.add(face);

  // Lion Brow Ridge
  const brow = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.09, 0.18),
    whiteFurMat
  );
  brow.position.set(0, 0.14, 0.3);
  headGroup.add(brow);

  // Sculpted Muzzle + Chin Beard
  const muzzle = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.16, 0.24),
    whiteFurMat
  );
  muzzle.position.set(0, -0.06, 0.33);
  headGroup.add(muzzle);

  const chin = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.18, 6),
    maneMat
  );
  chin.rotation.x = Math.PI;
  chin.position.set(0, -0.22, 0.28);
  headGroup.add(chin);

  // Feline Nose & Mouth Line
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.08, 4),
    new THREE.MeshStandardMaterial({color: 0x3f2e28, roughness: 0.45})
  );
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI / 4;
  nose.position.set(0, 0.0, 0.46);
  headGroup.add(nose);

  // Rounded Lion Ears poking through mane
  [-0.26, 0.26].forEach((x) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 10),
      whiteFurMat
    );
    ear.position.set(x, 0.31, 0.08);
    const innerEar = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      maneOuterMat
    );
    innerEar.position.set(x, 0.31, 0.12);
    headGroup.add(ear, innerEar);
  });

  // Expressive Amber-Gold Lion Eyes
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    roughness: 0.2,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.1,
  });
  [-0.115, 0.115].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), eyeMat);
    eye.position.set(x, 0.08, 0.35);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      pupilMat
    );
    pupil.position.set(x, 0.08, 0.382);
    headGroup.add(eye, pupil);
  });

  // Eyewear 1: Gold Aviators
  const aviatorGroup = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.85,
    roughness: 0.08,
    clearcoat: 1,
  });
  [-0.12, 0.12].forEach((x) => {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.015, 8, 18),
      trimMat
    );
    rim.position.set(x, 0.08, 0.42);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), lensMat);
    lens.position.set(x, 0.08, 0.422);
    aviatorGroup.add(rim, lens);
  });
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.018, 0.02),
    trimMat
  );
  bridge.position.set(0, 0.1, 0.42);
  aviatorGroup.add(bridge);
  headGroup.add(aviatorGroup);

  // Eyewear 2: Diamond Specs
  const diamondSpecsGroup = new THREE.Group();
  const dMat = makeDiamondMat();
  [-0.12, 0.12].forEach((x) => {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.11, 0.025),
      dMat
    );
    frame.position.set(x, 0.08, 0.42);
    diamondSpecsGroup.add(frame);
  });
  diamondSpecsGroup.visible = false;
  headGroup.add(diamondSpecsGroup);

  // Headwear: Crowns & Desi Cap
  const makeCrown = (mat: THREE.Material) => {
    const crown = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.12, 16),
      mat
    );
    band.position.y = 0.43;
    crown.add(band);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), mat);
      spike.position.set(
        Math.cos(angle) * 0.2,
        0.54,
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
  capDome.position.set(0, 0.26, 0.06);
  const capBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.03, 16, 1, false, -0.8, 1.6),
    trimMat
  );
  capBrim.position.set(0, 0.27, 0.22);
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
    maneGroup,
    suitMeshes,
    trimMeshes,
    aviatorGroup,
    diamondSpecsGroup,
    goldCrownGroup,
    diamondCrownGroup,
    capGroup,
    blasterGroup,
    blasterBodyMesh,
  };
}

export function applyCharacterAndWardrobe(
  rig: SheruActorRig,
  character: CharacterId,
  wardrobe: WardrobeConfig,
  weapon: WeaponStyle = 'none'
) {
  if (character === 'chhotu') {
    rig.bodyRoot.scale.setScalar(0.68);
    rig.maneGroup.visible = false;
  } else if (character === 'sherni') {
    rig.bodyRoot.scale.set(0.94, 0.96, 0.92);
    rig.maneGroup.visible = false;
  } else {
    rig.bodyRoot.scale.setScalar(1.0);
    rig.maneGroup.visible = true;
  }

  const suitColor =
    wardrobe.suit === 'black-premium'
      ? 0x18181b
      : wardrobe.suit === 'white-classic'
      ? 0xdcd7cc
      : 0xe8e2d5;

  const trimColor =
    wardrobe.suit === 'white-classic' ? 0x94a3b8 : 0xd9a426;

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

  rig.blasterGroup.visible = weapon !== 'none';
  if (weapon !== 'none') {
    const bMat = rig.blasterBodyMesh.material as THREE.MeshStandardMaterial;
    bMat.color.setHex(
      weapon === 'diamond-blaster'
        ? 0x38bdf8
        : weapon === 'crimson-blaster'
        ? 0xef4444
        : 0xd9a426
    );
  }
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
    color: 0x111827,
    roughness: 0.5,
    metalness: 0.12,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: kind === 'tiger' ? 0xd97706 : 0x64748b,
    roughness: 0.78,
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

  const makeLimb = (
    x: number,
    y: number,
    radius: number,
    len: number,
    mat: THREE.Material
  ) => {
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
      new THREE.MeshStandardMaterial({color: 0xd6d3d1, roughness: 0.4})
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
    new THREE.CylinderGeometry(radius, radius, width, 20),
    new THREE.MeshStandardMaterial({color: 0x111827, roughness: 0.85})
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.02, 14),
    makeGoldMat()
  );
  rim.rotation.z = Math.PI / 2;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.04, 10),
    new THREE.MeshStandardMaterial({color: 0x0f172a, metalness: 0.9, roughness: 0.2})
  );
  hub.rotation.z = Math.PI / 2;

  wheel.add(tire, rim, hub);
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
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.75,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.45,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.95,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.9,
  });

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(
      type === 'helicopter' || type === 'jet' ? 7 : 4.4,
      6.4
    ),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  group.add(contactShadow);

  if (type === 'hypercar' || type === 'diamond-car') {
    const isDiamond = type === 'diamond-car';
    // Signature Metallic Gold & Black McLaren-style Supercar (from reference screenshot!)
    const bodyPaint = isDiamond
      ? diamondMat
      : new THREE.MeshPhysicalMaterial({
          color: 0xd49b24,
          metalness: 0.88,
          roughness: 0.16,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        });

    // Sculpted extruded supercar profile side-view -> extruded along width
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.56, 4.75),
      bodyPaint
    );
    hull.position.y = 0.58;
    hull.castShadow = true;

    // Sloped wedge nose hood
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.28, 1.6),
      bodyPaint
    );
    hood.position.set(0, 0.74, 1.45);
    hood.rotation.x = 0.18;

    // Gloss black wraparound teardrop canopy
    const cabin = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 18, 12),
      glassMat
    );
    cabin.scale.set(0.94, 0.52, 1.45);
    cabin.position.set(0, 0.98, -0.15);

    // Side carbon air intakes
    [-1.12, 1.12].forEach((x) => {
      const intake = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.34, 1.4),
        obsidianMat
      );
      intake.position.set(x, 0.62, -0.3);
      chassisGroup.add(intake);
    });

    const splitter = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.08, 0.55),
      obsidianMat
    );
    splitter.position.set(0, 0.28, 2.25);

    const wingPylon = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.32, 0.14),
      obsidianMat
    );
    wingPylon.position.set(0, 0.96, -2.08);

    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.08, 0.45),
      bodyPaint
    );
    wing.position.set(0, 1.15, -2.14);

    [
      [-0.78, 0.58, 2.38],
      [0.78, 0.58, 2.38],
    ].forEach(([x, y, z]) => {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.12, 0.08),
        headlightMat
      );
      hl.position.set(x, y, z);
      chassisGroup.add(hl);
      headlights.push(hl);
    });

    const tail = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 0.1, 0.08),
      taillightMat
    );
    tail.position.set(0, 0.68, -2.39);

    chassisGroup.add(hull, hood, cabin, splitter, wingPylon, wing, tail);

    [
      [-1.1, 0.42, 1.48],
      [1.1, 0.42, 1.48],
      [-1.1, 0.42, -1.48],
      [1.1, 0.42, -1.48],
    ].forEach(([x, y, z]) => {
      const w = makeWheel(0.42, 0.34);
      w.position.set(x, y, z);
      chassisGroup.add(w);
      wheels.push(w);
    });
  } else if (type === 'suv') {
    // Royal Gold G-Wagon Luxury SUV (seen in left background of reference image!)
    const paint = new THREE.MeshPhysicalMaterial({
      color: 0xd9a426,
      metalness: 0.88,
      roughness: 0.2,
      clearcoat: 0.9,
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.95, 4.8), paint);
    hull.position.y = 0.95;
    hull.castShadow = true;

    const topCabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.85, 3.1),
      paint
    );
    topCabin.position.set(0, 1.82, -0.5);
    topCabin.castShadow = true;

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.98, 0.66, 3.14),
      glassMat
    );
    windshield.position.set(0, 1.8, -0.5);

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.55, 0.14),
      obsidianMat
    );
    grille.position.set(0, 0.98, 2.38);

    const bullbar = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.42, 0.18),
      obsidianMat
    );
    bullbar.position.set(0, 0.85, 2.48);

    const roofRack = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.08, 2.4),
      obsidianMat
    );
    roofRack.position.set(0, 2.28, -0.5);

    [-0.86, 0.86].forEach((x) => {
      const hl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12),
        headlightMat
      );
      hl.rotation.x = Math.PI / 2;
      hl.position.set(x, 0.98, 2.42);
      chassisGroup.add(hl);
      headlights.push(hl);
    });

    chassisGroup.add(hull, topCabin, windshield, grille, bullbar, roofRack);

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
      metalness: 0.45,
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
      color: 0xd97706,
      metalness: 0.78,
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
      color: 0xe7e2d8,
      metalness: 0.35,
      roughness: 0.22,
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
      obsidianMat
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
        emissive: 0x0284c7,
        emissiveIntensity: 1.1,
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
    color: 0xe2e8f0,
    roughness: 0.35,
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
      emissiveIntensity: 1.0,
    })
  );
  redBeacon.position.set(-0.28, 1.68, -0.1);

  const blueBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.16, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.0,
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
