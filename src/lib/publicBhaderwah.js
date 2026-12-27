import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { OffBeat } from '@/models/offbeat.model';
import { offbeatCoverUrl } from '@/lib/offbeatMedia';

// Matches both common spellings ("Bhaderwah" and "Bhadarwah").
const BHADERWAH_REGEX = /bhaderw?ah/i;
const BHADERWAH_PACKAGE_REGEX = /^bhaderw?ah(\s+(full|tour|trip|package))?$/i;
const SUN_BAYI_FALLBACK_ID = '6a60faa71ad1e8a126b93e56';
const SUN_BAYI_TITLE_REGEX = /(sun\s*bayi|son\s*bai)/i;

const BHADERWAH_MATCH = {
    status: 'published',
    $or: [
        { destination: BHADERWAH_REGEX },
        { title: BHADERWAH_REGEX },
        { shortDescription: BHADERWAH_REGEX },
    ],
};

function versionSuffix(updatedAt) {
    const ms = updatedAt ? new Date(updatedAt).getTime() : NaN;
    return Number.isFinite(ms) ? `&v=${ms}` : '';
}

function withOptimizedCover(item, width = 800) {
    const rawUrl = offbeatCoverUrl(item);
    if (!rawUrl || !rawUrl.startsWith('/api/public/offbeats/')) return rawUrl;
    const separator = rawUrl.includes('?') ? '&' : '?';
    return `${rawUrl}${separator}w=${width}`;
}

function serializePlace(item) {
    const id = String(item._id);
    return {
        _id: id,
        title: item.title,
        destination: item.destination,
        region: item.region,
        shortDescription: item.shortDescription,
        coverPhoto: withOptimizedCover(item, 800),
        heroCoverPhoto: withOptimizedCover(item, 1600),
        featured: Boolean(item.featured),
        visitCount: item.visitCount || 0,
        photoCount: item.photoCount || 0,
        updatedAt: item.updatedAt ? new Date(item.updatedAt).toISOString() : null,
    };
}

/**
 * Resolves the primary "Book a Bhaderwah Trip" offbeat link.
 * Once a published offbeat titled "Bhaderwah" is added in Admin → Offbeats,
 * it is automatically promoted here. Until then, falls back to Sun Bayi Trek.
 */
export async function getBhaderwahPackageTarget() {
    await dbConnect();

    const projection = {
        title: 1,
        destination: 1,
        region: 1,
        shortDescription: 1,
        coverPhoto: 1,
        featured: 1,
        visitCount: 1,
        updatedAt: 1,
    };

    const dedicatedPackage = await OffBeat.collection.findOne(
        { status: 'published', title: BHADERWAH_PACKAGE_REGEX },
        { projection, sort: { featured: -1, updatedAt: -1 } }
    );

    if (dedicatedPackage) {
        return {
            ...serializePlace(dedicatedPackage),
            isDedicatedBhaderwahPackage: true,
            href: `/user/offbeats/${dedicatedPackage._id}`,
        };
    }

    const fallbackFilter = mongoose.Types.ObjectId.isValid(SUN_BAYI_FALLBACK_ID)
        ? {
            status: 'published',
            $or: [
                { _id: new mongoose.Types.ObjectId(SUN_BAYI_FALLBACK_ID) },
                { title: SUN_BAYI_TITLE_REGEX },
            ],
        }
        : { status: 'published', title: SUN_BAYI_TITLE_REGEX };

    const fallback = await OffBeat.collection.findOne(fallbackFilter, {
        projection,
        sort: { featured: -1, visitCount: -1, createdAt: -1 },
    });

    if (fallback) {
        return {
            ...serializePlace(fallback),
            isDedicatedBhaderwahPackage: false,
            href: `/user/offbeats/${fallback._id}`,
        };
    }

    // Last-resort fallback to the hardcoded Sun Bayi route so the CTA is never broken.
    return {
        _id: SUN_BAYI_FALLBACK_ID,
        title: 'Sun Bayi Trek',
        destination: 'Sun Bayi, Bhaderwah',
        region: 'Chenab Valley',
        shortDescription:
            'Explore alpine meadows, dense deodar forests, and scenic Himalayan ridges across Bhaderwah.',
        coverPhoto: '/images/hero-kashmir-v3.webp',
        heroCoverPhoto: '/images/hero-kashmir-v3.webp',
        isDedicatedBhaderwahPackage: false,
        href: `/user/offbeats/${SUN_BAYI_FALLBACK_ID}`,
    };
}

/**
 * Paginated list of published offbeat places located in Bhaderwah.
 * Never loads the raw base64 `photographs` array into memory.
 */
