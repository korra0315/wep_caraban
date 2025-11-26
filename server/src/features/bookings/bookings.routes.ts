import { Router } from 'express';
import { prisma } from '../../db';
import { authenticateToken, AuthRequest } from '../../middleware/auth';
import { emailService } from '../../services/email.service';

const router = Router();

// Create booking
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    const { caravanId, startDate, endDate, totalPrice, impUid } = req.body;

    if (!caravanId || !startDate || !endDate) {
        return res.status(400).json({ error: 'Caravan ID, start date, and end date are required' });
    }

    try {
        // Check for overlapping bookings
        const existingBooking = await prisma.booking.findFirst({
            where: {
                caravanId,
                status: 'CONFIRMED',
                OR: [
                    {
                        startDate: { lte: new Date(endDate) },
                        endDate: { gte: new Date(startDate) }
                    }
                ]
            }
        });

        if (existingBooking) {
            return res.status(400).json({ error: 'Selected dates are already booked' });
        }

        const booking = await prisma.booking.create({
            data: {
                caravanId,
                guestId: req.user!.id,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                totalPrice,
                status: 'CONFIRMED', // Auto-confirm for MVP
                impUid,
            },
            include: {
                caravan: {
                    include: {
                        host: true
                    }
                },
                guest: true
            }
        });

        // Send Email
        await emailService.sendBookingConfirmation(
            booking.guest.email,
            booking.caravan.host.email,
            {
                caravanTitle: booking.caravan.title,
                startDate: booking.startDate,
                endDate: booking.endDate,
                totalPrice: booking.totalPrice,
                guestName: booking.guest.name,
                guestPhone: booking.guest.phone || 'N/A',
                hostName: booking.caravan.host.name,
                hostPhone: booking.caravan.host.phone || 'N/A',
            }
        );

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
                include: { caravan: true, review: true },
            });
        } else {
            bookings = await prisma.booking.findMany({
                where: { caravan: { hostId: userId } },
                include: { caravan: true, review: true },
            });
        }

        // Parse caravan images/amenities if included
        const parsedBookings = bookings.map((b: any) => ({
            ...b,
            caravan: b.caravan ? {
                ...b.caravan,
                images: (() => { try { return JSON.parse(b.caravan.images); } catch { return []; } })(),
                amenities: (() => { try { return JSON.parse(b.caravan.amenities); } catch { return []; } })()
            } : null
        }));

        res.json(parsedBookings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

export default router;
