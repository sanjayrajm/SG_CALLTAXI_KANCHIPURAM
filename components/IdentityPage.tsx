import React from 'react';
import { motion } from 'framer-motion';

/**
 * DEPRECATED: This module has been pruned from the Neural Core.
 */
export const IdentityPage: React.FC<{ onBack: () => void; isTamil: boolean }> = ({ onBack, isTamil }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-12 text-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">Access Revoked.</h2>
        <p className="text-slate-500 uppercase tracking-widest text-[10px]">This grid node has been archived.</p>
        <button onClick={onBack} className="bg-yellow-400 text-black px-8 py-3 rounded-xl font-black uppercase text-[10px]">Return to Terminal</button>
      </motion.div>
    </div>
  );
};