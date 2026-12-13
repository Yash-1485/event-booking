import { EventService } from '../../src/services/event.service.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../src/utils/errors.js';
import { InMemoryEventRepository } from '../fixtures/inMemoryEventRepository.js';

describe('EventService (Unit)', () => {
    let eventRepository: InMemoryEventRepository;
    let eventService: EventService;

    const futureDate = (daysAhead = 10) => new Date(Date.now() + daysAhead * 86_400_000);

    beforeEach(() => {
        eventRepository = new InMemoryEventRepository();
        eventService = new EventService(eventRepository);
    });

    describe('createEvent', () => {
        it('creates an event with normalized eventCode and availableSeats equal to totalSeats', async () => {
            const event = await eventService.createEvent({
                eventCode: '  conf-2027-01 ',
                name: '  TypeScript Summit  ',
                venue: '  Main Hall ',
                category: 'CONFERENCE',
                description: 'Annual TS conference',
                dateTime: futureDate(14),
                price: 99.5,
                totalSeats: 120,
            });

            expect(event.eventCode).toBe('CONF-2027-01');
            expect(event.name).toBe('TypeScript Summit');
            expect(event.venue).toBe('Main Hall');
            expect(event.totalSeats).toBe(120);
            expect(event.availableSeats).toBe(120);
        });

        it('throws ConflictError when eventCode already exists', async () => {
            await eventService.createEvent({
                eventCode: 'CONF-2027-01',
                name: 'Event One',
                venue: 'Hall A',
                category: 'CONFERENCE',
                description: 'Desc',
                dateTime: futureDate(10),
                price: 50,
                totalSeats: 100,
            });

            await expect(
                eventService.createEvent({
                    eventCode: 'conf-2027-01',
                    name: 'Event Two',
                    venue: 'Hall B',
                    category: 'CONFERENCE',
                    description: 'Desc',
                    dateTime: futureDate(12),
                    price: 50,
                    totalSeats: 100,
                }),
            ).rejects.toThrow(ConflictError);
        });

        it('throws BadRequestError when event dateTime is in the past', async () => {
            await expect(
                eventService.createEvent({
                    eventCode: 'PAST-01',
                    name: 'Past Event',
                    venue: 'Hall A',
                    category: 'OTHER',
                    description: 'Desc',
                    dateTime: new Date(Date.now() - 86_400_000),
                    price: 20,
                    totalSeats: 50,
                }),
            ).rejects.toThrow(BadRequestError);
        });
    });

    describe('listEvents & getEventById', () => {
        beforeEach(async () => {
            await eventService.createEvent({
                eventCode: 'CONF-1',
                name: 'Node Summit',
                venue: 'Convention Center',
                category: 'CONFERENCE',
                description: 'Backend deep dive',
                dateTime: futureDate(5),
                price: 100,
                totalSeats: 50,
            });
            await eventService.createEvent({
                eventCode: 'CONC-1',
                name: 'Jazz Night',
                venue: 'City Club',
                category: 'CONCERT',
                description: 'Live jazz music',
                dateTime: futureDate(10),
                price: 45,
                totalSeats: 80,
            });
        });

        it('returns paginated events filtered by category and search', async () => {
            const result = await eventService.listEvents({
                page: 1,
                limit: 10,
                category: 'CONCERT',
                search: 'jazz',
            });

            expect(result.items).toHaveLength(1);
            expect(result.items[0].eventCode).toBe('CONC-1');
            expect(result.total).toBe(1);
            expect(result.totalPages).toBe(1);
        });

        it('listEvents excludes past events (returns upcoming events only)', async () => {
            await eventRepository.create({
                eventCode: 'PAST-EVT',
                name: 'Past Event',
                venue: 'Old Hall',
                category: 'OTHER',
                description: 'Already ended',
                dateTime: new Date(Date.now() - 86_400_000),
                price: 10,
                totalSeats: 20,
                availableSeats: 20,
            });

            const result = await eventService.listEvents({ page: 1, limit: 10 });
            expect(result.items.every((e) => e.dateTime > new Date())).toBe(true);
            expect(result.items.some((e) => e.eventCode === 'PAST-EVT')).toBe(false);
        });

        it('searchEvents filters by name, date range, and price range', async () => {
            const result = await eventService.searchEvents({
                page: 1,
                limit: 10,
                name: 'node',
                minPrice: 80,
                maxPrice: 120,
                dateFrom: futureDate(1),
                dateTo: futureDate(7),
            });

            expect(result.items).toHaveLength(1);
            expect(result.items[0].eventCode).toBe('CONF-1');
        });

        it('searchEvents throws BadRequestError when minPrice > maxPrice or dateFrom > dateTo', async () => {
            await expect(
                eventService.searchEvents({ minPrice: 200, maxPrice: 50 }),
            ).rejects.toThrow(BadRequestError);

            await expect(
                eventService.searchEvents({ dateFrom: futureDate(10), dateTo: futureDate(2) }),
            ).rejects.toThrow(BadRequestError);
        });

        it('throws NotFoundError when getting non-existent event by ID', async () => {
            await expect(eventService.getEventById('missing-id')).rejects.toThrow(NotFoundError);
        });
    });

    describe('updateEvent & deleteEvent', () => {
        it('adjusts availableSeats proportionally when totalSeats increases', async () => {
            const created = await eventService.createEvent({
                eventCode: 'WORK-1',
                name: 'TDD Workshop',
                venue: 'Room 101',
                category: 'WORKSHOP',
                description: 'Hands-on TDD',
                dateTime: futureDate(7),
                price: 30,
                totalSeats: 20,
            });

            await eventRepository.update(created.id, { availableSeats: 15 });

            const updated = await eventService.updateEvent(created.id, { totalSeats: 30 });
            expect(updated.totalSeats).toBe(30);
            expect(updated.availableSeats).toBe(25);
        });

        it('throws BadRequestError if new totalSeats is less than already booked seats', async () => {
            const created = await eventService.createEvent({
                eventCode: 'WORK-2',
                name: 'TDD Workshop',
                venue: 'Room 101',
                category: 'WORKSHOP',
                description: 'Hands-on TDD',
                dateTime: futureDate(7),
                price: 30,
                totalSeats: 20,
            });

            await eventRepository.update(created.id, { availableSeats: 5 }); // 15 booked

            await expect(
                eventService.updateEvent(created.id, { totalSeats: 10 }),
            ).rejects.toThrow(BadRequestError);
        });

        it('throws ConflictError when updating eventCode to one already used by another event', async () => {
            await eventService.createEvent({
                eventCode: 'CODE-A',
                name: 'Event A',
                venue: 'Hall A',
                category: 'CONFERENCE',
                description: 'A',
                dateTime: futureDate(5),
                price: 50,
                totalSeats: 20,
            });
            const eventB = await eventService.createEvent({
                eventCode: 'CODE-B',
                name: 'Event B',
                venue: 'Hall B',
                category: 'CONFERENCE',
                description: 'B',
                dateTime: futureDate(6),
                price: 50,
                totalSeats: 20,
            });

            await expect(
                eventService.updateEvent(eventB.id, { eventCode: 'code-a' }),
            ).rejects.toThrow(ConflictError);
        });

        it('addSeats increments both totalSeats and availableSeats and rejects non-positive seats', async () => {
            const created = await eventService.createEvent({
                eventCode: 'SEAT-1',
                name: 'Seat Event',
                venue: 'Arena',
                category: 'SPORTS',
                description: 'Sports',
                dateTime: futureDate(6),
                price: 50,
                totalSeats: 100,
            });

            const updated = await eventService.addSeats(created.id, 50);
            expect(updated.totalSeats).toBe(150);
            expect(updated.availableSeats).toBe(150);

            await expect(eventService.addSeats(created.id, 0)).rejects.toThrow(BadRequestError);
            await expect(eventService.addSeats(created.id, 2.5)).rejects.toThrow(BadRequestError);
        });

        it('deletes an existing event and throws NotFoundError for missing event', async () => {
            const created = await eventService.createEvent({
                eventCode: 'DEL-1',
                name: 'Temp Event',
                venue: 'Hall',
                category: 'OTHER',
                description: 'Desc',
                dateTime: futureDate(3),
                price: 10,
                totalSeats: 10,
            });

            await eventService.deleteEvent(created.id);
            await expect(eventService.getEventById(created.id)).rejects.toThrow(NotFoundError);
            await expect(eventService.deleteEvent(created.id)).rejects.toThrow(NotFoundError);
        });
    });
});
