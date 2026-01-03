import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Vehicle, Language } from '../types';
import { DISTANCE_SLOTS } from '../constants';
import { TRANSLATIONS } from '../translations';

interface Props {
  onBack?: () => void;
  onBook: () => void;
  asSection?: boolean;
  vehicles: Vehicle[];
  lang?: Language;
  theme?: 'dark' | 'light';
}

export const TariffPage: React.FC<Props> = ({ onBack, onBook, asSection = false, vehicles, lang = Language.ENGLISH, theme = 'dark' }) => {
  const t = TRANSLATIONS[lang].tariffs;
  const common = TRANSLATIONS[lang].common;
  const [activeMode, setActiveMode] = useState<'AC' | 'NON_AC'>('AC');
  const isLight = theme === 'light';

  return (
    <div className={`w-full ${asSection ? 'py-16 px-4 md:px-8' : 'min-h-screen pt-24 px-4 md:px-8'} ${isLight ? 'bg-white text-black' : 'bg-transparent text-white'} font-sans flex flex-col space-y-12 relative overflow-hidden`}>
      <div className={`absolute inset-0 tactical-grid ${isLight ? 'opacity-5' : 'opacity-10'} pointer-events-none`} />
      
      {!asSection && (
        <header className="flex justify-between items-center relative z-10 max-w-7xl mx-auto w-full">
          <button onClick={onBack} className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all group backdrop-blur-md px-6 py-3 rounded-2xl border ${isLight ? 'bg-slate-100 border-black/10 text-black hover:bg-slate-200' : 'bg-black/40 border-white/10 text-white hover:text-yellow-400'}`}>
            <span>←</span> {common.back}
          </button>
        </header>
      )}

      <main className="max-w-7xl mx-auto w-full flex-1 flex flex-col gap-12 relative z-10">
         <div className="flex flex-col items-center gap-8">
            <div className="text-center space-y-4">
               <h2 className="text-4xl md:text-7xl font-black uppercase tracking-tight italic text-glow-yellow">{t.heading}</h2>
               <p className={`${isLight ? 'text-slate-500' : 'text-slate-400'} font-black uppercase text-[10px] tracking-[10px]`}>{t.subheading}</p>
            </div>

            <div className={`backdrop-blur-2xl p-1.5 rounded-[24px] border shadow-2xl relative group ${isLight ? 'bg-slate-100 border-black/5' : 'bg-black/60 border-white/10'}`}>
               <div className="absolute inset-0 bg-yellow-400/5 rounded-[24px] blur-xl group-hover:opacity-100 opacity-0 transition-opacity pointer-events-none" />
               <button 
                onClick={() => setActiveMode('NON_AC')} 
                className={`relative z-10 px-8 py-3 rounded-[18px] font-black text-[10px] uppercase tracking-widest transition-all duration-300 ${activeMode === 'NON_AC' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(255,193,7,0.3)]' : (isLight ? 'text-slate-400 hover:text-black' : 'text-slate-500 hover:text-white')}`}
               >
                NON-AC
               </button>
               <button 
                onClick={() => setActiveMode('AC')} 
                className={`relative z-10 px-8 py-3 rounded-[18px] font-black text-[10px] uppercase tracking-widest duration-300 ${activeMode === 'AC' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(255,193,7,0.3)]' : (isLight ? 'text-slate-400 hover:text-black' : 'text-slate-500 hover:text-white')}`}
               >
                AC
               </button>
            </div>
         </div>

         <div className={`backdrop-blur-3xl border rounded-[60px] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.5)] ${isLight ? 'bg-white border-black/10' : 'bg-black/40 border-white/10'}`}>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full border-collapse">
                <thead>
                    <tr className={isLight ? 'bg-slate-50' : 'bg-white/5'}>
                      <th className={`p-8 text-left text-[11px] font-black uppercase tracking-[4px] border-b ${isLight ? 'text-slate-400 border-black/5' : 'text-slate-500 border-white/10'}`}>{common.distance}</th>
                      {vehicles.map(v => (
                        <th key={v.id} className={`p-8 text-center border-b min-w-[160px] ${isLight ? 'border-black/5' : 'border-white/10'}`}>
                            <p className="text-yellow-400 font-black uppercase text-base italic tracking-tighter leading-none">{v.id}</p>
                            <p className="text-[8px] text-slate-600 uppercase tracking-widest mt-2">{t.class}</p>
                        </th>
                      ))}
                    </tr>
                </thead>
                <tbody className={`divide-y ${isLight ? 'divide-black/5' : 'divide-white/5'}`}>
                    {DISTANCE_SLOTS.map((slot, idx) => (
                      <tr key={slot} className={`transition-colors group ${isLight ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                        <td className={`p-6 md:p-8 font-black transition-colors text-xs italic tracking-widest ${isLight ? 'text-slate-400 group-hover:text-black' : 'text-slate-400 group-hover:text-yellow-400'}`}>{slot}</td>
                        {vehicles.map(v => {
                          const price = activeMode === 'AC' ? v.tariff?.ac?.[idx] : v.tariff?.nonAc?.[idx];
                          return (
                            <td key={v.id} className={`p-6 md:p-8 text-center text-xl md:text-3xl font-black tabular-nums italic tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>
                                {price ? `₹${price}` : '--'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                </tbody>
                <tfoot className="bg-yellow-400 text-black">
                    <tr>
                      <td className="p-8 font-black uppercase text-[12px] tracking-[6px] italic">{t.extraKm}</td>
                      {vehicles.map(v => (
                        <td key={v.id} className="p-8 text-center font-black text-xl md:text-2xl italic tabular-nums tracking-tighter">
                            ₹{activeMode === 'AC' ? v.tariff?.extraKm.ac : v.tariff?.extraKm.nonAc}/KM
                        </td>
                      ))}
                    </tr>
                </tfoot>
              </table>
            </div>
         </div>

         <div className="flex justify-center pb-12">
            <button 
              onClick={onBook} 
              className="bg-yellow-400 text-black px-16 py-6 rounded-[30px] font-black text-2xl italic uppercase shadow-yellow-tactical border-b-8 border-yellow-600 transition-all"
            >
              BOOK NOW
            </button>
         </div>
      </main>
    </div>
  );
};