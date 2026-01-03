
import React, { useRef, useEffect, useState } from 'react';

interface BackgroundVideoProps {
  src: string;
  poster?: string;
  overlayOpacity?: string;
  gradientFrom?: string;
  gradientVia?: string;
  mobileOverlay?: string;
  theme?: 'dark' | 'light';
}

export const BackgroundVideo: React.FC<BackgroundVideoProps> = ({ 
  src, 
  poster = "",
  overlayOpacity = "bg-black/30",
  gradientFrom = "from-transparent",
  gradientVia = "via-transparent",
  mobileOverlay = "bg-black/40",
  theme = 'dark'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const isLight = theme === 'light';

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    
    const handleCanPlay = () => setIsReady(true);
    video.addEventListener('canplay', handleCanPlay);

    const attemptPlay = () => {
      video.play().catch(err => {
        const startOnInteraction = () => {
          video.play().catch(() => {});
          window.removeEventListener('click', startOnInteraction);
          window.removeEventListener('touchstart', startOnInteraction);
        };
        window.addEventListener('click', startOnInteraction, { once: true });
        window.addEventListener('touchstart', startOnInteraction, { once: true });
      });
    };

    const timer = setTimeout(attemptPlay, 100);
    return () => {
      clearTimeout(timer);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [src]);

  return (
    <div className={`fixed inset-0 z-0 pointer-events-none overflow-hidden ${isLight ? 'bg-white' : 'bg-[#020617]'}`} style={{ transform: 'translateZ(0)' }}>
      <div className={`absolute inset-0 z-[-1] ${isLight ? 'bg-white' : 'bg-[#020617]'}`} />
      
      {!isLight && (
        <video 
          ref={videoRef}
          key={src}
          autoPlay 
          muted 
          loop 
          playsInline 
          preload="auto"
          poster={poster}
          className={`w-full h-full object-cover scale-[1.05] transition-opacity duration-1000 ${isReady ? 'opacity-100' : 'opacity-0'}`}
          style={{ willChange: 'opacity' }}
        >
          <source src={src} type="video/mp4" />
        </video>
      )}
      
      <div className={`absolute inset-0 pointer-events-none ${isLight ? 'bg-white/90' : `${mobileOverlay} sm:${overlayOpacity}`}`} style={{ willChange: 'opacity' }} />
      
      <div className={`absolute inset-0 bg-gradient-to-b ${gradientFrom} ${gradientVia} ${isLight ? 'to-white' : 'to-black/80'} pointer-events-none`} />
      
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.2) 50%), linear-gradient(90deg, rgba(255, 255, 255, 0.03), transparent, rgba(255, 255, 255, 0.03))', backgroundSize: '100% 4px, 4px 100%' }} />
    </div>
  );
};
