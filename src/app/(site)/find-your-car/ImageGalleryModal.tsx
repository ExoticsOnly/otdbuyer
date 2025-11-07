"use client";
import { useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

function ImageGalleryModal({ images, thumbnail }: { images: string[]; thumbnail: string }) {
    const [open, setOpen] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!images || images.length === 0) return null;

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {/* Trigger - Main Image */}
            <button
                onClick={() => setOpen(true)}
                className="relative w-full aspect-video bg-white dark:bg-slate-800 rounded-lg overflow-hidden border border-[#E8E8E8] dark:border-slate-700 hover:opacity-90 transition-opacity cursor-pointer group"
            >
                <Image
                    src={thumbnail}
                    alt="Preview"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
            </button>

            {/* Modal Dialog */}
            <DialogContent className="max-w-5xl w-full bg-white dark:bg-slate-900 border-4 border-[#008CFF] dark:border-blue-500 p-0 rounded-lg">
                {/* Close button */}
                <DialogClose asChild>
                    <button className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 flex items-center justify-center transition-colors shadow-lg">
                        <X className="w-6 h-6 text-white" strokeWidth={3} />
                    </button>
                </DialogClose>

                {/* Main Image Container */}
                <div className="relative w-full aspect-video bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                    <Image
                        src={images[currentIndex]}
                        alt={`Image ${currentIndex + 1}`}
                        fill
                        className="object-contain"
                        priority
                    />

                    {/* Previous Button */}
                    <button
                        onClick={handlePrev}
                        className="absolute left-6 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-lg hover:scale-110"
                    >
                        <ChevronLeft className="w-7 h-7 text-white" strokeWidth={3} />
                    </button>

                    {/* Next Button */}
                    <button
                        onClick={handleNext}
                        className="absolute right-6 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800 flex items-center justify-center transition-all shadow-lg hover:scale-110"
                    >
                        <ChevronRight className="w-7 h-7 text-white" strokeWidth={3} />
                    </button>

                    {/* Image Counter */}
                    <div className="absolute bottom-4 right-4 z-10 bg-gray-900/90 text-white px-4 py-2 rounded-full text-sm font-semibold">
                        {currentIndex + 1} / {images.length}
                    </div>
                </div>

                {/* Thumbnail Strip */}
                <div className="bg-white dark:bg-slate-900 border-t border-[#E8E8E8] dark:border-slate-800 p-4 overflow-x-auto">
                    <div className="flex gap-3">
                        {images.map((src, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`flex-shrink-0 w-24 h-20 rounded-lg border-2 overflow-hidden transition-all ${idx === currentIndex
                                        ? "border-[#008CFF] dark:border-blue-400 ring-2 ring-[#008CFF] dark:ring-blue-400"
                                        : "border-[#E8E8E8] dark:border-slate-700 hover:border-[#008CFF] dark:hover:border-blue-400"
                                    }`}
                            >
                                <Image
                                    src={src}
                                    alt={`Thumbnail ${idx + 1}`}
                                    width={96}
                                    height={80}
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default ImageGalleryModal;
