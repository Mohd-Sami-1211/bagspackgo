'use client';

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';

const FALLBACK_IMAGE = '/images/hero-kashmir-v3.webp';
const GALLERY_LIMIT = 6;

function GallerySkeleton() {
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {Array.from({ length: GALLERY_LIMIT }).map((_, idx) => (
                <div
                    key={idx}
                    className={`animate-pulse overflow-hidden rounded-[1.5rem] bg-[#dfe7e1] ${
                        idx === 0 ? 'col-span-2 aspect-[16/10] md:col-span-1 md:aspect-[4/3]' : 'aspect-[4/3]'
                    }`}
                />
            ))}
        </div>
    );
}

export default function BhaderwahGallery({ initialData }) {
    const [page, setPage] = useState(1);
    const [activeIndex, setActiveIndex] = useState(null);

    const { data, isLoading, isValidating } = useSWR(
        `/api/public/bhaderwah/gallery?page=${page}&limit=${GALLERY_LIMIT}`,
        {
            fallbackData: page === 1 ? initialData : undefined,
            keepPreviousData: true,
            revalidateOnFocus: false,
            dedupingInterval: 120000,
        }
    );

    const photos = data?.data || [];
    const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };
    const showSkeleton = isLoading && photos.length === 0;
    const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

    useEffect(() => {
        if (activeIndex === null) return undefined;
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setActiveIndex(null);
            if (event.key === 'ArrowRight') {
                setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
            }
            if (event.key === 'ArrowLeft') {
                setActiveIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [activeIndex, photos.length]);

    if (!showSkeleton && photos.length === 0) return null;

    return (
        <section id="bhaderwah-gallery" className="scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-3 border-b border-[#17372f]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9b7440]">
                            <Camera className="h-3.5 w-3.5" /> Visual glimpses
                        </p>
                        <h2 className="font-serif text-3xl leading-none tracking-[-0.03em] text-[#17372f] sm:text-5xl">
                            Pictures of Bhaderwah
                        </h2>
                    </div>
                    {pagination.total > 0 && (
                        <p className="text-sm font-medium text-[#60716c]">
                            Showing {photos.length} of {pagination.total} photos
                        </p>
                    )}
                </div>

                {showSkeleton ? (
                    <GallerySkeleton />
                ) : (
                    <div
                        className={`grid grid-cols-2 gap-3 transition-opacity duration-300 sm:gap-5 md:grid-cols-3 ${
                            isValidating ? 'opacity-70' : 'opacity-100'
                        }`}
                    >
                        {photos.map((photo, index) => (
                            <button
                                key={photo.id}
                                type="button"
                                onClick={() => setActiveIndex(index)}
                                className={`group relative overflow-hidden rounded-[1.5rem] border border-[#17372f]/10 bg-[#dfe7e1] text-left shadow-[0_14px_38px_-28px_rgba(23,55,47,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6b55] ${
                                    index === 0
                                        ? 'col-span-2 aspect-[16/10] md:col-span-1 md:aspect-[4/3]'
                                        : 'aspect-[4/3]'
                                }`}
                            >
                                <img
                                    src={photo.thumbUrl || FALLBACK_IMAGE}
                                    alt={`${photo.offbeatTitle} — ${photo.destination}`}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    onError={(event) => {
                                        event.currentTarget.src = FALLBACK_IMAGE;
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-85 transition group-hover:opacity-95" />
                                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                                    <p className="truncate font-serif text-base leading-tight sm:text-lg">
                                        {photo.offbeatTitle}
                                    </p>
                                    <p className="mt-1 flex items-center gap-1 truncate text-[11px] font-medium text-white/80">
                                        <MapPin className="h-3 w-3 shrink-0 text-[#d9bd86]" />
                                        {photo.destination}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {pagination.totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            disabled={page <= 1 || isValidating}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 rounded-full border border-[#17372f]/15 bg-white px-4 py-2 text-xs font-semibold text-[#17372f] transition hover:border-[#17372f]/35 hover:bg-[#edf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" /> Prev
                        </button>
                        <div className="flex items-center gap-1.5">
                            {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                                const pageNum = idx + 1;
                                const isActive = pageNum === page;
                                return (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        onClick={() => setPage(pageNum)}
                                        aria-label={`Gallery page ${pageNum}`}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={`h-9 min-w-[2.25rem] rounded-full px-3 text-xs font-bold transition ${
                                            isActive
                                                ? 'bg-[#17372f] text-white shadow-sm'
                                                : 'border border-[#17372f]/15 bg-white text-[#526761] hover:bg-[#edf3ee]'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            type="button"
                            disabled={page >= pagination.totalPages || isValidating}
                            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                            className="inline-flex items-center gap-1 rounded-full border border-[#17372f]/15 bg-white px-4 py-2 text-xs font-semibold text-[#17372f] transition hover:border-[#17372f]/35 hover:bg-[#edf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {activePhoto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveIndex(null)}
                        className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#0c1412]/90 p-4 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            onClick={(event) => event.stopPropagation()}
                            className="relative w-full max-w-4xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#111c19] shadow-2xl"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveIndex(null)}
                                aria-label="Close photo viewer"
                                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80"
                            >
                                <X className="h-5 w-5" />
                            </button>

                            <div className="relative aspect-[16/10] w-full bg-black">
                                <img
                                    src={activePhoto.fullUrl || activePhoto.thumbUrl || FALLBACK_IMAGE}
                                    alt={activePhoto.offbeatTitle}
                                    className="h-full w-full object-contain"
                                    onError={(event) => {
                                        event.currentTarget.src = FALLBACK_IMAGE;
                                    }}
                                />
                                {photos.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length)
                                            }
                                            aria-label="Previous photo"
                                            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveIndex((prev) => (prev + 1) % photos.length)}
                                            aria-label="Next photo"
                                            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                    </>
                                )}
                            </div>

                            <div className="flex flex-col gap-3 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
                                <div>
                                    <h3 className="font-serif text-2xl leading-tight">{activePhoto.offbeatTitle}</h3>
                                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white/70">
                                        <MapPin className="h-3.5 w-3.5 text-[#d9bd86]" />
                                        {activePhoto.destination}
                                    </p>
                                </div>
                                <Link
                                    href={`/user/offbeats/${activePhoto.offbeatId}`}
                                    className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#17372f] transition hover:bg-[#edf3ee]"
                                >
                                    View destination <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
