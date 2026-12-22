import { Fragment } from 'react';
import { parseTextLinks } from '@/lib/textLinks';

/**
 * Renders host-written text with its links clickable. Wrap it in the element
 * that already styles the text; this only adds the anchors.
 */
export default function LinkifiedText({ text, className = 'font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800 break-all' }) {
    if (typeof text !== 'string' || !text) return text ?? null;
    return parseTextLinks(text).map((segment, index) => (
        segment.type === 'link' ? (
            <a
                key={index}
                href={segment.href}
                target="_blank"
                rel="noopener noreferrer nofollow ugc"
                className={className}
            >
                {segment.label}
            </a>
        ) : (
            <Fragment key={index}>{segment.value}</Fragment>
        )
    ));
}
