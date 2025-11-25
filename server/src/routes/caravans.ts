import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get all caravans
router.get('/', async (req, res) => {
    const caravans = await prisma.caravan.findMany();
    // Parse JSON strings for images and amenities
    const parsedCaravans = caravans.map((c: any) => ({
        ...c,
        images: JSON.parse(c.images),
        amenities: JSON.parse(c.amenities)
    }));
    res.json(parsedCaravans);
});

// Get single caravan
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const caravan = await prisma.caravan.findUnique({ where: { id } });
    if (!caravan) return res.status(404).json({ error: 'Caravan not found' });

    res.json({
        ...caravan,
        images: JSON.parse(caravan.images),
        amenities: JSON.parse(caravan.amenities)
    });
});

// Create caravan (Host only)
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    const { title, description, location, pricePerDay, capacity, images, amenities } = req.body;

    if (req.user?.role !== 'HOST') {
        return res.status(403).json({ error: 'Only hosts can create caravans' });
    }

    try {
        const caravan = await prisma.caravan.create({
            data: {
                hostId: req.user.id,
                title,
                description,
                location,
                pricePerDay,
                capacity,
                images: JSON.stringify(images),
                amenities: JSON.stringify(amenities),
            },
        });
        res.json(caravan);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create caravan' });
    }
});

export default router;
