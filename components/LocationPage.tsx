import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TAMIL_NADU_DISTRICTS, NEURAL_LOCATION_REGISTRY, DIVYADESAM_TEMPLES, SHIVA_TEMPLES } from '../constants';
import { BackgroundVideo } from './BackgroundVideo';
import { searchNeuralGrid } from '../geminiService';

interface Props {
  onBack: () => void;
  asSection?: boolean;
  t: any;
  common: any;
  theme?: 'dark' | 'light';
}

const TACTICAL_VIDEO_SRC = "https://taxi-video-website.vercel.app/taxi-video.mp4";

export const LocationPage: React.FC<Props> = ({ onBack, asSection = false, t, common, theme = 'dark' }) => {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const isLight = theme === 'light';

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn(err)
      );
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = await searchNeuralGrid(searchQuery, userLocation || undefined);
    setSearchResults(results);
    setIsSearching(false);
  };

  const gridContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.01
      }
    }
  };

  const gridItem = {
    hidden: { scale: 0.8, opacity: 0 },
    show: { scale: 1, opacity: 1 }
  };

  const selectedDistrictInfo = useMemo(() => {
    if (!selectedDistrict) return null;

    const fromRegistry = NEURAL_LOCATION_REGISTRY.filter(l => l.district === selectedDistrict);
    const fromDivyadesam = selectedDistrict === 'Kanchipuram' ? DIVYADESAM_TEMPLES : [];
    const fromShiva = selectedDistrict === 'Kanchipuram' ? SHIVA_TEMPLES : [];

    const allPois = [
      ...fromRegistry.map(p => ({ name: p.name, type: 'TRANSIT NODE' })),
      ...fromDivyadesam.map(p => ({ name: p.name, type: 'VISHNU TEMPLE' })),
      ...fromShiva.map(p => ({ name: p.name, type: 'SHIVA TEMPLE' }))
    ];

    const uniquePois = Array.from(new Map(allPois.map(item => [item.name, item])).values());
    
    return {
      name: selectedDistrict,
      pois: uniquePois.slice(0, 5)
    };
  }, [selectedDistrict]);

  return (
    <div className={`w-full ${asSection ? 'py-32' : 'min-h-screen pt-12'} ${isLight ? 'bg-white text-black' : 'bg-slate-950/10 text-white'} font-sans border-t ${isLight ? 'border-black/5' : 'border-white/5'} relative overflow-hidden`}>
      {!asSection && (
        <BackgroundVideo src={TACTICAL_VIDEO_SRC} theme={theme} overlayOpacity={isLight ? "bg-white/80" : "bg-slate-950/60"} />
      )}

      <main className={`relative z-10 px-6 md:px-20 max-w-7xl mx-auto flex flex-col gap-16`}>
        <motion.header 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-6 text-center lg:text-left"
        >
           <motion.span 
             initial={{ opacity: 0 }}
             whileInView={{ opacity: 1 }}
             transition={{ delay: 0.3 }}
             className="text-[10px] font-black text-yellow-500 uppercase tracking-[10px] block"
           >
            {t.subheading}
           </motion.span>
           <motion.h2 
             initial={{ opacity: 0, scale: 0.95 }} 
             whileInView={{ opacity: 1, scale: 1 }} 
             className={`text-6xl md:text-[8rem] font-black italic uppercase tracking-tighter leading-[0.85] whitespace-pre-line ${isLight ? 'text-black' : 'text-white'}`}
           >
            {t.heading}
           </motion.h2>
        </motion.header>

        <section className="max-w-3xl mx-auto w-full">
           <form onSubmit={handleSearch} className="relative group">
              <input 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="NEURAL GRID DISCOVERY: Search for hotels, temples, or nodes..."
                className={`w-full backdrop-blur-2xl border-2 p-8 rounded-[40px] font-black italic tracking-tighter outline-none focus:border-yellow-400 transition-all ${isLight ? 'bg-slate-50 border-black/5 text-black placeholder:text-slate-300' : 'bg-black/60 border-white/10 text-white placeholder:text-white/10'}`}
              />
              <button 
                type="submit" 
                disabled={isSearching}
                className="absolute right-6 top-1/2 -translate-y-1/2 bg-yellow-400 text-black px-10 py-4 rounded-3xl font-black uppercase text-[10px] tracking-widest shadow-2xl active:scale-95 transition-all"
              >
                {isSearching ? 'SCANNING...' : 'DEEP SCAN ➔'}
              </button>
           </form>
           
           <AnimatePresence>
             {searchResults && (
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: 20 }}
                 className={`mt-8 backdrop-blur-3xl border p-10 rounded-[50px] shadow-4xl relative overflow-hidden ${isLight ? 'bg-white border-yellow-400/40' : 'bg-slate-900/80 border-yellow-400/20'}`}
               >
                  <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
                  <div className="flex items-center gap-3 mb-6">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                    <p className="text-[10px] font-black text-yellow-600 uppercase tracking-[6px]">Deep Scan Results Secured</p>
                  </div>
                  <div className="space-y-6">
                    <p className={`font-bold italic leading-relaxed text-sm whitespace-pre-line ${isLight ? 'text-slate-600' : 'text-white'}`}>
                      {searchResults.text}
                    </p>
                    {searchResults.sources.length > 0 && (
                      <div className={`pt-6 border-t flex flex-wrap gap-4 ${isLight ? 'border-black/5' : 'border-white/10'}`}>
                        {searchResults.sources.map((s: any, i: number) => (
                          <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className={`border px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${isLight ? 'bg-slate-50 border-black/5 text-slate-400 hover:text-yellow-600 hover:border-yellow-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-yellow-400 hover:border-yellow-400'}`}>
                             <span>📍</span> {s.title || "MAP NODE"}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setSearchResults(null)} className="absolute top-8 right-8 text-slate-400 font-black">✕</button>
               </motion.div>
             )}
           </AnimatePresence>
        </section>

        <div className="flex flex-col gap-10">
          <section className="relative">
             <motion.div 
               initial={{ opacity: 0, y: 40 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               className={`backdrop-blur-3xl border-2 p-6 md:p-12 rounded-[60px] relative overflow-hidden shadow-4xl ${isLight ? 'bg-slate-50 border-black/5' : 'bg-slate-900/40 border-white/5'}`}
             >
                <div className={`absolute inset-0 tactical-grid ${isLight ? 'opacity-[0.02]' : 'opacity-5'}`} />
                <motion.div 
                  variants={gridContainer}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.1 }}
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 relative z-10"
                >
                  {TAMIL_NADU_DISTRICTS.map(district => (
                    <motion.div 
                      key={district}
                      variants={gridItem}
                      onHoverStart={() => setHoveredDistrict(district)}
                      onHoverEnd={() => setHoveredDistrict(null)}
                      onClick={() => setSelectedDistrict(selectedDistrict === district ? null : district)}
                      whileHover={{ scale: 1.05, y: -2 }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                        selectedDistrict === district 
                        ? 'bg-yellow-400 border-white text-black shadow-yellow-tactical z-20' 
                        : hoveredDistrict === district
                        ? (isLight ? 'bg-slate-200 border-yellow-400/50 text-black' : 'bg-white/10 border-yellow-400/50 text-white')
                        : (isLight ? 'bg-white border-black/5 text-slate-400' : 'bg-white/5 border-white/10 text-slate-500')
                      }`}
                    >
                      {selectedDistrict === district && (
                        <motion.div 
                          layoutId="activeGlow"
                          className="absolute inset-0 bg-white/20"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        />
                      )}
                      <span className="text-[9px] font-black uppercase tracking-widest block relative z-10">{district}</span>
                    </motion.div>
                  ))}
                </motion.div>
             </motion.div>
          </section>

          <AnimatePresence>
            {selectedDistrictInfo && (
              <motion.section
                initial={{ opacity: 0, height: 0, y: -20 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -20 }}
                className="overflow-hidden"
              >
                <div className={`backdrop-blur-3xl border rounded-[50px] p-10 md:p-14 space-y-10 shadow-4xl relative ${isLight ? 'bg-white border-yellow-400/40' : 'bg-black/60 border-yellow-400/20'}`}>
                  <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
                  
                  <div className={`flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-8 relative z-10 ${isLight ? 'border-black/5' : 'border-white/5'}`}>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                        <p className="text-[10px] font-black text-yellow-600 uppercase tracking-[4px]">Regional Neural Registry</p>
                      </div>
                      <h3 className={`text-4xl md:text-6xl font-black italic uppercase tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>
                        Sector: {selectedDistrictInfo.name}
                      </h3>
                    </div>
                    <button 
                      onClick={() => setSelectedDistrict(null)}
                      className={`px-6 py-3 rounded-xl border text-[9px] font-black uppercase tracking-[3px] transition-all ${isLight ? 'bg-slate-100 border-black/5 text-slate-500 hover:bg-slate-200' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                    >
                      Clear Selection ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {selectedDistrictInfo.pois.map((poi, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={`flex flex-col p-6 rounded-[30px] border transition-all group ${isLight ? 'bg-slate-50 border-black/5 hover:border-yellow-400/40' : 'bg-white/5 border-white/10 hover:border-yellow-400/40'}`}
                      >
                        <div className="flex justify-between items-start mb-4">
                           <span className="text-yellow-500 text-xs font-black">0{idx + 1}</span>
                           <span className={`text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${isLight ? 'bg-white text-slate-400' : 'bg-black/40 text-slate-600'}`}>{poi.type}</span>
                        </div>
                        <h4 className={`text-lg font-black uppercase italic tracking-tighter transition-colors ${isLight ? 'text-black group-hover:text-yellow-600' : 'text-white group-hover:text-yellow-400'}`}>{poi.name}</h4>
                        <button className={`mt-6 text-[8px] font-black uppercase tracking-[3px] transition-colors text-left flex items-center gap-2 ${isLight ? 'text-slate-400 group-hover:text-black' : 'text-slate-500 group-hover:text-white'}`}>
                          INITIATE SCAN ➔
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>

      {!asSection && (
        <footer className={`text-center py-24 opacity-20 relative z-10 border-t mt-20 ${isLight ? 'border-black/5' : 'border-white/5'}`}>
           <p className="text-[10px] font-black uppercase tracking-[15px] italic">SG Neural Link Terminal // 2025</p>
        </footer>
      )}
    </div>
  );
};