import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import type { Caravan } from '../types';
import { Plus, MapPin, DollarSign, Users } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function HostDashboard() {
    const { user } = useAuth();
    const [caravans, setCaravans] = useState<Caravan[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCaravans = async () => {
            if (user) {
                const allCaravans = await api.getCaravans();
                setCaravans(allCaravans.filter(c => c.hostId === user.id));
                setIsLoading(false);
            }
        };
        fetchCaravans();
    }, [user]);

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">My Caravans</h1>
                    <Link
                        to="/host/caravans/new"
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Add Caravan
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {caravans.map((caravan) => (
                        <div key={caravan.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                            <div className="relative h-48">
                                <img
                                    src={caravan.images[0]}
                                    alt={caravan.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 rounded-md text-xs font-semibold">
                                    {caravan.status}
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{caravan.title}</h3>
                                <div className="flex items-center text-gray-500 text-sm mb-2">
                                    <MapPin className="h-4 w-4 mr-1" />
                                    {caravan.location}
                                </div>
                                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                                    <div className="flex items-center text-gray-700 font-medium">
                                        <DollarSign className="h-4 w-4" />
                                        {caravan.pricePerDay.toLocaleString()} / night
                                    </div>
                                    <div className="flex items-center text-gray-500 text-sm">
                                        <Users className="h-4 w-4 mr-1" />
                                        {caravan.capacity} guests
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
