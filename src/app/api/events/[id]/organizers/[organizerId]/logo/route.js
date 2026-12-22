import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { Event } from '@/models/event.model';
import { Guide } from '@/models/guide.model';
import { GuideDetails } from '@/models/guidedetails.model';
import { EVENT_MEDIA_STATUSES, eventMediaHeaders } from '@/lib/eventMediaAccess';
import { imageResponse } from '@/lib/imageResponse';

export const dynamic = 'force-dynamic';

const notFound = () => NextResponse.json({ success: false, message: 'Organizer logo not found' }, { status: 404 });

/**
 * GET /api/events/[id]/organizers/[organizerId]/logo
 * Serves one co-organizer logo with the same visibility rules as other event media.
 */
export async function GET(request, context) {
    try {
        const { id, organizerId } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(organizerId)) {
            return notFound();
        }

        await dbConnect();
        const event = await Event.findOne(
            { _id: id, status: { $in: EVENT_MEDIA_STATUSES } },
            { guide: 1, status: 1, visibility: 1, organizers: { $elemMatch: { _id: new mongoose.Types.ObjectId(organizerId) } } }
        ).lean();
        const logo = event?.organizers?.[0]?.logo;
        if (!event?.guide || !logo) return notFound();

        const [details, guide] = await Promise.all([
            GuideDetails.findOne({ guide: event.guide }).select('status pausedServices.event').lean(),
            Guide.findById(event.guide).select('applicationStatus isActive').lean(),
        ]);

        const headers = eventMediaHeaders(event, guide, details);
        if (!headers) return notFound();

        return imageResponse(logo, request, headers) || notFound();
    } catch (error) {
        console.error('Failed to fetch event organizer logo:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
