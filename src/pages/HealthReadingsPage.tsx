import { useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Info,
  Pencil,
  Plus,
  Scale,
  Trash2,
  X,
} from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  SectionHeader,
} from '../components/common/UIPrimitives';
import type { BloodSugarUnit, HealthReading, SugarContext } from '../types/health';

interface ReadingFormState {
  systolic: string;
  diastolic: string;
  bloodSugar: string;
  bloodSugarUnit: BloodSugarUnit;
  sugarContext: SugarContext;
  weightKg: string;
  recordedAt: string;
  note: string;
}

function toLocalDateTimeInput(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date();
  const valid = Number.isNaN(date.getTime()) ? new Date() : date;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${valid.getFullYear()}-${pad(valid.getMonth() + 1)}-${pad(valid.getDate())}T${pad(
    valid.getHours()
  )}:${pad(valid.getMinutes())}`;
}

function emptyReadingForm(): ReadingFormState {
  return {
    systolic: '',
    diastolic: '',
    bloodSugar: '',
    bloodSugarUnit: 'mg/dL',
    sugarContext: 'Fasting',
    weightKg: '',
    recordedAt: toLocalDateTimeInput(),
    note: '',
  };
}

function readingToForm(r: HealthReading): ReadingFormState {
  return {
    systolic: typeof r.systolic === 'number' ? String(r.systolic) : '',
    diastolic: typeof r.diastolic === 'number' ? String(r.diastolic) : '',
    bloodSugar: typeof r.bloodSugar === 'number' ? String(r.bloodSugar) : '',
    bloodSugarUnit: r.bloodSugarUnit || 'mg/dL',
    sugarContext: r.sugarContext || 'Fasting',
    weightKg: typeof r.weightKg === 'number' ? String(r.weightKg) : '',
    recordedAt: toLocalDateTimeInput(r.recordedAt),
    note: r.note ?? '',
  };
}

function formatDisplayDateTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 'Invalid date';
  return dt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

interface HealthReadingsPageProps {
  readings: HealthReading[];
  onAddReading: (reading: Omit<HealthReading, 'id'>) => boolean;
  onUpdateReading: (reading: HealthReading) => boolean;
  onDeleteReading: (id: string) => boolean;
}

export function HealthReadingsPage({
  readings,
  onAddReading,
  onUpdateReading,
  onDeleteReading,
}: HealthReadingsPageProps) {
  const [form, setForm] = useState<ReadingFormState>(() => emptyReadingForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  const updateField = <K extends keyof ReadingFormState>(
    key: K,
    value: ReadingFormState[K]
  ) => {
    setStatusMessage(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = (): {
    issues: string[];
    parsed?: Omit<HealthReading, 'id'>;
  } => {
    const issues: string[] = [];

    const hasSys = form.systolic.trim() !== '';
    const hasDia = form.diastolic.trim() !== '';
    const hasSugar = form.bloodSugar.trim() !== '';
    const hasWeight = form.weightKg.trim() !== '';

    if (!hasSys && !hasDia && !hasSugar && !hasWeight) {
      issues.push('Enter at least one measurement (Blood Pressure, Blood Sugar, or Weight).');
    }

    let systolicNum: number | undefined;
    let diastolicNum: number | undefined;

    if (hasSys !== hasDia) {
      issues.push('Enter both Systolic and Diastolic values for Blood Pressure.');
    } else if (hasSys && hasDia) {
      systolicNum = Number(form.systolic);
      diastolicNum = Number(form.diastolic);
      if (
        !Number.isFinite(systolicNum) ||
        !Number.isInteger(systolicNum) ||
        systolicNum < 40 ||
        systolicNum > 300
      ) {
        issues.push('Systolic BP must be a whole number between 40 and 300 mmHg.');
      }
      if (
        !Number.isFinite(diastolicNum) ||
        !Number.isInteger(diastolicNum) ||
        diastolicNum < 20 ||
        diastolicNum > 200
      ) {
        issues.push('Diastolic BP must be a whole number between 20 and 200 mmHg.');
      }
      if (
        Number.isFinite(systolicNum) &&
        Number.isFinite(diastolicNum) &&
        systolicNum <= diastolicNum
      ) {
        issues.push('Systolic BP must be greater than Diastolic BP.');
      }
    }

    let sugarNum: number | undefined;
    if (hasSugar) {
      sugarNum = Number(form.bloodSugar);
      if (form.bloodSugarUnit === 'mg/dL') {
        if (!Number.isFinite(sugarNum) || sugarNum < 20 || sugarNum > 1000) {
          issues.push('Blood sugar in mg/dL must be between 20 and 1000.');
        }
      } else {
        if (!Number.isFinite(sugarNum) || sugarNum < 1 || sugarNum > 55) {
          issues.push('Blood sugar in mmol/L must be between 1.0 and 55.0.');
        }
      }
    }

    let weightNum: number | undefined;
    if (hasWeight) {
      weightNum = Number(form.weightKg);
      if (!Number.isFinite(weightNum) || weightNum < 1 || weightNum > 350) {
        issues.push('Weight must be between 1 and 350 kg.');
      }
    }

    const parsedDate = new Date(form.recordedAt);
    if (!form.recordedAt || Number.isNaN(parsedDate.getTime())) {
      issues.push('Please provide a valid date and time.');
    }

    if (issues.length > 0) {
      return { issues };
    }

    return {
      issues: [],
      parsed: {
        recordedAt: parsedDate.toISOString(),
        systolic: systolicNum,
        diastolic: diastolicNum,
        bloodSugar: sugarNum,
        bloodSugarUnit: form.bloodSugarUnit,
        sugarContext: hasSugar ? form.sugarContext : undefined,
        weightKg: weightNum,
        note: form.note.trim() || undefined,
        isDemo: false,
      },
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const { issues, parsed } = validate();
    if (issues.length > 0 || !parsed) {
      setErrors(issues);
      setStatusMessage(null);
      return;
    }

    let saved = false;
    if (editingId) {
      saved = onUpdateReading({ ...parsed, id: editingId });
    } else {
      saved = onAddReading(parsed);
    }

    if (saved) {
      setErrors([]);
      setStatusMessage(
        editingId
          ? 'Reading updated and saved locally.'
          : 'New health reading saved locally.'
      );
      setEditingId(null);
      setForm(emptyReadingForm());
    } else {
      setErrors(['Failed to save reading to localStorage.']);
    }
  };

  const startEditing = (reading: HealthReading) => {
    setEditingId(reading.id);
    setConfirmDeleteId(null);
    setErrors([]);
    setStatusMessage(null);
    setForm(readingToForm(reading));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setErrors([]);
    setForm(emptyReadingForm());
  };

  const handleDelete = (id: string) => {
    const ok = onDeleteReading(id);
    setConfirmDeleteId(null);
    if (editingId === id) {
      cancelEditing();
    }
    if (ok) {
      setStatusMessage('Reading deleted.');
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Health Readings"
        subtitle="Log blood pressure, blood sugar, and weight measurements with timestamps."
      />

      {/* Non-diagnostic tracking disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-950 sm:text-sm"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
        <p>
          <strong>Self-Tracked Log Only:</strong> Readings entered here are for personal record
          keeping and do not represent a medical diagnosis or automated risk evaluation. Consult a
          healthcare professional to interpret your values.
        </p>
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">Unable to save reading:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Add / Edit Reading Form */}
      <Card className={editingId ? 'border-teal-300 ring-2 ring-teal-600/15' : ''}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Health Reading' : 'Add New Reading'}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={cancelEditing}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Blood Pressure */}
            <div>
              <label htmlFor="reading-sys" className="block text-sm font-medium text-slate-800">
                Systolic BP (mmHg)
              </label>
              <input
                id="reading-sys"
                type="number"
                min={40}
                max={300}
                step={1}
                value={form.systolic}
                onChange={(e) => updateField('systolic', e.target.value)}
                placeholder="e.g., 120"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reading-dia" className="block text-sm font-medium text-slate-800">
                Diastolic BP (mmHg)
              </label>
              <input
                id="reading-dia"
                type="number"
                min={20}
                max={200}
                step={1}
                value={form.diastolic}
                onChange={(e) => updateField('diastolic', e.target.value)}
                placeholder="e.g., 80"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            {/* Weight */}
            <div>
              <label htmlFor="reading-weight" className="block text-sm font-medium text-slate-800">
                Weight (kg)
              </label>
              <input
                id="reading-weight"
                type="number"
                min={1}
                max={350}
                step="0.1"
                value={form.weightKg}
                onChange={(e) => updateField('weightKg', e.target.value)}
                placeholder="e.g., 61.5"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            {/* Blood Sugar */}
            <div>
              <label htmlFor="reading-sugar" className="block text-sm font-medium text-slate-800">
                Blood Sugar
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="reading-sugar"
                  type="number"
                  min={1}
                  max={1000}
                  step="0.1"
                  value={form.bloodSugar}
                  onChange={(e) => updateField('bloodSugar', e.target.value)}
                  placeholder={form.bloodSugarUnit === 'mg/dL' ? 'e.g., 108' : 'e.g., 6.0'}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
                />
                <select
                  aria-label="Blood sugar unit"
                  value={form.bloodSugarUnit}
                  onChange={(e) =>
                    updateField('bloodSugarUnit', e.target.value as BloodSugarUnit)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
                >
                  <option value="mg/dL">mg/dL</option>
                  <option value="mmol/L">mmol/L</option>
                </select>
              </div>
            </div>

            {/* Blood Sugar Measurement Type */}
            <div>
              <label
                htmlFor="reading-sugar-type"
                className="block text-sm font-medium text-slate-800"
              >
                Blood Sugar Type
              </label>
              <select
                id="reading-sugar-type"
                value={form.sugarContext}
                onChange={(e) => updateField('sugarContext', e.target.value as SugarContext)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              >
                <option value="Fasting">Fasting</option>
                <option value="Post-Meal">Post-meal</option>
                <option value="Random">Random</option>
              </select>
            </div>

            {/* Date & Time */}
            <div>
              <label htmlFor="reading-datetime" className="block text-sm font-medium text-slate-800">
                Date &amp; Time <span className="text-red-600">*</span>
              </label>
              <input
                id="reading-datetime"
                type="datetime-local"
                required
                value={form.recordedAt}
                onChange={(e) => updateField('recordedAt', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            {/* Optional Notes */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="reading-note" className="block text-sm font-medium text-slate-800">
                Notes <span className="text-xs font-normal text-slate-500">(Optional)</span>
              </label>
              <input
                id="reading-note"
                type="text"
                value={form.note}
                onChange={(e) => updateField('note', e.target.value)}
                placeholder="e.g., Before breakfast, seated at rest"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {editingId && (
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Reading' : 'Save Reading'}
            </button>
          </div>
        </form>
      </Card>

      {/* Reading History */}
      <section aria-label="Reading history" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Reading History ({sortedReadings.length})
          </h2>
          <span className="text-xs text-slate-500">Sorted newest to oldest</span>
        </div>

        {sortedReadings.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-6 w-6" />}
            title="No health readings recorded"
            description="Add a blood pressure, blood sugar, or weight entry above to begin tracking."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {sortedReadings.map((reading) => (
              <Card key={reading.id} className="flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <span className="text-xs font-semibold text-slate-600">
                      {formatDisplayDateTime(reading.recordedAt)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {reading.isDemo && <Badge variant="amber">Demo</Badge>}
                      {editingId === reading.id && <Badge variant="teal">Editing</Badge>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {typeof reading.systolic === 'number' &&
                      typeof reading.diastolic === 'number' && (
                        <div className="rounded-lg bg-slate-50 p-2.5">
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase">
                            <HeartPulse className="h-3.5 w-3.5 text-teal-700" />
                            BP
                          </div>
                          <p className="mt-1 text-base font-bold text-slate-900">
                            {reading.systolic}/{reading.diastolic}{' '}
                            <span className="text-xs font-normal text-slate-500">mmHg</span>
                          </p>
                        </div>
                      )}

                    {typeof reading.bloodSugar === 'number' && (
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase">
                          <Droplets className="h-3.5 w-3.5 text-teal-700" />
                          Blood Sugar
                        </div>
                        <p className="mt-1 text-base font-bold text-slate-900">
                          {reading.bloodSugar}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            {reading.bloodSugarUnit}
                          </span>
                        </p>
                        {reading.sugarContext && (
                          <span className="mt-1 inline-block rounded bg-teal-100 px-1.5 py-0.5 text-[11px] font-medium text-teal-800">
                            {reading.sugarContext === 'Post-Meal'
                              ? 'Post-meal'
                              : reading.sugarContext}
                          </span>
                        )}
                      </div>
                    )}

                    {typeof reading.weightKg === 'number' && (
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase">
                          <Scale className="h-3.5 w-3.5 text-teal-700" />
                          Weight
                        </div>
                        <p className="mt-1 text-base font-bold text-slate-900">
                          {reading.weightKg}{' '}
                          <span className="text-xs font-normal text-slate-500">kg</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {reading.note && (
                    <p className="text-xs text-slate-600 sm:text-sm">Note: {reading.note}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => startEditing(reading)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  {confirmDeleteId === reading.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(reading.id)}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(reading.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
