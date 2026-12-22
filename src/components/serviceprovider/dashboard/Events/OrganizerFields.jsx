import { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { compressImage } from '@/lib/imageCompression';

export const MAX_ORGANIZERS = 10;

export function emptyOrganizer() {
    return { name: '', logo: '' };
}

export function organizerInitials(name = '') {
    return name.split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'O';
}

// Name + logo inputs for one organizer, shared by the host form and the event dashboard tab.
export default function OrganizerFields({ organizer, index, onChange, idPrefix = 'organizer' }) {
    const [processing, setProcessing] = useState(false);
    const inputId = `${idPrefix}-organizer-logo-${index}`;

    const handleLogo = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
            alert('Upload the logo as a PNG, JPG, WebP or GIF image.');
            return;
        }
        setProcessing(true);
        try {
            onChange('logo', await compressImage(file, { maxWidth: 400, quality: 0.85, type: 'image/webp' }));
        } catch (err) {
            console.error('Failed to process organizer logo:', err);
            alert('Failed to process image');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="flex flex-col gap-4 pr-10 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                    {organizer.logo ? (
                        <img src={organizer.logo} alt={organizer.name || 'Organizer logo'} className="h-full w-full object-contain" />
                    ) : (
                        <span className="text-lg font-black text-neutral-400">{organizerInitials(organizer.name)}</span>
                    )}
                </div>
                <div className="flex flex-col gap-1">
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" id={inputId} onChange={handleLogo} className="hidden" />
                    <label
                        htmlFor={inputId}
                        className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-50"
                    >
                        {processing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                        {organizer.logo ? 'Change Logo' : 'Upload Logo'}
                    </label>
                    {organizer.logo && (
                        <button type="button" onClick={() => onChange('logo', '')} className="text-left text-xs font-semibold text-red-600 hover:underline">
                            Remove logo
                        </button>
                    )}
                </div>
            </div>
            <div className="flex-1 space-y-2">
                <label htmlFor={`${idPrefix}-organizer-name-${index}`} className="block text-sm font-semibold text-neutral-700">
                    Organizer Name <span className="text-red-500">*</span>
                </label>
                <input
                    id={`${idPrefix}-organizer-name-${index}`}
                    type="text"
                    maxLength={120}
                    value={organizer.name}
                    onChange={(e) => onChange('name', e.target.value)}
                    placeholder="e.g. Himalayan Trekkers Club"
                    className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm transition-all focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                />
            </div>
        </div>
    );
}
