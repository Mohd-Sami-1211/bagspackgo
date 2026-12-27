import BhaderwahLandingContent from '@/components/bhaderwah/BhaderwahLandingContent';
import JsonLd from '@/components/seo/JsonLd';
import { getBhaderwahInitialData } from '@/lib/publicBhaderwah';
import { absoluteUrl, breadcrumbs, pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
    title: 'Explore Bhaderwah — Places to Visit, Trips & Local Services',
    description:
        'Visiting Bhaderwah? Explore scenic offbeat destinations, view photos, book a Bhaderwah trip, or request rental vehicles and local assistance with Bagspackgo.',
    path: '/user/bhaderwah',
});

export default async function BhaderwahPage() {
    const { featuredTrip, placesData, galleryData } = await getBhaderwahInitialData();

    const destinationJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'TouristDestination',
        name: 'Bhaderwah',
        alternateName: 'Mini Kashmir',
        description:
            'Explore offbeat trails, alpine meadows, curated trips, and local travel services in Bhaderwah, Chenab Valley, Jammu & Kashmir with Bagspackgo.',
        url: absoluteUrl('/user/bhaderwah'),
        containedInPlace: {
            '@type': 'AdministrativeArea',
            name: 'Chenab Valley, Jammu and Kashmir',
        },
        touristType: ['Adventure travelers', 'Trekking enthusiasts', 'Nature lovers', 'Family travelers'],
    };

    return (
        <>
            <JsonLd data={breadcrumbs([{ name: 'Explore Bhaderwah', path: '/user/bhaderwah' }])} />
            <JsonLd data={destinationJsonLd} />
            <BhaderwahLandingContent
                featuredTrip={JSON.parse(JSON.stringify(featuredTrip))}
                initialPlacesData={JSON.parse(JSON.stringify(placesData))}
                initialGalleryData={JSON.parse(JSON.stringify(galleryData))}
            />
        </>
    );
}
