import {Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  DB_COMPARISON,
  NOTE_SECTIONS,
  TopicCategory,
} from '../data/kmpNotesData';
import {CodeBlock} from './CodeBlock';

const TOPIC_FILTERS: {id: TopicCategory; label: string}[] = [
  {id: 'all', label: 'All Notes'},
  {id: 'architecture', label: 'KMP Targets'},
  {id: 'domain-flow', label: 'Domain & StateFlow'},
  {id: 'ktor', label: 'Ktor Networking'},
  {id: 'persistence', label: 'SQLDelight & Room'},
  {id: 'koin', label: 'Koin DI'},
  {id: 'ios-interop', label: 'iOS Interop & SKIE'},
];

export function NotesLibrary() {
  const [activeCategory, setActiveCategory] = useState<TopicCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NOTE_SECTIONS.filter((sec) => {
      const matchesCat =
        activeCategory === 'all' || sec.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        sec.title,
        sec.subtitle,
        sec.introRomanUrdu,
        sec.proTipRomanUrdu,
        ...sec.keyPoints.map((kp) => `${kp.heading} ${kp.explanationRomanUrdu}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategory, searchQuery]);

  return (
    <>
      <section
        id="notes"
        className="border-t border-slate-200 bg-slate-50 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Complete Roman Urdu Study Notes · Production Patterns
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
                02. Detailed Roman Urdu Notes & Code Recipes
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                Har core topic ki mukammal Roman Urdu tashreeh, architectural trade-offs, aur production-ready Kotlin/Swift code examples.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes (e.g. SKIE, Ktor, Koin)..."
                aria-label="Search Roman Urdu KMP notes"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Topic Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter notes by topic"
            className="mt-7 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5"
          >
            {TOPIC_FILTERS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-violet-700 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Notes List */}
          {filteredSections.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Koi note is search ke mutabiq nahi mila
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Filter reset karein ya doosra keyword try karein (jaise Ktor, SQLDelight, ya SKIE).
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-8">
              {filteredSections.map((sec) => (
                <article
                  key={sec.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
                >
                  {/* Clean unboxed editorial metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-violet-700 tabular-nums">
                      Section {sec.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{sec.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>Roman Urdu Notes</span>
                  </div>

                  <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance">
                    {sec.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">{sec.subtitle}</p>

                  <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-slate-700">
                    {sec.introRomanUrdu}
                  </p>

                  {/* Key Points Grid */}
                  <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-3">
                    {sec.keyPoints.map((kp) => (
                      <div key={kp.heading} className="space-y-2">
                        <h4 className="text-sm font-semibold text-slate-900">
                          {kp.heading}
                        </h4>
                        <p className="text-sm leading-relaxed text-slate-600">
                          {kp.explanationRomanUrdu}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Clean hairline Pro Tip callout (no thick border-l-4) */}
                  <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-semibold text-slate-900">
                      Production Tip (Roman Urdu)
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      {sec.proTipRomanUrdu}
                    </p>
                  </div>

                  {/* Code Examples */}
                  <div className="mt-6 space-y-4">
                    <CodeBlock
                      title={sec.codeTitle}
                      language={sec.codeLanguage}
                      code={sec.codeSnippet}
                    />
                    {sec.secondaryCodeSnippet && sec.secondaryCodeTitle && (
                      <CodeBlock
                        title={sec.secondaryCodeTitle}
                        language={sec.secondaryCodeLanguage ?? 'kotlin'}
                        code={sec.secondaryCodeSnippet}
                      />
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SQLDelight vs Room KMP Comparison Section */}
      <section
        id="comparison"
        className="border-t border-slate-200 bg-white py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Offline Persistence Decision Matrix
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              03. SQLDelight vs Room KMP Comparison
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-600">
              Apne project ke liye sahi offline database choose karne ka mukammal comparison (Roman Urdu mein).
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-3.5 font-semibold text-slate-900">
                    Criteria
                  </th>
                  <th className="px-5 py-3.5 font-semibold text-violet-800">
                    SQLDelight
                  </th>
                  <th className="px-5 py-3.5 font-semibold text-sky-800">
                    Room KMP (2.7+)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {DB_COMPARISON.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-medium text-slate-900">
                      {row.feature}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {row.sqldelight}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{row.roomKmp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
