import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { OffBeat } from '@/models/offbeat.model';
import { offbeatCoverRedirect, parseImageDataUrl } from '@/lib/offbeatMedia';
import { optimizeOffbeatImage, parseRequestedWidth } from '@/lib/offbeatImageStream';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const CACHE_HEADERS = {
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    'Vercel-CDN-Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
};

function missingPhoto() {
    return NextResponse.json(
        { success: false, message: 'Offbeat photo not found' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
    );
}

export async function GET(request, { params }) {
    try {
        const { id, index } = await params;
        const photoIndex = Number.parseInt(index, 10);

        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !/^\d+$/.test(String(index)) ||
            !Number.isFinite(photoIndex) ||
            photoIndex < 0 ||
            photoIndex > 200
        ) {
            return missingPhoto();
        }

        await dbConnect();

        // Fetch ONLY the single requested photograph element from MongoDB.
        const doc = await OffBeat.collection.findOne(
            { _id: new mongoose.Types.ObjectId(id), status: 'published' },
            { projection: { photographs: { $slice: [photoIndex, 1] } } }
        );

        const photo = doc?.photographs?.[0];
        if (!photo || typeof photo !== 'string') return missingPhoto();

        const redirect = offbeatCoverRedirect(photo, SITE_URL);
        if (redirect) {
            return NextResponse.redirect(redirect, { headers: CACHE_HEADERS });
        }

        const parsed = parseImageDataUrl(photo);
        if (!parsed) return missingPhoto();

        const rawBuffer = Buffer.from(parsed.base64, 'base64');
        if (!rawBuffer.length) return missingPhoto();

        const requestedWidth = parseRequestedWidth(new URL(request.url).searchParams);
        const { buffer, contentType } = await optimizeOffbeatImage(
            rawBuffer,
            parsed.contentType,
            requestedWidth
        );

        return new Response(buffer, {
            headers: {
                ...CACHE_HEADERS,
                'Content-Type': contentType,
                'Content-Length': String(buffer.length),
            },
        });
    } catch (error) {
        console.error('Failed to stream offbeat photo:', error);
        return NextResponse.json(
            { success: false, message: 'Server error' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}
