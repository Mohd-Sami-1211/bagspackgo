import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Guide } from "@/models/guide.model";
import { Event } from "@/models/event.model";
import { Booking } from "@/models/booking.model";
import { sanitizeString } from "@/lib/sanitize";
import { sanitizeCustomFormFields } from '@/lib/eventBooking';
import { getEventParticipantFields } from '@/lib/eventForm';
import { shouldShowAvailableSlots } from '@/lib/eventSlots';
import { revalidatePublicEventSlots } from '@/lib/publicEvent';
import { sanitizeEventOrganizers } from '@/lib/eventOrganizers';
import { resolveEventSchedule } from '@/lib/eventSchedule';

/**
 * GET /api/provider/events/[id]
 * Fetch a single event by ID (must belong to the authenticated provider).
 */
export async function GET(request, context) {
    const params = await context.params;
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "provider") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const event = await Event.findOne({
            _id: id,
            guide: user.userId,
        }).lean();

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found" },
                { status: 404 }
            );
        }

        const bookings = await Booking.find({ event: id, status: { $in: ['confirmed', 'completed'] } }).lean();

        let guests = [];
        bookings.forEach(booking => {
            if (booking.participants && Array.isArray(booking.participants)) {
                booking.participants.forEach((p, pIdx) => {
                    // Filter custom form responses for this specific participant (by slotIndex)
                    const allResponses = booking.customFormResponses || [];
                    const participantResponses = allResponses.filter(r => r.slotIndex === pIdx);
                    
                    let guestName = p.name;
                    if (!guestName && participantResponses.length > 0) {
                        const nameField = participantResponses.find(r => r.fieldTitle?.toLowerCase().includes('name'));
                        if (nameField) guestName = nameField.value;
                    }
                    
                    let guestMobile = p.phone || booking.contactDetails?.phone;
                    if (!p.phone && participantResponses.length > 0) {
                        const phoneField = participantResponses.find(r => r.fieldTitle?.toLowerCase().includes('phone') || r.fieldTitle?.toLowerCase().includes('mobile'));
                        if (phoneField) guestMobile = phoneField.value;
                    }

                    let guestAge = p.age;
                    if (!guestAge && participantResponses.length > 0) {
                        const ageField = participantResponses.find(r => r.fieldTitle?.toLowerCase() === 'age');
                        if (ageField) guestAge = ageField.value;
                    }

                    let guestGender = p.gender;
                    if (!guestGender && participantResponses.length > 0) {
                        const genderField = participantResponses.find(r => r.fieldTitle?.toLowerCase() === 'gender');
                        if (genderField) guestGender = genderField.value;
                    }

                    guests.push({
                        id: p._id?.toString() || Math.random().toString(),
                        name: guestName || 'Guest',
                        email: p.email || booking.contactDetails?.email,
                        mobile: guestMobile,
                        age: guestAge,
                        gender: guestGender,
                        nationality: p.country || '',
                        idProofType: p.idType,
                        idProofNumber: p.idNumber,
                        idProofUrl: p.idProofUrl || '',
                        medicalCondition: p.medicalCondition || '',
                        emergencyContactName: p.emergencyContactName,
                        emergencyContactPhone: p.emergencyContactPhone,
                        emergencyContactRelation: p.emergencyContactRelation,
                        address: p.address,
                        country: p.country,
                        bookingDate: booking.createdAt,
                        bookingRef: booking._id.toString().substring(0, 8).toUpperCase(),
                        passCode: p.passCode,
                        checkedIn: p.checkedIn || false,
                        selectedPickup: booking.selectedPickup || null,
                        customFormResponses: participantResponses,
                        extraChargesTotal: booking.extraChargesTotal || 0,
                    });
                });
            }
        });

        return NextResponse.json({
            success: true,
            event: {
                id: event._id.toString(),
                title: event.title,
                eventType: event.eventType,
                location: event.location,
                date: event.date,
                duration: event.duration,
                totalSlots: event.totalSlots,
                showAvailableSlots: shouldShowAvailableSlots(event),
                bookedSlots: event.bookedSlots,
                reservedSlots: event.reservedSlots || 0,
                pricePerSlot: event.pricePerSlot,
                destination: event.destination,
                destinationLink: event.destinationLink,
                about: event.about,
                highlights: event.highlights,
                whatsIncluded: event.whatsIncluded,
                whatsExcluded: event.whatsExcluded,
                faqs: event.faqs,
                whatToBring: event.whatToBring,
                restrictions: event.restrictions,
                pickupPoints: event.pickupPoints,
                itinerary: event.itinerary,
                dayItinerary: event.dayItinerary || [],
                photographs: event.photographs,
                poster: event.poster,
                status: event.status,
                rating: event.rating,
                reviewCount: event.reviewCount,
                deleteRequest: event.deleteRequest || null,
                visibility: event.visibility || 'public',
                applicationFormType: event.applicationFormType || 'default',
                participantFields: getEventParticipantFields(event.participantFields),
                customFormFields: event.customFormFields || [],
                termsAndConditions: event.termsAndConditions || [],
                createdAt: event.createdAt,
                updatedAt: event.updatedAt,
            },
            guests
        });
    } catch (error) {
        console.error("Get Event Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Something went wrong" },
            { status: 500 }
        );
    }
}

