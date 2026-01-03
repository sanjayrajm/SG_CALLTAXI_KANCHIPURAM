import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DriverProfile, Booking, BookingStatus, Vehicle, Language } from '../types';
import { getTacticalRouteIntel } from '../geminiService';
import { FIXED_PACKAGES, NEURAL_LOCATION_REGISTRY } from '../constants';
import { calculateMissionFare } from '../services/fareCalculationService';
import { BookingConfirmationPage } from './BookingConfirmationPage';
import { TRANSLATIONS } from '../translations';
import { sgNotify } from '../services/NotificationService';

type BookingPhase = 'FORM' | 'DRIVER_SEARCH' | 'PAYMENT' | 'CONFIRMED' | 'FAILED';
type BookingMode = 'CUSTOM' | 'PACKAGE';

interface BookingFormData {
  name: string;
  email: string;
  members: number;
  pickup: string;
  drop: string;
  date: string;
  time: string;
  vehicleId: string;
  isAc: boolean;
  mode: BookingMode;
}

interface Props {
  onBack?: () => void;
  drivers: DriverProfile[];
  vehicles: Vehicle[];
  bookings?: Booking[];
  onNewBooking?: (b: Booking) => void;
  initialDrop?: string;
  lang?: Language;
  theme?: 'dark' | 'light';
}

