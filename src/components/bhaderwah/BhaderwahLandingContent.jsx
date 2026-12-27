'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    CalendarDays,
    Car,
    Compass,
    Headphones,
    MapPin,
    Mountain,
    Sparkles,
    Trees,
} from 'lucide-react';
import BhaderwahGallery from '@/components/bhaderwah/BhaderwahGallery';
import BhaderwahPlacesSection from '@/components/bhaderwah/BhaderwahPlacesSection';
import BhaderwahServiceForm from '@/components/bhaderwah/BhaderwahServiceForm';

const FALLBACK_IMAGE = '/images/hero-kashmir-v3.webp';

const QUICK_FACTS = [
    { label: 'Region', value: 'Chenab Valley, J&K', icon: MapPin },
    { label: 'Elevation', value: '~1,613 m (5,292 ft)', icon: Mountain },
    { label: 'Best Seasons', value: 'Apr – Jun & Dec – Feb', icon: CalendarDays },
    { label: 'Known As', value: 'Mini Kashmir', icon: Trees },
];

const SERVICES = [
    {
        title: 'Curated Offbeat Trips',
        description: 'Day escapes, alpine treks, and complete Bhaderwah itineraries crafted with local expertise.',
        icon: Compass,
    },
    {
        title: 'Rental Vehicles & Cabs',
        description: 'Need a bike, car, or local driver to reach meadows and viewpoints? Request it in seconds.',
        icon: Car,
    },
    {
        title: 'Local Help & Support',
        description: 'Stay tips, route guidance, and real on-ground assistance from the Bagspackgo team.',
        icon: Headphones,
    },
];

