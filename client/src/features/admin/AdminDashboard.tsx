import { useEffect, useState } from 'react';
import { api } from '../../services/mockApi';
import type { Notice } from '../../types';
import Navbar from '../../components/Navbar';
import { Users, Home, Calendar, FileText, Plus, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboard() {
    const [stats, setStats] = useState({ users: 0, caravans: 0, bookings: 0, notices: 0 });
    const [notices, setNotices] = useState<Notice[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
    const [formData, setFormData] = useState({ title: '', content: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsData, noticesData] = await Promise.all([
                api.getAdminStats(),
                api.getNotices()
            ]);
            setStats(statsData);
            setNotices(noticesData);
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingNotice) {
                await api.updateNotice(editingNotice.id, formData);
            } else {
                await api.createNotice(formData);
            }
            setIsModalOpen(false);
            setEditingNotice(null);
            setFormData({ title: '', content: '' });
            fetchData();
        } catch (error) {
            alert('Failed to save notice');
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('정말로 삭제하시겠습니까?')) {
            try {
                await api.deleteNotice(id);
                fetchData();
            } catch (error) {
                alert('Failed to delete notice');
            }
        }
    };

    const openModal = (notice?: Notice) => {
        if (notice) {
            setEditingNotice(notice);
            setFormData({ title: notice.title, content: notice.content });
        } else {
            setEditingNotice(null);
            setFormData({ title: '', content: '' });
        }
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-8">관리자 대시보드</h1>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                        <div className="p-3 bg-blue-100 rounded-lg mr-4">
                            <Users className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">총 사용자</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.users}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                        <div className="p-3 bg-green-100 rounded-lg mr-4">
                            <Home className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">등록된 카라반</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.caravans}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                        <div className="p-3 bg-purple-100 rounded-lg mr-4">
                            <Calendar className="h-6 w-6 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">총 예약</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.bookings}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                        <div className="p-3 bg-orange-100 rounded-lg mr-4">
                            <FileText className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">공지사항</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.notices}</p>
                        </div>
                    </div>
                </div>

                {/* Notice Management */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-900">공지사항 관리</h2>
                        <button
                            onClick={() => openModal()}
                            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            새 공지사항
                        </button>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {notices.map((notice) => (
                            <div key={notice.id} className="p-6 hover:bg-gray-50 transition-colors flex justify-between items-center">
                                <div>
                                    <h3 className="font-medium text-gray-900 mb-1">{notice.title}</h3>
                                    <p className="text-sm text-gray-500">
                                        {format(new Date(notice.createdAt), 'yyyy-MM-dd HH:mm')}
                                    </p>
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => openModal(notice)}
                                        className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                    >
                                        <Edit2 className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(notice.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {notices.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                등록된 공지사항이 없습니다.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-2xl w-full p-6">
                        <h2 className="text-xl font-bold mb-6">
                            {editingNotice ? '공지사항 수정' : '새 공지사항 작성'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">제목</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-1">내용</label>
                                <textarea
                                    required
                                    rows={10}
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    저장
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
