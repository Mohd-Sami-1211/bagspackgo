import { NextResponse } from 'next/server';
import { getBhaderwahGallery } from '@/lib/publicBhaderwah';

const CACHE_HEADERS = {
    'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
    'CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
    'Vercel-CDN-Cache-Control': 'public, max-age=120, stale-while-revalidate=600',
};

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = Number.parseInt(searchParams.get('page') || '1', 10);
        const limit = Number.parseInt(searchParams.get('limit') || '6', 10);

        const result = await getBhaderwahGallery({ page, limit });
        return NextResponse.json(result, { headers: CACHE_HEADERS });
    } catch (error) {
        console.error('Failed to fetch Bhaderwah gallery:', error);
        return NextResponse.json(
            { success: false, message: 'Server error' },
            { status: 500, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}
