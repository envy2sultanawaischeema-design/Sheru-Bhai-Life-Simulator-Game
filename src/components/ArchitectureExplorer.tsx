import {ArrowDown, ChevronRight} from 'lucide-react';
import {useState} from 'react';
import {
  ARCHITECTURE_LAYERS,
  TARGET_METADATA,
  TargetPlatform,
} from '../data/kmpNotesData';
import {CodeBlock} from './CodeBlock';

export function ArchitectureExplorer() {
  const [selectedLayerId, setSelectedLayerId] = useState<string>(
    ARCHITECTURE_LAYERS[2].id // Default to Clean Domain Layer (100% shared)
  );
  const [selectedTarget, setSelectedTarget] = useState<TargetPlatform>('android');

  const activeLayer =
    ARCHITECTURE_LAYERS.find((l) => l.id === selectedLayerId) ??
    ARCHITECTURE_LAYERS[0];
  const targetMeta = TARGET_METADATA[selectedTarget];
  const layerPlatformNote = activeLayer.platformNotes[selectedTarget];

  return (
    <section
      id="architecture"
      className="border-t border-slate-200 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Interactive System Blueprint · Clean Architecture + Koin + StateFlow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              01. Interactive KMP Layered Architecture
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Kisi bhi layer par click karein ya target platform switch karein taake aap dekh sakein ke 80%+ shared logic Android, iOS aur Desktop par kaise map hoti hai.
            </p>
          </div>

          <div
            role="group"
            aria-label="Target Platform Selector"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            {(
              [
                {id: 'android', label: 'Android (JVM)'},
                {id: 'ios', label: 'iOS (Native)'},
                {id: 'desktop', label: 'Desktop (JVM)'},
              ] as const
            ).map((target) => {
              const isActive = selectedTarget === target.id;
              return (
                <button
                  key={target.id}
                  type="button"
                  onClick={() => setSelectedTarget(target.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {target.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Runtime Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-xs font-medium text-slate-500">Target Runtime</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {targetMeta.runtime}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Ktor HTTP Engine</div>
            <div className="mt-1 font-mono text-xs font-medium text-violet-700">
              {targetMeta.ktorEngine}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">SQLite Driver</div>
            <div className="mt-1 font-mono text-xs font-medium text-sky-700">
              {targetMeta.dbDriver}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-500">Koin Entry Point</div>
            <div className="mt-1 font-mono text-xs text-slate-700 truncate" title={targetMeta.diEntry}>
              {targetMeta.diEntry}
            </div>
          </div>
        </div>

        {/* Two-Zone Interactive Sandbox */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Stage: Clickable Layer Stack */}
          <div className="lg:col-span-5">
            <div className="space-y-2">
              {ARCHITECTURE_LAYERS.map((layer, index) => {
                const isSelected = layer.id === activeLayer.id;
                const isShared = layer.sharedPercent >= 80;
                return (
                  <div key={layer.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-violet-600 bg-violet-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-medium">
                              {layer.order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono truncate">{layer.sourceSet}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {layer.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div
                              className={`font-mono text-sm font-semibold tabular-nums ${
                                isShared ? 'text-violet-700' : 'text-slate-600'
                              }`}
                            >
                              {layer.sharedPercent}%
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {isShared ? 'Shared' : 'Native UI'}
                            </div>
                          </div>
                          <ChevronRight
                            className={`h-4 w-4 transition-transform ${
                              isSelected ? 'text-violet-700 translate-x-0.5' : 'text-slate-400'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      {/* Clean progress bar for code-sharing % */}
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isShared ? 'bg-violet-600' : 'bg-slate-400'
                          }`}
                          style={{width: `${Math.max(layer.sharedPercent, 8)}%`}}
                        />
                      </div>
                    </button>

                    {index < ARCHITECTURE_LAYERS.length - 1 && (
                      <div className="flex justify-center py-1" aria-hidden="true">
                        <ArrowDown className="h-3.5 w-3.5 text-slate-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-800">
                Target Summary: {targetMeta.label}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {targetMeta.summaryRomanUrdu}
              </p>
            </div>
          </div>

          {/* Right Deck: Selected Layer Deep Dive */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  Layer {activeLayer.order} · {activeLayer.sourceSet}
                </div>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  {activeLayer.name}
                </h3>
              </div>
              <div className="text-sm font-semibold tabular-nums text-violet-700">
                {activeLayer.sharedPercent}% Shared Codebase
              </div>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-slate-700">
              {activeLayer.summaryRomanUrdu}
            </p>

            {/* Target-specific annotation for this layer */}
            <div className="mt-5 rounded-lg border border-slate-200 bg-white p-4">
              <div className="text-xs font-medium text-slate-500">
                {targetMeta.label} Implementation
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-sky-700">
                {layerPlatformNote.engineOrTool}
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                {layerPlatformNote.detailRomanUrdu}
              </p>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-semibold text-slate-900">
                Key Responsibilities (Roman Urdu)
              </h4>
              <ul className="mt-2.5 space-y-2">
                {activeLayer.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-violet-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <CodeBlock
                title={activeLayer.codeTitle}
                language={activeLayer.codeLanguage}
                code={activeLayer.codeSnippet}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
