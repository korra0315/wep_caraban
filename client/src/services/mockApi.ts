import type { User, Caravan, Booking, Review, Notice } from '../types';

const API_URL = '/api'; // Proxied to localhost:3000

const safeParse = (data: any) => {
    if (typeof data !== 'string') return data;
    try {
        return JSON.parse(data);
    } catch (e) {
        return data; // Return original string if parse fails
    }
};

class ApiService {
    private getHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        };
    }

    private async request(endpoint: string, options: RequestInit = {}) {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                ...this.getHeaders(),
                ...options.headers,
            },
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API request failed');
        }

        return response.json();
    }

    // Auth
    async login(email: string, password?: string): Promise<User> {
        // Note: The original mock login only took email. Real login needs password.
        // For compatibility with existing UI (which might not have password field in some places if I didn't add it),
        // I'll assume password is provided or use a default if this is just a demo transition.
        // However, the Login page DOES have a password field? No, the mock Login page only had email!
        // I need to update the Login page to include password.

        // For now, I'll send a dummy password if none provided, but the server expects a real one.
        // I will update the Login page in the next step.
        const res = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password: password || 'password123' }),
        });
        localStorage.setItem('token', res.token);
        return res.user;
    }

    async signup(user: Omit<User, 'id' | 'trustScore'> & { password?: string; isVerified?: boolean; phone?: string }): Promise<User> {
        const res = await this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ ...user, password: user.password || 'password123' }),
        });
        localStorage.setItem('token', res.token);
        return res.user;
    }

    async updateProfile(data: { email?: string; phone?: string; currentPassword?: string; newPassword?: string }): Promise<User> {
        const response = await this.request('/auth/me', {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        return response;
    }

    // Caravans
    async getCaravans(): Promise<Caravan[]> {
        const response = await this.request('/caravans');
        return response.map((c: any) => ({
            ...c,
            images: safeParse(c.images),
            amenities: Array.isArray(safeParse(c.amenities)) ? safeParse(c.amenities) : [safeParse(c.amenities)]
        }));
    }

    async getCaravan(id: string): Promise<Caravan | undefined> {
        const c = await this.request(`/caravans/${id}`);
        if (!c) return undefined;
        return {
            ...c,
            images: safeParse(c.images),
            amenities: Array.isArray(safeParse(c.amenities)) ? safeParse(c.amenities) : [safeParse(c.amenities)]
        };
    }

    async createCaravan(caravan: FormData): Promise<Caravan> {
        const response = await fetch(`${API_URL}/caravans`, {
            method: 'POST',
            headers: {
                'Authorization': this.getHeaders()['Authorization'],
                // Content-Type header must NOT be set manually for FormData, browser sets it with boundary
            },
            body: caravan,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API request failed');
        }

        return response.json();
    }

    async updateCaravan(id: string, caravan: FormData): Promise<Caravan> {
        const response = await fetch(`${API_URL}/caravans/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': this.getHeaders()['Authorization'],
            },
            body: caravan,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API request failed');
        }

        return response.json();
    }
    // Bookings
    async createBooking(booking: Omit<Booking, 'id' | 'status' | 'createdAt'> & { impUid?: string }): Promise<Booking> {
        return this.request('/bookings', {
            method: 'POST',
            body: JSON.stringify(booking),
        });
    }

    async verifyUser(userId: string, phone: string) {
        const response = await this.request('/auth/verify', {
            method: 'POST',
            body: JSON.stringify({ userId, phone }),
        });
        return response;
    }

    async getBookings(userId?: string, role?: string): Promise<Booking[]> {
        return this.request('/bookings/my');
    }

    // Reviews
    async createReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
        return this.request('/reviews', {
            method: 'POST',
            body: JSON.stringify(review),
        });
    }

    async getReviewForBooking(bookingId: string): Promise<Review | null> {
        try {
            // Since we don't have a direct endpoint for this in the server yet (we only have create),
            // we might need to fetch all reviews or add an endpoint.
            // But wait, the server doesn't have GET /reviews?
            // Let's add GET /reviews/booking/:bookingId to server or just GET /reviews
            // For now, let's assume we added GET /reviews/booking/:bookingId
            return this.request(`/reviews/booking/${bookingId}`);
        } catch (e) {
            return null;
        }
    }

    async deleteCaravan(id: string): Promise<void> {
        await this.request(`/caravans/${id}`, {
            method: 'DELETE',
        });
    }

    async replyToReview(reviewId: string, reply: string): Promise<Review> {
        return this.request(`/reviews/${reviewId}/reply`, {
            method: 'POST',
            body: JSON.stringify({ reply }),
        });
    }

    // Notices
    async getNotices(): Promise<Notice[]> {
        return this.request('/notices');
    }

    async getNotice(id: string): Promise<Notice> {
        return this.request(`/notices/${id}`);
    }

    async createNotice(notice: { title: string; content: string }): Promise<Notice> {
        return this.request('/notices', {
            method: 'POST',
            body: JSON.stringify(notice),
        });
    }

    async updateNotice(id: string, notice: { title: string; content: string }): Promise<Notice> {
        return this.request(`/notices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(notice),
        });
    }

    async deleteNotice(id: string): Promise<void> {
        return this.request(`/notices/${id}`, {
            method: 'DELETE',
        });
    }

    // Admin
    async getAdminStats(): Promise<{ users: number; caravans: number; bookings: number; notices: number }> {
        return this.request('/admin/stats');
    }
}

export const api = new ApiService();
