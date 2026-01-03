import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { InstagramPost, InstagramProfile, InstagramHighlight } from '../types';

interface Props {
  posts?: InstagramPost[];
  profile?: InstagramProfile;
}

export const InstagramReels: React.FC<Props> = ({ posts = [], profile }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragWidth, setDragWidth] = useState(0);
  const [selectedHighlight, setSelectedHighlight] = useState<InstagramHighlight | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (scrollRef.current) {
        setDragWidth(scrollRef.current.scrollWidth - scrollRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [posts, profile?.highlights]);

  if (!profile) return null;

  return (
    <div className="w-full py-16 md:py-32 bg-[#020617] text-white border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full tactical-grid opacity-10 pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-4 md:px-0 relative z-10">
        
        {/* PROFILE HEADER */}
        <header className="flex flex-col md:flex-row items-center gap-8 md:gap-16 mb-12">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            className="relative group cursor-pointer"
          >
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full p-1 bg-gradient-to-tr from-[#FFC107] via-[#E4405F] to-[#833AB4]">
              <div className="w-full h-full rounded-full bg-black p-1">
                <img 
                  src={profile.profileImg} 
                  className="w-full h-full rounded-full object-cover transition-transform group-hover:scale-105 duration-700" 
                  alt="Profile"
                />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#0095F6] border-4 border-[#020617] rounded-full flex items-center justify-center text-[10px] text-white font-bold">
              ✓
            </div>
          </motion.div>

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">@{profile.username}</h1>
              <div className="flex gap-2">
                 <button className="bg-white/10 px-6 py-1.5 rounded-lg text-xs font-bold hover:bg-white/20 transition-all border border-white/5">Follow</button>
                 <button className="bg-white/10 px-6 py-1.5 rounded-lg text-xs font-bold hover:bg-white/20 transition-all border border-white/5">Message</button>
              </div>
            </div>

            <div className="flex justify-center md:justify-start gap-8 md:gap-12 py-2 border-y border-white/5 md:border-none">
              <div className="text-center md:text-left">
                <span className="font-bold">{profile.posts}</span> <span className="text-slate-400 text-xs uppercase tracking-widest ml-1">posts</span>
              </div>
              <div className="text-center md:text-left">
                <span className="font-bold">{profile.followers}</span> <span className="text-slate-400 text-xs uppercase tracking-widest ml-1">followers</span>
              </div>
              <div className="text-center md:text-left">
                <span className="font-bold">{profile.following}</span> <span className="text-slate-400 text-xs uppercase tracking-widest ml-1">following</span>
              </div>
            </div>

            <div className="space-y-1 text-sm">
              <p className="font-bold text-base">{profile.name}</p>
              {profile.bioLines.map((line, idx) => (
                <p key={idx} className="text-slate-400">{line}</p>
              ))}
              <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 font-medium hover:underline flex items-center gap-1 justify-center md:justify-start mt-2">
                 🔗 {profile.websiteUrl.replace('https://', '').replace('www.', '')}
              </a>
            </div>
          </div>
        </header>

        {/* HIGHLIGHTS / STORIES BAR */}
        {profile.highlights && profile.highlights.length > 0 && (
          <div className="overflow-x-auto no-scrollbar flex gap-6 pb-12 border-b border-white/10 mb-8 px-4 md:px-0">
            {profile.highlights.map((item) => (
              <motion.div 
                key={item.id} 
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedHighlight(item)}
                className="flex flex-col items-center gap-3 shrink-0 group cursor-pointer"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-slate-700 p-1 group-hover:border-yellow-400 transition-colors">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center relative">
                    <img src={item.img} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt={item.label} />
                    {item.icon && <span className="absolute text-xl pointer-events-none group-hover:scale-125 transition-transform">{item.icon}</span>}
                  </div>
                </div>
                <span className="text-[10px] font-black text-slate-500 group-hover:text-white transition-colors whitespace-nowrap uppercase tracking-tighter">{item.label}</span>
              </motion.div>
            ))}
          </div>
        )}

        {/* FEED SWIPER */}
        <div className="w-full overflow-hidden" ref={scrollRef}>
          <motion.div 
            className="flex gap-4 md:gap-6 w-max cursor-grab active:cursor-grabbing px-4 md:px-0"
            drag="x"
            dragConstraints={{ right: 0, left: -dragWidth }}
          >
            {posts.length > 0 ? posts.map((post) => (
              <motion.a
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -10 }}
                className="relative w-[75vw] sm:w-[280px] aspect-[9/16] bg-slate-900 rounded-[30px] overflow-hidden border border-white/10 group shadow-2xl shrink-0"
              >
                {post.videoUrl ? (
                  <video 
                    src={post.videoUrl} 
                    muted 
                    autoPlay 
                    loop 
                    playsInline 
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                ) : (
                  <img 
                    src={post.img} 
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" 
                    alt="Post"
                  />
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                
                <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md p-2 rounded-full z-10 border border-white/10">
                  <span className="text-xs">{post.videoUrl ? '▶' : '📸'}</span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-8 z-10">
                   <p className="text-[10px] font-black uppercase tracking-[4px] text-yellow-400 italic mb-2 truncate">{post.label}</p>
                   <div className="flex items-center justify-between">
                     <div className="flex gap-4">
                       <div className="flex flex-col">
                         <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Views</span>
                         <span className="text-sm font-bold">{post.views}</span>
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Likes</span>
                         <span className="text-sm font-bold">{post.likes}</span>
                       </div>
                     </div>
                     <span className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 group-hover:bg-yellow-400 group-hover:text-black transition-all">➔</span>
                   </div>
                </div>
              </motion.a>
            )) : (
              <div className="w-full py-40 text-center text-slate-800 font-black uppercase tracking-[15px] italic">Awaiting Satellite Link</div>
            )}
          </motion.div>
        </div>

        {/* SYNC STATUS FOOTER */}
        <div className="mt-16 flex flex-col items-center gap-6">
           <div className="w-full h-0.5 bg-white/5 relative overflow-hidden rounded-full">
             <motion.div 
               animate={{ x: ['-100%', '300%'] }} 
               transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
               className="absolute inset-0 w-1/3 bg-yellow-400/20" 
             />
           </div>
           <div className="flex items-center gap-3">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-[12px] italic">Deep Signal Sync Active</p>
           </div>
        </div>
      </div>

      {/* STORY VIEWER MODAL */}
      <AnimatePresence>
        {selectedHighlight && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-[#020617]/95 backdrop-blur-3xl flex items-center justify-center p-0 md:p-10"
            onClick={() => setSelectedHighlight(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="relative w-full max-w-lg aspect-[9/16] bg-black rounded-none md:rounded-[40px] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] border border-white/10"
              onClick={e => e.stopPropagation()}
            >
              <img src={selectedHighlight.img} className="w-full h-full object-cover" alt="Story" />
              
              <div className="absolute top-4 left-4 right-4 flex gap-1 z-20">
                <div className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                   <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 5 }}
                    onAnimationComplete={() => setSelectedHighlight(null)}
                    className="h-full bg-yellow-400" 
                   />
                </div>
              </div>

              <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-20">
                 <div className="flex items-center gap-3">
                    <img src={profile.profileImg} className="w-8 h-8 rounded-full border border-white/20" alt="" />
                    <span className="text-xs font-bold">{profile.username}</span>
                    <span className="text-[10px] text-white/40">Real Time</span>
                 </div>
                 <button onClick={() => setSelectedHighlight(null)} className="text-white text-2xl p-2">✕</button>
              </div>

              <div className="absolute bottom-10 left-0 right-0 p-8 z-20 text-center">
                 <h3 className="text-2xl font-black italic uppercase tracking-tighter text-yellow-400 mb-2">{selectedHighlight.label}</h3>
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};