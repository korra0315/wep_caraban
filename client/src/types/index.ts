export type UserRole = 'HOST' | 'GUEST';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    trustScore: number;
    avatar?: string;
}

export interface Caravan {
    id: string;
    hostId: string;
    title: string;
    description: string;
    location: string;
    pricePerDay: number;
    capacity: number;
    status: 'AVAILABLE' | 'BOOKED' | 'MAINTENANCE';
    images: string[];
    amenities: string[];
}

export interface Booking {
    id: string;
    caravanId: string;
    guestId: string;
    startDate: string;
    endDate: string;
    totalPrice: number;
    status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED';
    createdAt: string;
}

export interface Review {
    id: string;
    bookingId: string;
    reviewerId: string;
    targetId: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewerName: string;
}
