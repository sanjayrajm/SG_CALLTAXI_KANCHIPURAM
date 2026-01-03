import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTempleInsight } from '../geminiService';
import { DIVYADESAM_TEMPLES, SHIVA_TEMPLES, FIXED_PACKAGES } from '../constants';
import { Language, AppSettings } from '../types';

interface Props {
  lang: Language;
  onBack: () => void;
  onSelectTemple: (templeName: string) => void;
  settings: AppSettings;
  asSection?: boolean;
  theme?: 'dark' | 'light';
}

type TourType = 'VISHNU' | 'SHIVA';

interface IntelData {
  text: string;
  sources: Array<{ title?: string; uri?: string }>;
}

export const TempleTourPage: React.FC<Props> = ({ lang, onBack, onSelectTemple, settings, asSection = false, theme = 'dark' }) => {
  const [tourType, setTourType] = useState<TourType>('VISHNU');
  const [templeIntel, setTempleIntel] = useState<Record<number, IntelData>>({});
  const [isIntelLoading, setIsIntelLoading] = useState<Record<number, boolean>>({});
  
  const isTamil = lang === Language.TAMIL;
  const isLight = theme === 'light';
  const currentTemples = tourType === 'VISHNU' ? DIVYADESAM_TEMPLES : SHIVA_TEMPLES;
  const accentColor = tourType === 'VISHNU' ? '#FFC107' : '#ff9800';
  
  const themeBg = isLight 
    ? (tourType === 'VISHNU' ? 'bg-slate-50' : 'bg-orange-50/30')
    : (tourType === 'VISHNU' ? 'bg-slate-950/40' : 'bg-[#1a0f00]/40');

  const fullTourKey = tourType === 'VISHNU' 
    ? "Full Kanchipuram 15 Divyadesam Tour" 
    : "Full Kanchipuram 12 Shiva Sivalayangal Tour";
  
  const fullTourData = FIXED_PACKAGES[fullTourKey];

  const fetchTempleInsight = async (templeId: number, templeName: string) => {
    if (templeIntel[templeId]) return;
    setIsIntelLoading(prev => ({ ...prev, [templeId]: true }));
    const insight = await getTempleInsight(templeName);
    setTempleIntel(prev => ({ ...prev, [templeId]: insight }));
    setIsIntelLoading(prev => ({ ...prev, [templeId]: false }));
  };

  return (
    <div className={`w-full ${asSection ? 'py-20' : themeBg + ' min-h-screen p-4 md:p-12'} ${isLight ? 'text-black' : 'text-white'} font-sans relative overflow-x-hidden transition-colors duration-700`}>
      {!asSection && <div className={`absolute inset-0 tactical-grid ${isLight ? 'opacity-5' : 'opacity-10'} pointer-events-none`} />}
      
      <motion.div initial={asSection ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto space-y-12 relative z-10 pb-12">
        {!asSection && (
          <button onClick={onBack} className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-xl border transition-all ${isLight ? 'bg-slate-100 border-black/10 text-black hover:text-yellow-600' : 'bg-white/5 border-white/10 text-white hover:text-yellow-400'}`}>
            <span>←</span> BACK
          </button>
        )}

        <header className="space-y-8 text-center flex flex-col items-center">
          <div className="flex justify-center gap-3">
            {(['VISHNU', 'SHIVA'] as TourType[]).map(type => (
              <button 
                key={type}
                onClick={() => setTourType(type)}
                className={`px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-[2px] transition-all border-2 ${tourType === type ? (isLight ? 'bg-black text-white border-black' : 'bg-white text-black border-white') : (isLight ? 'bg-white text-slate-400 border-slate-100' : 'bg-white/5 text-slate-500 border-white/5')}`}
              >
                {type === 'VISHNU' ? (isTamil ? 'திவ்ய தேசம்' : 'Divyadesam') : (isTamil ? 'சிவாலயங்கள்' : 'Sivalayangal')}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl md:text-7xl font-black italic uppercase tracking-tighter leading-none">
              {isTamil ? (tourType === 'VISHNU' ? 'திவ்ய தேச' : 'புனிதப்') : 'SACRED'}<br/>
              <span style={{ color: accentColor }}>{isTamil ? 'ஆன்மீக உலா.' : 'TOURS.'}</span>
            </h1>
            <p className={`${isLight ? 'text-slate-400' : 'text-slate-500'} font-black text-[10px] uppercase tracking-[10px] mt-4`}>Registry of Sacred Kanchipuram Sites</p>
          </div>
        </header>

        <section className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={tourType}
            className={`border-2 border-dashed rounded-[50px] p-8 md:p-12 relative overflow-hidden group transition-all shadow-2xl ${isLight ? 'bg-white border-black/10 hover:border-black/20' : 'bg-white/5 border-white/20 hover:border-white/40'}`}
          >
            <div className={`absolute top-0 right-0 p-12 text-9xl font-black italic pointer-events-none group-hover:opacity-10 transition-opacity ${isLight ? 'opacity-[0.02]' : 'opacity-5'}`}>
              {tourType === 'VISHNU' ? 'DIVYA' : 'SHIVA'}
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
               <div className="text-center md:text-left space-y-4">
                  <div className="flex items-center justify-center md:justify-start gap-3">
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: accentColor }} />
                    <p className={`text-[10px] font-black uppercase tracking-[5px] ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>Tactical Package Detected</p>
                  </div>
                  <h2 className={`text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none ${isLight ? 'text-black' : 'text-white'}`}>
                    {isTamil ? (tourType === 'VISHNU' ? 'முழு திவ்ய தேச தரிசனம்' : 'முழு சிவாலய தரிசனம்') : `FULL ${tourType} MISSION`}
                  </h2>
               </div>

               <div className={`backdrop-blur-3xl border p-8 rounded-[40px] flex flex-col items-center justify-center min-w-[240px] shadow-2xl ${isLight ? 'bg-slate-50 border-black/5' : 'bg-black/40 border-white/10'}`}>
                  <div className="flex justify-center w-full mb-6">
                    <div className="text-center">
                       <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Range</p>
                       <p className={`text-2xl font-black italic leading-none ${isLight ? 'text-black' : 'text-white'}`}>{fullTourData.distance}KM</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onSelectTemple(fullTourKey)}
                    className="w-full py-5 rounded-[25px] font-black uppercase tracking-[6px] text-[11px] shadow-2xl active:translate-y-1 transition-all border-b-4"
                    style={{ backgroundColor: accentColor, color: 'black', borderColor: 'rgba(0,0,0,0.2)' }}
                  >
                    {isTamil ? 'முன்பதிவு' : 'BOOKING ➔'}
                  </button>
               </div>
            </div>
          </motion.div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentTemples.slice(0, asSection ? 6 : currentTemples.length).map((temple, idx) => (
            <motion.div 
              key={temple.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`border p-8 rounded-[40px] group transition-all flex flex-col backdrop-blur-sm relative overflow-hidden ${isLight ? 'bg-white border-black/5 hover:bg-slate-50 hover:border-black/10' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
            >
              <div className="flex justify-between items-center mb-6">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-black italic text-lg" style={{ backgroundColor: accentColor }}>{idx + 1}</span>
                <button 
                  onClick={() => fetchTempleInsight(temple.id, temple.name)}
                  className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${isLight ? 'bg-yellow-400/10 text-yellow-700 border-yellow-400/20 hover:bg-yellow-400 hover:text-black' : 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20 hover:bg-yellow-400 hover:text-black'}`}
                >
                  {isIntelLoading[temple.id] ? 'SYNCING...' : 'DEEP INTEL'}
                </button>
              </div>
              <h4 className={`text-xl font-black italic uppercase leading-tight mb-4 ${isLight ? 'text-black' : 'text-white'}`}>{temple.name}</h4>
              
              <AnimatePresence>
                {templeIntel[temple.id] && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="mb-6 space-y-4"
                  >
                    <div className={`p-4 rounded-2xl border ${isLight ? 'bg-slate-100 border-black/5' : 'bg-black/40 border-white/5'}`}>
                      <p className={`text-[10px] font-bold leading-relaxed whitespace-pre-line italic ${isLight ? 'text-slate-600' : 'text-yellow-400/70'}`}>
                        {templeIntel[temple.id].text}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className={`text-[8px] font-bold uppercase tracking-widest leading-relaxed mb-6 flex-1 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>{temple.significance}</p>
              
              <button 
                onClick={() => onSelectTemple(`${temple.name} Pilgrimage`)}
                className={`w-full py-4 rounded-2xl border text-[8px] font-black uppercase tracking-[3px] transition-all ${isLight ? 'border-black/10 hover:bg-black hover:text-white' : 'border-white/10 hover:bg-white hover:text-black'}`}
              >
                SELECT DESTINATION
              </button>
            </motion.div>
          ))}
        </section>
        
        {asSection && (
          <div className="text-center pt-8">
            <button 
              onClick={onBack} 
              className="text-[10px] font-black text-yellow-500 uppercase tracking-[4px] hover:underline"
            >
              View Full Heritage Registry ➔
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};