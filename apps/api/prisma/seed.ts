import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const adminPasswordHash = await bcrypt.hash('admin@123!', 10);
    const userPasswordHash = await bcrypt.hash('user@123!', 10);

    await prisma.user.upsert({
        where: { email: 'admin@eventbook.local' },
        update: {},
        create: {
            name: 'Admin User',
            email: 'admin@eventbook.local',
            passwordHash: adminPasswordHash,
            role: 'ADMIN',
        },
    });

    await prisma.user.upsert({
        where: { email: 'user@eventbook.local' },
        update: {},
        create: {
            name: 'Demo User',
            email: 'user@eventbook.local',
            passwordHash: userPasswordHash,
            role: 'USER',
        },
    });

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
            description: 'Live performances under the stars.',
            dateTime: new Date(Date.now() + 86400000 * 21),
            price: 59.5,
            totalSeats: 200,
            availableSeats: 200,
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
