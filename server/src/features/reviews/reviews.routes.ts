import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../../middleware/auth';
import { addDays, isBefore, isAfter } from 'date-fns';
import { prisma } from '../../db';

const router = Router();

// Get review for a booking
router.get('/booking/:bookingId', authenticateToken, async (req: AuthRequest, res) => {
    const { bookingId } = req.params;
    try {
        const review = await prisma.review.findUnique({
            where: { bookingId },
        });
        if (!review) return res.status(404).json({ error: 'Review not found' });
        res.json(review);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch review' });
    }
});

// Create review
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    const { bookingId, rating, comment } = req.body;
    const userId = req.user!.id;

    try {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { caravan: true }
        });

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        if (booking.guestId !== userId) {
            return res.status(403).json({ error: 'Not authorized to review this booking' });
        }

        // Check 7-day window
        const reviewDeadline = addDays(new Date(booking.endDate), 7);
        if (isAfter(new Date(), reviewDeadline)) {
            return res.status(400).json({ error: 'Review period has expired (7 days after trip)' });
        }

        const review = await prisma.review.create({
            data: {
                bookingId,
                reviewerId: userId,
                targetId: booking.caravan.hostId,
                rating,
                comment,
            },
        });
        res.json(review);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create review' });
    }
});

// Reply to review (Host only)
router.post('/:id/reply', authenticateToken, async (req: AuthRequest, res) => {
    const { id } = req.params;
    const { reply } = req.body;
    const userId = req.user!.id;

    try {
        const review = await prisma.review.findUnique({
            where: { id },
            include: { target: true } // target is the host
        });

        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }

        if (review.targetId !== userId) {
            return res.status(403).json({ error: 'Only the host can reply to this review' });
        }

        const updatedReview = await prisma.review.update({
            where: { id },
            data: {
                reply,
                replyCreatedAt: new Date(),
            },
        });

        res.json(updatedReview);
    } catch (error) {
        res.status(500).json({ error: 'Failed to reply to review' });
    }
});

export default router;
