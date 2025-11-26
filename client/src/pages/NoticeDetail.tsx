import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockApi';
import type { Notice } from '../types';
import Navbar from '../components/Navbar';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';

export default function NoticeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [notice, setNotice] = useState<Notice | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotice = async () => {
            if (!id) return;
            try {
                const data = await api.getNotice(id);
                setNotice(data);
            } catch (error) {
                console.error('Failed to fetch notice:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchNotice();
    }, [id]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!notice) return <div className="min-h-screen flex items-center justify-center">Notice not found</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    돌아가기
                </button>

                <div className="bg-white rounded-2xl shadow-sm overflow-hidden p-8 md:p-12">
                    <div className="border-b border-gray-100 pb-6 mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">{notice.title}</h1>
                        <p className="text-gray-500">
                            {format(new Date(notice.createdAt), 'yyyy년 M월 d일')}
                        </p>
                    </div>
                    <div className="prose max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
                        {notice.content}
                    </div>
                </div>
            </div>
        </div>
    );
}