export const BookingPage: React.FC<Props> = ({ 
  onBack, 
  drivers = [], 
  vehicles = [], 
  onNewBooking,
  initialDrop = '',
  lang = Language.ENGLISH,
  theme = 'dark'
}) => {
  const t = TRANSLATIONS[lang].booking;
  const common = TRANSLATIONS[lang].common;

  const [phase, setPhase] = useState<BookingPhase>('FORM');
  const [formData, setFormData] = useState<BookingFormData>({
    name: '', email: '', members: 1, pickup: 'Kanchipuram Bus Stand', drop: initialDrop,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    vehicleId: 'SEDAN', isAc: true,
    mode: initialDrop && FIXED_PACKAGES[initialDrop] ? 'PACKAGE' : 'CUSTOM'
  });
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [routeIntel, setRouteIntel] = useState<any>(null);
  const [calculatedDistance, setCalculatedDistance] = useState<number | null>(null);
  const [fareBreakdown, setFareBreakdown] = useState<any>(null);
  const [assignedDriver, setAssignedDriver] = useState<DriverProfile | null>(null);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState<'pickup' | 'drop' | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const containerRef = useRef<HTMLDivElement>(null);
  const selectedVehicle = useMemo(() => vehicles.find(v => v.id === formData.vehicleId) || vehicles[0], [formData.vehicleId, vehicles]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn("Geo-Link Failure:", err)
      );
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocusedField(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (formData.mode === 'PACKAGE') {
      const packageInfo = FIXED_PACKAGES[formData.drop];
      if (packageInfo) {
        setCalculatedDistance(packageInfo.distance);
      }
      return;
    }

    if (formData.pickup === formData.drop && formData.pickup.length > 0) {
      setCalcError("Origin and destination nodes identical.");
      return;
    }

    const pickupEntry = NEURAL_LOCATION_REGISTRY.find(l => l.name === formData.pickup);
    const dropEntry = NEURAL_LOCATION_REGISTRY.find(l => l.name === formData.drop);
    setCalcError(null);
    
    if (pickupEntry && dropEntry) {
      const dist = Math.abs(dropEntry.dist - (pickupEntry.dist || 0)) || 1.5;
      setCalculatedDistance(dist);
    } else if (isOnline && formData.pickup.trim().length > 3 && formData.drop.trim().length > 3) {
      setIsCalculating(true);
      const timer = setTimeout(async () => {
        try {
          const intel = await getTacticalRouteIntel(formData.pickup, formData.drop, userLocation || undefined);
          setCalculatedDistance(intel.distanceKm || 10);
          setRouteIntel(intel);
        } catch (err) {
          setCalculatedDistance(12);
        } finally {
          setIsCalculating(false);
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [formData.pickup, formData.drop, formData.mode, isOnline, userLocation]);

  useEffect(() => {
    if (calculatedDistance !== null) {
      const breakdown = calculateMissionFare(calculatedDistance, selectedVehicle, formData.isAc);
      setFareBreakdown(breakdown);
    }
  }, [calculatedDistance, selectedVehicle, formData.isAc]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Pilot ID required.";
    if (!formData.email.trim()) errors.email = "Email required.";
    if (!formData.pickup.trim()) errors.pickup = "Origin required.";
    if (!formData.drop.trim()) errors.drop = "Destination required.";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleStartSearch = () => {
    if (!validate()) return;
    setPhase('DRIVER_SEARCH');
    sgNotify.playSmsSound();

    setTimeout(() => {
      const matchingDriver = drivers.find(d => 
        d.isOnline && d.vehicleType.toUpperCase() === formData.vehicleId.toUpperCase()
      );

      if (matchingDriver) {
        setAssignedDriver(matchingDriver);
        setPhase('PAYMENT');
        sgNotify.playSmsSound();
      } else {
        setPhase('FAILED');
      }
    }, 4000);
  };

  const handlePayment = (method: string) => {
    const combinedTimestamp = new Date(`${formData.date}T${formData.time}`);
    const newBooking: Booking = {
      id: `SG-${Date.now().toString().slice(-4)}`,
      customerName: formData.name,
      customerEmail: formData.email,
      pickup: formData.pickup,
      drop: formData.drop,
      vehicleType: formData.vehicleId,
      status: BookingStatus.ASSIGNED,
      fare: fareBreakdown?.totalFare || 500,
      otp: Math.floor(1000 + Math.random() * 9000).toString(),
      timestamp: combinedTimestamp,
      isAc: formData.isAc,
      passengerCount: formData.members,
      driverId: assignedDriver?.id,
      paymentMethod: method,
      paymentStatus: 'Paid'
    };

    if (onNewBooking) onNewBooking(newBooking);
    setActiveBooking(newBooking);
    setPhase('CONFIRMED');
    sgNotify.playNewMissionSound();
  };

  if (phase === 'CONFIRMED' && activeBooking) {
    return <BookingConfirmationPage booking={activeBooking} driver={assignedDriver} onReturnHome={onBack || (() => {})} theme={theme} />;
  }

  const isLight = theme === 'light';

  return (
    <div className={`w-full min-h-screen flex flex-col p-4 md:p-8 font-sans relative overflow-hidden bg-transparent`}>
      <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col justify-center gap-8 relative z-10 pb-20">
        
        <AnimatePresence mode="wait">
          {phase === 'FORM' && (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-10"
            >
              <div className="text-center">
                 <h1 className={`text-5xl md:text-7xl font-black uppercase tracking-tight ${isLight ? 'text-black' : 'text-white'} italic text-glow-dark`}>{t.title}</h1>
                 <p className={`text-[11px] font-black ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-[6px] mt-4 italic`}>{t.subtitle}</p>
              </div>

              <div className={`glass-panel p-8 md:p-12 rounded-[50px] space-y-8 border ${isLight ? 'border-black' : 'border-white/10'}`} ref={containerRef}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest ml-4 italic`}>Pilot Signature [Name]</label>
                    <input placeholder="ENTER FULL NAME" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full ${isLight ? 'bg-slate-50 border-black text-black' : 'bg-black/60 border-white/10 text-white'} p-5 rounded-3xl border font-black italic outline-none focus:border-yellow-400 transition-all`} />
                  </div>
                  <div className="space-y-2">
                    <label className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest ml-4 italic`}>Neural Email [Email]</label>
                    <input type="email" placeholder="pilot@neuralcore.io" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className={`w-full ${isLight ? 'bg-slate-50 border-black text-black' : 'bg-black/60 border-white/10 text-white'} p-5 rounded-3xl border font-black italic outline-none focus:border-yellow-400 transition-all`} />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="relative space-y-2">
                    <label className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest ml-4 italic`}>Extraction Node [Pickup Point]</label>
                    <input value={formData.pickup} onChange={e => setFormData({...formData, pickup: e.target.value})} onFocus={() => setFocusedField('pickup')} className={`w-full ${isLight ? 'bg-slate-50 border-black text-black' : 'bg-black/60 border-white/10 text-white'} p-5 rounded-3xl border font-black italic outline-none focus:border-yellow-400 transition-all`} />
                    {focusedField === 'pickup' && (
                      <div className={`absolute left-0 right-0 top-full mt-2 ${isLight ? 'bg-white border-black' : 'bg-slate-900 border-white/10'} border rounded-3xl p-2 z-50 shadow-2xl max-h-60 overflow-y-auto no-scrollbar`}>
                        {NEURAL_LOCATION_REGISTRY.filter(l => l.name.toLowerCase().includes(formData.pickup.toLowerCase())).slice(0, 5).map(l => (
                          <button key={l.id} onClick={() => { setFormData({...formData, pickup: l.name}); setFocusedField(null); }} className={`w-full text-left p-4 rounded-2xl ${isLight ? 'hover:bg-yellow-400' : 'hover:bg-yellow-400 hover:text-black'} font-black text-xs uppercase`}>{l.name}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="relative space-y-2">
                    <label className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest ml-4 italic`}>Objective Node [Destination]</label>
                    <input value={formData.drop} onChange={e => setFormData({...formData, drop: e.target.value})} onFocus={() => setFocusedField('drop')} className={`w-full ${isLight ? 'bg-slate-50 border-black text-black' : 'bg-black/60 border-white/10 text-white'} p-5 rounded-3xl border font-black italic outline-none focus:border-yellow-400 transition-all`} />
                    {focusedField === 'drop' && (
                      <div className={`absolute left-0 right-0 top-full mt-2 ${isLight ? 'bg-white border-black' : 'bg-slate-900 border-white/10'} border rounded-3xl p-2 z-50 shadow-2xl max-h-60 overflow-y-auto no-scrollbar`}>
                        {NEURAL_LOCATION_REGISTRY.filter(l => l.name.toLowerCase().includes(formData.drop.toLowerCase())).slice(0, 5).map(l => (
                          <button key={l.id} onClick={() => { setFormData({...formData, drop: l.name}); setFocusedField(null); }} className={`w-full text-left p-4 rounded-2xl ${isLight ? 'hover:bg-yellow-400' : 'hover:bg-yellow-400 hover:text-black'} font-black text-xs uppercase`}>{l.name}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    {vehicles.map(v => (
                      <button key={v.id} onClick={() => setFormData({...formData, vehicleId: v.id})} className={`p-4 rounded-[30px] border flex flex-col items-center gap-2 transition-all ${formData.vehicleId === v.id ? 'bg-yellow-400 border-yellow-500 shadow-yellow-tactical text-black' : `${isLight ? 'bg-slate-50 border-black text-black' : 'bg-black/40 border-white/10 text-slate-500'}`}`}>
                        <img src={v.image} className="h-10 object-contain" alt="" />
                        <span className="text-[8px] font-black uppercase tracking-widest">{v.id}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <label className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest ml-4 italic`}>Climate Protocol [AC / Non-AC]</label>
                    <div className={`flex p-1 rounded-[25px] border ${isLight ? 'bg-slate-100 border-black/10' : 'bg-black/40 border-white/10'}`}>
                      <button 
                        onClick={() => setFormData({...formData, isAc: false})}
                        className={`flex-1 py-3 rounded-[20px] font-black text-[10px] uppercase tracking-widest transition-all ${!formData.isAc ? 'bg-yellow-400 text-black shadow-lg' : (isLight ? 'text-slate-400' : 'text-slate-500')}`}
                      >
                        NON-AC
                      </button>
                      <button 
                        onClick={() => setFormData({...formData, isAc: true})}
                        className={`flex-1 py-3 rounded-[20px] font-black text-[10px] uppercase tracking-widest transition-all ${formData.isAc ? 'bg-yellow-400 text-black shadow-lg' : (isLight ? 'text-slate-400' : 'text-slate-500')}`}
                      >
                        AIR CONDITIONED
                      </button>
                    </div>
                  </div>
                </div>

                <div className={`${isLight ? 'bg-slate-50 border-black' : 'bg-black/60 border-white/10'} p-8 rounded-[40px] border flex justify-between items-center relative overflow-hidden`}>
                   <div className="space-y-1">
                      <p className={`text-[9px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-widest italic`}>Distance</p>
                      {isCalculating ? (
                        <div className={`h-8 w-20 ${isLight ? 'bg-black/5' : 'bg-white/5'} rounded-lg animate-pulse` } />
                      ) : (
                        <p className={`text-2xl font-black italic ${isLight ? 'text-black' : 'text-white'}`}>{calculatedDistance ? `${calculatedDistance.toFixed(1)} KM` : '--'}</p>
                      )}
                   </div>
                   <div className="text-right space-y-1">
                      <p className="text-[9px] font-black text-yellow-500 uppercase tracking-widest italic">Estimated Fare</p>
                      {isCalculating ? (
                        <div className="h-10 w-24 bg-yellow-400/5 rounded-lg animate-pulse ml-auto" />
                      ) : (
                        <p className="text-4xl font-black italic text-yellow-400">₹{fareBreakdown?.totalFare || '--'}</p>
                      )}
                   </div>
                </div>

                <button onClick={handleStartSearch} className="w-full py-7 rounded-[40px] bg-yellow-400 text-black font-black uppercase tracking-[10px] shadow-3xl border-b-8 border-yellow-600 hover:scale-[1.01] active:translate-y-2 transition-all">INITIATE DEPLOYMENT ➔</button>
              </div>
            </motion.div>
          )}

          {phase === 'DRIVER_SEARCH' && (
            <motion.div 
              key="search"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="text-center space-y-12"
            >
               <div className="relative w-64 h-64 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    className={`absolute inset-0 rounded-full border-2 ${isLight ? 'border-black/10' : 'border-yellow-400/20'}`}
                  />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute inset-4 rounded-full border-t-2 border-yellow-400"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <motion.div 
                       animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                       transition={{ repeat: Infinity, duration: 2 }}
                       className="text-4xl"
                     >
                       📡
                     </motion.div>
                  </div>
               </div>
               <div className="space-y-4">
                  <h2 className={`text-4xl font-black italic uppercase ${isLight ? 'text-black' : 'text-white'}`}>Scanning Neural Grid...</h2>
                  <p className="text-yellow-400 font-black uppercase tracking-[8px] text-xs">Locating nearest {formData.vehicleId} Unit</p>
               </div>
            </motion.div>
          )}

          {phase === 'PAYMENT' && assignedDriver && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
               <div className="text-center space-y-2">
                  <h2 className={`text-5xl font-black italic uppercase ${isLight ? 'text-black' : 'text-white'}`}>MISSION SETTLEMENT</h2>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className={`${isLight ? 'bg-white border-black' : 'bg-black/60 border-white/10'} border p-10 rounded-[50px] space-y-8 relative overflow-hidden`}>
                     <div className="absolute inset-0 tactical-grid opacity-10" />
                     <div className="space-y-6">
                        <div className="flex items-center gap-4">
                           <img src={`https://i.pravatar.cc/150?u=${assignedDriver.id}`} className="w-16 h-16 rounded-2xl border-2 border-yellow-400" alt="" />
                           <div>
                              <p className="text-[10px] font-black text-yellow-400 uppercase tracking-widest italic">Operative Assigned</p>
                              <h3 className={`text-2xl font-black italic uppercase ${isLight ? 'text-black' : 'text-white'} leading-none`}>{assignedDriver.name}</h3>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="bg-yellow-400 p-10 rounded-[50px] text-black space-y-8 shadow-yellow-tactical border-b-8 border-yellow-600">
                     <div className="text-center">
                        <p className="text-[10px] font-black uppercase tracking-[5px] opacity-40">Final Payload</p>
                        <p className="text-7xl font-black italic tracking-tighter">₹{fareBreakdown?.totalFare}</p>
                     </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <p className={`text-[10px] font-black ${isLight ? 'text-slate-600' : 'text-slate-500'} uppercase tracking-[8px] text-center`}>SELECT UPI GATEWAY</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {[
                       { id: 'GPAY', label: 'Google Pay', icon: '⚡' },
                       { id: 'PHONEPE', label: 'PhonePe', icon: '📱' },
                       { id: 'PAYTM', label: 'Paytm', icon: '💰' },
                       { id: 'UPI', label: 'Any UPI ID', icon: '🛡️' }
                     ].map(method => (
                       <button 
                        key={method.id} 
                        onClick={() => handlePayment(method.id)}
                        className={`${isLight ? 'bg-white border-black text-black' : 'bg-white/5 border-white/10 text-slate-400'} border p-6 rounded-[30px] flex flex-col items-center gap-3 hover:bg-yellow-400 hover:text-black hover:border-yellow-400 transition-all active:scale-95`}
                       >
                          <span className="text-2xl">{method.icon}</span>
                          <span className="text-[10px] font-black uppercase tracking-widest">{method.label}</span>
                       </button>
                     ))}
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};