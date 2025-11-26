import { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Caravan, LogOut, User as UserIcon, Search, MapPin, Calendar } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [searchLocation, setSearchLocation] = useState(searchParams.get('location') || '');
    const [searchDates, setSearchDates] = useState(searchParams.get('dates') || '');
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(`/caravans?location=${searchLocation}&dates=${searchDates}`);
    };

    const showSearchBar = location.pathname === '/caravans';

    return (
        <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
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
                                    {user.isVerified && (
                                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">인증됨</span>
                                    )}
                                </div>
                                <Link to="/mypage" className="text-gray-600 hover:text-primary-600 text-sm">
                                    마이페이지
                                </Link>
                                {user.role === 'HOST' && (
                                    <Link to="/host/dashboard" className="text-gray-600 hover:text-primary-600">
                                        대시보드
                                    </Link>
                                )}
                                {user.role === 'GUEST' && (
                                    <Link to="/trips" className="text-gray-600 hover:text-primary-600">
                                        내 여행
                                    </Link>
                                )}
                                {user.role === 'ADMIN' && (
                                    <Link to="/admin" className="text-gray-600 hover:text-primary-600 font-medium">
                                        관리자
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center space-x-1 text-gray-600 hover:text-red-600"
                                >
                                    <LogOut className="h-5 w-5" />
                                    <span>로그아웃</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-gray-600 hover:text-primary-600 font-medium"
                                >
                                    로그인
                                </Link>
                                <Link
                                    to="/signup"
                                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    회원가입
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Persistent Search Bar (Only on /caravans) */}
            {showSearchBar && (
                <div className="border-t border-gray-100 py-3 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-center">
                        <form onSubmit={handleSearch} className="flex items-center bg-gray-100 rounded-full px-4 py-2 shadow-sm w-full max-w-2xl">
                            <div className="flex-1 flex items-center border-r border-gray-300 pr-4">
                                <MapPin className="text-gray-400 h-4 w-4 mr-2" />
                                <input
                                    type="text"
                                    placeholder="어디로 떠나시나요?"
                                    className="bg-transparent focus:outline-none text-sm w-full text-gray-700 placeholder-gray-500"
                                    value={searchLocation}
                                    onChange={(e) => setSearchLocation(e.target.value)}
                                />
                            </div>
                            <div className="flex-1 flex items-center px-4">
                                <Calendar className="text-gray-400 h-4 w-4 mr-2" />
                                <input
                                    type="text"
                                    placeholder="언제 떠나시나요?"
                                    className="bg-transparent focus:outline-none text-sm w-full text-gray-700 placeholder-gray-500"
                                    value={searchDates}
                                    onChange={(e) => setSearchDates(e.target.value)}
                                />
                            </div>
                            <button
                                type="submit"
                                className="bg-primary-600 text-white p-2 rounded-full hover:bg-primary-700 transition-colors"
                            >
                                <Search className="h-4 w-4" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </nav>
    );
}
