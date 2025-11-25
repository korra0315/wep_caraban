import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/mockApi';
import type { Caravan } from '../types';
import Navbar from '../components/Navbar';
import { MapPin, Users, Star } from 'lucide-react';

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
                    {caravans.length} stays found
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
                                    <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 rounded-md text-xs font-semibold flex items-center">
                                        <Star className="h-3 w-3 text-yellow-500 mr-1" fill="currentColor" />
                                        4.8
                                    </div>
                                </div>
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-gray-900 line-clamp-1">{caravan.title}</h3>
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
                                            <span className="text-gray-500 text-sm"> / night</span>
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
