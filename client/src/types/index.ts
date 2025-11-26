export type UserRole = 'HOST' | 'GUEST' | 'ADMIN';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    trustScore: number;
    avatar?: string;
    isVerified?: boolean;
    phone?: string;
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
    averageRating?: number;
    reviewCount?: number;
    reviews?: Review[];
    bookings?: { startDate: string; endDate: string }[];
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
    reply?: string;
    replyCreatedAt?: string;
    createdAt: string;
    reviewerName?: string;
}

export interface Notice {
    id: string;
    title: string;
    content: string;
    createdAt: string;
}
