import express from 'express';
import { prisma } from '../../db';
import { authenticateToken, AuthRequest } from '../../middleware/auth';

const router = express.Router();

// Get stats (Admin only)
router.get('/stats', authenticateToken, async (req: AuthRequest, res) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    try {
        const userCount = await prisma.user.count();
        const caravanCount = await prisma.caravan.count();
        const bookingCount = await prisma.booking.count();
        const noticeCount = await prisma.notice.count();

        res.json({
            users: userCount,
            caravans: caravanCount,
            bookings: bookingCount,
            notices: noticeCount
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

export default router;
