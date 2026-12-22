// Shared by the checkout UI and the server quote so the amount a user sees is
// the amount they are charged.
export const EVENT_PLATFORM_FEE_RATE = 0.03;
export const EVENT_GATEWAY_FEE_RATE = 0.02;
export const EVENT_GATEWAY_GST_RATE = 0.18;

// Events created before the admin toggle existed have no stored value and
// keep charging the platform fee.
export function eventAppliesPlatformFee(event) {
    return event?.applyPlatformFee !== false;
}

export function calculateEventFees(baseForFees, { applyPlatformFee = true } = {}) {
    const base = Number.isFinite(baseForFees) && baseForFees > 0 ? baseForFees : 0;
    const platformFee = applyPlatformFee ? Math.round(base * EVENT_PLATFORM_FEE_RATE) : 0;
    const gatewayFee = Math.round(base * EVENT_GATEWAY_FEE_RATE);
    const gstOnGateway = Math.round(gatewayFee * EVENT_GATEWAY_GST_RATE);
    const totalFees = platformFee + gatewayFee + gstOnGateway;

    return {
        platformFeeApplied: Boolean(applyPlatformFee),
        platformFee,
        gatewayFee,
        gstOnGateway,
        totalFees,
        totalPayable: base + totalFees,
    };
}

const FEE_MULTIPLIER_WITH_PLATFORM = 1 + EVENT_PLATFORM_FEE_RATE + EVENT_GATEWAY_FEE_RATE * (1 + EVENT_GATEWAY_GST_RATE);

/**
 * Splits what the user paid for an event booking into the provider's share
 * (ticket price + form extras) and the fees bagspackgo keeps.
 *
 * Bookings made before fees were stored are recovered from amountPaid. All
 * of those were charged the platform fee, because the admin toggle did not exist yet.
 */
export function getEventBookingPayout(booking) {
    const amountPaid = Number(booking?.amountPaid) || 0;
    const fromStored = (platformFee, gatewayFee, gstOnGateway, estimated) => {
        const fees = platformFee + gatewayFee + gstOnGateway;
        return {
            amountPaid,
            platformFee,
            gatewayFees: gatewayFee + gstOnGateway,
            totalFees: fees,
            payoutAmount: Math.max(0, amountPaid - fees),
            estimated,
        };
    };

    if (amountPaid <= 0) return fromStored(0, 0, 0, false);

    if (Number.isFinite(booking?.totalFees) && Number.isFinite(booking?.platformFee)) {
        return fromStored(booking.platformFee, Number(booking.gatewayFee) || 0, Number(booking.gstOnGateway) || 0, false);
    }

    // Fees are rounded, so search near the estimate for the exact base amount.
    const estimate = Math.round(amountPaid / FEE_MULTIPLIER_WITH_PLATFORM);
    for (let offset = 0; offset <= 5; offset += 1) {
        for (const base of offset === 0 ? [estimate] : [estimate - offset, estimate + offset]) {
            const fees = calculateEventFees(base);
            if (base > 0 && fees.totalPayable === amountPaid) {
                return fromStored(fees.platformFee, fees.gatewayFee, fees.gstOnGateway, true);
            }
        }
    }
    const fees = calculateEventFees(estimate);
    return fromStored(fees.platformFee, fees.gatewayFee, fees.gstOnGateway, true);
}
