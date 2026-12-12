import { prisma } from '../../src/config/prisma.js';

/**
 * Deletes all rows in foreign-key-safe order so each integration test starts with a clean DB.
 */
export async function resetDatabase(): Promise<void> {
    await prisma.$transaction([
        prisma.booking.deleteMany(),
        prisma.event.deleteMany(),
        prisma.user.deleteMany(),
    ]);
}

/**
 * Closes the Prisma connection pool after integration suites complete.
 */
export async function disconnectDatabase(): Promise<void> {
    await prisma.$disconnect();
}
