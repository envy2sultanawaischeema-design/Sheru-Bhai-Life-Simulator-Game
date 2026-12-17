import {
  Banknote,
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Crosshair,
  Download,
  MapPin,
  Moon,
  Shield,
  Shirt,
  Smartphone,
  Star,
  Sun,
  Sunset,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  CharacterId,
  EyewearStyle,
  GameHudState,
  HeadwearStyle,
  MobileInputState,
  SuitStyle,
  VEHICLE_SPECS,
  VehicleType,
  WeaponStyle,
  WeatherPreset,
} from '../game/types';

interface GameHudProps {
  hud: GameHudState;
  onSummonVehicle: (type: VehicleType) => void;
  onToggleVehicle: () => void;
  onMakeItRain: () => void;
  onHonkBoost: () => void;
  onFireWeapon: () => void;
  onSelectWeapon: (w: WeaponStyle) => void;
  onChangeWeather: (w: WeatherPreset) => void;
  onToggleMute: () => void;
  onUpdateWardrobe: (
    suit: SuitStyle,
    eyewear: EyewearStyle,
    headwear: HeadwearStyle
  ) => void;
  onSelectCharacter: (c: CharacterId) => void;
  onToggleBodyguards: () => void;
  onCaptureSnapshot: () => void;
  onClearSnapshot: () => void;
  onMobileInput: (partial: Partial<MobileInputState>) => void;
  onJump: () => void;
}

type DockPanel = 'none' | 'phone' | 'wardrobe';
type PhoneApp = 'vehicles' | 'crew' | 'arsenal' | 'map' | 'bank' | 'camera';

const WEATHER_ORDER: WeatherPreset[] = ['sunny', 'sunset', 'rain', 'night'];

