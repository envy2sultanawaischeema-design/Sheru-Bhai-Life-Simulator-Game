import {CheckCircle2, Circle, RotateCcw} from 'lucide-react';
import {useEffect, useState} from 'react';
import {ROADMAP_MILESTONES} from '../data/kmpNotesData';

const STORAGE_KEY = 'kmp_roadmap_2027_completed_v1';

export function RoadmapChecklist() {
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return ['q1-1'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage write errors
    }
  }, [completedIds]);

  const toggleItem = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetProgress = () => {
    setCompletedIds([]);
  };

  const completedCount = completedIds.length;
  const totalCount = ROADMAP_MILESTONES.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <section
      id="roadmap"
      className="border-t border-slate-200 bg-slate-50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Execution Plan · Q1 – Q2 2027
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              04. Q1 – Q2 2027 Production Ship Checklist
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Production Android + iOS apps (80%+ shared domain & data modules) ship karne ka step-by-step roadmap. Aap apni progress yahan mark kar sakte hain.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div>
              <div className="text-xs text-slate-500">Milestones Completed</div>
              <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
                {completedCount} / {totalCount} ({progressPercent}%)
              </div>
            </div>
            <button
              type="button"
              onClick={resetProgress}
              title="Reset checklist"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-violet-700 transition-all duration-300"
            style={{width: `${progressPercent}%`}}
          />
        </div>

        {/* Two Quarters Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(['Q1 2027', 'Q2 2027'] as const).map((quarter) => {
            const items = ROADMAP_MILESTONES.filter(
              (m) => m.quarter === quarter
            );
            return (
              <div
                key={quarter}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                  <h3 className="text-lg font-bold text-slate-900">{quarter}</h3>
                  <span className="text-xs font-medium text-slate-500">
                    {quarter === 'Q1 2027'
                      ? 'Core Architecture & Offline Data'
                      : 'DI Standardization, iOS Interop & Release'}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {items.map((item) => {
                    const isDone = completedIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`flex w-full items-start gap-3.5 rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2
                            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="mt-0.5 h-5 w-5 shrink-0 text-slate-300"
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium">{item.phase}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isDone ? 'Completed' : 'Pending'}
                            </span>
                          </div>
                          <div
                            className={`mt-1 text-sm font-semibold ${
                              isDone
                                ? 'text-slate-600 line-through'
                                : 'text-slate-900'
                            }`}
                          >
                            {item.title}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-slate-600">
                            {item.descriptionRomanUrdu}
                          </p>
                          <div className="mt-2 text-xs font-medium text-slate-500">
                            Deliverable: {item.deliverable}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
