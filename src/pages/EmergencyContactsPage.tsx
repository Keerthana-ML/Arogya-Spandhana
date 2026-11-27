import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  Share2,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Badge,
  Card,
  EmptyState,
  SectionHeader,
} from '../components/common/UIPrimitives';
import {
  buildEmergencyMessage,
  buildOpenStreetMapLink,
  buildSmsHref,
  buildTelHref,
  isValidPhoneNumber,
  normalizePhoneComparisonKey,
} from '../utils/geo';
import type {
  EmergencyContact,
  LocationState,
  UserProfile,
} from '../types/health';

interface ContactFormState {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  isPrimary: boolean;
}

const RELATIONSHIP_SUGGESTIONS = [
  'Spouse',
  'Parent',
  'Sibling',
  'Child',
  'Relative',
  'Friend',
  'Doctor',
  'Neighbor',
];

function emptyContactForm(defaultPrimary = false): ContactFormState {
  return {
    name: '',
    relationship: '',
    phone: '',
    email: '',
    isPrimary: defaultPrimary,
  };
}

function contactToForm(contact: EmergencyContact): ContactFormState {
  return {
    name: contact.name,
    relationship: contact.relationship,
    phone: contact.phone,
    email: contact.email ?? '',
    isPrimary: contact.isPrimary,
  };
}

interface EmergencyContactsPageProps {
  contacts: EmergencyContact[];
  profile: UserProfile;
  location: LocationState;
  includeMedicalSummary: boolean;
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => boolean;
  onUpdateContact: (contact: EmergencyContact) => boolean;
  onDeleteContact: (id: string) => boolean;
  onSetPrimary: (id: string) => boolean;
}

