import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockApi';
import Navbar from '../../components/Navbar';


export default function CaravanForm() {
    const { user } = useAuth();
    const { id } = useParams();
    const isEditMode = !!id;

    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        pricePerDay: '',
        capacity: '',
        amenities: '',
    });

    useEffect(() => {
        if (isEditMode && id) {
            const fetchCaravan = async () => {
                try {
                    const caravan = await api.getCaravan(id);
                    if (caravan) {
                        setFormData({
                            title: caravan.title,
                            description: caravan.description,
                            location: caravan.location,
                            pricePerDay: caravan.pricePerDay.toString(),
                            capacity: caravan.capacity.toString(),
                            amenities: Array.isArray(caravan.amenities) ? caravan.amenities.join(', ') : caravan.amenities,
                        });
                        setExistingImages(caravan.images);
                        setPreviews(caravan.images);
                    }
                } catch (error) {
                    console.error('Failed to fetch caravan:', error);
                }
            };
            fetchCaravan();
        }
    }, [isEditMode, id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        const data = new FormData();
        data.append('hostId', user.id);
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('location', formData.location);
        data.append('pricePerDay', formData.pricePerDay);
        data.append('capacity', formData.capacity);
        data.append('amenities', formData.amenities); // Send as a single string, API will parse

        // Append existing images that haven't been removed (if any logic for removal exists, currently we just keep them all if not replaced? 
        // Actually, let's just send existingImages as is.
        existingImages.forEach(img => {
            data.append('existingImages', img);
        });

        images.forEach((file) => {
            data.append(`images`, file); // Append each file under the 'images' field name
        });

        // If no images are selected and no existing images, append a placeholder URL for mock API compatibility
        if (images.length === 0 && existingImages.length === 0) {
            data.append('images', 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=800');
        }

        try {
            if (isEditMode && id) {
                await api.updateCaravan(id, data);
            } else {
                await api.createCaravan(data);
            }
            navigate('/host/dashboard');
        } catch (error) {
            console.error('Failed to save caravan:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files).slice(0, 10); // Limit to 10 images
            setImages(filesArray);

            const filePreviews = filesArray.map(file => URL.createObjectURL(file));
            // When new images are selected, we might want to keep existing ones or replace?
            // Let's append new previews to existing ones for display, but logic above handles submission.
            // For simplicity, let's just show new previews + existing.
            setPreviews([...existingImages, ...filePreviews]);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEditMode ? '카라반 수정하기' : '카라반 등록하기'}</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">제목</label>
                            <input
                                type="text"
                                name="title"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                value={formData.title}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">설명</label>
                            <textarea
                                name="description"
                                rows={4}
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">위치</label>
                                <input
                                    type="text"
                                    name="location"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    value={formData.location}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">1박당 가격 (₩)</label>
                                <input
                                    type="number"
                                    name="pricePerDay"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    value={formData.pricePerDay}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">수용 인원 (명)</label>
                                <input
                                    type="number"
                                    name="capacity"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    value={formData.capacity}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        사진 (최대 10장)
                                    </label>
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="w-full border border-gray-300 rounded-lg p-2"
                                    />
                                    <div className="mt-2 grid grid-cols-5 gap-2">
                                        {previews.map((url, index) => (
                                            <img key={index} src={url} alt={`Preview ${index}`} className="h-20 w-20 object-cover rounded" />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">편의시설 (쉼표로 구분)</label>
                            <input
                                type="text"
                                name="amenities"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                placeholder="와이파이, 주방, 에어컨"
                                value={formData.amenities}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                                {isEditMode ? '수정하기' : '등록하기'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
