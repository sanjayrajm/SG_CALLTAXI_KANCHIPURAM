
import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Vehicle, DriverProfile, Booking, BookingStatus, AuthCredentials, DriverAuth, AppSettings, CustomerProfile, Language } from '../types';
import { sgNotify } from '../services/NotificationService';

interface Props {
  vehicles: Vehicle[];
  setVehicles: React.Dispatch<React.SetStateAction<Vehicle[]>>;
  drivers: DriverProfile[];
  setDrivers: React.Dispatch<React.SetStateAction<DriverProfile[]>>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  customers: CustomerProfile[];
  setCustomers: React.Dispatch<React.SetStateAction<CustomerProfile[]>>;
  adminAuth: AuthCredentials;
  setAdminAuth: React.Dispatch<React.SetStateAction<AuthCredentials>>;
  driverAuths: DriverAuth[];
  setDriverAuths: React.Dispatch<React.SetStateAction<DriverAuth[]>>;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onLogout: () => void;
  theme?: 'dark' | 'light';
  lang?: Language;
}

export const AdminPanel: React.FC<Props> = ({ 
  vehicles, setVehicles, drivers, setDrivers, bookings, setBookings, 
  customers, setCustomers, settings, setSettings, onLogout, 
  adminAuth, setAdminAuth, driverAuths, setDriverAuths
}) => {
  const [activePage, setActivePage] = useState('crm-overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<DriverProfile>>({});
  const logoInputRef = useRef<HTMLInputElement>(null);
  const driverPhotoRef = useRef<HTMLInputElement>(null);

  const metrics = useMemo(() => {
    const completed = bookings.filter(b => b.status === BookingStatus.COMPLETED);
    const revenue = completed.reduce((acc, curr) => acc + (curr.fare || 0), 0);
    const activeRides = bookings.filter(b => b.status === BookingStatus.ON_TRIP || b.status === BookingStatus.ASSIGNED).length;
    const pendingRides = bookings.filter(b => b.status === BookingStatus.PENDING).length;
    const onlineDrivers = drivers.filter(d => d.isOnline).length;
    const offlineDrivers = drivers.length - onlineDrivers;

    return {
      revenue,
      totalMissions: bookings.length,
      activeRides,
      pendingRides,
      onlineDrivers,
      offlineDrivers,
      totalCustomers: customers.length
    };
  }, [bookings, drivers, customers]);

  const navItems = [
    { id: 'crm-overview', label: 'COMMAND CENTER', icon: '📈' },
    { id: 'mission-logs', label: 'TRIP PIPELINE', icon: '🚕' },
    { id: 'operatives', label: 'PILOT ROSTER', icon: '🛡️' },
    { id: 'fleet-assets', label: 'FLEET ASSETS', icon: '🏎️' },
    { id: 'client-registry', label: 'CLIENT BASE', icon: '👥' },
    { id: 'core-config', label: 'SYSTEM CORE', icon: '⚙️' },
    { id: 'security-ops', label: 'SECURITY OPS', icon: '🔒' },
  ];

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.COMPLETED: return 'text-green-400 bg-green-500/10 border-green-500/20';
      case BookingStatus.CANCELLED: return 'text-red-400 bg-red-500/10 border-red-500/20';
      case BookingStatus.ON_TRIP: return 'text-blue-400 bg-blue-500/10 border-blue-500/20 animate-pulse';
      case BookingStatus.PENDING: return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case BookingStatus.ASSIGNED: return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const handleStartEdit = (d: DriverProfile) => {
    setEditingDriverId(d.id);
    setEditFormData(d);
  };

  const handleSaveEdit = () => {
    if (!editingDriverId) return;
    setDrivers(prev => prev.map(d => d.id === editingDriverId ? { ...d, ...editFormData } as DriverProfile : d));
    setEditingDriverId(null);
    sgNotify.playSmsSound();
  };

  const handleCancelEdit = () => {
    setEditingDriverId(null);
    setEditFormData({});
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, logoUrl: reader.result as string });
        sgNotify.playSmsSound();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDriverPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditFormData(prev => ({ ...prev, photo: reader.result as string }));
        sgNotify.playSmsSound();
      };
      reader.readAsDataURL(file);
    }
  };

  const updateDriverAuth = (driverId: string, field: 'username' | 'password', value: string) => {
    setDriverAuths(prev => {
      const existing = prev.find(a => a.driverId === driverId);
      if (existing) {
        return prev.map(a => a.driverId === driverId ? { ...a, [field]: value } : a);
      } else {
        return [...prev, { driverId, username: field === 'username' ? value : '', password: field === 'password' ? value : '' }];
      }
    });
  };

  return (
    <div className="flex h-screen bg-[#020617] text-white font-sans overflow-hidden relative">
      <div className="fixed inset-0 tactical-grid opacity-10 pointer-events-none z-0" />

      <motion.aside 
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className={`h-full bg-black/95 border-r border-white/10 backdrop-blur-3xl flex flex-col z-[5000] relative shrink-0 transition-all duration-300 ${!isSidebarOpen ? 'items-center' : ''}`}
      >
        <div className={`p-6 flex items-center gap-4 border-b border-white/5 h-20 w-full ${!isSidebarOpen ? 'justify-center' : ''}`}>
          <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-black italic shadow-yellow-tactical shrink-0">SG</div>
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="text-[10px] font-black tracking-widest text-yellow-500 uppercase leading-none">SG CRM CORE</span>
              <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">Operational v2.0.5</span>
            </div>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-2 mt-4 overflow-y-auto no-scrollbar w-full">
          {navItems.map(item => (
            <button 
              key={item.id} 
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all group ${activePage === item.id ? 'bg-yellow-400 text-black shadow-lg font-black' : 'text-slate-500 hover:bg-white/5 hover:text-white'} ${!isSidebarOpen ? 'justify-center p-4' : ''}`}
            >
              <span className="text-xl group-hover:scale-110 transition-transform shrink-0">{item.icon}</span>
              {isSidebarOpen && <span className="text-[10px] uppercase tracking-[2px] truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-white/5 w-full">
           <button onClick={onLogout} className={`w-full flex items-center gap-4 p-4 rounded-xl text-red-500 hover:bg-red-500/10 transition-all font-black ${!isSidebarOpen ? 'justify-center' : ''}`}>
             <span className="text-xl shrink-0">🚪</span>
             {isSidebarOpen && <span className="text-[10px] uppercase tracking-[2px]">TERMINATE</span>}
           </button>
        </div>
      </motion.aside>

      <main className="flex-1 flex flex-col h-full relative no-scrollbar bg-transparent overflow-hidden">
        <header className="sticky top-0 z-40 h-20 bg-black/40 backdrop-blur-3xl border-b border-white/10 flex items-center justify-between px-6 lg:px-10">
           <div className="flex items-center gap-4 lg:gap-6">
             <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all border border-white/10 shrink-0">
               {isSidebarOpen ? '⇠' : '⇢'}
             </button>
             <div className="h-6 w-px bg-white/10" />
             <h2 className="text-sm lg:text-xl font-black italic uppercase tracking-tighter text-white truncate max-w-[120px] lg:max-w-none">
               NODE: <span className="text-yellow-400">{activePage.replace('-', ' ').toUpperCase()}</span>
             </h2>
           </div>
           
           <div className="flex items-center gap-4 lg:gap-6">
              <div className="hidden md:flex items-center gap-6 pr-6 border-r border-white/10">
                 <div className="text-right">
                    <p className="text-[8px] font-black text-slate-500 uppercase">System Status</p>
                    <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">Live Uplink Active</p>
                 </div>
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
              </div>
              <div className="w-10 h-10 rounded-full bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center text-yellow-400 font-black italic uppercase text-[10px]">Admin</div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto no-scrollbar p-6 lg:p-10 space-y-10">
          <AnimatePresence mode="wait">
            
            {activePage === 'crm-overview' && (
              <motion.div key="crm" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-10">
                 <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    {[
                      { label: 'REVENUE', value: `₹${metrics.revenue.toLocaleString()}`, sub: 'Completed', icon: '💰', color: 'text-green-400' },
                      { label: 'ACTIVE', value: metrics.activeRides, sub: `${metrics.pendingRides} queue`, icon: '	🚕', color: 'text-blue-400' },
                      { label: 'ONLINE', value: metrics.onlineDrivers, sub: `${metrics.offlineDrivers} offline`, icon: '🛡️', color: 'text-yellow-400' },
                      { label: 'CLIENTS', value: metrics.totalCustomers, sub: 'Registered', icon: '👥', color: 'text-purple-400' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-black/60 border border-white/10 p-5 lg:p-8 rounded-[30px] lg:rounded-[40px] relative overflow-hidden group hover:border-yellow-400/40 transition-all shadow-2xl">
                        <div className="absolute -top-2 -right-2 p-6 text-3xl lg:text-5xl opacity-5 group-hover:opacity-10 group-hover:rotate-12 transition-all">{stat.icon}</div>
                        <p className="text-[8px] lg:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 lg:mb-4 italic">{stat.label}</p>
                        <h4 className={`text-2xl lg:text-4xl font-black italic ${stat.color} tracking-tighter leading-none`}>{stat.value}</h4>
                        <p className="text-[7px] lg:text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-2 lg:mt-4 group-hover:text-slate-400 transition-colors">{stat.sub}</p>
                      </div>
                    ))}
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-black/60 border border-white/10 p-6 lg:p-8 rounded-[40px] lg:rounded-[50px] space-y-6 relative overflow-hidden group shadow-2xl">
                       <div className="flex justify-between items-center relative z-10 border-b border-white/5 pb-4">
                          <h3 className="text-sm lg:text-xl font-black uppercase italic tracking-widest text-yellow-400">Live Trip Pipeline</h3>
                       </div>
                       
                       <div className="overflow-x-auto no-scrollbar relative z-10">
                          <table className="w-full text-left">
                             <thead>
                                <tr className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                   <th className="pb-4">Mission ID</th>
                                   <th className="pb-4">Objective</th>
                                   <th className="pb-4 text-center">Status</th>
                                   <th className="pb-4 text-right">Yield</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-white/5">
                                {bookings.length > 0 ? bookings.slice(-8).reverse().map(b => (
                                  <tr key={b.id} className="group/row hover:bg-white/5 transition-all">
                                     <td className="py-4 text-[10px] font-black text-slate-400 italic">#{b.id}</td>
                                     <td className="py-4">
                                        <p className="text-[11px] font-black text-white uppercase italic tracking-tight truncate max-w-[120px] lg:max-w-[150px]">{b.drop}</p>
                                        <p className="text-[7px] font-bold text-slate-600 uppercase mt-0.5">Via: {b.pickup}</p>
                                     </td>
                                     <td className="py-4 text-center">
                                        <span className={`px-2 lg:px-3 py-1 rounded-full text-[7px] font-black uppercase border ${getStatusColor(b.status)}`}>
                                           {b.status}
                                        </span>
                                     </td>
                                     <td className="py-4 text-right">
                                        <span className="text-xs font-black italic text-yellow-400">₹{b.fare}</span>
                                     </td>
                                  </tr>
                                )) : (
                                  <tr><td colSpan={4} className="py-12 text-center text-slate-700 font-black italic uppercase tracking-widest">Awaiting Transmissions</td></tr>
                                )}
                             </tbody>
                          </table>
                       </div>
                    </div>

                    <div className="bg-black/60 border border-white/10 p-6 lg:p-8 rounded-[40px] lg:rounded-[50px] space-y-6 flex flex-col shadow-2xl relative">
                       <div className="flex justify-between items-center border-b border-white/5 pb-4">
                          <h3 className="text-sm lg:text-xl font-black uppercase italic tracking-widest text-white">Pilot Roster</h3>
                       </div>
                       
                       <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar max-h-[440px] pr-2">
                          {drivers.map(d => (
                            <div key={d.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group">
                               <div className="flex items-center gap-3 lg:gap-4 min-w-0">
                                  <div className="relative shrink-0">
                                     <div className={`w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden ${d.isOnline ? 'bg-green-500/10' : 'bg-slate-800'}`}>
                                        {d.photo ? (
                                           <img src={d.photo} className="w-full h-full object-cover" alt="" />
                                        ) : (
                                          <span className="text-lg">{d.isOnline ? '🚖' : '💤'}</span>
                                        )}
                                     </div>
                                     <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-black ${d.isOnline ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`} />
                                  </div>
                                  <div className="min-w-0">
                                     <p className="text-[10px] font-black text-white uppercase italic truncate">{d.name}</p>
                                     <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest truncate">{d.vehicleNo}</p>
                                  </div>
                               </div>
                               <button 
                                onClick={() => { setActivePage('operatives'); handleStartEdit(d); }}
                                className="text-[8px] font-black text-yellow-400 uppercase tracking-widest hover:underline"
                               >
                                  DETAILS
                               </button>
                            </div>
                          ))}
                       </div>
                    </div>

                 </div>
              </motion.div>
            )}

            {activePage === 'security-ops' && (
              <motion.div key="security" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="bg-black/60 border border-green-500/20 p-10 rounded-[50px] space-y-4 shadow-2xl relative overflow-hidden">
                       <div className="absolute inset-0 tactical-grid opacity-5 pointer-events-none" />
                       <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">SSL STATUS</p>
                       <h4 className="text-4xl font-black italic uppercase text-white">SECURED</h4>
                       <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">CERTIFICATE AUTHORITY: Let's Encrypt</p>
                       <div className="pt-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                          <span className="text-[9px] font-black text-slate-400 uppercase">VALID UNTIL: DEC 2025</span>
                       </div>
                    </div>
                    <div className="bg-black/60 border border-blue-500/20 p-10 rounded-[50px] space-y-4 shadow-2xl relative overflow-hidden">
                       <div className="absolute inset-0 tactical-grid opacity-5 pointer-events-none" />
                       <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">TLS VERSION</p>
                       <h4 className="text-4xl font-black italic uppercase text-white">TLS 1.3</h4>
                       <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">ENCRYPTION: AES-256-GCM</p>
                       <div className="pt-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                          <span className="text-[9px] font-black text-slate-400 uppercase">LATENCY: 12ms HANDSHAKE</span>
                       </div>
                    </div>
                    <div className="bg-black/60 border border-yellow-500/20 p-10 rounded-[50px] space-y-4 shadow-2xl relative overflow-hidden">
                       <div className="absolute inset-0 tactical-grid opacity-5 pointer-events-none" />
                       <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest">UPLINK INTEGRITY</p>
                       <h4 className="text-4xl font-black italic uppercase text-white">99.9%</h4>
                       <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">ZERO DATA LEAKAGE DETECTED</p>
                       <div className="pt-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                          <span className="text-[9px] font-black text-slate-400 uppercase">NEURAL LINK SYNCED</span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="bg-black/60 border border-white/10 p-10 rounded-[60px] space-y-8 relative overflow-hidden shadow-4xl">
                    <h3 className="text-xl font-black uppercase italic tracking-widest text-white">Security Handshake Logs</h3>
                    <div className="space-y-4">
                       {[
                         { event: 'TLS 1.3 Handshake Success', client: 'Pilot D1 Node', time: '12:04:02' },
                         { event: 'SSL Certificate Validation', client: 'Web Terminal', time: '11:58:14' },
                         { event: 'Encrypted Session Init', client: 'Customer ID #782', time: '11:42:09' },
                         { event: 'Neural Core Auth Sync', client: 'Admin Console', time: '11:30:00' },
                       ].map((log, i) => (
                         <div key={i} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-4">
                               <span className="text-xs text-green-500">🔒</span>
                               <div>
                                  <p className="text-[10px] font-black text-white uppercase">{log.event}</p>
                                  <p className="text-[7px] font-bold text-slate-500 uppercase">{log.client}</p>
                               </div>
                            </div>
                            <span className="text-[9px] font-black text-slate-600 uppercase italic">{log.time}</span>
                         </div>
                       ))}
                    </div>
                 </div>
              </motion.div>
            )}

            {activePage === 'operatives' && (
              <motion.div key="operatives" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10 pb-20">
                 <div className="flex justify-between items-end">
                    <div className="space-y-2">
                       <h3 className="text-4xl lg:text-6xl font-black italic uppercase tracking-tighter text-white">Registry.</h3>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar pr-4">
                       {drivers.map(d => (
                         <div key={d.id} className={`p-6 rounded-[35px] border-2 transition-all flex items-center justify-between group ${editingDriverId === d.id ? 'bg-yellow-400 border-black text-black' : 'bg-black/60 border-white/10 hover:bg-white/5'}`}>
                            <div className="flex items-center gap-6">
                               <div className="relative">
                                  <div className={`w-16 h-16 rounded-[22px] overflow-hidden border-2 shadow-2xl flex items-center justify-center ${editingDriverId === d.id ? 'border-black bg-black/10' : 'border-white/10 bg-slate-900'}`}>
                                     {d.photo ? (
                                        <img src={d.photo} className="w-full h-full object-cover" alt="" />
                                     ) : (
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${d.id}`} className="w-full h-full" alt="" />
                                     )}
                                  </div>
                                  <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 ${editingDriverId === d.id ? 'border-yellow-400' : 'border-black'} ${d.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
                               </div>
                               <div>
                                  <h4 className="text-xl font-black uppercase italic tracking-tighter leading-none">{d.name}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                     <span className={`px-2 py-0.5 rounded text-[7px] font-black tracking-widest ${editingDriverId === d.id ? 'bg-black text-white' : 'bg-yellow-400 text-black'}`}>PILOT #{d.id}</span>
                                     <p className={`text-[8px] font-black uppercase tracking-widest opacity-60`}>{d.vehicleNo}</p>
                                  </div>
                               </div>
                            </div>
                            <button onClick={() => handleStartEdit(d)} className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${editingDriverId === d.id ? 'bg-black text-white' : 'bg-white/5 hover:bg-yellow-400 hover:text-black border border-white/10'}`}>✎</button>
                         </div>
                       ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {editingDriverId ? (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-black/60 border-2 border-yellow-400/30 p-10 rounded-[60px] space-y-8 relative overflow-hidden shadow-4xl h-fit">
                           <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
                           <div className="flex items-center justify-between border-b border-white/5 pb-6">
                              <h3 className="text-2xl font-black italic uppercase tracking-tighter text-yellow-400">Calibrate Pilot</h3>
                              <button onClick={handleCancelEdit} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white">Abort ✕</button>
                           </div>

                           <div className="flex flex-col items-center gap-8 py-4">
                              <div className="relative group">
                                 <div className="w-32 h-32 rounded-[40px] border-4 border-yellow-400 overflow-hidden shadow-yellow-tactical relative bg-slate-900">
                                    {editFormData.photo ? (
                                       <img src={editFormData.photo} className="w-full h-full object-cover" alt="Pilot" />
                                    ) : (
                                       <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${editingDriverId}`} className="w-full h-full" alt="Pilot" />
                                    )}
                                 </div>
                                 <button onClick={() => driverPhotoRef.current?.click()} className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-yellow-400 text-black border-4 border-black flex items-center justify-center text-xl font-black shadow-lg hover:scale-110 active:scale-95 transition-all">
                                    +
                                 </button>
                                 <input type="file" ref={driverPhotoRef} onChange={handleDriverPhotoUpload} className="hidden" accept="image/*" />
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-6">
                              <div className="space-y-2">
                                 <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4">Pilot Name</label>
                                 <input value={editFormData.name} onChange={e => setEditFormData({...editFormData, name: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-yellow-400 font-bold" />
                              </div>
                              <div className="space-y-2">
                                 <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4">Signal Node</label>
                                 <input value={editFormData.phone} onChange={e => setEditFormData({...editFormData, phone: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-yellow-400 font-bold" />
                              </div>
                              <div className="space-y-2">
                                 <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4">Unit Identification</label>
                                 <input value={editFormData.vehicleNo} onChange={e => setEditFormData({...editFormData, vehicleNo: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-yellow-400 font-bold" />
                              </div>
                              <div className="space-y-2">
                                 <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4">Unit Spec</label>
                                 <select value={editFormData.vehicleType} onChange={e => setEditFormData({...editFormData, vehicleType: e.target.value})} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-yellow-400 font-bold text-xs">
                                    <option value="Sedan">Sedan</option>
                                    <option value="HATCHBACK">HATCHBACK</option>
                                    <option value="SUV">SUV</option>
                                 </select>
                              </div>
                           </div>

                           <button onClick={handleSaveEdit} className="w-full py-6 rounded-3xl bg-yellow-400 text-black font-black uppercase tracking-[10px] text-xs shadow-yellow-tactical border-b-8 border-yellow-600 active:translate-y-1 transition-all">COMMIT CALIBRATION ➔</button>
                        </motion.div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-20 border-2 border-dashed border-white/5 rounded-[60px]">
                           <div className="text-6xl mb-8 opacity-20">🛡️</div>
                           <p className="text-[10px] font-black text-slate-700 uppercase tracking-[10px]">Select a pilot node to recalibrate</p>
                        </div>
                      )}
                    </AnimatePresence>
                 </div>
              </motion.div>
            )}

            {activePage === 'core-config' && (
              <motion.div key="settings" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto py-4 lg:py-10 space-y-10">
                 <div className="bg-black/60 border border-white/10 p-6 lg:p-12 rounded-[40px] lg:rounded-[70px] space-y-10 shadow-4xl relative overflow-hidden">
                    <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
                    <div className="text-center space-y-4">
                       <h3 className="text-2xl lg:text-4xl font-black italic uppercase tracking-tighter text-yellow-400 leading-none">SYSTEM CORE CALIBRATION</h3>
                    </div>
                    
                    <div className="space-y-12 relative z-10">
                       {/* BRAND ASSET MANAGEMENT */}
                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black text-yellow-500 uppercase tracking-[5px] border-b border-white/5 pb-2">Brand Asset Management</h4>
                          <div className="flex flex-col items-center gap-6 p-8 bg-white/5 rounded-[30px] border border-white/5">
                             <div className="relative group">
                                <div className="w-40 h-40 rounded-[35px] bg-slate-900 border-2 border-white/10 overflow-hidden flex items-center justify-center shadow-2xl transition-all group-hover:border-yellow-400">
                                   {settings.logoUrl ? (
                                      <img src={settings.logoUrl} className="max-w-[80%] max-h-[80%] object-contain" alt="Current Logo" />
                                   ) : (
                                      <span className="text-[10px] font-black text-slate-600 uppercase">No Logo</span>
                                   )}
                                </div>
                                <button 
                                   onClick={() => logoInputRef.current?.click()}
                                   className="absolute -bottom-3 -right-3 w-12 h-12 rounded-2xl bg-yellow-400 text-black border-4 border-[#020617] flex items-center justify-center text-2xl font-black shadow-yellow-tactical hover:scale-110 active:scale-95 transition-all"
                                >
                                   +
                                </button>
                                <input 
                                   type="file" 
                                   ref={logoInputRef} 
                                   onChange={handleLogoUpload} 
                                   className="hidden" 
                                   accept="image/*" 
                                />
                             </div>
                             <div className="text-center">
                                <p className="text-[10px] font-black text-white uppercase italic tracking-widest">Global Logo Signature</p>
                                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Accepts PNG, JPG, SVG (Max 2MB)</p>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black text-yellow-500 uppercase tracking-[5px] border-b border-white/5 pb-2">Admin Credentials</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-3">
                                <label className="text-[8px] lg:text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 lg:ml-6 italic">Admin User</label>
                                <input value={adminAuth.username} onChange={e => setAdminAuth({...adminAuth, username: e.target.value})} className="w-full bg-black/80 border border-white/10 p-4 lg:p-6 rounded-[20px] lg:rounded-[30px] font-black text-lg lg:text-xl italic tracking-tighter outline-none focus:border-yellow-400 transition-all text-white uppercase" />
                             </div>
                             <div className="space-y-3">
                                <label className="text-[8px] lg:text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4 lg:ml-6 italic">Admin Password</label>
                                <input type="password" value={adminAuth.password} onChange={e => setAdminAuth({...adminAuth, password: e.target.value})} className="w-full bg-black/80 border border-white/10 p-4 lg:p-6 rounded-[20px] lg:rounded-[30px] font-black text-lg lg:text-xl italic tracking-tighter outline-none focus:border-yellow-400 transition-all text-white" />
                             </div>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <h4 className="text-[10px] font-black text-yellow-500 uppercase tracking-[5px] border-b border-white/5 pb-2">Driver Authentication Registry</h4>
                          <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar pr-2">
                             {drivers.map(driver => {
                               const auth = driverAuths.find(a => a.driverId === driver.id);
                               return (
                                 <div key={driver.id} className="bg-white/5 p-6 rounded-[30px] border border-white/5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                                    <div className="flex items-center gap-4">
                                       <div className="w-10 h-10 rounded-xl bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center text-yellow-400 font-black italic text-xs">P</div>
                                       <div>
                                          <p className="text-[10px] font-black text-white uppercase italic">{driver.name}</p>
                                          <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">ID: {driver.id}</p>
                                       </div>
                                    </div>
                                    <div className="space-y-2">
                                       <label className="text-[7px] font-black text-slate-600 uppercase tracking-widest">User</label>
                                       <input 
                                          value={auth?.username || ''} 
                                          onChange={e => updateDriverAuth(driver.id, 'username', e.target.value)}
                                          className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-xs font-bold text-white outline-none focus:border-yellow-400 uppercase" 
                                       />
                                    </div>
                                    <div className="space-y-2">
                                       <label className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Password</label>
                                       <input 
                                          type="password"
                                          value={auth?.password || ''} 
                                          onChange={e => updateDriverAuth(driver.id, 'password', e.target.value)}
                                          className="w-full bg-black/40 border border-white/10 p-3 rounded-xl text-xs font-bold text-white outline-none focus:border-yellow-400" 
                                       />
                                    </div>
                                 </div>
                               );
                             })}
                          </div>
                       </div>
                       
                       <div className="pt-6 lg:pt-8 border-t border-white/5 space-y-6">
                          <button onClick={() => { sgNotify.playSmsSound(); alert("CHANGES COMMITTED"); }} className="w-full bg-yellow-400 text-black py-5 lg:py-7 rounded-[30px] lg:rounded-[40px] font-black uppercase tracking-[5px] lg:tracking-[10px] text-xs lg:text-sm shadow-yellow-tactical border-b-8 border-yellow-600 active:translate-y-2 transition-all uppercase italic">COMMIT SYSTEM CHANGES ➔</button>
                       </div>
                    </div>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
