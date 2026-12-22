export const MAX_EVENT_ORGANIZERS = 10;
export const MAX_ORGANIZER_NAME_LENGTH = 120;
// Logos are compressed in the browser to ~400px, which is far below this.
export const MAX_ORGANIZER_LOGO_LENGTH = 1_500_000;

// SVG is excluded: logos are served from our own origin, and an SVG can carry script.
const DATA_IMAGE = /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i;
const HTTP_URL = /^https?:\/\/[^\s<>"']+$/i;

function cleanName(value) {
    if (typeof value !== 'string') return '';
    return value
        .replace(/[<>$]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_ORGANIZER_NAME_LENGTH);
}

export function cleanOrganizerLogo(value) {
    if (typeof value !== 'string') return '';
    const logo = value.trim();
    if (!logo || logo.length > MAX_ORGANIZER_LOGO_LENGTH) return '';
    return DATA_IMAGE.test(logo) || HTTP_URL.test(logo) ? logo : '';
}

/**
 * Normalizes organizers sent by the host form. Entries without a name are
 * dropped, and an unusable logo falls back to initials instead of failing the save.
 */
export function sanitizeEventOrganizers(input) {
    if (!Array.isArray(input)) return [];

    const organizers = [];
    for (const item of input) {
        if (organizers.length >= MAX_EVENT_ORGANIZERS) break;
        const name = cleanName(item?.name);
        if (!name) continue;

        const organizer = { name, logo: cleanOrganizerLogo(item?.logo) };
        const id = item?._id?.toString?.() || item?.id;
        if (typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id)) organizer._id = id;
        organizers.push(organizer);
    }
    return organizers;
}
