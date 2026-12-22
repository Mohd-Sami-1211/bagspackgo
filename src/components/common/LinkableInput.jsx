'use client';
import { useEffect, useRef, useState } from 'react';
import { Link2, X } from 'lucide-react';
import { formatTextLink, normalizeLinkHref } from '@/lib/textLinks';

/**
 * Text input or textarea with a button that inserts a link as
 * [label](url). The selected text, if any, becomes the link label.
 */
export default function LinkableInput({
    as = 'input',
    value = '',
    onValueChange,
    className = '',
    ...props
}) {
    const fieldRef = useRef(null);
    const popoverRef = useRef(null);
    const selectionRef = useRef({ start: 0, end: 0 });
    const [open, setOpen] = useState(false);
    const [label, setLabel] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const text = value ?? '';

    useEffect(() => {
        if (!open) return;
        const close = (e) => {
            if (!popoverRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [open]);

    const openPopover = () => {
        const field = fieldRef.current;
        const start = field?.selectionStart ?? text.length;
        const end = field?.selectionEnd ?? text.length;
        selectionRef.current = { start, end };
        setLabel(text.slice(start, end).trim());
        setUrl('');
        setError('');
        setOpen(true);
    };

    const insertLink = () => {
        if (!normalizeLinkHref(url)) {
            setError('Enter a full web address, e.g. https://example.com');
            return;
        }
        const markup = formatTextLink(label, url.trim());
        const { start, end } = selectionRef.current;
        const before = text.slice(0, start);
        const after = text.slice(end);
        const spacerBefore = before && !/\s$/.test(before) ? ' ' : '';
        const spacerAfter = after && !/^\s/.test(after) ? ' ' : '';
        const next = `${before}${spacerBefore}${markup}${spacerAfter}${after}`;
        onValueChange?.(next);
        setOpen(false);

        const caret = before.length + spacerBefore.length + markup.length;
        requestAnimationFrame(() => {
            fieldRef.current?.focus();
            fieldRef.current?.setSelectionRange?.(caret, caret);
        });
    };

    // The popover sits inside the host <form>; Enter must not submit it.
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            insertLink();
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    const Field = as === 'textarea' ? 'textarea' : 'input';

    return (
        <div className="relative flex-1 min-w-0">
            <Field
                ref={fieldRef}
                {...(Field === 'input' ? { type: 'text' } : {})}
                {...props}
                value={text}
                onChange={(e) => onValueChange?.(e.target.value)}
                className={`${className} w-full pr-11`}
            />
            <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={openPopover}
                title="Add a link"
                aria-label="Add a link"
                className={`absolute right-2 ${as === 'textarea' ? 'top-2' : 'top-1/2 -translate-y-1/2'} flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-emerald-50 hover:text-emerald-600`}
            >
                <Link2 className="h-4 w-4" />
            </button>

            {open && (
                <div
                    ref={popoverRef}
                    className="absolute right-0 top-full z-30 mt-2 w-full max-w-sm space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-neutral-900">Add a link</p>
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100" aria-label="Close">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <input
                        type="text"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Text to show (optional)"
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                        type="text"
                        inputMode="url"
                        autoFocus
                        value={url}
                        onChange={(e) => { setUrl(e.target.value); setError(''); }}
                        onKeyDown={handleKeyDown}
                        placeholder="https://example.com"
                        className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-transparent focus:ring-2 focus:ring-emerald-500"
                    />
                    {error && <p className="text-xs font-medium text-red-600">{error}</p>}
                    <p className="text-[11px] leading-relaxed text-neutral-500">
                        Pasted web addresses become clickable too. The link opens in a new tab for guests.
                    </p>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100">
                            Cancel
                        </button>
                        <button type="button" onClick={insertLink} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                            Insert Link
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
