import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { Event } from '@/models/event.model';
import { Guide } from '@/models/guide.model';
import { GuideDetails } from '@/models/guidedetails.model';
import { EVENT_MEDIA_STATUSES, eventMediaHeaders } from '@/lib/eventMediaAccess';
import { imageResponse } from '@/lib/imageResponse';

export const dynamic = 'force-dynamic';

export async function GET(request, context) {
    try {
        const { id } = await context.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ success: false, message: 'Guide logo not found' }, { status: 404 });
        }

        await dbConnect();
        const event = await Event.findOne({ _id: id, status: { $in: EVENT_MEDIA_STATUSES } })
            .select('guide status visibility').lean();
        if (!event?.guide) {
            return NextResponse.json({ success: false, message: 'Guide logo not found' }, { status: 404 });
        }

        const [details, guide] = await Promise.all([
            GuideDetails.findOne({ guide: event.guide }).select('logo status pausedServices.event').lean(),
            Guide.findById(event.guide).select('profileImage applicationStatus isActive').lean(),
        ]);

        const headers = eventMediaHeaders(event, guide, details);
        if (!headers) return NextResponse.json({ success: false, message: 'Guide logo not found' }, { status: 404 });

        const response = imageResponse(details?.logo || guide?.profileImage, request, headers);
        return response
            || NextResponse.json({ success: false, message: 'Guide logo not found' }, { status: 404 });
    } catch (error) {
        console.error('Failed to fetch event guide logo:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
