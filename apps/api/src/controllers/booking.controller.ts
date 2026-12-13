import type { NextFunction, Request, Response } from 'express';
import { BookingService } from '../services/booking.service.js';
import { UnauthorizedError } from '../utils/errors.js';
import { sendSuccessResponse } from '../utils/response.js';

export class BookingController {
    constructor(private readonly bookingService: BookingService) {}

    bookForEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
            }
            const booking = await this.bookingService.createBooking(req.user.userId, {
                eventId: req.params.id as string,
                tickets: req.body.tickets,
            });
            sendSuccessResponse(res, 201, { booking }, 'Booking confirmed');
        } catch (err) {
            next(err);
        }
    };

    getMyBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
            }
            const bookings = await this.bookingService.getUserBookings(req.user.userId);
            sendSuccessResponse(res, 200, { bookings });
        } catch (err) {
            next(err);
        }
    };

    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
            }
            const booking = await this.bookingService.getBookingById(
                req.params.id as string,
                req.user,
            );
            sendSuccessResponse(res, 200, { booking });
        } catch (err) {
            next(err);
        }
    };

    cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
            }
            const booking = await this.bookingService.cancelBooking(
                req.params.id as string,
                req.user,
            );
            sendSuccessResponse(res, 200, { booking }, 'Booking cancelled');
        } catch (err) {
            next(err);
        }
    };
}