export async function getBhaderwahPlaces({ page = 1, limit = 6 } = {}) {
    await dbConnect();

    const safePage = Number.isFinite(page) ? Math.max(1, Math.trunc(page)) : 1;
    const safeLimit = Number.isFinite(limit) ? Math.min(24, Math.max(1, Math.trunc(limit))) : 6;
    const skip = (safePage - 1) * safeLimit;

    // Exclude an exact "Bhaderwah" full-package entry from the sub-places grid if it exists.
    const match = {
        ...BHADERWAH_MATCH,
        title: { $not: /^bhaderw?ah$/i },
    };

    const [facetResult] = await OffBeat.collection.aggregate([
        { $match: match },
        {
            $project: {
                title: 1,
                destination: 1,
                region: 1,
                shortDescription: 1,
                coverPhoto: 1,
                featured: 1,
                visitCount: 1,
                createdAt: 1,
                updatedAt: 1,
                photoCount: {
                    $size: {
                        $filter: {
                            input: { $ifNull: ['$photographs', []] },
                            as: 'photo',
                            cond: { $and: [{ $eq: [{ $type: '$$photo' }, 'string'] }, { $ne: ['$$photo', ''] }] },
                        },
                    },
                },
            },
        },
        { $sort: { featured: -1, visitCount: -1, createdAt: -1, _id: -1 } },
        {
            $facet: {
                items: [{ $skip: skip }, { $limit: safeLimit }],
                totalCount: [{ $count: 'count' }],
            },
        },
    ]).toArray();

    const items = (facetResult?.items || []).map(serializePlace);
    const total = facetResult?.totalCount?.[0]?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));

    return {
        success: true,
        data: items,
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            totalPages,
            hasMore: safePage < totalPages,
        },
    };
}

/**
 * Paginated photo gallery across all published Bhaderwah offbeats.
 * Projects ONLY photo array indexes (zero base64 bytes transferred from MongoDB).
 */
export async function getBhaderwahGallery({ page = 1, limit = 6 } = {}) {
    await dbConnect();

    const safePage = Number.isFinite(page) ? Math.max(1, Math.trunc(page)) : 1;
    const safeLimit = Number.isFinite(limit) ? Math.min(18, Math.max(1, Math.trunc(limit))) : 6;
    const skip = (safePage - 1) * safeLimit;

    const offbeats = await OffBeat.collection.aggregate([
        { $match: BHADERWAH_MATCH },
        {
            $project: {
                title: 1,
                destination: 1,
                featured: 1,
                visitCount: 1,
                updatedAt: 1,
                photoFlags: {
                    $map: {
                        input: { $ifNull: ['$photographs', []] },
                        as: 'photo',
                        in: {
                            $and: [
                                { $eq: [{ $type: '$$photo' }, 'string'] },
                                { $gt: [{ $strLenCP: '$$photo' }, 0] },
                            ],
                        },
                    },
                },
            },
        },
        { $sort: { featured: -1, visitCount: -1, _id: -1 } },
    ]).toArray();

    // Interleave photos across places so page 1 showcases variety across Bhaderwah.
    const buckets = offbeats.map((doc) => {
        const id = String(doc._id);
        const v = versionSuffix(doc.updatedAt);
        const indices = [];
        (doc.photoFlags || []).forEach((valid, index) => {
            if (valid) {
                indices.push({
                    id: `${id}-${index}`,
                    offbeatId: id,
                    offbeatTitle: doc.title,
                    destination: doc.destination,
                    photoIndex: index,
                    thumbUrl: `/api/public/offbeats/${id}/photos/${index}?w=800${v}`,
                    fullUrl: `/api/public/offbeats/${id}/photos/${index}?w=1400${v}`,
                });
            }
        });
        return indices;
    }).filter((list) => list.length > 0);

    const allPhotos = [];
    const maxLen = buckets.reduce((max, list) => Math.max(max, list.length), 0);
    for (let i = 0; i < maxLen; i += 1) {
        for (const bucket of buckets) {
            if (bucket[i]) allPhotos.push(bucket[i]);
        }
    }

    const total = allPhotos.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const data = allPhotos.slice(skip, skip + safeLimit);

    return {
        success: true,
        data,
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            totalPages,
            hasMore: safePage < totalPages,
        },
    };
}

/**
 * Single initial SSR payload for /bhaderwah.
 */
export async function getBhaderwahInitialData() {
    const [featuredTrip, placesData, galleryData] = await Promise.all([
        getBhaderwahPackageTarget(),
        getBhaderwahPlaces({ page: 1, limit: 6 }),
        getBhaderwahGallery({ page: 1, limit: 6 }),
    ]);

    return {
        featuredTrip,
        placesData,
        galleryData,
    };
}
