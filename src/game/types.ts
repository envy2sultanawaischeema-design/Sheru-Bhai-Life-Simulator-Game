export type SuitStyle = 'white-gold' | 'white-classic' | 'black-premium';
export type EyewearStyle = 'gold-aviators' | 'diamond-specs' | 'none';
export type HeadwearStyle = 'gold-crown' | 'diamond-crown' | 'desi-cap' | 'none';

export type CharacterId = 'sheru' | 'sherni' | 'chhotu';

export type WeaponStyle = 'none' | 'gold-blaster' | 'diamond-blaster' | 'crimson-blaster';

export type VehicleType =
  | 'hypercar'
  | 'diamond-car'
  | 'suv'
  | 'formula'
  | 'superbike'
  | 'helicopter'
  | 'jet';

export type WeatherPreset = 'sunny' | 'sunset' | 'rain' | 'night';

export interface WardrobeConfig {
  suit: SuitStyle;
  eyewear: EyewearStyle;
  headwear: HeadwearStyle;
}

export interface VehicleSpec {
  id: VehicleType;
  name: string;
  category: 'Car' | 'Bike' | 'Aircraft';
  topSpeedKmh: number;
  acceleration: number;
  isAircraft: boolean;
  priceLabel: string;
}

export const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  hypercar: {
    id: 'hypercar',
    name: 'Sheru Hypercar GT',
    category: 'Car',
    topSpeedKmh: 245,
    acceleration: 40,
    isAircraft: false,
    priceLabel: 'White & Gold Spec',
  },
  'diamond-car': {
    id: 'diamond-car',
    name: 'Lion Diamond Supercar',
    category: 'Car',
    topSpeedKmh: 265,
    acceleration: 44,
    isAircraft: false,
    priceLabel: 'Royal Vault Exclusive',
  },
  suv: {
    id: 'suv',
    name: 'Royal Gold G-SUV',
    category: 'Car',
    topSpeedKmh: 168,
    acceleration: 28,
    isAircraft: false,
    priceLabel: 'Armored Boss Spec',
  },
  formula: {
    id: 'formula',
    name: 'Formula Sheru F1',
    category: 'Car',
    topSpeedKmh: 295,
    acceleration: 50,
    isAircraft: false,
    priceLabel: 'Stadium Track Spec',
  },
  superbike: {
    id: 'superbike',
    name: 'Desi Superbike 1000',
    category: 'Bike',
    topSpeedKmh: 225,
    acceleration: 45,
    isAircraft: false,
    priceLabel: 'Street Legend',
  },
  helicopter: {
    id: 'helicopter',
    name: 'Royal Gold Chopper',
    category: 'Aircraft',
    topSpeedKmh: 195,
    acceleration: 30,
    isAircraft: true,
    priceLabel: 'Mansion Helipad',
  },
  jet: {
    id: 'jet',
    name: 'Apex Fighter Jet',
    category: 'Aircraft',
    topSpeedKmh: 375,
    acceleration: 58,
    isAircraft: true,
    priceLabel: 'Airport Hangar',
  },
};

export interface GameHudState {
  cash: number;
  wantedStars: number;
  speedKmh: number;
  altitudeM: number;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  zoneName: string;
  character: CharacterId;
  weapon: WeaponStyle;
  bodyguardsActive: boolean;
  activeVehicle: VehicleType | null;
  nearbyVehicle: VehicleType | null;
  isVaultActive: boolean;
  weather: WeatherPreset;
  wardrobe: WardrobeConfig;
  isMuted: boolean;
  webglError: string | null;
  lastToast: string | null;
  snapshotDataUrl: string | null;
}

export interface MobileInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  ascend: boolean;
  descend: boolean;
}
