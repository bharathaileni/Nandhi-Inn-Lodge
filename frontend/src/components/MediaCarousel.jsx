import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MediaCarousel = ({ mediaPaths }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!mediaPaths || mediaPaths.length === 0) {
    return (
      <div className="w-full h-full bg-gray-800/50 flex flex-col items-center justify-center text-gray-400 p-6 text-center border-2 border-dashed border-gray-700 rounded-2xl">
        <p className="mb-2">No media available</p>
        <p className="text-sm">Please upload images to the respective folder</p>
      </div>
    );
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === mediaPaths.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? mediaPaths.length - 1 : prev - 1));
  };

  const currentMedia = mediaPaths[currentIndex];
  const isVideo = currentMedia.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="relative w-full h-full group overflow-hidden">
      {isVideo ? (
        <video 
          src={currentMedia} 
          className="w-full h-full object-cover"
          controls
          autoPlay
          muted
          loop
        />
      ) : (
        <img 
          src={currentMedia} 
          alt={`Slide ${currentIndex + 1}`} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
      
      {mediaPaths.length > 1 && (
        <>
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handlePrev(); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:bg-brand-primary z-10"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleNext(); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:bg-brand-primary z-10"
          >
            <ChevronRight size={24} />
          </button>
          
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full">
            {mediaPaths.map((_, idx) => (
              <div 
                key={idx} 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCurrentIndex(idx); }}
                className={`w-2 h-2 rounded-full cursor-pointer transition-all ${idx === currentIndex ? 'bg-brand-primary w-4' : 'bg-white/60 hover:bg-white'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MediaCarousel;
