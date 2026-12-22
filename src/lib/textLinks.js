// Hosts write links as [label](https://example.com), or just paste a URL.
// Text is split into segments and rendered as React elements, never as HTML.

const MARKDOWN_LINK = String.raw`\[([^\[\]\n]{1,200})\]\(\s*([^()\s]{1,2000})\s*\)`;
// A bare URL may not end in punctuation that usually closes the sentence around it.
const BARE_URL = String.raw`((?:https?:\/\/|www\.)[^\s<>()\[\]]*[^\s<>()\[\].,!?;:'"])`;
const LINK_PATTERN = new RegExp(`${MARKDOWN_LINK}|${BARE_URL}`, 'gi');

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/** Returns a safe absolute href, or '' when the target is not an allowed link. */
export function normalizeLinkHref(raw) {
    if (typeof raw !== 'string') return '';
    let candidate = raw.trim();
    if (!candidate) return '';

    if (/^www\./i.test(candidate)) {
        candidate = `https://${candidate}`;
    } else if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
        // "example.com/page" with no scheme: treat it as a website.
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$|[?#])/i.test(candidate)) return '';
        candidate = `https://${candidate}`;
    }

    try {
        const url = new URL(candidate);
        if (!SAFE_PROTOCOLS.has(url.protocol)) return '';
        if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.hostname) return '';
        return url.href;
    } catch {
        return '';
    }
}

/** Splits text into [{ type: 'text', value }] and [{ type: 'link', label, href }] segments. */
export function parseTextLinks(text) {
    if (typeof text !== 'string' || !text) return [];

    const segments = [];
    const pushText = (value) => {
        if (!value) return;
        const last = segments[segments.length - 1];
        if (last?.type === 'text') last.value += value;
        else segments.push({ type: 'text', value });
    };

    let cursor = 0;
    for (const match of text.matchAll(LINK_PATTERN)) {
        const [whole, label, target, bareUrl] = match;
        pushText(text.slice(cursor, match.index));
        cursor = match.index + whole.length;

        const href = normalizeLinkHref(bareUrl || target);
        if (href) {
            segments.push({ type: 'link', label: (label || bareUrl).trim(), href });
        } else {
            // Unsafe or malformed target: keep what the host wrote, minus the markup.
            pushText(label || whole);
        }
    }
    pushText(text.slice(cursor));
    return segments;
}

/** Plain-text version for meta descriptions, structured data and other non-HTML outputs. */
export function stripTextLinks(text) {
    return parseTextLinks(text)
        .map((segment) => (segment.type === 'link' ? segment.label : segment.value))
        .join('');
}

/** Markdown for one link, as inserted by the host form's link button. */
export function formatTextLink(label, href) {
    const cleanLabel = String(label || '').replace(/[\[\]\n]/g, ' ').replace(/\s+/g, ' ').trim();
    // Parentheses and spaces would end the markdown target early.
    const cleanHref = String(href || '').trim()
        .replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\s/g, '%20');
    if (!cleanHref) return '';
    return cleanLabel ? `[${cleanLabel}](${cleanHref})` : cleanHref;
}
