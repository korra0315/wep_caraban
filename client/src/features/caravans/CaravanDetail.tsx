import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/mockApi';
import type { Caravan } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import ImageModal from '../../components/ImageModal';
import { MapPin, Users } from 'lucide-react';
import { differenceInDays, format, areIntervalsOverlapping } from 'date-fns';

export default function CaravanDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [caravan, setCaravan] = useState<Caravan | null>(null);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isBooking, setIsBooking] = useState(false);
    const [dateError, setDateError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        if (id) {
            api.getCaravan(id).then((c) => setCaravan(c || null));
        }
    }, [id]);

    useEffect(() => {
        if (startDate && endDate && caravan?.bookings) {
            const start = new Date(startDate);
            const end = new Date(endDate);

            const hasOverlap = caravan.bookings.some(booking =>
                areIntervalsOverlapping(
                    { start, end },
                    { start: new Date(booking.startDate), end: new Date(booking.endDate) }
                )
            );

            if (hasOverlap) {
                setDateError('이미 예약된 날짜가 포함되어 있습니다.');
            } else {
                setDateError('');
            }
        }
    }, [startDate, endDate, caravan]);

    if (!caravan) return <div>로딩 중...</div>;

    const days = startDate && endDate ? differenceInDays(new Date(endDate), new Date(startDate)) : 0;
    const totalPrice = days * caravan.pricePerDay;

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (dateError) {
            alert('예약할 수 없는 날짜입니다.');
            return;
        }

        setIsBooking(true);

        try {
            // 1. Check Identity Verification
            if (!user.isVerified) {
                alert('본인인증이 필요한 서비스입니다. 마이페이지에서 인증을 완료해주세요.');
                setIsBooking(false);
                return;
            }

            // 2. Payment
            const { IMP } = window as any;
            IMP.init('imp19424728'); // PortOne Official Test Account

            IMP.request_pay({
                pg: 'html5_inicis',
                pay_method: 'card',
                merchant_uid: `mid_${new Date().getTime()}`,
                name: caravan.title,
                amount: totalPrice,
                buyer_email: user.email,
                buyer_name: user.name,
                buyer_tel: user.phone || '010-0000-0000',
            }, async (rsp: any) => {
                if (rsp.success) {
                    try {
                        await api.createBooking({
                            caravanId: caravan.id,
                            guestId: user.id,
                            startDate,
                            endDate,
                            totalPrice,
                            impUid: rsp.imp_uid,
                        });
                        alert('결제가 완료되었습니다! 예약이 확정되었습니다.');
                        navigate('/trips');
                    } catch (err: any) {
                        alert(err.message);
                    }
                } else {
                    alert(`결제에 실패했습니다. 에러 내용: ${rsp.error_msg}`);
                }
                setIsBooking(false);
            });

        } catch (err: any) {
            alert(err.message);
            setIsBooking(false);
        }
    };

    const openModal = (index: number) => {
        setCurrentImageIndex(index);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Images */}
                {/* Photo Grid */}
                <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[400px] mb-8 rounded-xl overflow-hidden">
                    <div
                        className="col-span-2 row-span-2 relative group cursor-pointer"
                        onClick={() => openModal(0)}
                    >
                        <img
                            src={caravan.images[0]}
                            alt={caravan.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {caravan.images.slice(1, 5).map((img, idx) => (
                        <div
                            key={idx}
                            className="relative group cursor-pointer"
                            onClick={() => openModal(idx + 1)}
                        >
                            <img
                                src={img}
                                alt={`${caravan.title} ${idx + 2}`}
                                className="w-full h-full object-cover"
                            />
                            {idx === 3 && caravan.images.length > 5 && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl">
                                    +{caravan.images.length - 5}
                                </div>
                            )}
                        </div>
                    ))}
                    {/* Fill remaining slots if less than 5 images */}
                    {Array.from({ length: Math.max(0, 4 - (caravan.images.length - 1)) }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="bg-gray-100"></div>
                    ))}
                </div>

                <ImageModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    images={caravan.images}
                    initialIndex={currentImageIndex}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{caravan.title}</h1>
                            <div className="flex items-center text-gray-500 mb-4">
                                <MapPin className="h-5 w-5 mr-1" />
                                {caravan.location}
                                <span className="mx-2">•</span>
                                <Users className="h-5 w-5 mr-1" />
                                {caravan.capacity}명
                                <span className="mx-2">•</span>
                                <button
                                    onClick={() => document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' })}
                                    className="flex items-center hover:underline cursor-pointer"
                                >
                                    <svg className="w-4 h-4 text-yellow-500 fill-current mr-1" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                    <span className="font-semibold text-gray-900">
                                        {caravan.averageRating ? caravan.averageRating.toFixed(1) : 'New'}
                                    </span>
                                    <span className="ml-1 text-gray-500">
                                        ({caravan.reviewCount || 0}개 후기)
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-8">
                            <h2 className="text-xl font-semibold mb-4">숙소 소개</h2>
                            <p className="text-gray-600 leading-relaxed">{caravan.description}</p>
                        </div>

                        <div className="border-t border-gray-200 pt-8 mt-8">
                            <h2 className="text-2xl font-bold mb-4">편의시설</h2>
                            <div className="grid grid-cols-2 gap-4">
                                {caravan.amenities.map((amenity, index) => (
                                    <div key={index} className="flex items-center text-gray-600">
                                        <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                                        {amenity}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Reviews Section */}
                        <div id="reviews-section" className="border-t border-gray-200 pt-8 mt-8">
                            <h2 className="text-2xl font-bold mb-6 flex items-center">
                                <svg className="w-6 h-6 text-yellow-500 fill-current mr-2" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                {caravan.averageRating ? caravan.averageRating.toFixed(1) : 'New'}
                                <span className="mx-2 text-gray-400">•</span>
                                {caravan.reviewCount || 0}개 후기
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {caravan.reviews && caravan.reviews.length > 0 ? (
                                    caravan.reviews.map((review) => (
                                        <div key={review.id} className="bg-gray-50 p-4 rounded-xl">
                                            <div className="flex items-center mb-3">
                                                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold mr-3">
                                                    {review.reviewerName ? review.reviewerName[0].toUpperCase() : 'G'}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{review.reviewerName || '게스트'}</p>
                                                    <p className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <p className="text-gray-700">{review.comment}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500">아직 후기가 없습니다.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Booking Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                            <div className="flex justify-between items-end mb-6">
                                <div>
                                    <span className="text-2xl font-bold text-gray-900">₩{caravan.pricePerDay.toLocaleString()}</span>
                                    <span className="text-gray-500"> / 박</span>
                                </div>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">체크인</label>
                                        <input
                                            type="date"
                                            className={`w-full p-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${dateError ? 'border-red-500' : 'border-gray-300'}`}
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            min={format(new Date(), 'yyyy-MM-dd')}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">체크아웃</label>
                                        <input
                                            type="date"
                                            className={`w-full p-2 border rounded-lg focus:ring-primary-500 focus:border-primary-500 ${dateError ? 'border-red-500' : 'border-gray-300'}`}
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            min={startDate || format(new Date(), 'yyyy-MM-dd')}
                                        />
                                    </div>
                                </div>
                                {dateError && (
                                    <p className="text-red-500 text-sm">{dateError}</p>
                                )}
                            </div>

                            {days > 0 && (
                                <div className="space-y-4 mb-6 border-t border-gray-100 pt-4">
                                    <div className="flex justify-between text-gray-600">
                                        <span>₩{caravan.pricePerDay.toLocaleString()} x {days}박</span>
                                        <span>₩{(caravan.pricePerDay * days).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg border-t border-gray-100 pt-4">
                                        <span>총 합계</span>
                                        <span>₩{totalPrice.toLocaleString()}</span>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleBooking}
                                disabled={!startDate || !endDate || isBooking || user?.role === 'HOST' || !!dateError}
                                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isBooking ? '결제 처리 중...' : user?.role === 'HOST' ? '호스트는 예약할 수 없습니다' : '예약하기'}
                            </button>

                            <p className="text-center text-xs text-gray-500 mt-4">
                                아직 청구되지 않습니다 (모의 결제)
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
