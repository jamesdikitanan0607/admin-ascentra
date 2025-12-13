import React, { useState, useEffect, useRef } from 'react';

interface ImageSliderProps {
  images: string[];
  className?: string;
}

const ImageSlider: React.FC<ImageSliderProps> = ({ images, className = '' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Debug function to analyze layout issues
  const debugLayout = () => {
    if (containerRef.current && imageRef.current) {
      const container = containerRef.current.getBoundingClientRect();
      const image = imageRef.current.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(containerRef.current);
      
      console.group('🔍 ImageSlider Debug Analysis');
      console.log('Container:', {
        width: container.width,
        height: container.height,
        top: container.top,
        left: container.left,
        position: computedStyle.position,
        display: computedStyle.display
      });
      console.log('Image:', {
        width: image.width,
        height: image.height,
        naturalWidth: imageRef.current.naturalWidth,
        naturalHeight: imageRef.current.naturalHeight,
        aspectRatio: imageRef.current.naturalWidth / imageRef.current.naturalHeight,
        objectFit: window.getComputedStyle(imageRef.current).objectFit
      });
      console.log('Arrow positions should be at:', {
        left: { x: container.left + 16, y: container.top + container.height / 2 },
        right: { x: container.right - 16, y: container.top + container.height / 2 }
      });
      console.groupEnd();
    }
  };

  // Run debug on mount and index change
  useEffect(() => {
    const timer = setTimeout(() => {
      debugLayout();
    }, 100);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  if (!images || images.length === 0) {
    return (
      <div className={`relative w-full max-w-6xl mx-auto px-4 ${className}`}>
        <div className="relative bg-gray-50 rounded-lg overflow-hidden min-h-[500px]">
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-400 text-sm">No images available</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full max-w-6xl mx-auto px-4 ${className}`}>
      {/* Main container with proper relative positioning */}
      <div 
        ref={containerRef}
        className="relative bg-gray-50 rounded-lg overflow-hidden min-h-[500px]"
      >
        {/* Image container - centers image and prevents stretching */}
        <div className="relative w-full h-full min-h-[500px] flex items-center justify-center">
          <img
            ref={imageRef}
            src={images[currentIndex]}
            alt={`Slide ${currentIndex + 1}`}
            className="max-w-full max-h-full object-contain"
            style={{ 
              width: 'auto',
              height: 'auto',
              maxWidth: '100%',
              maxHeight: '100%'
            }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = target.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = 'flex';
            }}
            onLoad={() => {
              debugLayout(); // Re-debug when image loads
            }}
          />
          
          {/* Fallback for missing images */}
          <div 
            className="absolute inset-0 bg-gray-50 rounded-lg flex items-center justify-center"
            style={{ display: 'none' }}
          >
            <div className="text-gray-400 text-sm">Image failed to load</div>
          </div>
        </div>

        {/* Navigation arrows - positioned relative to main container */}
        {images.length > 1 && (
          <>
            {/* LEFT ARROW */}
            <button
              className="absolute top-1/2 -translate-y-1/2 -left-6
                                w-12 h-12 bg-white/80 hover:bg-white/90 backdrop-blur-md
                                border border-white/20 rounded-full flex items-center justify-center
                                transition-all duration-200 shadow-lg hover:shadow-xl z-50
                                hover:scale-105 active:scale-95"
              onClick={goToPrevious}
              aria-label="Previous image"
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* RIGHT ARROW */}
            <button
              className="absolute top-1/2 -translate-y-1/2 -right-6
                                w-12 h-12 bg-white/80 hover:bg-white/90 backdrop-blur-md
                                border border-white/20 rounded-full flex items-center justify-center
                                transition-all duration-200 shadow-lg hover:shadow-xl z-50
                                hover:scale-105 active:scale-95"
              onClick={goToNext}
              aria-label="Next image"
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-md text-sm font-medium z-40">
            {currentIndex + 1} / {images.length}
          </div>
        )}

        {/* Debug button - only in development */}
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={debugLayout}
            className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded z-50"
          >
            Debug
          </button>
        )}
      </div>
    </div>
  );
};

export default ImageSlider;
