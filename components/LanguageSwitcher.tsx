
import React from 'react';
import { motion } from 'framer-motion';
import { Language } from '../types';

interface Props {
  current: Language;
  onChange: (lang: Language) => void;
}

export const LanguageSwitcher: React.FC<Props> = ({ current, onChange }) => {
  return (
    <div className="flex bg-black/40 backdrop-blur-xl p-1 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group">
      {/* Moving Background Highlight */}
      <motion.div 
        layoutId="lang-bg"
        className="absolute inset-y-1 bg-yellow-400 rounded-xl z-0"
        initial={false}
        animate={{ 
          x: current === Language.ENGLISH ? 0 : '100%',
          width: '50%'
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
      
      <button
        onClick={() => onChange(Language.ENGLISH)}
        className={`relative z-10 px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors duration-300 flex items-center gap-2 ${
          current === Language.ENGLISH ? 'text-black' : 'text-slate-500 hover:text-white'
        }`}
      >
        <span className="hidden sm:inline">ENG</span>
        <span className="sm:hidden">EN</span>
      </button>

      <button
        onClick={() => onChange(Language.TAMIL)}
        className={`relative z-10 px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors duration-300 flex items-center gap-2 font-latha ${
          current === Language.TAMIL ? 'text-black' : 'text-slate-500 hover:text-white'
        }`}
      >
        <span className="hidden sm:inline">தமிழ்</span>
        <span className="sm:hidden">த</span>
      </button>

      {/* Decorative Scanning Line */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
    </div>
  );
};
