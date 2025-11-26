import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageModalProps {
    isOpen: boolean;
    onClose: () => void;
    images: string[];
    initialIndex: number;
}

export default function ImageModal({ isOpen, onClose, images, initialIndex }: ImageModalProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    useEffect(() => {
        setCurrentIndex(initialIndex);
    }, [initialIndex]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft') showPrev();
            if (e.key === 'ArrowRight') showNext();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, currentIndex]);

    if (!isOpen) return null;

    const showPrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const showNext = () => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors p-2"
            >
                <X className="w-8 h-8" />
            </button>

            <button
                onClick={showPrev}
                className="absolute left-4 text-white/70 hover:text-white transition-colors p-2"
            >
                <ChevronLeft className="w-10 h-10" />
            </button>

            <div className="relative max-w-7xl max-h-[90vh] w-full px-16 flex items-center justify-center">
                <img
                    src={images[currentIndex]}
                    alt={`Gallery image ${currentIndex + 1}`}
                    className="max-h-[85vh] max-w-full object-contain rounded-lg shadow-2xl"
                />
                <div className="absolute bottom-[-3rem] left-0 right-0 text-center text-white/70 font-medium">
                    {currentIndex + 1} / {images.length}
                </div>
            </div>

            <button
                onClick={showNext}
                className="absolute right-4 text-white/70 hover:text-white transition-colors p-2"
            >
                <ChevronRight className="w-10 h-10" />
            </button>
        </div>
    );
}
