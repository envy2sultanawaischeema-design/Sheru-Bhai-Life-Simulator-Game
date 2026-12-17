import {useEffect, useRef, useState} from 'react';
import {GameHud} from './components/GameHud';
import {SheruGameEngine} from './game/engine';
import {
  CharacterId,
  EyewearStyle,
  GameHudState,
  HeadwearStyle,
  MobileInputState,
  SuitStyle,
  VehicleType,
  WeaponStyle,
  WeatherPreset,
} from './game/types';

const INITIAL_HUD: GameHudState = {
  cash: 12_500_000,
  wantedStars: 0,
  speedKmh: 0,
  altitudeM: 0,
  playerX: -90,
  playerZ: -62,
  playerYaw: Math.PI,
  zoneName: 'Royal Hill Mansion',
  character: 'sheru',
  weapon: 'gold-blaster',
  bodyguardsActive: false,
  activeVehicle: null,
  nearbyVehicle: null,
  isVaultActive: false,
  weather: 'sunny',
  wardrobe: {
    suit: 'white-gold',
    eyewear: 'gold-aviators',
    headwear: 'gold-crown',
  },
  isMuted: false,
  webglError: null,
  lastToast: null,
  snapshotDataUrl: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SheruGameEngine | null>(null);
  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new SheruGameEngine(container, (nextHud) => {
      setHud(nextHud);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleUpdateWardrobe = (
    suit: SuitStyle,
    eyewear: EyewearStyle,
    headwear: HeadwearStyle
  ) => {
    engineRef.current?.setWardrobe({suit, eyewear, headwear});
  };

  const handleSummonVehicle = (type: VehicleType) => {
    engineRef.current?.summonVehicle(type);
  };

  const handleMobileInput = (partial: Partial<MobileInputState>) => {
    engineRef.current?.setMobileInput(partial);
  };

  const handleSelectCharacter = (c: CharacterId) => {
    engineRef.current?.setCharacter(c);
  };

  const handleSelectWeapon = (w: WeaponStyle) => {
    engineRef.current?.setWeapon(w);
  };

  const handleChangeWeather = (w: WeatherPreset) => {
    engineRef.current?.applyWeather(w);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="h-full w-full" />

      {hud.webglError ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950 p-6 text-center text-white">
          <div className="max-w-md rounded-2xl border border-amber-400/40 bg-slate-900 p-6">
            <h1 className="text-xl font-bold text-amber-300">
              Sheru Bhai Life Simulator 3D
            </h1>
            <p className="mt-2 text-sm text-slate-300">{hud.webglError}</p>
          </div>
        </div>
      ) : (
        <GameHud
          hud={hud}
          onSummonVehicle={handleSummonVehicle}
          onToggleVehicle={() => engineRef.current?.toggleEnterExitVehicle()}
          onMakeItRain={() => engineRef.current?.makeItRain()}
          onHonkBoost={() => engineRef.current?.honkOrBoost()}
          onFireWeapon={() => engineRef.current?.fireWeapon()}
          onSelectWeapon={handleSelectWeapon}
          onChangeWeather={handleChangeWeather}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onUpdateWardrobe={handleUpdateWardrobe}
          onSelectCharacter={handleSelectCharacter}
          onToggleBodyguards={() => engineRef.current?.toggleBodyguards()}
          onCaptureSnapshot={() => engineRef.current?.captureSnapshot()}
          onClearSnapshot={() => engineRef.current?.clearSnapshot()}
          onMobileInput={handleMobileInput}
          onJump={() => engineRef.current?.triggerJump()}
        />
      )}
    </div>
  );
}
