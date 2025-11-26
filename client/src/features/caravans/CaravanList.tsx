import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../../services/mockApi';
import type { Caravan } from '../../types';
import Navbar from '../../components/Navbar';
import { MapPin, Users } from 'lucide-react';

export default function CaravanList() {
    const [searchParams] = useSearchParams();
    const [caravans, setCaravans] = useState<Caravan[]>([]);

    useEffect(() => {
        const fetchCaravans = async () => {
            const allCaravans = await api.getCaravans();
            // Simple filter simulation
            const location = searchParams.get('location')?.toLowerCase();
            const filtered = location
                ? allCaravans.filter(c => c.location.toLowerCase().includes(location))
                : allCaravans;
            setCaravans(filtered);
        };
        fetchCaravans();
    }, [searchParams]);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">
                    {caravans.length}개의 숙소
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {caravans.map((caravan) => (
                        <Link key={caravan.id} to={`/caravans/${caravan.id}`} className="group block">
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 transition-shadow hover:shadow-md">
                                <div className="relative aspect-square">
                                    <img
                                        src={caravan.images[0]}
                                        alt={caravan.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-gray-900 line-clamp-1">{caravan.title}</h3>
                                    </div>
                                    <div className="flex items-center mb-2">
                                        <svg className="w-4 h-4 text-yellow-500 fill-current" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                        <span className="ml-1 text-sm font-medium text-gray-900">
                                            {caravan.averageRating ? caravan.averageRating.toFixed(1) : 'New'}
                                        </span>
                                        <span className="ml-1 text-sm text-gray-500">
                                            ({caravan.reviewCount || 0} reviews)
                                        </span>
                                    </div>
                                    <div className="flex items-center text-gray-500 text-sm mb-4">
                                        <MapPin className="h-4 w-4 mr-1" />
                                        {caravan.location}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-500 text-sm">
                                            <Users className="h-4 w-4 mr-1" />
                                            {caravan.capacity}
                                        </div>
                                        <div className="text-right">
                                            <span className="font-bold text-gray-900">₩{caravan.pricePerDay.toLocaleString()}</span>
                                            <span className="text-gray-500 text-sm"> / 박</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
