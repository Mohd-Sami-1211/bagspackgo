import mongoose from "mongoose";

const pickupPointSchema = new mongoose.Schema(
    {
        location: { type: String, required: true, trim: true },
        link: { type: String, default: "" },
        time: { type: String, required: true },
    },
    { _id: false }
);

const sponsorLinkSchema = new mongoose.Schema(
    {
        label: { type: String, default: "", trim: true },
        url: { type: String, default: "", trim: true },
    },
    { _id: false }
);

const sponsorSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        image: { type: String, default: "" }, // Base64 or URL
        description: { type: String, default: "", maxlength: 1000 },
        website: { type: String, default: "" },
        socialMedia: {
            instagram: { type: String, default: "" },
            facebook: { type: String, default: "" },
            twitter: { type: String, default: "" },
            youtube: { type: String, default: "" },
            linkedin: { type: String, default: "" },
        },
        links: {
            type: [sponsorLinkSchema],
            default: [],
        },
    },
    { _id: true }
);

// Co-organizers shown next to the hosting provider on the event page and passes.
const organizerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        logo: { type: String, default: "" }, // Base64 or URL
    },
    { _id: true }
);

const faqSchema = new mongoose.Schema(
    {
        question: { type: String, required: true, trim: true },
        answer: { type: String, required: true, trim: true },
    },
    { _id: false }
);

const dayItinerarySchema = new mongoose.Schema(
    {
        title: { type: String, default: "", trim: true },
        points: { type: [String], default: [] },
    },
    { _id: false }
);

const eventSchema = new mongoose.Schema(
    {
        // Who created this event
        guide: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Guide",
            required: true,
        },

        // Basic Information (Step 1)
        title: {
            type: String,
            required: [true, "Event title is required"],
            trim: true,
            maxlength: 200,
        },
        eventType: {
            type: String,
            required: [true, "Event type is required"],
            trim: true,
        },
        location: {
            type: String,
            required: [true, "Location is required"],
            trim: true,
        },
        date: {
            type: Date,
            required: [true, "Event date is required"],
        },
        duration: {
            type: Number,
            required: true,
            min: 1,
            default: 1,
        },
        totalSlots: {
            type: Number,
            required: true,
            min: 1,
            default: 20,
        },
        showAvailableSlots: {
            type: Boolean,
        },
        // Read older events whose organizers opted to show a public count.
        showTotalSlots: Boolean,
        bookedSlots: {
            type: Number,
            default: 0,
            min: 0,
        },
        // Slots held by pending event checkouts. These are released when a
        // checkout expires or is safely reconciled as unpaid.
        reservedSlots: {
            type: Number,
            default: 0,
            min: 0,
        },
        pricePerSlot: {
            type: Number,
            required: [true, "Price per slot is required"],
            min: 0,
        },
        destination: {
            type: String,
            required: [true, "Destination is required"],
            trim: true,
        },
        destinationLink: {
            type: String,
            default: "",
        },

        // Event Details (Step 2)
        about: {
            type: String,
            required: [true, "Event description is required"],
            maxlength: 5000,
        },

        // Highlights & Inclusions (Step 3)
        highlights: {
            type: [String],
            default: [],
        },
        whatsIncluded: {
            type: [String],
            default: [],
        },
        whatsExcluded: {
            type: [String],
            default: [],
        },

        // FAQs (Step 4)
        faqs: {
            type: [faqSchema],
            default: [],
        },

        // Requirements (Step 5)
        whatToBring: {
            type: [String],
            default: [],
        },
        restrictions: {
            type: [String],
            default: [],
        },

        // Itinerary (Step 6)
        pickupPoints: {
            type: [pickupPointSchema],
            default: [],
        },
        includePickup: {
            type: Boolean,
            default: true,
        },
        // Flat schedule steps. Multi-day events also keep a flattened copy of
        // dayItinerary here for passes and booking confirmations.
        itinerary: {
            type: [String],
            default: [],
        },
        // Day-by-day schedule for events longer than one day (offbeat shape).
        dayItinerary: {
            type: [dayItinerarySchema],
            default: [],
        },

        // Photographs (Step 7) — location/experience photos as base64 or URLs
        photographs: {
            type: [String],
            default: [],
        },

        // Terms and Conditions — provider-specified policies
        termsAndConditions: {
            type: [String],
            default: [],
        },

        // Sponsors — optional list of event sponsors
        sponsors: {
            type: [sponsorSchema],
            default: [],
        },

        // Organizers — optional co-organizers alongside the hosting provider
        organizers: {
            type: [organizerSchema],
            default: [],
        },

        // Admin-only: whether the 3% platform fee is added at checkout
        applyPlatformFee: {
            type: Boolean,
            default: true,
        },

        // Poster (Step 8) — stored as base64 data URL or cloud URL
        poster: {
            type: String,
            default: "",
        },

        // Event visibility — public events show on platform, private only via link
        visibility: {
            type: String,
            enum: ["public", "private"],
            default: "public",
        },

        // Older events without a selection include every built-in participant field.
        participantFields: {
            type: [String],
            default: undefined,
        },

        applicationFormType: {
            type: String,
            enum: ["default", "customized"],
            default: "default",
        },

        // Custom form fields — Google Forms-like flat array of fields
        customFormFields: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        // Event lifecycle
        status: {
            type: String,
            enum: ["draft", "published", "cancelled", "completed"],
            default: "published",
        },

        // Aggregated rating (updated when reviews come in)
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        reviewCount: {
            type: Number,
            default: 0,
        },

        // Delete Request — provider submits, admin approves/rejects
        deleteRequest: {
            requested: { type: Boolean, default: false },
            requestedAt: { type: Date, default: null },
            reason: { type: String, default: "" },
            adminStatus: {
                type: String,
                enum: ["pending", "approved", "rejected"],
                default: "pending",
            },
            adminNotes: { type: String, default: "" },
            resolvedAt: { type: Date, default: null },
        },
    },
    { timestamps: true }
);

// Indexes for efficient querying
eventSchema.index({ guide: 1 });
eventSchema.index({ status: 1, date: 1 });
eventSchema.index({ status: 1, visibility: 1, date: 1, guide: 1 });
eventSchema.index({ location: 1 });
eventSchema.index({ eventType: 1 });

export const Event =
    mongoose.models.Event || mongoose.model("Event", eventSchema);