export function EmergencyContactsPage({
  contacts,
  profile,
  location,
  includeMedicalSummary,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  onSetPrimary,
}: EmergencyContactsPageProps) {
  const [form, setForm] = useState<ContactFormState>(() =>
    emptyContactForm(contacts.length === 0)
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const sortedContacts = [...contacts].sort((a, b) => {
    if (a.isPrimary === b.isPrimary) return a.name.localeCompare(b.name);
    return a.isPrimary ? -1 : 1;
  });

  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const locationLink =
    location.status === 'granted' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number'
      ? buildOpenStreetMapLink(location.latitude, location.longitude)
      : undefined;

  const preparedMessage = buildEmergencyMessage({
    profile,
    includeMedicalSummary,
    locationLink,
  });

  const updateField = <K extends keyof ContactFormState>(
    key: K,
    value: ContactFormState[K]
  ) => {
    setStatusMessage(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = (): string[] => {
    const issues: string[] = [];
    const trimmedName = form.name.trim();
    const trimmedRel = form.relationship.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName) {
      issues.push('Full name is required.');
    } else if (trimmedName.length < 2) {
      issues.push('Full name must be at least 2 characters.');
    }

    if (!trimmedRel) {
      issues.push('Relationship is required.');
    } else if (trimmedRel.length < 2) {
      issues.push('Relationship must be at least 2 characters.');
    }

    if (!trimmedPhone) {
      issues.push('Phone number is required.');
    } else if (!isValidPhoneNumber(trimmedPhone)) {
      issues.push(
        'Enter a valid Indian or international phone number (e.g., +91 98765 43210, 9876543210, or +1 415 555 0199).'
      );
    } else {
      const candidateKey = normalizePhoneComparisonKey(trimmedPhone);
      const duplicate = contacts.find(
        (c) => c.id !== editingId && normalizePhoneComparisonKey(c.phone) === candidateKey
      );
      if (duplicate) {
        issues.push(
          `A contact with this phone number already exists (${duplicate.name}).`
        );
      }
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      issues.push('Enter a valid email address or leave email blank.');
    }

    return issues;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const issues = validate();
    if (issues.length > 0) {
      setErrors(issues);
      setStatusMessage(null);
      return;
    }

    const payload = {
      name: form.name.trim(),
      relationship: form.relationship.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      isPrimary: form.isPrimary,
    };

    const ok = editingId
      ? onUpdateContact({ ...payload, id: editingId })
      : onAddContact(payload);

    if (ok) {
      setErrors([]);
      setStatusMessage(
        editingId
          ? `Updated contact "${payload.name}" locally.`
          : `Added "${payload.name}" to your emergency contacts.`
      );
      setEditingId(null);
      setForm(emptyContactForm(false));
    } else {
      setErrors(['Failed to save contact to browser localStorage.']);
    }
  };

  const startEditing = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setConfirmDeleteId(null);
    setErrors([]);
    setStatusMessage(null);
    setForm(contactToForm(contact));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setErrors([]);
    setForm(emptyContactForm(contacts.length === 0));
  };

  const handleDelete = (contact: EmergencyContact) => {
    const ok = onDeleteContact(contact.id);
    setConfirmDeleteId(null);
    if (editingId === contact.id) {
      cancelEditing();
    }
    if (ok) {
      setStatusMessage(`Removed "${contact.name}" from emergency contacts.`);
    }
  };

  const handleSetPrimary = (contact: EmergencyContact) => {
    const ok = onSetPrimary(contact.id);
    if (ok) {
      setStatusMessage(`"${contact.name}" is now your primary emergency contact.`);
    }
  };

  const handleSharePreparedMessage = async (contact: EmergencyContact) => {
    if (!canWebShare) return;
    try {
      await navigator.share({
        title: `Emergency Alert for ${contact.name}`,
        text: preparedMessage,
      });
      setStatusMessage(
        `Share sheet opened for ${contact.name}. Confirm sending inside your chosen app.`
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setStatusMessage('Unable to open system share sheet on this browser.');
      }
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Emergency Contacts"
        subtitle="Manage trusted family members, caregivers, or doctors saved locally on this device."
        action={
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 sm:text-sm"
          >
            <PhoneCall className="h-4 w-4" />
            Call 112
          </a>
        }
      />

      {/* Safety Note */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 sm:text-sm"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <strong>Safety Note:</strong> Alerting trusted contacts does not replace calling
          India&apos;s emergency number{' '}
          <a href="tel:112" className="font-bold text-red-700 underline underline-offset-2">
            112
          </a>{' '}
          during an emergency. Call and SMS actions open your device&apos;s phone or messaging app
          so you can confirm and send directly—messages are never sent automatically.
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
              <p className="font-semibold">Please fix the following before saving:</p>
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

      {/* Add / Edit Contact Form */}
      <Card className={editingId ? 'border-teal-300 ring-2 ring-teal-600/15' : ''}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Vikram Rao"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-relationship"
                className="block text-sm font-medium text-slate-800"
              >
                Relationship <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-relationship"
                type="text"
                list="relationship-suggestions"
                required
                value={form.relationship}
                onChange={(e) => updateField('relationship', e.target.value)}
                placeholder="e.g., Spouse, Parent, Doctor"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
              <datalist id="relationship-suggestions">
                {RELATIONSHIP_SUGGESTIONS.map((rel) => (
                  <option key={rel} value={rel} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-sm font-medium text-slate-800">
                Phone Number <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="e.g., +91 98765 43210 or +1 415 555 0199"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Supports Indian (+91 / 10-digit) and international formats.
              </p>
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800">
                Email <span className="text-xs font-normal text-slate-500">(Optional)</span>
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="e.g., vikram@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => updateField('isPrimary', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>
              Set as <strong>primary emergency contact</strong> (shown first on Dashboard &amp; SOS)
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3">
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
              {editingId ? 'Save Changes' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Card>

      {/* Saved Contacts List */}
      <section aria-label="Saved emergency contacts" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Saved Contacts ({sortedContacts.length})
          </h2>
          <span className="text-xs text-slate-500">
            Call &amp; SMS buttons open your device&apos;s external app
          </span>
        </div>

        {sortedContacts.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No emergency contacts added"
            description="Add a trusted family member, friend, or doctor above so you can reach them quickly."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {sortedContacts.map((contact) => (
              <Card
                key={contact.id}
                className={`flex flex-col justify-between gap-4 ${
                  contact.isPrimary ? 'border-teal-300 bg-teal-50/20' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{contact.name}</h3>
                      <p className="text-sm font-medium text-teal-800">{contact.relationship}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {contact.isPrimary && (
                        <Badge variant="teal">
                          <Star className="h-3 w-3 fill-teal-700 text-teal-700" />
                          Primary
                        </Badge>
                      )}
                      {contact.isDemo && <Badge variant="amber">Demo</Badge>}
                      {editingId === contact.id && <Badge variant="slate">Editing</Badge>}
                    </div>
                  </div>

                  <div className="space-y-1 text-sm text-slate-700">
                    <p className="flex items-center gap-2 font-mono text-slate-900">
                      <Phone className="h-4 w-4 shrink-0 text-slate-500" />
                      <span>{contact.phone}</span>
                    </p>
                    {contact.email && (
                      <p className="flex items-center gap-2 break-all text-slate-600">
                        <Mail className="h-4 w-4 shrink-0 text-slate-500" />
                        <span>{contact.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-3">
                  {/* Call & Message External App Actions */}
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildTelHref(contact.phone)}
                      title={`Opens phone app to call ${contact.phone}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 sm:text-sm"
                    >
                      <PhoneCall className="h-4 w-4" />
                      Call
                    </a>

                    <a
                      href={buildSmsHref(contact.phone, preparedMessage)}
                      title="Opens SMS composer with prepared alert text for you to review and send"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-teal-700 bg-white px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-50 sm:text-sm"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Message
                    </a>

                    {canWebShare && (
                      <button
                        type="button"
                        onClick={() => void handleSharePreparedMessage(contact)}
                        title="Share prepared alert via device share sheet"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Share2 className="h-4 w-4" />
                        Share
                      </button>
                    )}
                  </div>

                  {/* Management Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      {!contact.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(contact)}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100"
                        >
                          <Star className="h-3.5 w-3.5" />
                          Set as Primary
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(contact)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      {confirmDeleteId === contact.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(contact)}
                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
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
                          onClick={() => setConfirmDeleteId(contact.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
