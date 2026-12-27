'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react';
import {
    OffbeatDestinationCard,
    OffbeatEmptyState,
    OffbeatGridSkeleton,
} from '@/components/home/OffbeatSection/OffbeatDestinationCard';

const PLACES_LIMIT = 6;

export default function BhaderwahPlacesSection({ initialData }) {
    const [page, setPage] = useState(1);

    const { data, isLoading, isValidating, error } = useSWR(
        `/api/public/bhaderwah/places?page=${page}&limit=${PLACES_LIMIT}`,
        {
            fallbackData: page === 1 ? initialData : undefined,
            keepPreviousData: true,
            revalidateOnFocus: false,
            dedupingInterval: 60000,
        }
    );

    const places = data?.data || [];
    const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };
    const showSkeleton = isLoading && places.length === 0;

    return (
        <section id="places-to-visit" className="scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-col gap-3 border-b border-[#17372f]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9b7440]">
                            <Compass className="h-3.5 w-3.5" /> Curated offbeats
                        </p>
                        <h2 className="font-serif text-3xl leading-none tracking-[-0.03em] text-[#17372f] sm:text-5xl">
                            Places to Visit in Bhaderwah
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#60716c]">
                            Tap any destination below to view its photos, highlights, itinerary, and booking options on
                            Bagspackgo.
                        </p>
                    </div>
                    {pagination.total > 0 && (
                        <span className="inline-flex w-fit rounded-full border border-[#17372f]/10 bg-white px-4 py-2 text-xs font-bold text-[#17372f] shadow-sm">
                            {pagination.total} destination{pagination.total === 1 ? '' : 's'} listed
                        </span>
                    )}
                </div>

                {showSkeleton ? (
                    <OffbeatGridSkeleton />
                ) : error && places.length === 0 ? (
                    <OffbeatEmptyState
                        title="Destinations could not be loaded"
                        text="Please refresh the page to view places to visit in Bhaderwah."
                    />
                ) : places.length === 0 ? (
                    <OffbeatEmptyState
                        title="More Bhaderwah places coming soon"
                        text="We are adding more meadows, valleys, and hidden trails from Bhaderwah right now."
                    />
                ) : (
                    <motion.div
                        key={`places-page-${page}`}
                        initial="hidden"
                        animate="show"
                        variants={{
                            hidden: { opacity: 0 },
                            show: { opacity: 1, transition: { staggerChildren: 0.06 } },
                        }}
                        className={`grid grid-cols-1 gap-6 transition-opacity duration-300 md:grid-cols-2 lg:grid-cols-3 ${
                            isValidating ? 'opacity-70' : 'opacity-100'
                        }`}
                    >
                        {places.map((destination) => (
                            <OffbeatDestinationCard key={destination._id} destination={destination} />
                        ))}
                    </motion.div>
                )}

                {pagination.totalPages > 1 && (
                    <nav
                        aria-label="Places to visit pagination"
                        className="mt-10 flex items-center justify-center gap-2 sm:gap-3"
                    >
                        <button
                            type="button"
                            disabled={page <= 1 || isValidating}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 rounded-full border border-[#17372f]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#17372f] transition hover:border-[#17372f]/35 hover:bg-[#edf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" /> Previous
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
                            className="inline-flex items-center gap-1 rounded-full border border-[#17372f]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#17372f] transition hover:border-[#17372f]/35 hover:bg-[#edf3ee] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next <ChevronRight className="h-4 w-4" />
                        </button>
                    </nav>
                )}
            </div>
        </section>
    );
}
