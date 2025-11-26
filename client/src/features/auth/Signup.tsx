import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Caravan } from 'lucide-react';
import type { UserRole } from '../../types';

export default function Signup() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'GUEST' as UserRole,
    });
    const [isVerified, setIsVerified] = useState(false);
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Added isLoading state
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true); // Set loading to true

        if (formData.password !== formData.confirmPassword) {
            setError('비밀번호가 일치하지 않습니다.');
            setIsLoading(false); // Reset loading
            return;
        }

        if (!isVerified) {
            setError('본인인증을 완료해주세요.');
            setIsLoading(false); // Reset loading
            return;
        }

        try {
            await signup({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                isVerified,
                phone,
            });
            navigate('/');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false); // Reset loading in finally block
        }
    };

    const handleVerification = () => {
        const { IMP } = window as any;
        IMP.init('imp19424728'); // PortOne Official Test Account

        IMP.certification({
            merchant_uid: `mid_${new Date().getTime()}`,
            popup: false
        }, (rsp: any) => {
            if (rsp.success) {
                setIsVerified(true);
                setPhone(rsp.phone || '010-0000-0000'); // Mock phone if missing in test
                alert('본인인증이 완료되었습니다.');
            } else {
                alert(`인증에 실패했습니다. 에러 내용: ${rsp.error_msg}`);
            }
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        회원가입
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 text-center">
                        또는{' '}
                        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                            기존 계정으로 로그인
                        </Link>
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">이름</label>
                            <input
                                type="text"
                                required
                                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
                            <input
                                type="email"
                                required
                                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
                            <input
                                type="password"
                                required
                                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 확인</label>
                            <input
                                type="password"
                                required
                                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">가입 유형</label>
                            <select
                                className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                            >
                                <option value="GUEST">게스트 (여행하기)</option>
                                <option value="HOST">호스트 (숙소 등록하기)</option>
                            </select>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">본인인증</label>
                            <div className="flex items-center space-x-2">
                                <button
                                    type="button"
                                    onClick={handleVerification}
                                    disabled={isVerified}
                                    className={`flex-1 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${isVerified ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'
                                        } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500`}
                                >
                                    {isVerified ? '인증 완료' : '본인인증 하기'}
                                </button>
                            </div>
                            {isVerified && (
                                <div className="mt-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">전화번호</label>
                                    <input
                                        type="text"
                                        readOnly
                                        className="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-500 focus:outline-none sm:text-sm"
                                        value={phone}
                                    />
                                    <p className="mt-1 text-sm text-green-600">본인인증이 완료되었습니다.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="text-red-500 text-sm text-center">{error}</div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading || !isVerified}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isLoading ? '가입 중...' : '회원가입'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
