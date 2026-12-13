import { Prisma, type Event, type EventCategory } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { CreateEventRecordInput, UpdateEventRecordInput } from '../types/event.types.js';

export interface FindEventsFilter {
    page: number;
    limit: number;
    upcomingOnly?: boolean;
    category?: EventCategory;
    name?: string;
    venue?: string;
    search?: string;
    dateFrom?: Date;
    dateTo?: Date;
    minPrice?: number;
    maxPrice?: number;
}

export interface IEventRepository {
    findById(id: string): Promise<Event | null>;
    findByEventCode(eventCode: string): Promise<Event | null>;
    findMany(filter: FindEventsFilter): Promise<{ items: Event[]; total: number }>;
    create(data: CreateEventRecordInput): Promise<Event>;
    update(id: string, data: UpdateEventRecordInput): Promise<Event>;
    addSeats(id: string, seats: number): Promise<Event>;
    delete(id: string): Promise<void>;
}

export class PrismaEventRepository implements IEventRepository {
    async findById(id: string): Promise<Event | null> {
        return prisma.event.findUnique({ where: { id } });
    }

    async findByEventCode(eventCode: string): Promise<Event | null> {
        return prisma.event.findUnique({ where: { eventCode } });
    }

    async findMany(filter: FindEventsFilter): Promise<{ items: Event[]; total: number }> {
        const dateFilter: Prisma.DateTimeFilter = {
            ...(filter.upcomingOnly ? { gt: new Date() } : {}),
            ...(filter.dateFrom ? { gte: filter.dateFrom } : {}),
            ...(filter.dateTo ? { lte: filter.dateTo } : {}),
        };

        const priceFilter: Prisma.DecimalFilter = {
            ...(filter.minPrice !== undefined ? { gte: filter.minPrice } : {}),
            ...(filter.maxPrice !== undefined ? { lte: filter.maxPrice } : {}),
        };

        const where: Prisma.EventWhereInput = {
            ...(filter.category ? { category: filter.category } : {}),
            ...(filter.name ? { name: { contains: filter.name, mode: 'insensitive' } } : {}),
            ...(filter.venue ? { venue: { contains: filter.venue, mode: 'insensitive' } } : {}),
            ...(Object.keys(dateFilter).length > 0 ? { dateTime: dateFilter } : {}),
            ...(Object.keys(priceFilter).length > 0 ? { price: priceFilter } : {}),
            ...(filter.search
                ? {
                      OR: [
                          { name: { contains: filter.search, mode: 'insensitive' } },
                          { description: { contains: filter.search, mode: 'insensitive' } },
                          { venue: { contains: filter.search, mode: 'insensitive' } },
                      ],
                  }
                : {}),
        };

        const skip = (filter.page - 1) * filter.limit;
        const [items, total] = await prisma.$transaction([
            prisma.event.findMany({
                where,
                orderBy: { dateTime: 'asc' },
                skip,
                take: filter.limit,
            }),
            prisma.event.count({ where }),
        ]);

        return { items, total };
    }

    async create(data: CreateEventRecordInput): Promise<Event> {
        return prisma.event.create({ data });
    }

    async update(id: string, data: UpdateEventRecordInput): Promise<Event> {
        return prisma.event.update({ where: { id }, data });
    }

    async addSeats(id: string, seats: number): Promise<Event> {
        return prisma.event.update({
            where: { id },
            data: {
                totalSeats: { increment: seats },
                availableSeats: { increment: seats },
            },
        });
    }

    async delete(id: string): Promise<void> {
        await prisma.event.delete({ where: { id } });
    }
}
