import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Caravan, LogOut, User as UserIcon } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white shadow-sm border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <Caravan className="h-8 w-8 text-primary-600" />
                            <span className="text-xl font-bold text-gray-900">CaravanShare</span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <div className="flex items-center space-x-2 text-gray-700">
                                    <UserIcon className="h-5 w-5" />
                                    <span>{user.name}</span>
                                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{user.role}</span>
                                </div>
                                {user.role === 'HOST' && (
                                    <Link to="/host/dashboard" className="text-gray-600 hover:text-primary-600">
                                        Dashboard
                                    </Link>
                                )}
                                {user.role === 'GUEST' && (
                                    <Link to="/trips" className="text-gray-600 hover:text-primary-600">
                                        My Trips
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center space-x-1 text-gray-600 hover:text-red-600"
                                >
                                    <LogOut className="h-5 w-5" />
                                    <span>Logout</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-gray-600 hover:text-primary-600 font-medium"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
