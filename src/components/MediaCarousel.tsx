import React, { useState, useRef, useEffect } from 'react';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
}

interface MediaCarouselProps {
  media: MediaItem[];
  className?: string;
  maxHeight?: string;
}

export function MediaCarousel({ media, className = '', maxHeight = '500px' }: MediaCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const hasMedia = media && media.length > 0;
  const hasMultipleItems = hasMedia && media.length > 1;

  // Navigation functions
  const goToPrevious = () => {
    if (!hasMultipleItems || isTransitioning) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === 0 ? media.length - 1 : prevIndex - 1
      );
    }, 150);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const goToNext = () => {
    if (!hasMultipleItems || isTransitioning) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === media.length - 1 ? 0 : prevIndex + 1
      );
    }, 150);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  const goToSlide = (index: number) => {
    if (index === currentIndex || isTransitioning) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex(index);
    }, 150);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  // Touch gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!hasMultipleItems) return;
    
    const swipeThreshold = 50;
    const swipeDistance = touchStartX.current - touchEndX.current;
    
    if (Math.abs(swipeDistance) > swipeThreshold) {
      if (swipeDistance > 0) {
        goToNext(); // Swipe left, go to next
      } else {
        goToPrevious(); // Swipe right, go to previous
      }
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasMultipleItems) return;
      
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, hasMultipleItems]);

  // Update container dimensions on resize and media change
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, [media]);

  // Auto-reset to first item when media changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [media]);

  if (!hasMedia) {
    return (
      <div className={`bg-[#F5F5F5] rounded-xl border border-[#E0E0E0] flex items-center justify-center min-h-[300px] ${className}`}>
        <div className="text-center">
          <div className="w-16 h-16 bg-[#E0E0E0] rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-[#757575]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-[#757575] text-sm font-medium">No media available</span>
        </div>
      </div>
    );
  }

  const currentMedia = media[currentIndex];

  return (
    <div className={`relative bg-white rounded-xl border border-[#E0E0E0] overflow-hidden shadow-sm ${className}`}>
      {/* Main carousel container with arrows positioned outside */}
      <div className="relative flex items-center justify-center gap-4 px-4" style={{ maxHeight }}>
        {/* Left Arrow - Outside image area */}
        {hasMedia && hasMultipleItems && (
          <button
            onClick={goToPrevious}
            className="shrink-0 w-12 h-12 bg-white/90 hover:bg-white backdrop-blur-sm border border-gray-200 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg z-50 group hover:scale-105 hover:shadow-xl"
            aria-label="Previous media"
          >
            <svg
              className="w-5 h-5 text-gray-700 transition-transform duration-200 group-hover:-translate-x-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {/* Media Display Container - Full width without side margins */}
        <div 
          ref={containerRef}
          className="relative flex-1 w-full max-w-4xl"
          style={{ maxHeight: '500px' }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative w-full bg-gray-50" style={{ height: '500px' }}>
            <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-in-out ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}>
              {currentMedia.type === 'video' ? (
                <div className="relative w-full h-full flex items-center justify-center p-6">
                  <video
                    controls
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg transition-transform duration-300"
                    style={{ maxHeight: 'calc(100% - 2rem)' }}
                    src={currentMedia.url}
                    onError={(e) => {
                      const target = e.target as HTMLVideoElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="text-center p-8">
                            <div class="w-12 h-12 bg-[#E0E0E0] rounded-full flex items-center justify-center mx-auto mb-3">
                              <svg class="w-6 h-6 text-[#757575]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <span class="text-[#757575] text-sm font-medium">Video unavailable</span>
                          </div>
                        `;
                      }
                    }}
                  >
                    <span className="text-[#757575]">Your browser does not support the video tag.</span>
                  </video>
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center p-6">
                  <img
                    src={currentMedia.url}
                    alt={`Media ${currentIndex + 1}`}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg transition-transform duration-300"
                    style={{ maxHeight: 'calc(100% - 2rem)' }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="text-center p-8">
                            <div class="w-12 h-12 bg-[#E0E0E0] rounded-full flex items-center justify-center mx-auto mb-3">
                              <svg class="w-6 h-6 text-[#757575]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                            <span class="text-[#757575] text-sm font-medium">Image unavailable</span>
                          </div>
                        `;
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Pagination Dots - Enhanced for Admin */}
          {hasMultipleItems && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-30 bg-black/40 backdrop-blur-md px-4 py-3 rounded-full shadow-lg">
              {media.map((_: MediaItem, index: number) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentIndex
                      ? 'w-8 h-3 bg-white shadow-lg transform scale-125'
                      : 'w-3 h-3 bg-white/70 hover:bg-white/90 hover:scale-150'
                  }`}
                  aria-label={`Go to media ${index + 1}`}
                />
              ))}
            </div>
          )}

          {/* Media Counter - Facebook Style */}
          {hasMultipleItems && (
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-medium z-20">
              {currentIndex + 1} / {media.length}
            </div>
          )}
        </div>

        {/* Right Arrow - Outside image area */}
        {hasMedia && hasMultipleItems && (
          <button
            onClick={goToNext}
            className="shrink-0 w-12 h-12 bg-white/90 hover:bg-white backdrop-blur-sm border border-gray-200 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg z-50 group hover:scale-105 hover:shadow-xl"
            aria-label="Next media"
          >
            <svg
              className="w-5 h-5 text-gray-700 transition-transform duration-200 group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
