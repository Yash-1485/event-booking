import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const adminPasswordHash = await bcrypt.hash('admin@123!', 10);
    const userPasswordHash = await bcrypt.hash('user@123!', 10);

    const seedUsers = [
        {
            name: 'Admin User',
            email: 'admin@eventbook.local',
            passwordHash: adminPasswordHash,
            role: 'ADMIN' as const,
        },
        {
            name: 'Operations Admin',
            email: 'admin2@eventbook.local',
            passwordHash: adminPasswordHash,
            role: 'ADMIN' as const,
        },
        {
            name: 'Demo User',
            email: 'user@eventbook.local',
            passwordHash: userPasswordHash,
            role: 'USER' as const,
        },
    ];

    for (const account of seedUsers) {
        await prisma.user.upsert({
            where: { email: account.email },
            update: {},
            create: account,
        });
    }

    const sampleEvents = [
        {
            eventCode: 'CONF-2027-01',
            name: 'Full-Stack Engineering Summit',
            venue: 'Tech Convention Center',
            category: 'CONFERENCE' as const,
            description: 'Deep-dive sessions on TypeScript, PostgreSQL, and distributed systems.',
            dateTime: new Date(Date.now() + 86400000 * 14),
            price: 129.0,
            totalSeats: 150,
            availableSeats: 150,
        },
        {
            eventCode: 'CONC-2027-02',
            name: 'Indie Rock Night',
            venue: 'City Amphitheater',
            category: 'CONCERT' as const,
            description: 'Live performances under the stars with local and touring bands.',
            dateTime: new Date(Date.now() + 86400000 * 21),
            price: 59.5,
            totalSeats: 200,
            availableSeats: 200,
        },
        {
            eventCode: 'WORK-2027-03',
            name: 'Modern React & TDD Workshop',
            venue: 'Innovation Hub Room B',
            category: 'WORKSHOP' as const,
            description: 'Hands-on full-day workshop on test-driven UI engineering.',
            dateTime: new Date(Date.now() + 86400000 * 28),
            price: 85.0,
            totalSeats: 40,
            availableSeats: 40,
        },
        {
            eventCode: 'SPRT-2027-04',
            name: 'City Championship Finals',
            venue: 'Metro Indoor Arena',
            category: 'SPORTS' as const,
            description: 'Season-finale basketball showdown with courtside seating.',
            dateTime: new Date(Date.now() + 86400000 * 35),
            price: 75.0,
            totalSeats: 300,
            availableSeats: 300,
        },
        {
            eventCode: 'THTR-2027-05',
            name: 'The Glass Stage Play',
            venue: 'Grand Lyric Theater',
            category: 'THEATER' as const,
            description: 'Evening contemporary drama performed by the national ensemble.',
            dateTime: new Date(Date.now() + 86400000 * 42),
            price: 49.0,
            totalSeats: 120,
            availableSeats: 120,
        },
    ];

    for (const evt of sampleEvents) {
        await prisma.event.upsert({
            where: { eventCode: evt.eventCode },
            update: {},
            create: evt,
        });
    }

    console.log('Seed completed successfully.');
}

main()
    .catch((err) => {
        console.error(err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
