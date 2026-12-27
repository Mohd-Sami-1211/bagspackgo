import sharp from 'sharp';

const RESIZABLE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']);

export function parseRequestedWidth(searchParams) {
    const raw = searchParams.get('w');
    if (!raw) return null;
    const width = Number.parseInt(raw, 10);
    if (!Number.isFinite(width) || width < 160) return null;
    return Math.min(1800, width);
}

/**
 * Resize raster images to WebP when `?w=` is explicitly provided.
 * Falls back to the original buffer if sharp cannot decode the source.
 */
export async function optimizeOffbeatImage(buffer, contentType, width) {
    if (!width || !RESIZABLE_TYPES.has(String(contentType).toLowerCase())) {
        return { buffer, contentType };
    }

    try {
        const quality = width <= 800 ? 78 : 82;
        const optimized = await sharp(buffer, { limitInputPixels: 40_000_000 })
            .rotate()
            .resize({ width, withoutEnlargement: true })
            .webp({ quality })
            .toBuffer();

        if (optimized.length > 0 && optimized.length < buffer.length) {
            return { buffer: optimized, contentType: 'image/webp' };
        }
        return { buffer, contentType };
    } catch {
        return { buffer, contentType };
    }
}
