import express from 'express';
import { prisma } from '../../db';
import { authenticateToken, AuthRequest } from '../../middleware/auth';

const router = express.Router();

// Get all notices
router.get('/', async (req, res) => {
    try {
        const notices = await prisma.notice.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(notices);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch notices' });
    }
});

// Get notice by id
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const notice = await prisma.notice.findUnique({ where: { id } });
        if (!notice) return res.status(404).json({ error: 'Notice not found' });
        res.json(notice);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch notice' });
    }
});

// Create notice (Admin only)
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { title, content } = req.body;
    try {
        const notice = await prisma.notice.create({
            data: { title, content }
        });
        res.json(notice);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create notice' });
    }
});

// Update notice (Admin only)
router.put('/:id', authenticateToken, async (req: AuthRequest, res) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    const { title, content } = req.body;
    try {
        const notice = await prisma.notice.update({
            where: { id },
            data: { title, content }
        });
        res.json(notice);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update notice' });
    }
});

// Delete notice (Admin only)
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;
    try {
        await prisma.notice.delete({ where: { id } });
        res.json({ message: 'Notice deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete notice' });
    }
});

export default router;
