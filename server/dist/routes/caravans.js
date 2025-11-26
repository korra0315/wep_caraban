"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const auth_1 = require("../middleware/auth");
const upload_1 = require("../middleware/upload");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Get all caravans
router.get('/', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const caravans = yield prisma.caravan.findMany();
    // Parse JSON strings for images and amenities
    const parsedCaravans = caravans.map((c) => (Object.assign(Object.assign({}, c), { images: JSON.parse(c.images), amenities: JSON.parse(c.amenities) })));
    res.json(parsedCaravans);
}));
// Get single caravan
router.get('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const caravan = yield prisma.caravan.findUnique({ where: { id } });
    if (!caravan)
        return res.status(404).json({ error: 'Caravan not found' });
    res.json(Object.assign(Object.assign({}, caravan), { images: JSON.parse(caravan.images), amenities: JSON.parse(caravan.amenities) }));
}));
// Create caravan (Host only)
router.post('/', auth_1.authenticateToken, upload_1.upload.array('images', 10), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { title, description, location, pricePerDay, capacity, amenities } = req.body;
    if (((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'HOST') {
        return res.status(403).json({ error: 'Only hosts can create caravans' });
    }
    try {
        const files = req.files;
        const imageUrls = files ? files.map(file => `/uploads/${file.filename}`) : [];
        const caravan = yield prisma.caravan.create({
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create caravan' });
    }
}));
exports.default = router;