export default function BhaderwahLandingContent({ featuredTrip, initialPlacesData, initialGalleryData }) {
    const heroImage =
        featuredTrip?.heroCoverPhoto ||
        initialPlacesData?.data?.[0]?.heroCoverPhoto ||
        FALLBACK_IMAGE;

    const ctaImage = featuredTrip?.coverPhoto || FALLBACK_IMAGE;
    const tripHref = featuredTrip?.href || '/user/offbeats/6a60faa71ad1e8a126b93e56';

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f8f6f0] text-[#17372f]">
            {/* 1. Hero Section */}
            <section className="relative isolate flex min-h-[580px] items-end overflow-hidden bg-[#0f1715] text-white sm:min-h-[640px] lg:min-h-[690px] lg:items-center">
                <img
                    src={heroImage}
                    alt="Scenic mountains and meadows of Bhaderwah"
                    fetchPriority="high"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(event) => {
                        event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1714] via-[#0d1714]/60 to-[#0d1714]/35 md:hidden" />
                <div
                    className="absolute inset-0 hidden md:block"
                    style={{
                        background:
                            'linear-gradient(95deg, rgba(13,23,20,0.88) 0%, rgba(13,23,20,0.58) 44%, rgba(13,23,20,0.18) 78%, rgba(13,23,20,0.08) 100%)',
                    }}
                />
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/45 via-black/15 to-transparent" />

                <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-36 sm:px-6 sm:pb-16 lg:px-8 lg:pb-14">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-2xl"
                    >
                        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#d9bd86] backdrop-blur-md">
                            <Sparkles className="h-3.5 w-3.5" /> Mini Kashmir · Chenab Valley
                        </p>
                        <h1 className="font-serif text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
                            Explore Bhaderwah with us.
                        </h1>
                        <p className="mt-5 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
                            Discover pine-clad valleys, alpine meadows, and hidden trails across Bhaderwah. Book your
                            complete trip, browse offbeat destinations, or request a rental vehicle and local help
                            right from here.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Link
                                href={tripHref}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#17372f] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#edf3ee]"
                            >
                                Book Bhaderwah Trip <ArrowRight className="h-4 w-4" />
                            </Link>
                            <a
                                href="#bhaderwah-help"
                                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                            >
                                <Headphones className="h-4 w-4 text-[#d9bd86]" /> Request Help or Rental
                            </a>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/75">
                            <a href="#places-to-visit" className="underline decoration-white/30 underline-offset-4 hover:text-white">
                                Places to visit ↓
                            </a>
                            <a href="#bhaderwah-gallery" className="underline decoration-white/30 underline-offset-4 hover:text-white">
                                See photos ↓
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* 2. Quick Facts Strip */}
            <section className="relative z-20 mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 gap-3 rounded-[1.75rem] border border-[#17372f]/10 bg-white p-4 shadow-[0_18px_50px_-32px_rgba(23,55,47,0.5)] sm:p-6 lg:grid-cols-4 lg:gap-6">
                    {QUICK_FACTS.map((fact) => {
                        const Icon = fact.icon;
                        return (
                            <div key={fact.label} className="flex items-start gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#edf3ee] text-[#1d6b55]">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9b7440]">
                                        {fact.label}
                                    </p>
                                    <p className="mt-0.5 text-sm font-bold text-[#17372f] sm:text-base">
                                        {fact.value}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* 3. About Bhaderwah & Services */}
            <section className="px-4 pb-6 pt-14 sm:px-6 lg:px-8 lg:pt-20">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
                        <div>
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9b7440]">
                                Welcome to the Land of Nagas
                            </p>
                            <h2 className="font-serif text-3xl leading-[1.08] tracking-[-0.03em] text-[#17372f] sm:text-5xl">
                                Quiet meadows, deodar forests, and endless mountain calm.
                            </h2>
                            <div className="mt-5 space-y-4 text-sm leading-7 text-[#526761] sm:text-base">
                                <p>
                                    Tucked inside Jammu &amp; Kashmir&apos;s scenic Chenab Valley, Bhaderwah—often
                                    called <strong className="font-semibold text-[#17372f]">Mini Kashmir</strong>—is a
                                    valley of emerald pastures, whispering deodar trails, and snow-dusted Himalayan
                                    ridges far away from crowded tourist circuits.
                                </p>
                                <p>
                                    Whether you are arriving for a weekend escape, heading into high-altitude trails
                                    like Seoj Dhar and Sun Bayi, or simply looking for a local ride around town,
                                    Bagspackgo brings every trusted Bhaderwah experience into one simple place.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4">
                            {SERVICES.map((service) => {
                                const Icon = service.icon;
                                return (
                                    <div
                                        key={service.title}
                                        className="flex items-start gap-4 rounded-[1.5rem] border border-[#17372f]/10 bg-white p-5 shadow-[0_14px_38px_-30px_rgba(23,55,47,0.45)]"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#17372f] text-[#d9bd86]">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <h3 className="font-serif text-xl leading-tight text-[#17372f]">
                                                {service.title}
                                            </h3>
                                            <p className="mt-1.5 text-sm leading-6 text-[#60716c]">
                                                {service.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Paginated Photo Gallery */}
            <BhaderwahGallery initialData={initialGalleryData} />

            {/* 5. Full Package Booking Banner */}
            <section className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#17372f]/10 bg-[#17372f] text-white shadow-[0_28px_70px_-38px_rgba(23,55,47,0.65)]">
                    <div className="grid items-stretch lg:grid-cols-[1.08fr_0.92fr]">
                        <div className="relative flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                            <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#d9bd86]">
                                <Compass className="h-4 w-4" /> Complete Bhaderwah experience
                            </p>
                            <h2 className="font-serif text-3xl leading-[1.04] tracking-[-0.03em] sm:text-5xl">
                                Book a trip to Bhaderwah.
                            </h2>
                            <p className="mt-4 max-w-lg text-sm leading-6 text-white/75 sm:text-base">
                                {featuredTrip?.isDedicatedBhaderwahPackage
                                    ? featuredTrip.shortDescription
                                    : `Start with our featured Bhaderwah experience — ${featuredTrip?.title || 'Sun Bayi Trek'}. Request a personalized itinerary or reserve your spot directly with Bagspackgo.`}
                            </p>
                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Link
                                    href={tripHref}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#17372f] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#edf3ee]"
                                >
                                    {featuredTrip?.isDedicatedBhaderwahPackage
                                        ? 'Book Bhaderwah Package'
                                        : `Book ${featuredTrip?.title || 'Sun Bayi Trek'}`}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <a
                                    href="#bhaderwah-help"
                                    className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3.5 text-sm font-semibold text-white/90 transition hover:bg-white/10"
                                >
                                    Need a custom plan?
                                </a>
                            </div>
                        </div>

                        <div className="relative min-h-[260px] overflow-hidden bg-[#10241f] lg:min-h-full">
                            <img
                                src={ctaImage}
                                alt={featuredTrip?.title || 'Bhaderwah trip'}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                    event.currentTarget.src = FALLBACK_IMAGE;
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1714]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#17372f]/50 lg:via-transparent lg:to-transparent" />
                            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/15 bg-black/45 p-4 backdrop-blur-md">
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d9bd86]">
                                    Featured package link
                                </p>
                                <p className="mt-1 font-serif text-xl text-white">
                                    {featuredTrip?.title || 'Sun Bayi Trek'}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-xs text-white/75">
                                    <MapPin className="h-3 w-3 text-[#d9bd86]" />
                                    {featuredTrip?.destination || 'Sun Bayi, Bhaderwah'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Places to Visit (Paginated Offbeats) */}
            <BhaderwahPlacesSection initialData={initialPlacesData} />

            {/* 7. Help / Service Request Form (Auth Required) */}
            <BhaderwahServiceForm />
        </div>
    );
}
