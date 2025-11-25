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
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create booking
router.post('/', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { caravanId, startDate, endDate, totalPrice } = req.body;
    try {
        const booking = yield prisma.booking.create({
            data: {
                caravanId,
                guestId: req.user.id,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                totalPrice,
            },
        });
        res.json(booking);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create booking' });
    }
}));
// Get my bookings
router.get('/my', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.id;
    const role = req.user.role;
    try {
        let bookings;
        if (role === 'GUEST') {
            bookings = yield prisma.booking.findMany({
                where: { guestId: userId },
                include: { caravan: true },
            });
        }
        else {
            bookings = yield prisma.booking.findMany({
                where: { caravan: { hostId: userId } },
                include: { caravan: true },
            });
        }
        // Parse caravan images/amenities if included
        const parsedBookings = bookings.map((b) => (Object.assign(Object.assign({}, b), { caravan: b.caravan ? Object.assign(Object.assign({}, b.caravan), { images: JSON.parse(b.caravan.images), amenities: JSON.parse(b.caravan.amenities) }) : null })));
        res.json(parsedBookings);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
}));
exports.default = router;
