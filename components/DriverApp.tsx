
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DriverProfile, Booking, BookingStatus, Language } from '../types';
import { sgNotify } from '../services/NotificationService';
import { getTacticalRouteIntel } from '../geminiService';

interface Props {
  profile: DriverProfile;
  bookings: Booking[];
  onStatusChange: (isOnline: boolean) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onLogout: () => void;
  theme?: 'dark' | 'light';
  lang?: Language;
}

type DriverTab = 'DASHBOARD' | 'HISTORY' | 'PROFILE';

/**
 * SG NEURAL CORE: Radar Component
 * Provides high-fidelity visual feedback during grid scanning.
 */
const NeuralRadar: React.FC<{ active: boolean }> = ({ active }) => (
  <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto mb-8">
    {/* Outer Ring */}
    <div className={`absolute inset-0 rounded-full border-2 border-dashed transition-colors duration-1000 ${active ? 'border-yellow-400/40 animate-[spin_10s_linear_infinite]' : 'border-slate-800'}`} />
    
    {/* Inner Scan Line */}
    <AnimatePresence>
      {active && (
        <motion.div 
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-yellow-400/20 via-transparent to-transparent origin-center z-10"
          style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 50%)' }}
        />
      )}
    </AnimatePresence>

    {/* Center Core */}
    <div className="absolute inset-4 rounded-full border border-white/5 bg-black/40 backdrop-blur-sm flex items-center justify-center overflow-hidden">
      <div className={`w-2 h-2 rounded-full ${active ? 'bg-yellow-400 shadow-[0_0_15px_#FFC107] animate-ping' : 'bg-slate-700'}`} />
      
      {/* Dynamic "Blips" for simulation */}
      {active && [1, 2, 3].map(i => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 1, 0], 
            scale: [0, 1.2],
            x: [0, (i % 2 === 0 ? 40 : -40)],
            y: [0, (i === 1 ? -30 : 20)]
          }}
          transition={{ repeat: Infinity, duration: 2, delay: i * 0.7 }}
          className="absolute w-1.5 h-1.5 bg-yellow-400 rounded-full blur-[1px]"
        />
      ))}
    </div>
  </div>
);

