import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockApi';
import type { Booking, Caravan, Review } from '../../types';
import Navbar from '../../components/Navbar';
import { Calendar, MapPin, Star, MessageSquare } from 'lucide-react';
import { format, addDays, isBefore } from 'date-fns';

interface BookingWithCaravan extends Booking {
    caravan?: Caravan;
    review?: Review;
}

export default function MyTrips() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<BookingWithCaravan[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [reviewingId, setReviewingId] = useState<string | null>(null);
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState('');

    useEffect(() => {
        if (!user) return;
        const fetchBookings = async () => {
            try {
                const myBookings = await api.getBookings(user.id, user.role as any);
                // Backend already returns caravan details with bookings
                setBookings(myBookings as BookingWithCaravan[]);
            } catch (error) {
                console.error('Failed to fetch bookings:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBookings();
    }, [user]);

    const handleSubmitReview = async () => {
        if (!reviewingId || !user) return;

        try {
            await api.createReview({
                bookingId: reviewingId,
                rating,
                comment: reviewText
            });
            alert('리뷰가 등록되었습니다!');
            setReviewingId(null);
            setReviewText('');
            setRating(5);

            // Refresh bookings
            // For now, just reload the page or re-fetch
            window.location.reload();
        } catch (err: any) {
            alert(err.message || '리뷰 등록에 실패했습니다');
        }
    };

    if (isLoading) return <div>로딩 중...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">내 여행</h1>

                <div className="space-y-6">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                            <div className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            <Link to={`/caravans/${booking.caravanId}`} className="hover:text-primary-600 hover:underline">
                                                {booking.caravan?.title || '알 수 없는 카라반'}
                                            </Link>
                                        </h3>
                                        <div className="flex items-center text-gray-500 mt-1">
                                            <MapPin className="h-4 w-4 mr-1" />
                                            {booking.caravan?.location}
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="mt-4 flex items-center text-sm text-gray-600">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    {format(new Date(booking.startDate), 'MMM d, yyyy')} - {format(new Date(booking.endDate), 'MMM d, yyyy')}
                                </div>

                                <div className="mt-2 text-sm font-medium text-gray-900">
                                    총 합계: ₩{booking.totalPrice.toLocaleString()}
                                </div>

                                {booking.status === 'CONFIRMED' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        {booking.review ? (
                                            <div className="bg-gray-50 p-3 rounded-lg">
                                                <p className="text-sm font-medium text-gray-700 mb-1">내 리뷰:</p>
                                                <div className="flex items-center mb-2">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <Star
                                                            key={star}
                                                            className={`h-4 w-4 ${star <= booking.review!.rating ? 'text-yellow-500' : 'text-gray-300'}`}
                                                            fill="currentColor"
                                                        />
                                                    ))}
                                                    <span className="ml-2 text-sm text-gray-600">{booking.review.rating}/5</span>
                                                </div>
                                                <p className="text-sm text-gray-800">{booking.review.comment}</p>
                                                {booking.review.reply && (
                                                    <div className="mt-3 p-2 bg-white rounded-md border border-gray-100">
                                                        <div className="flex items-center text-primary-600 text-sm font-medium mb-1">
                                                            <MessageSquare className="h-4 w-4 mr-1" /> 호스트 답글:
                                                        </div>
                                                        <p className="text-sm text-gray-700">{booking.review.reply}</p>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <>
                                                {isBefore(new Date(), addDays(new Date(booking.endDate), 7)) ? (
                                                    <button
                                                        onClick={() => setReviewingId(booking.id)}
                                                        className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
                                                    >
                                                        <Star className="h-4 w-4 mr-1" />
                                                        리뷰 남기기
                                                    </button>
                                                ) : (
                                                    <p className="text-sm text-gray-500">리뷰 기간 만료</p>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {reviewingId && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">리뷰 작성</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">평점</label>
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
                            <label className="block text-sm font-medium text-gray-700 mb-1">내용</label>
                            <textarea
                                className="w-full border border-gray-300 rounded-lg p-2"
                                rows={4}
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                placeholder="숙소는 어떠셨나요?"
                            />
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setReviewingId(null)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSubmitReview}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                            >
                                등록
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
