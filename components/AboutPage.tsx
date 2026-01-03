
import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  onBack?: () => void;
  asSection?: boolean;
  t: any; 
  common: any;
  theme?: 'dark' | 'light';
}

export const AboutPage: React.FC<Props> = ({ onBack, asSection = false, t, common, theme = 'dark' }) => {
  const isLight = theme === 'light';

  return (
    <div className={`w-full ${asSection ? '' : 'min-h-screen pt-24'} ${isLight ? 'bg-white text-black' : 'bg-[#020617] text-white'} font-sans relative overflow-hidden`}>
      {!asSection && (
        <div className={`${isLight ? 'bg-slate-100 border-black' : 'bg-slate-900'} py-12 px-6 md:px-20 relative border-b`}>
          <div className="max-w-7xl mx-auto flex flex-col items-center relative z-10">
            <button 
              onClick={onBack}
              className="absolute left-6 md:left-20 top-1/2 -translate-y-1/2 text-yellow-400 font-black text-xs tracking-widest flex items-center gap-2 group"
            >
              <span className="group-hover:-translate-x-1 transition-transform">←</span> {common.back}
            </button>
            <h1 className={`text-3xl md:text-5xl font-black uppercase italic tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>ABOUT SG CALL TAXI</h1>
          </div>
        </div>
      )}

      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tight mb-10 leading-tight">
            FEW WORDS ABOUT US..
          </h2>
          <p className={`${isLight ? 'text-slate-600' : 'text-slate-400'} leading-relaxed font-bold text-[14px] max-w-5xl mx-auto text-center uppercase tracking-tighter opacity-80`}>
            {t.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-6 max-w-2xl mx-auto mb-28">
          {t.features.map((label: string, idx: number) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="text-[#FFC107] font-black text-xl">✓</span>
              <span className="text-[12px] font-black uppercase tracking-[2px]">{label}</span>
            </div>
          ))}
        </div>

        <div className="space-y-20 max-w-4xl mx-auto pb-10">
          <div className="text-center space-y-6">
            <h3 className="text-sm font-black text-[#FFC107] uppercase italic tracking-[4px] underline underline-offset-[16px] decoration-4 decoration-[#FFC107] mb-8 block">
              {t.missionTitle}
            </h3>
            <p className={`${isLight ? 'text-slate-600' : 'text-slate-400'} leading-relaxed font-bold text-[14px] uppercase tracking-tighter italic opacity-90 max-w-3xl mx-auto`}>
              {t.missionText}
            </p>
          </div>

          <div className="text-center space-y-6">
            <h3 className="text-sm font-black text-[#FFC107] uppercase italic tracking-[4px] underline underline-offset-[16px] decoration-4 decoration-[#FFC107] mb-8 block">
              {t.visionTitle}
            </h3>
            <p className={`${isLight ? 'text-slate-600' : 'text-slate-400'} leading-relaxed font-bold text-[14px] uppercase tracking-tighter italic opacity-90 max-w-3xl mx-auto`}>
              {t.visionText}
            </p>
          </div>
        </div>
      </section>

      <section className={`${isLight ? 'bg-slate-50' : 'bg-black/20'} py-24 px-6`}>
        <div className="max-w-7xl mx-auto text-center">
          <header className="mb-20 space-y-2">
            <span className="text-[10px] font-black text-[#FFC107] uppercase tracking-[6px] block">SG CALL TAXI</span>
            <h2 className="text-5xl md:text-6xl font-black uppercase italic tracking-tight">
              CUSTOMER REVIEWS
            </h2>
            <div className="w-28 h-1.5 bg-[#FFC107] mx-auto mt-6" />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.reviews.map((review: any, idx: number) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -10 }}
                className={`${isLight ? 'bg-white' : 'bg-white/5'} p-14 rounded-2xl shadow-xl border ${isLight ? 'border-black/10' : 'border-white/5'} flex flex-col justify-between`}
              >
                <div className={`${isLight ? 'text-slate-600' : 'text-slate-400'} italic font-bold leading-relaxed mb-12 text-[14px] uppercase tracking-tighter`}>
                  "{review.text}"
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-[13px] tracking-widest uppercase">{review.name}</h4>
                  <p className="text-[10px] font-black text-[#FFC107] uppercase tracking-widest">{review.location}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