export const DriverApp: React.FC<Props> = ({ profile, bookings, onStatusChange, onUpdateBookingStatus, onLogout, theme = 'dark' }) => {
  const [activeTab, setActiveTab] = useState<DriverTab>('DASHBOARD');
  const [online, setOnline] = useState(profile.isOnline);
  const [intel, setIntel] = useState<any>(null);
  const [selectedPending, setSelectedPending] = useState<Booking | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const isLight = theme === 'light';

  const activeMission = useMemo(() => bookings.find(b => b.status === BookingStatus.ASSIGNED || b.status === BookingStatus.ON_TRIP) || null, [bookings]);
  const pendingMissions = useMemo(() => bookings.filter(b => b.status === BookingStatus.PENDING), [bookings]);

  useEffect(() => { setOnline(profile.isOnline); }, [profile.isOnline]);

  useEffect(() => {
    const fetchIntel = async () => {
      if (activeMission && online) {
        try {
          setIsSyncing(true);
          const res = await getTacticalRouteIntel(activeMission.pickup, activeMission.drop);
          setIntel(res);
          setTimeout(() => setIsSyncing(false), 800);
        } catch (e) { 
          setIsSyncing(false); 
          setIntel({ distanceKm: 12.4, durationMin: 22 }); // Simulation fallback
        }
      }
    };
    fetchIntel();
  }, [activeMission?.id, online]);

  const toggleOnline = () => {
    const nextState = !online;
    setOnline(nextState);
    onStatusChange(nextState);
    sgNotify.playSmsSound();
    if ('vibrate' in navigator) navigator.vibrate([20, 100, 20]);
  };

  const stats = useMemo(() => {
    const completed = bookings.filter(b => b.status === BookingStatus.COMPLETED);
    return { 
      earnings: completed.reduce((a, b) => a + (b.fare || 0), 0),
      count: completed.length 
    };
  }, [bookings]);

  const pilotImage = profile.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.id}`;

  return (
    <div className={`fixed inset-0 z-[6000] font-sans overflow-hidden select-none flex flex-col transition-colors duration-700 ${isLight ? 'bg-slate-50' : 'bg-[#020617]'}`}>
      {/* Background Grid */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className={`absolute inset-0 tactical-grid ${isLight ? 'opacity-[0.03]' : 'opacity-10'}`} />
        <div className={`absolute inset-0 bg-gradient-to-b from-transparent ${isLight ? 'to-white' : 'to-black/40'}`} />
      </div>

      {/* Top Status Bar */}
      <div className={`relative z-50 h-10 flex items-center justify-between px-6 text-[7px] font-black uppercase tracking-[4px] border-b transition-colors ${isLight ? 'bg-slate-100 border-black/5 text-slate-400' : 'bg-black/60 border-white/5 text-slate-500'}`}>
         <div className="flex gap-6">
           <span className="flex items-center gap-2">
             <div className="w-1 h-1 bg-yellow-500 rounded-full animate-pulse" />
             NODE: {profile.id}
           </span>
           <span className="flex items-center gap-2">
             <div className={`w-1 h-1 rounded-full ${online ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-red-500'}`} />
             COMMS: {online ? 'ENCRYPTED' : 'OFFLINE'}
           </span>
         </div>
         <div className="flex gap-4">
            <span className="hidden sm:inline">LATENCY: 42ms</span>
            <span>{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
         </div>
      </div>

      {/* Main Header */}
      <header className={`relative z-40 p-5 md:p-8 flex justify-between items-center backdrop-blur-3xl border-b transition-all ${isLight ? 'bg-white/80 border-black/5 text-black' : 'bg-black/40 border-white/10 text-white'}`}>
        <div className="flex items-center gap-4 md:gap-6">
           <motion.div 
            whileTap={{ scale: 0.95 }}
            className="relative"
           >
             <div className={`w-14 h-14 md:w-20 md:h-20 rounded-[24px] border-2 shadow-2xl transition-all duration-500 p-1 overflow-hidden ${online ? 'border-yellow-400 bg-yellow-400/5' : 'border-slate-700 bg-slate-800'}`}>
               <img src={pilotImage} className="w-full h-full rounded-[18px] object-cover" alt="Pilot" />
             </div>
             <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full border-4 ${isLight ? 'border-white' : 'border-[#020617]'} ${online ? 'bg-green-500 shadow-[0_0_15px_#22c55e]' : 'bg-red-500'}`} />
           </motion.div>
           <div>
             <h2 className="text-xl md:text-4xl font-black uppercase italic tracking-tighter leading-none">{profile.name}</h2>
             <div className="flex items-center gap-2 mt-1">
               <span className="text-[8px] font-black uppercase tracking-[2px] opacity-40">{profile.vehicleNo}</span>
               <span className="text-yellow-500 text-[8px] font-black">★ {profile.rating || 5.0}</span>
             </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={toggleOnline} 
            className={`h-14 md:h-16 px-6 md:px-10 rounded-[28px] border-2 flex items-center gap-4 transition-all duration-500 group relative overflow-hidden ${online ? 'bg-yellow-400 border-yellow-500 text-black shadow-yellow-tactical' : (isLight ? 'bg-slate-100 border-slate-200 text-slate-400' : 'bg-white/5 text-slate-500 border-white/5')}`}
          >
            <span className="text-[10px] font-black uppercase tracking-[3px]">{online ? 'OPERATIONAL' : 'OFFLINE'}</span>
            <div className={`w-3 h-3 rounded-full transition-all duration-500 ${online ? 'bg-black animate-pulse' : 'bg-slate-500'}`} />
          </button>
          <button onClick={onLogout} className={`w-14 h-14 md:w-16 md:h-16 rounded-[24px] border flex items-center justify-center text-xl transition-all ${isLight ? 'bg-white border-black/5 hover:bg-red-50' : 'bg-white/5 border-white/10 hover:bg-red-500/20'}`}>🚪</button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative z-10 p-6 md:p-12 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {activeTab === 'DASHBOARD' && (
            <motion.div 
              key="dash" 
              initial={{ opacity: 0, scale: 0.98 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.02 }} 
              className="w-full max-w-5xl space-y-10"
            >
              {activeMission ? (
                <div className={`group p-8 md:p-16 rounded-[60px] md:rounded-[80px] shadow-[0_40px_100px_rgba(0,0,0,0.4)] relative overflow-hidden border-2 transition-all duration-700 ${isLight ? 'bg-white border-black text-black' : 'bg-yellow-400 border-white/20 text-black'}`}>
                   <div className="absolute inset-0 tactical-grid opacity-10" />
                   
                   <div className="relative z-10 space-y-12">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-10">
                         <div className="space-y-6 flex-1">
                            <div className="flex items-center gap-3">
                              <span className="px-3 py-1 bg-black/10 rounded-full text-[8px] font-black uppercase tracking-widest">Live Mission</span>
                              <span className="text-[10px] font-black uppercase tracking-[4px] opacity-40">#{activeMission.id}</span>
                            </div>
                            <div className="space-y-2">
                               <h3 className="text-5xl md:text-9xl font-black italic uppercase tracking-tighter leading-[0.8] transition-transform duration-700 group-hover:scale-[1.02] origin-left">
                                 {activeMission.drop}
                               </h3>
                               <div className="flex items-center gap-4 mt-6">
                                  <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-xs">📍</div>
                                  <p className="text-lg md:text-3xl font-bold uppercase italic opacity-60">Extraction: {activeMission.pickup}</p>
                               </div>
                            </div>
                         </div>
                         <motion.div 
                          initial={{ x: 20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          className="bg-black text-yellow-400 px-10 py-8 md:px-14 md:py-12 rounded-[45px] text-center min-w-[200px] shadow-2xl border-b-[12px] border-yellow-600"
                         >
                            <p className="text-[10px] font-black uppercase tracking-[6px] opacity-50 mb-3">AUTH CODE</p>
                            <p className="text-5xl md:text-7xl font-black italic tracking-[12px]">{activeMission.otp}</p>
                         </motion.div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                         {[
                           { label: 'RANGE', val: `${intel?.distanceKm || '--'} KM`, icon: '🛣️' },
                           { label: 'YIELD', val: `₹${activeMission.fare}`, icon: '💰' },
                           { label: 'EST. TIME', val: `${intel?.durationMin || '--'} MIN`, icon: '⏱️' },
                           { label: 'CLIENT', val: activeMission.customerName.split(' ')[0].toUpperCase(), icon: '👤' },
                         ].map((item, i) => (
                           <div key={i} className="bg-black/5 backdrop-blur-md p-6 rounded-[35px] border border-black/5 transition-all hover:bg-black/10">
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[8px] font-black uppercase tracking-widest opacity-40">{item.label}</span>
                                <span className="text-sm">{item.icon}</span>
                              </div>
                              <p className="text-xl md:text-2xl font-black italic tracking-tighter leading-none">{item.val}</p>
                           </div>
                         ))}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        {activeMission.status === BookingStatus.ASSIGNED ? (
                          <button 
                            onClick={() => { onUpdateBookingStatus(activeMission.id, BookingStatus.ON_TRIP); sgNotify.playSmsSound(); }} 
                            className="flex-1 py-7 md:py-9 rounded-[40px] bg-black text-white font-black uppercase tracking-[10px] text-xl shadow-2xl border-b-8 border-slate-800 active:translate-y-1 transition-all"
                          >
                            COMMENCE MISSION
                          </button>
                        ) : (
                          <button 
                            onClick={() => { onUpdateBookingStatus(activeMission.id, BookingStatus.COMPLETED); sgNotify.playNewMissionSound(); }} 
                            className="flex-1 py-7 md:py-9 rounded-[40px] bg-green-500 text-black font-black uppercase tracking-[10px] text-xl shadow-2xl border-b-8 border-green-700 active:translate-y-1 transition-all"
                          >
                            MISSION COMPLETE
                          </button>
                        )}
                        <button 
                          onClick={() => onUpdateBookingStatus(activeMission.id, BookingStatus.CANCELLED)} 
                          className="px-10 py-7 md:py-9 rounded-[40px] border-2 border-black/10 text-red-600 font-black uppercase tracking-[4px] text-[11px] hover:bg-red-50 transition-all"
                        >
                          ABORT
                        </button>
                      </div>
                   </div>
                </div>
              ) : (
                <div className="text-center py-10 md:py-20 flex flex-col items-center">
                   <NeuralRadar active={online} />
                   
                   <div className="space-y-6 max-w-lg">
                      <h3 className={`text-4xl md:text-7xl font-black italic uppercase tracking-tighter leading-none ${isLight ? 'text-black' : 'text-white'}`}>
                        {online ? 'GRID SCANNING' : 'SYSTEM STANDBY'}
                      </h3>
                      <p className={`text-[10px] font-black uppercase tracking-[8px] ${online ? 'text-yellow-500 animate-pulse' : 'text-slate-600'}`}>
                        {online ? 'Ready for tactical mission dispatch' : 'Establish signal to receive missions'}
                      </p>
                   </div>

                   {online && pendingMissions.length > 0 && (
                     <div className="w-full mt-16 space-y-4">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[10px]">Transmission Alerts ({pendingMissions.length})</p>
                        {pendingMissions.map(m => (
                          <motion.div 
                            key={m.id} 
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            onClick={() => { setSelectedPending(m); sgNotify.playSmsSound(); }} 
                            className={`group p-8 rounded-[40px] border-2 cursor-pointer transition-all duration-300 flex items-center justify-between shadow-xl ${isLight ? 'bg-white border-black/5 hover:border-yellow-400' : 'bg-white/5 border-white/5 hover:bg-yellow-400/10 hover:border-yellow-400/40'}`}
                          >
                             <div className="text-left space-y-1">
                                <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">Mission Requisition: {m.customerName}</p>
                                <h4 className={`text-2xl md:text-3xl font-black italic uppercase tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>{m.drop}</h4>
                             </div>
                             <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-black flex items-center justify-center text-xl group-hover:scale-110 transition-transform">➔</div>
                          </motion.div>
                        ))}
                     </div>
                   )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'HISTORY' && (
            <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-4xl space-y-6">
               <div className="flex justify-between items-end mb-10">
                  <h3 className={`text-5xl font-black italic uppercase tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>Mission Logs.</h3>
                  <p className="text-yellow-500 font-black text-[10px] uppercase tracking-widest">{stats.count} Operations Logged</p>
               </div>
               
               <div className="space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar pr-2">
                 {bookings.filter(b => b.status === BookingStatus.COMPLETED).slice().reverse().map(b => (
                   <div key={b.id} className={`p-8 rounded-[40px] border flex justify-between items-center transition-all hover:scale-[1.01] ${isLight ? 'bg-white border-black/5 shadow-lg' : 'bg-white/5 border-white/10'}`}>
                      <div className="space-y-1">
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{b.timestamp.toLocaleDateString()}</span>
                            <span className="text-[8px] font-black text-green-500 uppercase px-2 py-0.5 bg-green-500/10 rounded-full border border-green-500/20">SUCCESS</span>
                         </div>
                         <h4 className={`text-2xl font-black uppercase italic ${isLight ? 'text-black' : 'text-white'}`}>{b.drop}</h4>
                         <p className="text-[9px] font-bold text-slate-500 uppercase">Mission ID: {b.id}</p>
                      </div>
                      <div className="text-right">
                         <p className={`text-3xl font-black italic ${isLight ? 'text-black' : 'text-yellow-400'}`}>₹{b.fare}</p>
                         <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">SETTLED</p>
                      </div>
                   </div>
                 ))}
                 {bookings.filter(b => b.status === BookingStatus.COMPLETED).length === 0 && (
                   <div className="py-20 text-center opacity-20 italic font-black uppercase tracking-[15px]">Logs Clear</div>
                 )}
               </div>
            </motion.div>
          )}

          {activeTab === 'PROFILE' && (
            <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-4xl space-y-12 flex flex-col items-center py-10">
                <div className="relative">
                   <div className={`w-56 h-56 md:w-72 md:h-72 rounded-[60px] md:rounded-[90px] border-8 shadow-[0_50px_80px_rgba(0,0,0,0.5)] overflow-hidden transition-colors duration-500 p-2 ${isLight ? 'bg-white border-black' : 'bg-slate-900 border-yellow-400'}`}>
                      <img src={pilotImage} className="w-full h-full object-cover rounded-[50px] md:rounded-[70px]" alt="Pilot" />
                   </div>
                   <div className="absolute -bottom-6 -right-6 bg-yellow-400 text-black px-6 py-3 rounded-2xl font-black text-xl italic shadow-2xl">★ {profile.rating || 5.0}</div>
                </div>

                <div className="text-center space-y-3">
                  <h4 className={`text-5xl md:text-8xl font-black italic uppercase leading-none tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>{profile.name}</h4>
                  <p className="text-xl md:text-2xl font-black uppercase tracking-[12px] italic opacity-50 text-yellow-500">{profile.vehicleNo}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full px-4">
                   <div className={`p-10 md:p-14 rounded-[50px] border transition-all ${isLight ? 'bg-white border-black shadow-xl' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-[6px]">CUMULATIVE YIELD</p>
                      <p className={`text-6xl md:text-8xl font-black italic tracking-tighter ${isLight ? 'text-black' : 'text-yellow-400'}`}>₹{stats.earnings}</p>
                   </div>
                   <div className={`p-10 md:p-14 rounded-[50px] border transition-all ${isLight ? 'bg-white border-black shadow-xl' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}>
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-[6px]">OPERATIONS COMPLETED</p>
                      <p className={`text-6xl md:text-8xl font-black italic tracking-tighter ${isLight ? 'text-black' : 'text-white'}`}>{stats.count}</p>
                   </div>
                </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* NEW MISSION ALERT MODAL */}
      <AnimatePresence>
        {selectedPending && online && !activeMission && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[7000] backdrop-blur-3xl bg-black/95 flex items-center justify-center p-4">
             <motion.div 
              initial={{ scale: 0.8, y: 100 }} 
              animate={{ scale: 1, y: 0 }} 
              className="w-full max-w-2xl border-4 p-10 md:p-16 rounded-[60px] md:rounded-[90px] bg-black border-yellow-400/50 space-y-12 relative overflow-hidden"
             >
                <div className="absolute inset-0 tactical-grid opacity-20" />
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-400/20 blur-[100px] rounded-full" />
                
                <div className="relative z-10 space-y-4">
                   <div className="flex items-center gap-3">
                      <span className="w-3 h-3 bg-yellow-400 rounded-full animate-ping" />
                      <h3 className="text-4xl md:text-6xl font-black italic uppercase text-white leading-none">MISSION DISPATCH</h3>
                   </div>
                   <p className="text-[10px] font-black text-yellow-400 uppercase tracking-[10px]">High Priority Uplink Received</p>
                </div>

                <div className="relative z-10 space-y-8 py-6 border-y border-white/10">
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Objective Site</p>
                      <h4 className="text-3xl md:text-5xl font-black italic uppercase text-white">{selectedPending.drop}</h4>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                         <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Extraction Node</p>
                         <p className="text-lg font-bold text-white uppercase italic">{selectedPending.pickup}</p>
                      </div>
                      <div className="space-y-1">
                         <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Expected Payload</p>
                         <p className="text-3xl font-black text-yellow-400 italic">₹{selectedPending.fare}</p>
                      </div>
                   </div>
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => { onUpdateBookingStatus(selectedPending.id, BookingStatus.ASSIGNED); setSelectedPending(null); sgNotify.playNewMissionSound(); }} 
                    className="flex-1 py-8 rounded-[40px] bg-yellow-400 text-black font-black uppercase tracking-[8px] text-xl shadow-yellow-tactical border-b-8 border-yellow-600 active:translate-y-1 transition-all"
                  >
                    ACCEPT ➔
                  </button>
                  <button 
                    onClick={() => setSelectedPending(null)} 
                    className="px-10 py-8 rounded-[40px] border-2 border-white/20 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                  >
                    DECLINE
                  </button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Bar */}
      <nav className={`fixed bottom-0 left-0 right-0 z-[6000] pb-8 pt-4 px-4 md:px-10 flex justify-center backdrop-blur-2xl border-t transition-all ${isLight ? 'bg-white/90 border-black/5' : 'bg-black/80 border-white/10'}`}>
         <div className={`p-2 rounded-[40px] flex gap-2 shadow-4xl border w-full max-w-xl ${isLight ? 'bg-slate-100 border-black/5' : 'bg-black/60 border-white/10'}`}>
           {[
             { id: 'DASHBOARD', icon: '📡', label: 'HUB' },
             { id: 'HISTORY', icon: '📜', label: 'LOGS' },
             { id: 'PROFILE', icon: '👤', label: 'PILOT' },
           ].map(tab => (
             <button 
               key={tab.id}
               onClick={() => { setActiveTab(tab.id as DriverTab); sgNotify.playSmsSound(); }}
               className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-[32px] transition-all duration-500 ${activeTab === tab.id ? (isLight ? 'bg-black text-white shadow-2xl' : 'bg-yellow-400 text-black shadow-yellow-tactical') : (isLight ? 'text-slate-400 hover:text-black' : 'text-slate-600 hover:text-white')}`}
             >
                <span className="text-xl md:text-2xl">{tab.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-[3px] hidden sm:inline">{tab.label}</span>
             </button>
           ))}
         </div>
      </nav>
    </div>
  );
};
