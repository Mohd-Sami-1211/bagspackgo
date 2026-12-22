import { NextResponse } from 'next/server';

// Serves a stored image (absolute URL, site path, or base64 data URL) as a
// real image response so pages can use plain <img> tags instead of shipping base64.
export function imageResponse(source, request, headers) {
    const image = typeof source === 'string' ? source.trim() : '';
    if (!image) return null;

    if (/^https?:\/\//i.test(image)) {
        return NextResponse.redirect(image, { headers });
    }

    if (image.startsWith('/')) {
        return NextResponse.redirect(new URL(image, request.url), { headers });
    }

    const dataUrl = image.match(/^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i);
    if (!dataUrl) return null;

    const body = Buffer.from(dataUrl[2].replace(/\s/g, ''), 'base64');
    if (!body.length) return null;

    return new Response(body, {
        headers: {
            ...headers,
            'Content-Type': dataUrl[1].toLowerCase(),
            'Content-Length': String(body.length),
        },
    });
}
