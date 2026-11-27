import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface TagListInputProps {
  id: string;
  label: string;
  optional?: boolean;
  items: string[];
  placeholder: string;
  emptyText: string;
  badgeTone?: 'teal' | 'red' | 'slate';
  onChange: (items: string[]) => void;
}

const TONE_CLASSES: Record<'teal' | 'red' | 'slate', string> = {
  teal: 'border-teal-200 bg-teal-50 text-teal-900',
  red: 'border-red-200 bg-red-50 text-red-900',
  slate: 'border-slate-200 bg-slate-100 text-slate-800',
};

export function TagListInput({
  id,
  label,
  optional = false,
  items,
  placeholder,
  emptyText,
  badgeTone = 'teal',
  onChange,
}: TagListInputProps) {
  const [draft, setDraft] = useState('');
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (items.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setDuplicateError(`"${trimmed}" is already in this list.`);
      return;
    }
    onChange([...items, trimmed]);
    setDraft('');
    setDuplicateError(null);
  };

  const handleRemove = (target: string) => {
    onChange(items.filter((item) => item !== target));
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}{' '}
        {optional && <span className="text-xs font-normal text-slate-500">(Optional)</span>}
      </label>

      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (duplicateError) setDuplicateError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!draft.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      {duplicateError && <p className="text-xs text-amber-700">{duplicateError}</p>}

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((item) => (
            <span
              key={item}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${TONE_CLASSES[badgeTone]}`}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemove(item)}
                aria-label={`Remove ${item}`}
                className="rounded-full p-0.5 hover:bg-black/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-500">{emptyText}</p>
      )}
    </div>
  );
}
