/**
 * Formats a numeric or decimal-string price as USD currency.
 */
export function formatPrice(price: number | string): string {
    const amount = Number(price);
    return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : '$0.00';
}

/**
 * Formats an ISO dateTime string into a concise, readable local date and time.
 */
export function formatDateTime(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return isoDate;
    }
    return date.toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

/**
 * Returns true if the event start time has already passed.
 */
export function isEventPast(isoDate: string, now: Date = new Date()): boolean {
    const eventTime = new Date(isoDate).getTime();
    return Number.isFinite(eventTime) && eventTime <= now.getTime();
}
