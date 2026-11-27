import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  Flame,
  HeartPulse,
  PhoneCall,
  Search,
  ShieldAlert,
  ThermometerSun,
  Wind,
  X,
} from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  SectionHeader,
} from '../components/common/UIPrimitives';
import { FIRST_AID_GUIDES } from '../data/demoData';
import type { FirstAidGuide } from '../types/health';

type CategoryFilter = 'All' | FirstAidGuide['category'];

const CATEGORY_OPTIONS: CategoryFilter[] = [
  'All',
  'Cardiac & Neuro',
  'Airway & Consciousness',
  'Trauma',
  'Environmental',
];

function getCategoryIcon(category: FirstAidGuide['category']) {
  switch (category) {
    case 'Cardiac & Neuro':
      return HeartPulse;
    case 'Airway & Consciousness':
      return Wind;
    case 'Environmental':
      return ThermometerSun;
    case 'Trauma':
    default:
      return Flame;
  }
}

export function FirstAidPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

  const selectedGuide = useMemo(
    () => FIRST_AID_GUIDES.find((g) => g.id === selectedGuideId) ?? null,
    [selectedGuideId]
  );

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FIRST_AID_GUIDES.filter((guide) => {
      if (categoryFilter !== 'All' && guide.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        guide.title,
        guide.category,
        guide.summary,
        ...guide.keywords,
        ...guide.seriousSigns,
        ...guide.steps,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, categoryFilter]);

  const urgentQuickTopics = useMemo(
    () =>
      FIRST_AID_GUIDES.filter((g) =>
        ['chest-pain', 'stroke-warning', 'heavy-bleeding', 'choking'].includes(g.id)
      ),
    []
  );

  if (selectedGuide) {
    const CategoryIcon = getCategoryIcon(selectedGuide.category);
    const isImmediate112 = selectedGuide.urgency === 'Call 112 Immediately';

    return (
      <div className="space-y-5">
        <div>
          <button
            type="button"
            onClick={() => setSelectedGuideId(null)}
            className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to First Aid Library
          </button>

          <SectionHeader
            title={selectedGuide.title}
            subtitle={selectedGuide.summary}
            action={
              <Badge variant={isImmediate112 ? 'red' : 'amber'}>
                <ShieldAlert className="h-3.5 w-3.5" />
                {selectedGuide.urgency}
              </Badge>
            }
          />
        </div>

        {/* Emergency 112 Banner */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-sm text-slate-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="font-bold text-slate-900">
                Emergency? Call 112 without delay
              </p>
              <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
                This offline guide supports awareness only and does not replace professional medical
                care. Tapping Call 112 opens your device dialer.
              </p>
            </div>
          </div>

          <a
            href="tel:112"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-red-700"
          >
            <PhoneCall className="h-4 w-4" />
            Call 112
          </a>
        </div>

        {/* Category + Critical Warning */}
        <Card className="border-amber-200 bg-amber-50/70">
          <div className="flex items-start gap-2.5">
            <CategoryIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
            <div className="space-y-1 text-sm text-amber-950">
              <p className="font-semibold">
                Category: {selectedGuide.category} • Safety Notice
              </p>
              <p className="text-xs leading-relaxed sm:text-sm">
                {selectedGuide.disclaimerNote}
              </p>
            </div>
          </div>
        </Card>

        {/* When Serious / When to Call 112 */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-700" />
              <h2 className="text-base font-semibold text-slate-900">
                When the Situation May Be Serious
              </h2>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {selectedGuide.seriousSigns.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3 border-red-200 bg-red-50/30">
            <div className="flex items-center gap-2 border-b border-red-100 pb-2.5">
              <PhoneCall className="h-5 w-5 text-red-700" />
              <h2 className="text-base font-semibold text-slate-900">
                When to Call Emergency Services (112)
              </h2>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-800">
              {selectedGuide.whenToCall112.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Step-by-Step Do's */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <CheckCircle2 className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              Step-by-Step First Aid (What TO Do)
            </h2>
          </div>

          <ol className="space-y-3">
            {selectedGuide.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-sm leading-relaxed text-slate-800">{step}</p>
              </li>
            ))}
          </ol>
        </Card>

        {/* What NOT to Do */}
        <Card className="space-y-3 border-red-200 bg-red-50/40">
          <div className="flex items-center gap-2 border-b border-red-100 pb-2.5">
            <Ban className="h-5 w-5 text-red-700" />
            <h2 className="text-base font-semibold text-red-950">What NOT to Do</h2>
          </div>
          <ul className="space-y-2">
            {selectedGuide.doNotDo.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-800">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Recognized Medical Reference Sources */}
        <Card className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-slate-600 uppercase">
            Recognized Reference Sources
          </h2>
          <ul className="space-y-2">
            {selectedGuide.sources.map((src) => (
              <li key={src.label} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-slate-800">
                  {src.organization} — {src.label}
                </span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800"
                >
                  Reference Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </Card>

        {/* Bottom Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedGuideId(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Library
          </button>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            <PhoneCall className="h-4 w-4" />
            Call 112
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="First Aid Guide"
        subtitle="Offline, conservative emergency precautions available even without internet access."
        action={
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 sm:text-sm"
          >
            <PhoneCall className="h-4 w-4" />
            Call 112
          </a>
        }
      />

      {/* Safety Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 sm:text-sm"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>
          <strong>Important Medical Disclaimer:</strong> First-aid information here is adapted from
          recognized public guidance (NHS, WHO, St John Ambulance, Red Cross) for educational
          support. It does not diagnose conditions or replace professional medical care. In a real
          emergency, call{' '}
          <a href="tel:112" className="font-bold text-red-700 underline">
            112
          </a>{' '}
          immediately.
        </p>
      </div>

      {/* Quick Access to Critical Emergencies */}
      <section aria-label="Critical emergency topics" className="space-y-2.5">
        <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Quick Access — Life-Threatening Emergencies
        </h2>
        <div className="flex flex-wrap gap-2">
          {urgentQuickTopics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => setSelectedGuideId(topic.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900 transition hover:bg-red-100 sm:text-sm"
            >
              <ShieldAlert className="h-4 w-4 text-red-600" />
              {topic.title}
            </button>
          ))}
        </div>
      </section>

      {/* Search & Category Filters */}
      <Card className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Search first aid topics"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by keyword (e.g., burn, bleeding, choking, heart attack, stroke, snake, fracture, heat)..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_OPTIONS.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Topics Grid */}
      {filteredGuides.length === 0 ? (
        <EmptyState
          icon={<BookOpenCheck className="h-6 w-6" />}
          title="No matching first-aid guides"
          description="Try another keyword like burn, bleeding, choking, seizure, stroke, fracture, or heat."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Show All {FIRST_AID_GUIDES.length} Guides
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredGuides.map((guide) => {
            const CategoryIcon = getCategoryIcon(guide.category);
            const isImmediate112 = guide.urgency === 'Call 112 Immediately';
            return (
              <button
                key={guide.id}
                type="button"
                onClick={() => setSelectedGuideId(guide.id)}
                className="group flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-teal-300 hover:bg-teal-50/20"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                      <CategoryIcon className="h-3.5 w-3.5" />
                      {guide.category}
                    </span>
                    <Badge variant={isImmediate112 ? 'red' : 'amber'}>
                      <AlertTriangle className="h-3 w-3" />
                      {guide.urgency}
                    </Badge>
                  </div>

                  <h2 className="text-base font-bold text-slate-900 group-hover:text-teal-800 sm:text-lg">
                    {guide.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {guide.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-semibold text-teal-700">
                  <span>
                    {guide.steps.length} steps • {guide.sources[0]?.organization ?? 'Reference'}
                  </span>
                  <span className="group-hover:underline">Open Guide &rarr;</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
