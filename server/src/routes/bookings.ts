import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Create booking
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    const { caravanId, startDate, endDate, totalPrice } = req.body;

    try {
        const booking = await prisma.booking.create({
            data: {
                caravanId,
                guestId: req.user!.id,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                totalPrice,
            },
        });
        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// Get my bookings
router.get('/my', authenticateToken, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const role = req.user!.role;

    try {
        let bookings;
        if (role === 'GUEST') {
            bookings = await prisma.booking.findMany({
                where: { guestId: userId },
                include: { caravan: true },
            });
        } else {
            bookings = await prisma.booking.findMany({
                where: { caravan: { hostId: userId } },
                include: { caravan: true },
            });
        }

        // Parse caravan images/amenities if included
        const parsedBookings = bookings.map((b: any) => ({
            ...b,
            caravan: b.caravan ? {
                ...b.caravan,
                images: JSON.parse(b.caravan.images),
                amenities: JSON.parse(b.caravan.amenities)
            } : null
        }));

        res.json(parsedBookings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

export default router;
