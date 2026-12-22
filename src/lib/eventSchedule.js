// Event schedules come in two shapes:
// - `itinerary`: a flat list of steps, used for single-day events (and every
//   event created before day-wise schedules existed).
// - `dayItinerary`: [{ title, points[] }] per day, the same shape offbeats use,
//   for events that run longer than one day.
// Multi-day events also store a flattened copy in `itinerary`, so passes,
// booking confirmations and other readers of the flat list keep working.
// This file has no server-only imports so forms and pages can share it.

const MAX_DAYS = 100;
const MAX_POINTS_PER_DAY = 50;
const MAX_STEPS = 100;

const identity = (value) => value;

export function getEventDurationDays(event) {
    const days = parseInt(event?.durationDays ?? event?.duration, 10);
    return Number.isFinite(days) && days > 0 ? days : 1;
}

const cleanList = (items, clean, limit) =>
    (Array.isArray(items) ? items : [])
        .slice(0, limit)
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => clean(item.trim()))
        .filter(Boolean);

/** One entry per event day, in order; trailing days with no content are dropped. */
export function sanitizeDayItinerary(input, durationDays, clean = identity) {
    const dayCount = Math.min(Math.max(1, durationDays || 1), MAX_DAYS);
    const days = (Array.isArray(input) ? input : []).slice(0, dayCount).map((day) => ({
        title: typeof day?.title === 'string' ? clean(day.title.trim()) : '',
        points: cleanList(day?.points, clean, MAX_POINTS_PER_DAY),
    }));
    while (days.length && !days[days.length - 1].title && days[days.length - 1].points.length === 0) {
        days.pop();
    }
    return days;
}

export function flattenDayItinerary(days) {
    return (days || []).flatMap((day, index) => {
        if (!day.title && day.points.length === 0) return [];
        const label = `Day ${index + 1}${day.title ? ` · ${day.title}` : ''}`;
        return [day.points.length ? `${label}: ${day.points.join('; ')}` : label];
    });
}

/**
 * Decide what to store for an event's schedule. Day-wise entries win for
 * multi-day events; otherwise the flat steps are kept and day entries cleared.
 */
export function resolveEventSchedule({ itinerary, dayItinerary, duration }, clean = identity) {
    const durationDays = getEventDurationDays({ duration });
    if (durationDays > 1) {
        const days = sanitizeDayItinerary(dayItinerary, durationDays, clean);
        if (days.length) return { itinerary: flattenDayItinerary(days), dayItinerary: days };
    }
    return { itinerary: cleanList(itinerary, clean, MAX_STEPS), dayItinerary: [] };
}

/** Days to render as a day-by-day schedule, or null to fall back to the step list. */
export function getEventScheduleDays(event) {
    const durationDays = getEventDurationDays(event);
    if (durationDays < 2) return null;
    const days = sanitizeDayItinerary(event?.dayItinerary, durationDays);
    return days.length ? days : null;
}
