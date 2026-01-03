
import React from 'react';
import { motion } from 'framer-motion';
import { Booking, DriverProfile } from '../types';
import { BackgroundVideo } from './BackgroundVideo';

interface Props {
  booking: Booking;
  driver: DriverProfile | null;
  onReturnHome: () => void;
  theme?: 'dark' | 'light';
}

const TACTICAL_VIDEO_SRC = "https://taxi-video-website.vercel.app/taxi-video.mp4";

export const BookingConfirmationPage: React.FC<Props> = ({ onReturnHome, theme = 'dark' }) => {
  const isLight = theme === 'light';

  return (
    <div className={`min-h-screen w-full font-sans relative overflow-hidden flex flex-col items-center justify-center p-6 ${isLight ? 'bg-white text-black' : 'bg-slate-950 text-white'}`}>
      <BackgroundVideo 
        src={TACTICAL_VIDEO_SRC} 
        overlayOpacity={isLight ? "bg-white/80" : "bg-slate-950/90"} 
        theme={theme}
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-xl text-center space-y-12"
      >
        <div className="space-y-6">
           <motion.div 
             initial={{ scale: 0 }}
             animate={{ scale: 1 }}
             transition={{ type: "spring", damping: 12, stiffness: 200 }}
             className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(34,197,94,0.3)]"
           >
              <span className="text-white text-5xl font-black">✓</span>
           </motion.div>

           <h1 className={`text-4xl md:text-6xl font-black italic uppercase tracking-tighter leading-tight ${isLight ? 'text-black' : 'text-white'}`}>
             YOUR BOOK IS SENT TO <br/>
             <span className="text-yellow-400">SG CALL TAXI</span>
           </h1>
           
           <p className={`text-xl md:text-2xl font-black uppercase tracking-[4px] ${isLight ? 'text-slate-600' : 'text-slate-400'} italic`}>
             OUR SERVICE TEAM IS CONTACT SOON
           </p>
        </div>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReturnHome}
          className={`${isLight ? 'bg-black text-white' : 'bg-white text-black'} px-12 py-5 rounded-[20px] font-black uppercase tracking-[5px] text-sm shadow-2xl transition-all border-b-8 ${isLight ? 'border-slate-700' : 'border-slate-300'}`}
        >
          BACK TO HOME
        </motion.button>
      </motion.div>

      <div className="absolute bottom-10 left-0 w-full text-center opacity-20">
         <p className="text-[10px] font-black uppercase tracking-[15px]">SG NEURAL NETWORK // 2025</p>
      </div>
    </div>
  );
};
