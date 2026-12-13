import { Prisma, type Event } from '@prisma/client';
import type { FindEventsFilter, IEventRepository } from '../../src/repositories/event.repository.js';
import type { CreateEventRecordInput, UpdateEventRecordInput } from '../../src/types/event.types.js';

export class InMemoryEventRepository implements IEventRepository {
    private events: Event[] = [];
    private nextId = 1;

    async findById(id: string): Promise<Event | null> {
        return this.events.find((e) => e.id === id) ?? null;
    }

    async findByEventCode(eventCode: string): Promise<Event | null> {
        return this.events.find((e) => e.eventCode === eventCode) ?? null;
    }

    async findMany(filter: FindEventsFilter): Promise<{ items: Event[]; total: number }> {
        let filtered = [...this.events];
        const now = new Date();

        if (filter.upcomingOnly) {
            filtered = filtered.filter((e) => e.dateTime > now);
        }
        if (filter.category) {
            filtered = filtered.filter((e) => e.category === filter.category);
        }
        if (filter.name) {
            const n = filter.name.toLowerCase();
            filtered = filtered.filter((e) => e.name.toLowerCase().includes(n));
        }
        if (filter.venue) {
            const v = filter.venue.toLowerCase();
            filtered = filtered.filter((e) => e.venue.toLowerCase().includes(v));
        }
        if (filter.dateFrom) {
            filtered = filtered.filter((e) => e.dateTime >= filter.dateFrom!);
        }
        if (filter.dateTo) {
            filtered = filtered.filter((e) => e.dateTime <= filter.dateTo!);
        }
        if (filter.minPrice !== undefined) {
            filtered = filtered.filter((e) => Number(e.price) >= filter.minPrice!);
        }
        if (filter.maxPrice !== undefined) {
            filtered = filtered.filter((e) => Number(e.price) <= filter.maxPrice!);
        }
        if (filter.search) {
            const q = filter.search.toLowerCase();
            filtered = filtered.filter(
                (e) =>
                    e.name.toLowerCase().includes(q) ||
                    e.description.toLowerCase().includes(q) ||
                    e.venue.toLowerCase().includes(q),
            );
        }

        filtered.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());

        const total = filtered.length;
        const start = (filter.page - 1) * filter.limit;
        const items = filtered.slice(start, start + filter.limit);

        return { items, total };
    }

    async create(data: CreateEventRecordInput): Promise<Event> {
        const now = new Date();
        const event: Event = {
            id: `event_${this.nextId++}`,
            eventCode: data.eventCode,
            name: data.name,
            venue: data.venue,
            category: data.category,
            description: data.description,
            dateTime: data.dateTime,
            price: new Prisma.Decimal(data.price),
            totalSeats: data.totalSeats,
            availableSeats: data.availableSeats,
            createdAt: now,
            updatedAt: now,
        };
        this.events.push(event);
        return event;
    }

    async update(id: string, data: UpdateEventRecordInput): Promise<Event> {
        const idx = this.events.findIndex((e) => e.id === id);
        if (idx === -1) {
            throw new Error(`Event ${id} not found`);
        }
        const current = this.events[idx];
        const updated: Event = {
            ...current,
            ...data,
            price: data.price !== undefined ? new Prisma.Decimal(data.price) : current.price,
            updatedAt: new Date(),
        };
        this.events[idx] = updated;
        return updated;
    }

    async addSeats(id: string, seats: number): Promise<Event> {
        const idx = this.events.findIndex((e) => e.id === id);
        if (idx === -1) {
            throw new Error(`Event ${id} not found`);
        }
        const current = this.events[idx];
        const updated: Event = {
            ...current,
            totalSeats: current.totalSeats + seats,
            availableSeats: current.availableSeats + seats,
            updatedAt: new Date(),
        };
        this.events[idx] = updated;
        return updated;
    }

    async delete(id: string): Promise<void> {
        this.events = this.events.filter((e) => e.id !== id);
    }

    clear(): void {
        this.events = [];
        this.nextId = 1;
    }
}
