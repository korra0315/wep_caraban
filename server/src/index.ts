import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { prisma } from './db';
import authRoutes from './features/auth/auth.routes';
import caravanRoutes from './features/caravans/caravans.routes';
import bookingRoutes from './features/bookings/bookings.routes';
import reviewRoutes from './features/reviews/reviews.routes';
import noticeRoutes from './features/notices/notices.routes';
import adminRoutes from './features/admin/admin.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/caravans', caravanRoutes);
app.use('/bookings', bookingRoutes);
app.use('/reviews', reviewRoutes);
app.use('/notices', noticeRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
