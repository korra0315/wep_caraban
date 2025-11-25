import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import type { Booking, Caravan } from '../types';
import Navbar from '../components/Navbar';
import { Calendar, MapPin, Star } from 'lucide-react';
import { format } from 'date-fns';

interface BookingWithCaravan extends Booking {
    caravan?: Caravan;
}

export default function MyTrips() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<BookingWithCaravan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [reviewingId, setReviewingId] = useState<string | null>(null);
    const [reviewText, setReviewText] = useState('');
    const [rating, setRating] = useState(5);

    useEffect(() => {
        const fetchBookings = async () => {
            if (user) {
                const myBookings = await api.getBookings(user.id, user.role as any);
                const bookingsWithDetails = await Promise.all(
                    myBookings.map(async (booking) => {
                        const caravan = await api.getCaravan(booking.caravanId);
                        return { ...booking, caravan };
                    })
                );
                setBookings(bookingsWithDetails);
                setIsLoading(false);
            }
        };
        fetchBookings();
    }, [user]);

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-8">My Trips</h1>

                <div className="space-y-6">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 flex flex-col md:flex-row">
                            <div className="md:w-64 h-48 md:h-auto relative">
                                <img
                                    src={booking.caravan?.images[0]}
                                    alt={booking.caravan?.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-bold text-gray-900">{booking.caravan?.title}</h3>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-gray-500 mb-4">
                                        <MapPin className="h-4 w-4 mr-1" />
                                        {booking.caravan?.location}
                                    </div>
                                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                                        <div className="flex items-center">
                                            <Calendar className="h-4 w-4 mr-2" />
                                            {format(new Date(booking.startDate), 'MMM d')} - {format(new Date(booking.endDate), 'MMM d, yyyy')}
                                        </div>
                                        <div>
                                            Total: <span className="font-semibold">₩{booking.totalPrice.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                {booking.status === 'PENDING' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
                                        Waiting for host approval...
                                    </div>
                                )}

                                {booking.status === 'CONFIRMED' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => setReviewingId(booking.id)}
                                            className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
                                        >
                                            <Star className="h-4 w-4 mr-1" />
                                            Leave a Review
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {bookings.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            No trips booked yet. Time to explore!
                        </div>
                    )}
                </div>

                {/* Review Modal */}
                {reviewingId && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-xl p-6 max-w-md w-full">
                            <h3 className="text-lg font-bold mb-4">Write a Review</h3>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                                <div className="flex space-x-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            onClick={() => setRating(star)}
                                            className={`h-8 w-8 ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                                        >
                                            <Star className="h-full w-full" fill="currentColor" />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comment</label>
                                <textarea
                                    className="w-full border border-gray-300 rounded-lg p-2"
                                    rows={4}
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                    placeholder="How was your stay?"
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    onClick={() => setReviewingId(null)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        alert('Review submitted! (Mock)');
                                        setReviewingId(null);
                                    }}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                                >
                                    Submit
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
