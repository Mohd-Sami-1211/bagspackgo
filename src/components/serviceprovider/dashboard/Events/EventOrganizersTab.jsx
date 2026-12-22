import { useState } from 'react';
import { Plus, Trash2, Loader2, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import OrganizerFields, { emptyOrganizer, MAX_ORGANIZERS } from './OrganizerFields';

export default function EventOrganizersTab({ eventId, initialOrganizers = [], adminMode = false }) {
    const [organizers, setOrganizers] = useState(initialOrganizers);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    const update = (next) => {
        setOrganizers(next);
        setSaved(false);
    };

    const handleSave = async () => {
        if (organizers.some(o => !o.name?.trim())) {
            setError('Enter a name for each organizer, or remove the empty ones.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            const url = adminMode ? `/api/admin/events/${eventId}` : `/api/provider/events/${eventId}`;
            const res = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ organizers }),
            });
            const data = await res.json();
            if (!data.success) {
                setError(data.message || 'Could not save organizers.');
                return;
            }
            setOrganizers(data.organizers || data.event?.organizers || organizers);
            setSaved(true);
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-bold text-neutral-900">Organizers</h3>
                <p className="text-sm text-neutral-500">
                    Add anyone organizing this event with you. Their names and logos appear on the event page and on guest passes.
                </p>
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                </div>
            )}

            {organizers.length === 0 && (
                <p className="rounded-2xl border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
                    No co-organizers added. Your business is shown as the organizer.
                </p>
            )}

            <div className="space-y-4">
                {organizers.map((organizer, index) => (
                    <div key={organizer._id || index} className="relative rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
                        <button
                            type="button"
                            onClick={() => update(organizers.filter((_, i) => i !== index))}
                            className="absolute right-3 top-3 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                            aria-label={`Remove organizer ${index + 1}`}
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                        <OrganizerFields
                            organizer={organizer}
                            index={index}
                            idPrefix="tab"
                            onChange={(field, value) => update(organizers.map((o, i) => i === index ? { ...o, [field]: value } : o))}
                        />
                    </div>
                ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
                <button
                    type="button"
                    onClick={() => update([...organizers, emptyOrganizer()])}
                    disabled={organizers.length >= MAX_ORGANIZERS}
                    className="flex flex-1 disabled:cursor-not-allowed disabled:opacity-50 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 py-3 font-semibold text-emerald-600 transition-colors hover:bg-emerald-50"
                >
                    <Plus className="h-5 w-5" /> Add Organizer
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                    {saved ? 'Saved' : 'Save Organizers'}
                </button>
            </div>
        </div>
    );
}
