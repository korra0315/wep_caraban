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
const date_fns_1 = require("date-fns");
const router = (0, express_1.Router)();
const prisma = new client_1.PrismaClient();
// Create review
router.post('/', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { bookingId, rating, comment } = req.body;
    const userId = req.user.id;
    try {
        const booking = yield prisma.booking.findUnique({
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
        const reviewDeadline = (0, date_fns_1.addDays)(new Date(booking.endDate), 7);
        if ((0, date_fns_1.isAfter)(new Date(), reviewDeadline)) {
            return res.status(400).json({ error: 'Review period has expired (7 days after trip)' });
        }
        const review = yield prisma.review.create({
            data: {
                bookingId,
                reviewerId: userId,
                targetId: booking.caravan.hostId,
                rating,
                comment,
            },
        });
        res.json(review);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create review' });
    }
}));
// Reply to review (Host only)
router.post('/:id/reply', auth_1.authenticateToken, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { reply } = req.body;
    const userId = req.user.id;
    try {
        const review = yield prisma.review.findUnique({
            where: { id },
            include: { target: true } // target is the host
        });
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        if (review.targetId !== userId) {
            return res.status(403).json({ error: 'Only the host can reply to this review' });
        }
        const updatedReview = yield prisma.review.update({
            where: { id },
            data: {
                reply,
                replyCreatedAt: new Date(),
            },
        });
        res.json(updatedReview);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to reply to review' });
    }
}));
exports.default = router;
