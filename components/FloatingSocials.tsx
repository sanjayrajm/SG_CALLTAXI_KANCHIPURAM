import React, { useState, useRef } from 'react';
import { motion, useDragControls, PanInfo } from 'framer-motion';
import { InstagramIcon } from './InstagramIcon';

interface Props {
  theme?: 'dark' | 'light';
}

const socialLinks = [
  { 
    id: 'whatsapp', 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/2062095_application_chat_communication_logo_whatsapp_icon.svg/640px-2062095_application_chat_communication_logo_whatsapp_icon.svg.png', 
    color: '#25D366', 
    url: 'https://wa.me/918608000999', 
    label: 'WHATSAPP' 
  },
  { 
    id: 'facebook', 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg', 
    color: '#1877F2', 
    url: 'https://www.facebook.com/kpmsgcalltaxi/', 
    label: 'FACEBOOK' 
  },
  { 
    id: 'instagram', 
    component: <InstagramIcon className="w-full h-full" />, 
    color: '#E4405F', 
    url: 'https://www.instagram.com/sgcalltaxi', 
    label: 'INSTAGRAM' 
  },
  { 
    id: 'x', 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/X_icon_2.svg/640px-X_icon_2.svg.png', 
    color: '#ffffff', 
    url: 'https://x.com/sgcalltaxiseo', 
    label: 'SIGNAL' 
  },
  { 
    id: 'pinterest', 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Pinterest.svg/640px-Pinterest.svg.png', 
    color: '#E60023', 
    url: 'https://in.pinterest.com/sgcalltaxiseo/sg-call-taxi/', 
    label: 'PINTEREST' 
  },
];

export const FloatingSocials: React.FC<Props> = ({ theme }) => {
  const [isLocked, setIsLocked] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const dragControls = useDragControls();
  const timerRef = useRef<number | null>(null);
  const isLight = theme === 'light';

  const handlePointerDown = (e: React.PointerEvent) => {
    const event = e;
    timerRef.current = window.setTimeout(() => {
      setIsLocked(false);
      if ('vibrate' in navigator) navigator.vibrate(50);
      // Manually start the drag session after long press
      dragControls.start(event);
    }, 600);
  };

  const handlePointerUp = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!isDragging) setIsLocked(true);
  };

  const onDragStart = () => setIsDragging(true);
  const onDragEnd = (event: any, info: PanInfo) => {
    setIsDragging(false);
    setIsLocked(true);
  };

  return (
    <motion.div 
      drag
      dragControls={dragControls}
      dragListener={false} // We manually trigger via dragControls.start
      dragMomentum={false}
      dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      initial={{ x: 0, y: 0 }}
      className={`fixed right-6 md:right-10 bottom-44 z-[9000] flex flex-col gap-3 p-2 rounded-3xl transition-all duration-300 ${!isLocked ? 'bg-yellow-400/20 border-2 border-yellow-400/40 ring-4 ring-yellow-400/10 scale-105' : 'bg-transparent cursor-grab active:cursor-grabbing'}`}
    >
      {!isLocked && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-yellow-400 text-black px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest animate-bounce shadow-lg">
          MOVING...
        </div>
      )}

      {socialLinks.map((link, index) => (
        <motion.a
          key={link.id}
          href={isDragging ? undefined : link.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 + index * 0.1 }}
          className={`group relative w-11 h-11 md:w-12 md:h-12 border rounded-2xl flex items-center justify-center transition-all duration-300 shadow-4xl overflow-hidden ${isLight ? 'bg-white border-black text-black' : 'bg-black border-white/10 text-white'}`}
          title={link.label}
          onClick={(e) => isDragging && e.preventDefault()}
        >
          <div className={`w-6 h-6 relative z-10 flex items-center justify-center ${link.id === 'x' && isLight ? 'invert' : ''}`}>
            {link.component ? (
               link.component
            ) : (
              <img src={link.icon} alt={link.id} className="w-full h-full object-contain" />
            )}
          </div>
          <span className="absolute right-[130%] bg-yellow-400 text-black px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-[2px] opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap border-b-2 border-black/20">
            {link.label}
          </span>
        </motion.a>
      ))}
    </motion.div>
  );
};