/**
 * PATCH /api/provider/events/[id]
 * Update an event (only allowed for draft/upcoming events).
 */
export async function PATCH(request, context) {
    const params = await context.params;
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "provider") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const event = await Event.findOne({
            _id: id,
            guide: user.userId,
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found" },
                { status: 404 }
            );
        }

        const body = await request.json();

        if (body.totalSlots !== undefined) {
            const totalSlots = Number(body.totalSlots);
            if (!Number.isInteger(totalSlots) || totalSlots < 1) {
                return NextResponse.json({ success: false, message: 'Total slots must be a positive whole number.' }, { status: 400 });
            }
            const committedSlots = (event.bookedSlots || 0) + (event.reservedSlots || 0);
            if (totalSlots < committedSlots) {
                return NextResponse.json({
                    success: false,
                    message: `Total slots cannot be lower than the ${committedSlots} committed or reserved slots.`,
                }, { status: 409 });
            }
            body.totalSlots = totalSlots;
        }

        if (body.showAvailableSlots !== undefined && typeof body.showAvailableSlots !== 'boolean') {
            return NextResponse.json({ success: false, message: 'Choose whether to show the available slot count.' }, { status: 400 });
        }

        // Like sponsors, organizers stay editable after an event is published.
        const bodyKeys = Object.keys(body).filter(k => k !== 'action');
        if (event.status !== "draft" && bodyKeys.length === 1 && bodyKeys[0] === 'organizers') {
            if (!Array.isArray(body.organizers)) {
                return NextResponse.json({ success: false, message: 'Organizers must be a list.' }, { status: 400 });
            }
            event.organizers = sanitizeEventOrganizers(body.organizers);
            event.markModified('organizers');
            await event.save();
            revalidatePublicEventSlots();
            return NextResponse.json({
                success: true,
                message: 'Organizers updated successfully!',
                organizers: event.organizers,
            });
        }

        // Published events allow changes to capacity and its public display.
        if (event.status !== "draft") {
            const keys = bodyKeys;
            const onlyUpdatingSlots = keys.length > 0 && keys.every(key => ['totalSlots', 'showAvailableSlots'].includes(key));
            
            if (!onlyUpdatingSlots) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Only draft events can be fully edited. You can update slot settings for published events.",
                    },
                    { status: 403 }
                );
            }

            const filter = { _id: id, guide: user.userId };
            const slotSettings = {};
            if (body.totalSlots !== undefined) {
                filter.$expr = {
                    $lte: [
                        { $add: [{ $ifNull: ['$bookedSlots', 0] }, { $ifNull: ['$reservedSlots', 0] }] },
                        body.totalSlots,
                    ],
                };
                slotSettings.totalSlots = body.totalSlots;
            }
            if (body.showAvailableSlots !== undefined) slotSettings.showAvailableSlots = body.showAvailableSlots;

            const updatedEvent = await Event.findOneAndUpdate(filter, { $set: slotSettings }, { new: true });
            if (!updatedEvent) {
                return NextResponse.json({
                    success: false,
                    message: 'Slots changed while updating. Refresh the event and try again.',
                }, { status: 409 });
            }
            revalidatePublicEventSlots();
            return NextResponse.json({
                success: true,
                message: 'Event slots updated successfully!',
                event: { id: updatedEvent._id, title: updatedEvent.title, status: updatedEvent.status },
            });
        }

        // Update allowed fields
        const updatableFields = [
            "title", "eventType", "location", "date", "duration",
            "totalSlots", "showAvailableSlots", "pricePerSlot", "destination", "destinationLink",
            "about", "poster", "visibility", "applicationFormType", "includePickup",
        ];

        for (const field of updatableFields) {
            if (body[field] !== undefined) {
                if (typeof body[field] === "string") {
                    event[field] = sanitizeString(body[field]);
                } else {
                    event[field] = body[field];
                }
            }
        }

        // Update array fields
        const arrayFields = ["highlights", "whatsIncluded", "whatsExcluded", "whatToBring", "restrictions", "photographs", "termsAndConditions"];
        for (const field of arrayFields) {
            if (Array.isArray(body[field])) {
                event[field] = body[field]
                    .filter((item) => typeof item === "string" && item.trim())
                    .map(sanitizeString);
            }
        }

        // The schedule shape depends on the duration, so re-resolve it when any of them change.
        if (Array.isArray(body.itinerary) || Array.isArray(body.dayItinerary) || body.duration !== undefined) {
            const schedule = resolveEventSchedule({
                itinerary: Array.isArray(body.itinerary) ? body.itinerary : event.itinerary,
                dayItinerary: Array.isArray(body.dayItinerary) ? body.dayItinerary : event.dayItinerary,
                duration: event.duration,
            }, sanitizeString);
            event.itinerary = schedule.itinerary;
            event.dayItinerary = schedule.dayItinerary;
        }

        // Update sponsors
        if (Array.isArray(body.sponsors)) {
            event.sponsors = body.sponsors
                .filter((s) => s && typeof s.name === "string" && s.name.trim())
                .map((s) => ({
                    name: sanitizeString(s.name),
                    image: s.image || "",
                    description: sanitizeString(s.description || ""),
                    website: sanitizeString(s.website || ""),
                    socialMedia: {
                        instagram: sanitizeString(s.socialMedia?.instagram || ""),
                        facebook: sanitizeString(s.socialMedia?.facebook || ""),
                        twitter: sanitizeString(s.socialMedia?.twitter || ""),
                        youtube: sanitizeString(s.socialMedia?.youtube || ""),
                        linkedin: sanitizeString(s.socialMedia?.linkedin || ""),
                    },
                    links: (s.links || [])
                        .filter((l) => l && l.label?.trim() && l.url?.trim())
                        .map((l) => ({
                            label: sanitizeString(l.label),
                            url: sanitizeString(l.url),
                        })),
                }));
            event.markModified('sponsors');
        }

        if (Array.isArray(body.organizers)) {
            event.organizers = sanitizeEventOrganizers(body.organizers);
            event.markModified('organizers');
        }

        // Normalize custom fields so option prices and response types remain safe.
        if (Array.isArray(body.participantFields)) {
            event.participantFields = getEventParticipantFields(body.participantFields);
        }
        if (Array.isArray(body.customFormFields)) {
            event.customFormFields = sanitizeCustomFormFields(body.customFormFields);
            event.markModified('customFormFields');
        }

        // Update FAQs
        if (Array.isArray(body.faqs)) {
            event.faqs = body.faqs
                .filter((f) => f && f.question?.trim() && f.answer?.trim())
                .map((f) => ({
                    question: sanitizeString(f.question),
                    answer: sanitizeString(f.answer),
                }));
        }

        // Update pickup points
        if (Array.isArray(body.pickupPoints)) {
            event.pickupPoints = body.pickupPoints
                .filter((p) => p && p.location?.trim())
                .map((p) => ({
                    location: sanitizeString(p.location),
                    link: sanitizeString(p.link || ""),
                    time: p.time || "",
                }));
        }

        // Validate date if changed
        if (body.date) {
            const newDate = new Date(body.date);
            if (isNaN(newDate.getTime()) || newDate < new Date()) {
                return NextResponse.json(
                    { success: false, message: "Event date must be a valid future date" },
                    { status: 400 }
                );
            }
            event.date = newDate;
        }

        // If publishing a draft, update the status
        if (body.action === "publish") {
            if (event.applicationFormType === 'customized') {
                const invalidField = event.customFormFields.find((field) =>
                    field.enabled !== false && (!field.title ||
                    (['dropdown', 'multiple_choice', 'checkbox'].includes(field.type) && field.options.length === 0))
                );
                if (event.customFormFields.length === 0 || invalidField) {
                    return NextResponse.json({
                        success: false,
                        message: 'Custom booking fields need a title and selection fields need at least one option.',
                    }, { status: 400 });
                }
            }
            event.status = "published";
        }

        await event.save();
        if (body.action === 'publish' || Array.isArray(body.organizers)) revalidatePublicEventSlots();

        return NextResponse.json({
            success: true,
            message: body.action === "publish" ? "Event published successfully!" : "Event updated successfully!",
            event: { id: event._id, title: event.title, status: event.status },
        });
    } catch (error) {
        console.error("Update Event Error:", error);
        if (error?.name === 'ValidationError' || error?.name === 'CastError') {
            return NextResponse.json({ success: false, message: error.message }, { status: 400 });
        }
        return NextResponse.json(
            { success: false, message: error.message || "Something went wrong" },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/provider/events/[id]
 * Submit a deletion request — admin must approve before actual deletion.
 */
export async function DELETE(request, context) {
    const params = await context.params;
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "provider") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();
        const { id } = await params;

        const event = await Event.findOne({
            _id: id,
            guide: user.userId,
        });

        if (!event) {
            return NextResponse.json(
                { success: false, message: "Event not found" },
                { status: 404 }
            );
        }

        // Check if a delete request is already pending
        if (event.deleteRequest?.requested && event.deleteRequest?.adminStatus === "pending") {
            return NextResponse.json(
                { success: false, message: "A deletion request for this event is already pending admin review." },
                { status: 409 }
            );
        }

        const body = await request.json().catch(() => ({}));
        const reason = (body.reason || "").trim();

        // Mark the delete request
        event.deleteRequest = {
            requested: true,
            requestedAt: new Date(),
            reason,
            adminStatus: "pending",
            adminNotes: "",
            resolvedAt: null,
        };

        await event.save();

        return NextResponse.json({
            success: true,
            message: "Deletion request submitted successfully. It will be reviewed by the admin.",
        });
    } catch (error) {
        console.error("Delete Request Error:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Something went wrong" },
            { status: 500 }
        );
    }
}
