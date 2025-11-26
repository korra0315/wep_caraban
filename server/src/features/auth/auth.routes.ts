import { Router } from 'express';
import { prisma } from '../../db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { authenticateToken, AuthRequest } from '../../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

// Signup
router.post('/signup', async (req, res) => {
    const { email, password, name, role, isVerified, phone } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: role || 'GUEST',
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
                isVerified: req.body.isVerified || false,
                phone: req.body.phone || null,
            },
        });

        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, trustScore: user.trustScore, avatar: user.avatar, isVerified: user.isVerified, phone: user.phone } });
    } catch (error) {
        res.status(400).json({ error: 'User already exists' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).json({ error: 'User not found' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid password' });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
        res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, trustScore: user.trustScore, avatar: user.avatar, isVerified: user.isVerified, phone: user.phone } });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Verify User
router.post('/verify', async (req, res) => {
    const { userId, phone } = req.body;

    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: { isVerified: true, phone },
        });
        res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role, trustScore: user.trustScore, avatar: user.avatar, isVerified: user.isVerified, phone: user.phone } });
    } catch (error) {
        res.status(500).json({ error: 'Failed to verify user' });
    }
});

// Update Profile
router.put('/me', authenticateToken, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { email, phone, currentPassword, newPassword } = req.body;

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updateData: any = { email, phone };

        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ error: 'Current password is required to set a new password' });
            }
            const validPassword = await bcrypt.compare(currentPassword, user.password);
            if (!validPassword) {
                return res.status(400).json({ error: 'Invalid current password' });
            }
            updateData.password = await bcrypt.hash(newPassword, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
        });

        res.json({
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            role: updatedUser.role,
            trustScore: updatedUser.trustScore,
            avatar: updatedUser.avatar,
            isVerified: updatedUser.isVerified,
            phone: updatedUser.phone
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

export default router;
