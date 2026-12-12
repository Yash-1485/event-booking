import type { Event } from '@prisma/client';
import type { IEventRepository } from '../repositories/event.repository.js';
import type { PaginatedResult } from '../types/common.types.js';
import type { CreateEventInput, ListEventsQuery, UpdateEventInput } from '../types/event.types.js';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors.js';

export class EventService {
    constructor(private readonly eventRepository: IEventRepository) {}

    async createEvent(input: CreateEventInput): Promise<Event> {
        const eventCode = input.eventCode.trim().toUpperCase();
        const eventDate = new Date(input.dateTime);

        if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
            throw new BadRequestError('Event dateTime must be in the future', 'INVALID_EVENT_DATE');
        }

        const existing = await this.eventRepository.findByEventCode(eventCode);
        if (existing) {
            throw new ConflictError('An event with this code already exists', 'EVENT_CODE_EXISTS');
        }

        return this.eventRepository.create({
            eventCode,
            name: input.name.trim(),
            venue: input.venue.trim(),
            category: input.category,
            description: input.description.trim(),
            dateTime: eventDate,
            price: input.price,
            totalSeats: input.totalSeats,
            availableSeats: input.totalSeats,
        });
    }

    async listEvents(query: ListEventsQuery): Promise<PaginatedResult<Event>> {
        const page = Math.max(1, query.page ?? 1);
        const limit = Math.min(50, Math.max(1, query.limit ?? 10));

        const { items, total } = await this.eventRepository.findMany({
            page,
            limit,
            category: query.category,
            venue: query.venue?.trim(),
            search: query.search?.trim(),
        });

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(total / limit)),
        };
    }

    async getEventById(id: string): Promise<Event> {
        const event = await this.eventRepository.findById(id);
        if (!event) {
            throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
        }
        return event;
    }

    async updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
        const existing = await this.getEventById(id);

        let availableSeats: number | undefined;
        if (input.totalSeats !== undefined) {
            const bookedSeats = existing.totalSeats - existing.availableSeats;
            if (input.totalSeats < bookedSeats) {
                throw new BadRequestError(
                    'Total seats cannot be less than already booked seats',
                    'INVALID_SEAT_CAPACITY',
                );
            }
            availableSeats = input.totalSeats - bookedSeats;
        }

        let dateTime: Date | undefined;
        if (input.dateTime !== undefined) {
            dateTime = new Date(input.dateTime);
            if (Number.isNaN(dateTime.getTime())) {
                throw new BadRequestError('Invalid event dateTime', 'INVALID_EVENT_DATE');
            }
        }

        return this.eventRepository.update(id, {
            ...(input.name !== undefined ? { name: input.name.trim() } : {}),
            ...(input.venue !== undefined ? { venue: input.venue.trim() } : {}),
            ...(input.category !== undefined ? { category: input.category } : {}),
            ...(input.description !== undefined ? { description: input.description.trim() } : {}),
            ...(dateTime !== undefined ? { dateTime } : {}),
            ...(input.price !== undefined ? { price: input.price } : {}),
            ...(input.totalSeats !== undefined ? { totalSeats: input.totalSeats } : {}),
            ...(availableSeats !== undefined ? { availableSeats } : {}),
        });
    }

    async deleteEvent(id: string): Promise<void> {
        await this.getEventById(id);
        await this.eventRepository.delete(id);
    }
}
