/**
 * Validates requested ticket count against whole-number and seat-availability rules.
 */
export function validateTicketCount(tickets: number, availableSeats: number): string | null {
    if (!Number.isInteger(tickets) || tickets < 1) {
        return 'Please enter at least 1 whole ticket';
    }
    if (tickets > availableSeats) {
        return `Only ${availableSeats} seats available`;
    }
    return null;
}