export function GameHud({
  hud,
  onSummonVehicle,
  onToggleVehicle,
  onMakeItRain,
  onHonkBoost,
  onFireWeapon,
  onSelectWeapon,
  onChangeWeather,
  onToggleMute,
  onUpdateWardrobe,
  onSelectCharacter,
  onToggleBodyguards,
  onCaptureSnapshot,
  onClearSnapshot,
  onMobileInput,
  onJump,
}: GameHudProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activePanel, setActivePanel] = useState<DockPanel>('none');
  const [phoneApp, setPhoneApp] = useState<PhoneApp>('vehicles');
  const [showTouchPad, setShowTouchPad] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      }
      if (e.code === 'KeyP') {
        setDockCollapsed(false);
        setActivePanel((prev) => (prev === 'phone' ? 'none' : 'phone'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cycleWeather = () => {
    const idx = WEATHER_ORDER.indexOf(hud.weather);
    onChangeWeather(WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length]);
  };

  const weatherLabel =
    hud.weather === 'sunny'
      ? 'Sunny'
      : hud.weather === 'sunset'
      ? 'Sunset'
      : hud.weather === 'rain'
      ? 'Monsoon'
      : 'Night';

  const WeatherIcon =
    hud.weather === 'sunny'
      ? Sun
      : hud.weather === 'sunset'
      ? Sunset
      : hud.weather === 'rain'
      ? CloudRain
      : Moon;

  const activeSpec = hud.activeVehicle
    ? VEHICLE_SPECS[hud.activeVehicle]
    : null;
  const nearbySpec = hud.nearbyVehicle
    ? VEHICLE_SPECS[hud.nearbyVehicle]
    : null;

  // Map player coords (-230..230) to SVG radar (0..200)
  const mapX = Math.max(12, Math.min(188, ((hud.playerX + 230) / 460) * 200));
  const mapY = Math.max(12, Math.min(188, ((hud.playerZ + 230) / 460) * 200));
  const arrowDeg = 180 - (hud.playerYaw * 180) / Math.PI;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto flex items-start gap-3">
          {/* Circular Sky-Blue Mini-Map Radar (matching reference HUD) */}
          <button
            type="button"
            onClick={() => {
              setDockCollapsed(false);
              setPhoneApp('map');
              setActivePanel('phone');
            }}
            title="Open Full Island GPS"
            aria-label="Open Full Island GPS"
            className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-white/80 bg-sky-300 shadow-lg transition-transform hover:scale-105 cursor-pointer"
          >
            <svg viewBox="0 0 200 200" className="h-full w-full">
              {/* Ocean background */}
              <rect width="200" height="200" fill="#7dd3fc" />
              {/* Sandy island shore + lush green island */}
              <circle cx="100" cy="100" r="88" fill="#e5d3a1" />
              <circle cx="100" cy="100" r="82" fill="#4ade80" opacity="0.85" />
              {/* Highway cross lines */}
              <line x1="100" y1="22" x2="100" y2="178" stroke="#475569" strokeWidth="4" />
              <line x1="28" y1="100" x2="172" y2="100" stroke="#475569" strokeWidth="4" />
              {/* Mansion Gold Zone */}
              <rect x="44" y="44" width="32" height="32" rx="4" fill="#d9a426" opacity="0.9" />
              {/* Airport Runway */}
              <rect x="150" y="64" width="12" height="68" rx="2" fill="#334155" />
              {/* Stadium */}
              <circle cx="108" cy="145" r="14" fill="#16a34a" stroke="#fff" strokeWidth="2" />
              {/* Police Precinct */}
              <rect x="44" y="132" width="18" height="14" rx="2" fill="#2563eb" />
              {/* Rotating Player Arrow */}
              <g transform={`translate(${mapX}, ${mapY}) rotate(${arrowDeg})`}>
                <polygon
                  points="0,-10 7,8 0,4 -7,8"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </button>

          <div className="rounded-xl border border-amber-400/35 bg-slate-950/88 px-4 py-2.5 text-white shadow-lg">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <span className="font-semibold text-amber-300">
                {hud.character === 'sheru'
                  ? 'Sheru Bhai'
                  : hud.character === 'sherni'
                  ? 'Sherni Boss'
                  : 'Chhotu Sheru'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{hud.zoneName}</span>
            </div>

            <div className="mt-1 flex items-baseline gap-4">
              <div className="font-mono text-xl font-bold tabular-nums text-emerald-400">
                ${hud.cash.toLocaleString()}
              </div>

              <div
                className="flex items-center gap-0.5"
                aria-label={`Wanted level ${hud.wantedStars} of 5`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-3.5 w-3.5 ${
                      star <= hud.wantedStars
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {(hud.activeVehicle || hud.isVaultActive) && (
              <div className="mt-1.5 flex items-center gap-3 border-t border-white/10 pt-1.5 font-mono text-xs tabular-nums text-slate-200">
                {activeSpec && (
                  <>
                    <span className="text-amber-300">{activeSpec.name}</span>
                    <span>{hud.speedKmh} km/h</span>
                    {activeSpec.isAircraft && (
                      <span className="text-sky-300">ALT {hud.altitudeM}m</span>
                    )}
                  </>
                )}
                {hud.isVaultActive && (
                  <span className="text-amber-300">
                    Royal Vault Income +$25k/sec
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {hud.lastToast && (
          <div className="rounded-lg border border-amber-400/40 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-amber-200 shadow-lg">
            {hud.lastToast}
          </div>
        )}

        <div className="pointer-events-auto hidden sm:flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/85 px-3.5 py-2 text-[11px] text-slate-300">
          <span>WASD Move</span>
          <span aria-hidden="true">·</span>
          <span>E Drive</span>
          <span aria-hidden="true">·</span>
          <span>G Fire</span>
          <span aria-hidden="true">·</span>
          <span>R Cash</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setShowTouchPad((v) => !v)}
            className="font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
          >
            {showTouchPad ? 'Hide Pad' : 'Touch Pad'}
          </button>
        </div>
      </div>

      {/* Optional Touch Pad */}
      {showTouchPad && (
        <div className="pointer-events-auto flex items-end justify-between px-2 pb-20">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/15 bg-slate-950/85 p-2">
            <div />
            <button
              type="button"
              onPointerDown={() => onMobileInput({forward: true})}
              onPointerUp={() => onMobileInput({forward: false})}
              onPointerLeave={() => onMobileInput({forward: false})}
              className="h-11 w-11 rounded-lg bg-slate-800 text-xs font-bold text-white active:bg-amber-500 active:text-slate-950 cursor-pointer"
            >
              W
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onMobileInput({left: true})}
              onPointerUp={() => onMobileInput({left: false})}
              onPointerLeave={() => onMobileInput({left: false})}
              className="h-11 w-11 rounded-lg bg-slate-800 text-xs font-bold text-white active:bg-amber-500 active:text-slate-950 cursor-pointer"
            >
              A
            </button>
            <button
              type="button"
              onPointerDown={() => onMobileInput({backward: true})}
              onPointerUp={() => onMobileInput({backward: false})}
              onPointerLeave={() => onMobileInput({backward: false})}
              className="h-11 w-11 rounded-lg bg-slate-800 text-xs font-bold text-white active:bg-amber-500 active:text-slate-950 cursor-pointer"
            >
              S
            </button>
            <button
              type="button"
              onPointerDown={() => onMobileInput({right: true})}
              onPointerUp={() => onMobileInput({right: false})}
              onPointerLeave={() => onMobileInput({right: false})}
              className="h-11 w-11 rounded-lg bg-slate-800 text-xs font-bold text-white active:bg-amber-500 active:text-slate-950 cursor-pointer"
            >
              D
            </button>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-white/15 bg-slate-950/85 p-2">
            {activeSpec?.isAircraft ? (
              <>
                <button
                  type="button"
                  onPointerDown={() => onMobileInput({ascend: true})}
                  onPointerUp={() => onMobileInput({ascend: false})}
                  onPointerLeave={() => onMobileInput({ascend: false})}
                  className="rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Fly Up
                </button>
                <button
                  type="button"
                  onPointerDown={() => onMobileInput({descend: true})}
                  onPointerUp={() => onMobileInput({descend: false})}
                  onPointerLeave={() => onMobileInput({descend: false})}
                  className="rounded-lg bg-slate-800 px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Fly Down
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onJump}
                className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 cursor-pointer"
              >
                Jump
              </button>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-5xl flex-col items-center">
        {!dockCollapsed && activePanel === 'phone' && (
          <div className="mb-2.5 w-full max-w-lg overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-slate-950/95 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-400/25 bg-gradient-to-r from-amber-500/20 to-slate-900 px-4 py-2.5">
              <div className="text-xs font-bold tracking-wide text-amber-300">
                SHERU GOLD PHONE
              </div>
              <button
                type="button"
                onClick={() => setActivePanel('none')}
                aria-label="Close Phone"
                className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-6 gap-1 border-b border-white/10 bg-slate-900/90 p-1.5">
              {(
                [
                  {id: 'vehicles', label: 'Garage', icon: Car},
                  {id: 'crew', label: 'Crew', icon: Users},
                  {id: 'arsenal', label: 'Arsenal', icon: Crosshair},
                  {id: 'map', label: 'GPS', icon: MapPin},
                  {id: 'bank', label: 'Bank', icon: Banknote},
                  {id: 'camera', label: 'Snap', icon: Camera},
                ] as const
              ).map(({id, label, icon: Icon}) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPhoneApp(id)}
                  className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                    phoneApp === id
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="max-h-68 overflow-y-auto p-3.5">
              {phoneApp === 'vehicles' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(Object.keys(VEHICLE_SPECS) as VehicleType[]).map((type) => {
                    const spec = VEHICLE_SPECS[type];
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          onSummonVehicle(type);
                          setActivePanel('none');
                        }}
                        className="flex flex-col items-start rounded-xl border border-white/10 bg-slate-900 p-3 text-left transition-colors hover:border-amber-400/60 hover:bg-slate-800 cursor-pointer"
                      >
                        <div className="flex w-full items-center justify-between text-[11px] text-amber-300">
                          <span>{spec.category}</span>
                          <span className="font-mono">
                            {spec.topSpeedKmh} km/h
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-white">
                          {spec.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {spec.priceLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {phoneApp === 'crew' && (
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-300">
                      Switch Family Character
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(
                        [
                          {id: 'sheru', label: 'Sheru Bhai'},
                          {id: 'sherni', label: 'Sherni'},
                          {id: 'chhotu', label: 'Chhotu Sheru'},
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectCharacter(c.id)}
                          className={`rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer ${
                            hud.character === c.id
                              ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={onToggleBodyguards}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold cursor-pointer ${
                        hud.bodyguardsActive
                          ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                          : 'border-white/15 bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-amber-300" />
                        <span>Tiger & Rhino Bodyguards</span>
                      </span>
                      <span>
                        {hud.bodyguardsActive
                          ? 'Active (Dismiss)'
                          : 'Recruit Now'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {phoneApp === 'arsenal' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    Choose your Royal Blaster skin (Press G or Fire button to blast crates & police):
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {id: 'gold-blaster', label: 'Royal Gold Blaster'},
                        {id: 'diamond-blaster', label: 'Diamond Ice Blaster'},
                        {id: 'crimson-blaster', label: 'Crimson Boss Blaster'},
                        {id: 'none', label: 'Holster Weapon'},
                      ] as const
                    ).map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onSelectWeapon(w.id)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                          hud.weapon === w.id
                            ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                            : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {phoneApp === 'map' && (
                <div className="flex flex-col items-center gap-2">
                  <div className="text-xs font-semibold text-amber-300">
                    Royal Island GPS ({hud.playerX}, {hud.playerZ})
                  </div>
                  <svg
                    viewBox="0 0 200 200"
                    className="h-48 w-48 rounded-xl border border-white/15 bg-sky-900/60"
                  >
                    <circle cx="100" cy="100" r="88" fill="#15803d" opacity="0.7" />
                    <rect x="42" y="42" width="32" height="32" fill="#f5c542" opacity="0.55" rx="3" />
                    <text x="58" y="61" fontSize="7" fill="#fff" textAnchor="middle">Mansion</text>
                    <rect x="150" y="65" width="14" height="68" fill="#334155" />
                    <text x="157" y="100" fontSize="7" fill="#fff" textAnchor="middle">Airport</text>
                    <circle cx="108" cy="145" r="14" fill="#22c55e" stroke="#fff" strokeWidth="1.5" />
                    <text x="108" y="147" fontSize="6.5" fill="#fff" textAnchor="middle">Stadium</text>
                    <rect x="44" y="132" width="18" height="14" fill="#2563eb" rx="2" />
                    <text x="53" y="141" fontSize="6" fill="#fff" textAnchor="middle">Police</text>
                    <circle cx={mapX} cy={mapY} r="5.5" fill="#facc15" stroke="#0f172a" strokeWidth="1.5" />
                  </svg>
                </div>
              )}

              {phoneApp === 'bank' && (
                <div className="space-y-3 text-center">
                  <div className="rounded-xl border border-amber-400/30 bg-slate-900 p-4">
                    <div className="text-xs text-slate-400">
                      Sheru Royal Bank Balance
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                      ${hud.cash.toLocaleString()}
                    </div>
                    <div className="mt-1 text-[11px] text-amber-300">
                      Smash Gold Crates (+$10k) or stand in Vault (+$25k/sec)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onMakeItRain}
                    className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Make It Rain Cash Shower
                  </button>
                </div>
              )}

              {phoneApp === 'camera' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={onCaptureSnapshot}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Take Sheru Island Snap</span>
                  </button>

                  {hud.snapshotDataUrl && (
                    <div className="space-y-2 rounded-xl border border-white/15 bg-slate-900 p-2.5">
                      <img
                        src={hud.snapshotDataUrl}
                        alt="Sheru Bhai Island Snapshot"
                        className="h-32 w-full rounded-lg object-cover"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={hud.snapshotDataUrl}
                          download="sheru-bhai-snap.png"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Save PNG</span>
                        </a>
                        <button
                          type="button"
                          onClick={onClearSnapshot}
                          className="text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!dockCollapsed && activePanel === 'wardrobe' && (
          <div className="mb-2.5 w-full max-w-lg rounded-2xl border border-amber-400/50 bg-slate-950/95 p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-xs font-bold tracking-wide text-amber-300">
                ROYAL WARDROBE CUSTOMIZER
              </span>
              <button
                type="button"
                onClick={() => setActivePanel('none')}
                aria-label="Close Wardrobe"
                className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-3 text-xs">
              <div>
                <div className="mb-1.5 text-slate-400">Tailored Suit</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'white-gold', label: 'White Gold'},
                      {id: 'white-classic', label: 'White Classic'},
                      {id: 'black-premium', label: 'Black Premium'},
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        onUpdateWardrobe(
                          s.id,
                          hud.wardrobe.eyewear,
                          hud.wardrobe.headwear
                        )
                      }
                      className={`rounded-lg border py-2 font-semibold cursor-pointer ${
                        hud.wardrobe.suit === s.id
                          ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-slate-400">Eyewear</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {id: 'gold-aviators', label: 'Gold Aviators'},
                      {id: 'diamond-specs', label: 'Diamond Specs'},
                      {id: 'none', label: 'None'},
                    ] as const
                  ).map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() =>
                        onUpdateWardrobe(
                          hud.wardrobe.suit,
                          e.id,
                          hud.wardrobe.headwear
                        )
                      }
                      className={`rounded-lg border py-2 font-semibold cursor-pointer ${
                        hud.wardrobe.eyewear === e.id
                          ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {e.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-slate-400">Headwear</div>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      {id: 'gold-crown', label: 'Gold Crown'},
                      {id: 'diamond-crown', label: 'Diamond'},
                      {id: 'desi-cap', label: 'Desi Cap'},
                      {id: 'none', label: 'None'},
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() =>
                        onUpdateWardrobe(
                          hud.wardrobe.suit,
                          hud.wardrobe.eyewear,
                          h.id
                        )
                      }
                      className={`rounded-lg border py-2 font-semibold cursor-pointer ${
                        hud.wardrobe.headwear === h.id
                          ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="mb-1 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls (H)</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/90 p-2 text-white shadow-2xl">
            <button
              type="button"
              onClick={onMakeItRain}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Banknote className="h-4 w-4" />
              <span>Make It Rain (R)</span>
            </button>

            <button
              type="button"
              onClick={onToggleVehicle}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hud.activeVehicle
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : nearbySpec
                  ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Car className="h-4 w-4" />
              <span>
                {hud.activeVehicle
                  ? 'Exit Vehicle (E)'
                  : nearbySpec
                  ? `Drive ${nearbySpec.name} (E)`
                  : 'Enter Vehicle (E)'}
              </span>
            </button>

            {hud.weapon !== 'none' && (
              <button
                type="button"
                onClick={onFireWeapon}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-2 text-xs font-bold text-white hover:bg-rose-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>Fire (G)</span>
              </button>
            )}

            {hud.activeVehicle && (
              <button
                type="button"
                onClick={onHonkBoost}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-orange-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Boost (F)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setActivePanel((p) => (p === 'phone' ? 'none' : 'phone'))
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePanel === 'phone'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>Phone (P)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setActivePanel((p) => (p === 'wardrobe' ? 'none' : 'wardrobe'))
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePanel === 'wardrobe'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Shirt className="h-4 w-4" />
              <span>Wardrobe</span>
            </button>

            <button
              type="button"
              onClick={cycleWeather}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <WeatherIcon className="h-4 w-4 text-sky-300" />
              <span>{weatherLabel}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.isMuted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex items-center justify-center rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              {hud.isMuted ? (
                <VolumeX className="h-4 w-4 text-red-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
