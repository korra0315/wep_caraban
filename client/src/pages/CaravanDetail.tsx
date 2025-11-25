import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockApi';
import type { Caravan } from '../types';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { MapPin, Users, Star, CheckCircle } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';

export default function CaravanDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [caravan, setCaravan] = useState<Caravan | null>(null);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        if (id) {
            api.getCaravan(id).then((c) => setCaravan(c || null));
        }
    }, [id]);

    if (!caravan) return <div>Loading...</div>;

    const days = startDate && endDate ? differenceInDays(new Date(endDate), new Date(startDate)) : 0;
    const totalPrice = days * caravan.pricePerDay;

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setIsBooking(true);
        try {
            // Payment Simulation
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate payment processing

            await api.createBooking({
                caravanId: caravan.id,
                guestId: user.id,
                startDate,
                endDate,
                totalPrice,
            });
            alert('Payment Successful! Booking Confirmed.');
            navigate('/trips');
        } catch (err: any) {
            alert(err.message);
        } finally {
            setIsBooking(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Images */}
                <div className="rounded-xl overflow-hidden h-[400px] mb-8 relative group">
                    <img
                        src={caravan.images[0]}
                        alt={caravan.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{caravan.title}</h1>
                            <div className="flex items-center text-gray-500">
                                <MapPin className="h-5 w-5 mr-1" />
                                {caravan.location}
                                <span className="mx-2">•</span>
                                <Users className="h-5 w-5 mr-1" />
                                {caravan.capacity} guests
                                <span className="mx-2">•</span>
                                <Star className="h-5 w-5 text-yellow-500 mr-1" fill="currentColor" />
                                4.8 (24 reviews)
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-8">
                            <h2 className="text-xl font-semibold mb-4">About this place</h2>
                            <p className="text-gray-600 leading-relaxed">{caravan.description}</p>
                        </div>

                        <div className="border-t border-gray-100 pt-8">
                            <h2 className="text-xl font-semibold mb-4">What this place offers</h2>
                            <div className="grid grid-cols-2 gap-4">
                                {caravan.amenities.map((amenity, idx) => (
                                    <div key={idx} className="flex items-center text-gray-600">
                                        <CheckCircle className="h-5 w-5 mr-3 text-primary-600" />
                                        {amenity}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Booking Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                            <div className="flex justify-between items-end mb-6">
                                <div>
                                    <span className="text-2xl font-bold text-gray-900">₩{caravan.pricePerDay.toLocaleString()}</span>
                                    <span className="text-gray-500"> / night</span>
                                </div>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">CHECK-IN</label>
                                        <input
                                            type="date"
                                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            min={format(new Date(), 'yyyy-MM-dd')}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">CHECKOUT</label>
                                        <input
                                            type="date"
                                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            min={startDate || format(new Date(), 'yyyy-MM-dd')}
                                        />
                                    </div>
                                </div>
                            </div>

                            {days > 0 && (
                                <div className="space-y-4 mb-6 border-t border-gray-100 pt-4">
                                    <div className="flex justify-between text-gray-600">
                                        <span>₩{caravan.pricePerDay.toLocaleString()} x {days} nights</span>
                                        <span>₩{(caravan.pricePerDay * days).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg border-t border-gray-100 pt-4">
                                        <span>Total</span>
                                        <span>₩{totalPrice.toLocaleString()}</span>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleBooking}
                                disabled={!startDate || !endDate || isBooking}
                                className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isBooking ? 'Processing Payment...' : 'Reserve'}
                            </button>

                            <p className="text-center text-xs text-gray-500 mt-4">
                                You won't be charged yet (Mock Payment)
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
