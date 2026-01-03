import React from 'react';
import { motion } from 'framer-motion';

export const InstagramFeed: React.FC = () => {
  // Brand items for direct navigation since we're in a SPA (Vite) environment without a backend proxy
  const brandItems = [
    { id: '1', caption: 'Elite Temple Tours', img: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?auto=format&fit=crop&q=80&w=400', url: 'https://www.instagram.com/sgcalltaxi' },
    { id: '2', caption: 'Safety First Protocol', img: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=400', url: 'https://www.instagram.com/sgcalltaxi' },
    { id: '3', caption: 'Kanchipuram Heritage', img: 'https://images.unsplash.com/photo-1600675294541-e9702206413b?auto=format&fit=crop&q=80&w=400', url: 'https://www.instagram.com/sgcalltaxi' }
  ];

  return (
    <section className="py-24 bg-transparent relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="space-y-2">
            <span className="text-yellow-400 font-black uppercase text-[10px] tracking-[8px]">Live Transmission</span>
            <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter text-white">Latest @sgcalltaxi</h2>
          </div>
          <a 
            href="https://www.instagram.com/sgcalltaxi" 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-white/5 border border-white/10 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all"
          >
            Follow on IG ➔
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
          {brandItems.map((item) => (
            <motion.a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -10, scale: 1.02 }}
              className="group relative aspect-square bg-slate-900 rounded-[30px] overflow-hidden border border-white/10 shadow-2xl"
            >
              <img 
                src={item.img} 
                alt={item.caption}
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                loading="lazy"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                <p className="text-[10px] text-white/70 line-clamp-2 leading-relaxed font-black uppercase italic">
                  {item.caption}
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};