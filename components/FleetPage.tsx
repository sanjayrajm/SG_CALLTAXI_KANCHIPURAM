import React from 'react';
import { motion } from 'framer-motion';
import { Vehicle } from '../types';

interface Props {
  vehicles: Vehicle[];
  onBack: () => void;
  onBook: () => void;
  onViewTariff?: (vehicle: Vehicle) => void;
  asSection?: boolean;
  t: any;
  common: any;
  theme?: 'dark' | 'light';
}

export const FleetPage: React.FC<Props> = ({ vehicles, onBook, onViewTariff, asSection = false, t, common, theme = 'dark' }) => {
  const isLight = theme === 'light';

  return (
    <div className={`w-full ${asSection ? 'py-32' : 'min-h-screen pt-24'} ${isLight ? 'bg-white text-black' : 'text-white'} font-sans relative overflow-x-hidden`}>
      <main className={`relative z-10 px-6 md:px-20 max-w-7xl mx-auto space-y-24`}>
        <motion.header 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-6 text-center"
        >
           <h2 className={`text-6xl md:text-[8rem] font-black italic uppercase tracking-tighter leading-[0.85] whitespace-pre-line text-glow-yellow ${isLight ? 'text-black' : 'text-white'}`}>
             {t.heading}
           </h2>
           <p className="text-yellow-400 font-black uppercase text-[12px] tracking-[10px]">
             {t.subheading}
           </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-12">
          {vehicles.map((v) => (
            <motion.div 
              key={v.id}
              whileHover={{ y: -10 }}
              className={`backdrop-blur-3xl rounded-[60px] p-10 border flex flex-col group relative overflow-hidden transition-all duration-500 shadow-4xl ${isLight ? 'bg-slate-50 border-black/10' : 'bg-slate-900/60 border-white/10'}`}
            >
              <div className="absolute inset-0 bg-yellow-400/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className={`h-48 lg:h-56 rounded-[40px] mb-8 flex items-center justify-center p-6 border shadow-inner relative ${isLight ? 'bg-white border-black/5' : 'bg-black/40 border-white/5'}`}>
                <div className="absolute inset-0 tactical-grid opacity-5" />
                <img 
                  src={v.image} 
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)] relative z-10" 
                  alt={v.type} 
                />
              </div>
              
              <div className="mb-8">
                <h3 className={`text-3xl font-black mb-2 uppercase italic tracking-tighter transition-colors ${isLight ? 'text-black group-hover:text-yellow-600' : 'text-white group-hover:text-yellow-400'}`}>
                  {v.type}
                </h3>
                <p className={`text-[10px] font-black uppercase tracking-[3px] italic ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                  {v.models.join(' • ')}
                </p>
              </div>

              <div className={`grid grid-cols-2 gap-4 mb-10 pt-6 border-t ${isLight ? 'border-black/5' : 'border-white/5'}`}>
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Payload</p>
                  <p className={`text-xs font-bold uppercase italic ${isLight ? 'text-black' : 'text-white'}`}>{v.capacity} OPERATIVES</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Armor/Spec</p>
                  <p className={`text-xs font-bold uppercase italic ${isLight ? 'text-black' : 'text-white'}`}>{v.id === 'SUV' ? 'HEAVY DUTY' : 'ELITE COMFORT'}</p>
                </div>
              </div>
              
              <div className="mt-auto space-y-4 relative z-10">
                <button 
                  onClick={onBook} 
                  className="w-full py-6 rounded-[30px] bg-yellow-400 text-black font-black uppercase italic tracking-widest text-[14px] shadow-yellow-tactical transition-all border-b-8 border-yellow-600"
                >
                  {common.bookNow}
                </button>
                
                <button 
                  onClick={() => onViewTariff && onViewTariff(v)} 
                  className={`w-full py-5 rounded-3xl border font-black uppercase tracking-[3px] text-[9px] transition-all italic ${isLight ? 'bg-white border-black/10 text-black hover:bg-slate-100' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                >
                  {common.viewFares}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};