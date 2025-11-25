import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Search, Calendar, MapPin } from 'lucide-react';

export default function Home() {
    const navigate = useNavigate();
    const [location, setLocation] = useState('');
    const [dates, setDates] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(`/caravans?location=${location}&dates=${dates}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            {/* Hero Section */}
            <div className="relative bg-primary-900 h-[500px]">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=1600"
                        alt="Camping"
                        className="w-full h-full object-cover opacity-40"
                    />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center items-center text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                        Find your next adventure
                    </h1>
                    <p className="text-xl text-gray-200 mb-12 max-w-2xl">
                        Discover unique caravans, camper vans, and RVs for your perfect getaway.
                    </p>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="w-full max-w-4xl bg-white rounded-full p-2 pl-6 shadow-xl flex flex-col md:flex-row items-center gap-2">
                        <div className="flex-1 flex items-center w-full md:w-auto border-b md:border-b-0 border-gray-200 pb-2 md:pb-0">
                            <MapPin className="text-gray-400 h-5 w-5 mr-2" />
                            <input
                                type="text"
                                placeholder="Where to?"
                                className="w-full focus:outline-none text-gray-700 placeholder-gray-400"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>
                        <div className="hidden md:block w-px h-8 bg-gray-200"></div>
                        <div className="flex-1 flex items-center w-full md:w-auto border-b md:border-b-0 border-gray-200 pb-2 md:pb-0">
                            <Calendar className="text-gray-400 h-5 w-5 mr-2" />
                            <input
                                type="text"
                                placeholder="Dates"
                                className="w-full focus:outline-none text-gray-700 placeholder-gray-400"
                                value={dates}
                                onChange={(e) => setDates(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full md:w-auto bg-primary-600 hover:bg-primary-700 text-white rounded-full px-8 py-3 font-semibold transition-colors flex items-center justify-center"
                        >
                            <Search className="h-5 w-5 mr-2" />
                            Search
                        </button>
                    </form>
                </div>
            </div>

            {/* Featured Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Stays</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="group cursor-pointer">
                            <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-4">
                                <img
                                    src={`https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=800&random=${i}`}
                                    alt="Caravan"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <h3 className="font-bold text-lg text-gray-900">Cozy Airstream in Nature</h3>
                            <p className="text-gray-500">Jeju, South Korea</p>
                            <p className="mt-1"><span className="font-semibold text-gray-900">₩150,000</span> / night</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
