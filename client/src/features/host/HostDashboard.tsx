import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockApi';
import type { Caravan, Review } from '../../types';
import { Plus, Star, MessageSquare } from 'lucide-react';
import Navbar from '../../components/Navbar';

export default function HostDashboard() {
    const { user } = useAuth();
    const [caravans, setCaravans] = useState<Caravan[]>([]);
    const [reviews, setReviews] = useState<Record<string, Review[]>>({});
    const [replyingTo, setReplyingTo] = useState<string | null>(null);
    const [replyText, setReplyText] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) {
                setIsLoading(false);
                return;
            }
            try {
                const data = await api.getCaravans();
                const myCaravans = data.filter(c => c.hostId === user.id);
                setCaravans(myCaravans);

                // Use reviews already included in bookings
                const bookings = await api.getBookings(user.id, 'HOST');
                const reviewsMap: Record<string, Review[]> = {};

                for (const booking of bookings) {
                    // @ts-ignore - Booking type in frontend doesn't have review yet but backend sends it
                    const review = booking.review;
                    if (review) {
                        if (!reviewsMap[booking.caravanId]) {
                            reviewsMap[booking.caravanId] = [];
                        }
                        reviewsMap[booking.caravanId].push(review);
                    }
                }
                setReviews(reviewsMap);
                setIsLoading(false);

            } catch (error) {
                console.error('Failed to fetch data:', error);
                setIsLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (isLoading) return <div>로딩 중...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">호스트 대시보드</h1>
                    <Link
                        to="/host/caravans/new"
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="h-5 w-5 mr-1" />
                        카라반 추가
                    </Link>
                </div>

                <div className="grid gap-6">
                    {caravans.map((caravan) => (
                        <div key={caravan.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                            <div className="h-48 w-full relative">
                                <div className="relative h-full w-full group">
                                    <img
                                        src={caravan.images[0] || 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=800'}
                                        alt={caravan.title}
                                        className="w-full h-full object-cover"
                                    />
                                    {/* Simple Carousel Overlay on Hover */}
                                    {caravan.images.length > 1 && (
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-white font-medium">
                                                +{caravan.images.length - 1}장 더 보기
                                            </span>
                                        </div>
                                    )}

                                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${caravan.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {caravan.status}
                                    </div>

                                    <Link
                                        to={`/host/caravans/${caravan.id}/edit`}
                                        className="absolute top-4 left-12 p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors z-10"
                                        title="카라반 수정"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </Link>
                                    <button
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            if (confirm('정말로 이 카라반을 삭제하시겠습니까?')) {
                                                try {
                                                    await api.deleteCaravan(caravan.id);
                                                    setCaravans(caravans.filter(c => c.id !== caravan.id));
                                                } catch (err) {
                                                    alert('카라반 삭제에 실패했습니다');
                                                }
                                            }
                                        }}
                                        className="absolute top-4 left-4 p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors z-10"
                                        title="카라반 삭제"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{caravan.title}</h3>
                                        <p className="text-gray-600 mb-4">{caravan.location}</p>
                                        <div className="flex items-center text-gray-500">
                                            <span className="font-semibold text-primary-600 text-lg mr-1">
                                                ₩{caravan.pricePerDay.toLocaleString()}
                                            </span>
                                            / 박
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${caravan.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {caravan.status}
                                    </span>
                                </div>

                                {/* Reviews Section */}
                                <div className="mt-6 border-t border-gray-100 pt-4">
                                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                                        <Star className="h-4 w-4 mr-1 text-yellow-500" />
                                        리뷰 ({reviews[caravan.id]?.length || 0})
                                    </h4>
                                    <div className="space-y-4">
                                        {reviews[caravan.id]?.map((review) => (
                                            <div key={review.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex items-center mb-1">
                                                        <span className="font-medium text-gray-900 mr-2">게스트</span>
                                                        <div className="flex">
                                                            {[...Array(review.rating)].map((_, i) => (
                                                                <Star key={i} className="h-3 w-3 text-yellow-500" fill="currentColor" />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-gray-700 mb-2">{review.comment}</p>

                                                {review.reply ? (
                                                    <div className="ml-4 mt-2 p-2 bg-white border border-gray-200 rounded">
                                                        <div className="flex items-center text-primary-600 text-xs font-medium mb-1">
                                                            <MessageSquare className="h-3 w-3 mr-1" /> 내 답글:
                                                        </div>
                                                        <p className="text-gray-600">{review.reply}</p>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        {replyingTo === review.id ? (
                                                            <div className="mt-2">
                                                                <textarea
                                                                    className="w-full border border-gray-300 rounded p-2 text-sm mb-2"
                                                                    rows={2}
                                                                    placeholder="답글 작성..."
                                                                    value={replyText}
                                                                    onChange={(e) => setReplyText(e.target.value)}
                                                                />
                                                                <div className="flex justify-end space-x-2">
                                                                    <button
                                                                        onClick={() => setReplyingTo(null)}
                                                                        className="text-xs text-gray-500 hover:text-gray-700"
                                                                    >
                                                                        취소
                                                                    </button>
                                                                    <button
                                                                        onClick={async () => {
                                                                            try {
                                                                                await api.replyToReview(review.id, replyText);
                                                                                alert('답글이 등록되었습니다!');
                                                                                setReplyingTo(null);
                                                                                setReplyText('');
                                                                                window.location.reload();
                                                                            } catch (e) {
                                                                                alert('답글 등록에 실패했습니다');
                                                                            }
                                                                        }}
                                                                        className="text-xs bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
                                                                    >
                                                                        등록
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => {
                                                                    setReplyingTo(review.id);
                                                                    setReplyText('');
                                                                }}
                                                                className="text-xs text-primary-600 hover:text-primary-700 font-medium mt-1"
                                                            >
                                                                답글 달기
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
