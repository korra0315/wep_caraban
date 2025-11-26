import { Router } from 'express';
import { authenticateToken, AuthRequest } from '../../middleware/auth';
import { prisma } from '../../db';
import { upload } from '../../middleware/upload';

const router = Router();

const safeParse = (data: string) => {
    try {
        return JSON.parse(data);
    } catch (e) {
        return data; // Return original string if parse fails
    }
};

// Get all caravans
router.get('/', async (req, res) => {
    const caravans = await prisma.caravan.findMany({
        include: {
            bookings: {
                include: {
                    review: true
                }
            }
        }
    });

    const parsedCaravans = caravans.map((c: any) => {
        const reviews = c.bookings.map((b: any) => b.review).filter((r: any) => r !== null);
        const averageRating = reviews.length > 0
            ? reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length
            : 0;

        // Remove bookings from response to keep it clean, or keep if needed. 
        // For list view, we just need stats.
        const { bookings, ...caravanData } = c;

        return {
            ...caravanData,
            images: safeParse(c.images),
            amenities: safeParse(c.amenities),
            averageRating,
            reviewCount: reviews.length
        };
    });
    // Shuffle the array
    for (let i = parsedCaravans.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [parsedCaravans[i], parsedCaravans[j]] = [parsedCaravans[j], parsedCaravans[i]];
    }

    res.json(parsedCaravans);
});

// Get single caravan
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const caravan = await prisma.caravan.findUnique({
        where: { id },
        include: {
            bookings: {
                include: {
                    review: {
                        include: {
                            reviewer: {
                                select: { name: true, avatar: true }
                            }
                        }
                    }
                }
            },
            host: {
                select: { name: true, avatar: true, trustScore: true }
            }
        }
    });

    if (!caravan) return res.status(404).json({ error: 'Caravan not found' });

    const reviews = caravan.bookings.map((b: any) => b.review).filter((r: any) => r !== null);
    const averageRating = reviews.length > 0
        ? reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length
        : 0;

    const { bookings, ...caravanData } = caravan;

    res.json({
        ...caravanData,
        images: safeParse(caravan.images),
        amenities: safeParse(caravan.amenities),
        reviews,
        averageRating,
        reviewCount: reviews.length,
        bookings: bookings.map(b => ({ startDate: b.startDate, endDate: b.endDate }))
    });
});

// Create caravan (Host only)
router.post('/', authenticateToken, upload.array('images', 10), async (req: AuthRequest, res) => {
    const { title, description, location, pricePerDay, capacity, amenities } = req.body;

    if (req.user?.role !== 'HOST') {
        return res.status(403).json({ error: 'Only hosts can create caravans' });
    }

    try {
        const files = req.files as Express.Multer.File[];
        const imageUrls = files ? files.map(file => `/uploads/${file.filename}`) : [];

        const caravan = await prisma.caravan.create({
            data: {
                hostId: req.user.id,
                title,
                description,
                location,
                pricePerDay: parseFloat(pricePerDay),
                capacity: parseInt(capacity),
                images: JSON.stringify(imageUrls),
                amenities: amenities, // Already JSON string from frontend or needs parsing? 
                // Frontend sends FormData, so amenities will be a string. If it's a JSON string, we can store it directly.
                // But wait, schema expects String (JSON). 
                // If frontend sends array, FormData converts to multiple entries or comma separated?
                // Let's assume frontend sends JSON stringified array.
            },
        });
        res.json(caravan);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create caravan' });
    }
});

// Update caravan (Host only)
router.put('/:id', authenticateToken, upload.array('images', 10), async (req: AuthRequest, res) => {
    const { id } = req.params;
    const { title, description, location, pricePerDay, capacity, amenities, existingImages } = req.body;
    const userId = req.user!.id;

    try {
        const caravan = await prisma.caravan.findUnique({ where: { id } });
        if (!caravan) return res.status(404).json({ error: 'Caravan not found' });

        if (caravan.hostId !== userId) {
            return res.status(403).json({ error: 'Not authorized to update this caravan' });
        }

        const files = req.files as Express.Multer.File[];
        const newImageUrls = files ? files.map(file => `/uploads/${file.filename}`) : [];

        // Combine existing images (that weren't deleted) with new images
        // existingImages might be a string or array depending on how frontend sends it
        let currentImages: string[] = [];
        if (existingImages) {
            currentImages = Array.isArray(existingImages) ? existingImages : [existingImages];
        }

        const finalImages = [...currentImages, ...newImageUrls];

        const updatedCaravan = await prisma.caravan.update({
            where: { id },
            data: {
                title,
                description,
                location,
                pricePerDay: parseFloat(pricePerDay),
                capacity: parseInt(capacity),
                images: JSON.stringify(finalImages),
                amenities: amenities,
            },
        });
        res.json(updatedCaravan);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update caravan' });
    }
});

// Delete caravan (Host only)
router.delete('/:id', authenticateToken, async (req: AuthRequest, res) => {
    const { id } = req.params;
    const userId = req.user!.id;

    try {
        const caravan = await prisma.caravan.findUnique({ where: { id } });
        if (!caravan) return res.status(404).json({ error: 'Caravan not found' });

        if (caravan.hostId !== userId) {
            return res.status(403).json({ error: 'Not authorized to delete this caravan' });
        }

        await prisma.caravan.delete({ where: { id } });
        res.json({ message: 'Caravan deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete caravan' });
    }
});

export default router;
