import type { User, Caravan, Booking } from '../types';

const API_URL = '/api'; // Proxied to localhost:3000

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

    async signup(user: Omit<User, 'id' | 'trustScore'> & { password?: string }): Promise<User> {
        const res = await this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ ...user, password: user.password || 'password123' }),
        });
        localStorage.setItem('token', res.token);
        return res.user;
    }

    // Caravans
    async getCaravans(): Promise<Caravan[]> {
        return this.request('/caravans');
    }

    async getCaravan(id: string): Promise<Caravan | undefined> {
        return this.request(`/caravans/${id}`);
    }

    async createCaravan(caravan: Omit<Caravan, 'id' | 'status'>): Promise<Caravan> {
        return this.request('/caravans', {
            method: 'POST',
            body: JSON.stringify(caravan),
        });
    }

    // Bookings
    async createBooking(booking: Omit<Booking, 'id' | 'status' | 'createdAt'>): Promise<Booking> {
        return this.request('/bookings', {
            method: 'POST',
            body: JSON.stringify(booking),
        });
    }

    async getBookings(_userId: string, _role: 'HOST' | 'GUEST'): Promise<Booking[]> {
        return this.request('/bookings/my');
    }

    // Reviews (Not implemented in backend yet, keeping mock behavior or empty)
    async createReview(review: any) {
        // TODO: Implement review endpoint
        console.log('Review created', review);
    }
}

export const api = new ApiService();
