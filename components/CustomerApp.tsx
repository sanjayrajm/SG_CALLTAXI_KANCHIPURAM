import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Vehicle, Booking, BookingStatus, DriverProfile } from '../types';
import { getTacticalRouteIntel } from '../geminiService';
import { calculateMissionFare } from '../services/fareCalculationService';
import { NEURAL_LOCATION_REGISTRY } from '../constants';

interface Props {
  vehicles: Vehicle[];
  bookings: Booking[];
  onNewBooking: (b: Booking) => void;
  onBackToHome?: () => void;
}

type BookingPhase = 'SELECTION' | 'CALCULATION' | 'CONFIRMED';
type SidebarTab = 'BOOK' | 'HISTORY';
type LocationCategory = 'ALL' | 'TEMPLES' | 'TRANSIT' | 'KANCHI' | 'CHENNAI' | 'OTHER';

// Real-time tracking sub-statuses for visual feedback
type TrackingStatus = 'UNIT_ASSIGNED' | 'EN_ROUTE' | 'ARRIVING_SOON' | 'AT_PICKUP';

/**
 * NeuralPathVisualizer: Futuristic SVG polyline to simulate route pathfinding.
 */
const NeuralPathVisualizer: React.FC<{ active: boolean }> = ({ active }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      <svg width="100%" height="100%" viewBox="0 0 1000 600" fill="none" xmlns="http://www.w3.org/2000/svg">
        <AnimatePresence>
          {active && (
            <>
              {/* Extraction Node */}
              <motion.circle 
                initial={{ r: 0 }} animate={{ r: 10 }} exit={{ r: 0 }}
                cx="200" cy="450" fill="#FFC107" 
              />
              <motion.circle 
                animate={{ r: [10, 30], opacity: [0.5, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                cx="200" cy="450" fill="#FFC107" 
              />
              
              {/* Objective Node */}
              <motion.circle 
                initial={{ r: 0 }} animate={{ r: 10 }} exit={{ r: 0 }}
                cx="800" cy="150" fill="#ffffff" 
              />
              <motion.circle 
                animate={{ r: [10, 30], opacity: [0.3, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
                cx="800" cy="150" fill="#ffffff" 
              />

              {/* Neural Polyline Path */}
              <motion.path
                d="M200 450 L350 400 L450 420 L600 250 L700 270 L800 150"
                stroke="#FFC107"
                strokeWidth="4"
                strokeDasharray="15 15"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
};

export const CustomerApp: React.FC<Props> = ({ vehicles, bookings, onNewBooking, onBackToHome }) => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('BOOK');
  const [phase, setPhase] = useState<BookingPhase>('SELECTION');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [focusedField, setFocusedField] = useState<'pickup' | 'drop' | null>(null);
  const [passengerCount, setPassengerCount] = useState<number>(1);
  const [isAc, setIsAc] = useState(true);
  const [activeCategory, setActiveCategory] = useState<LocationCategory>('ALL');
  
  const availableVehicles = useMemo(() => {
    return vehicles.filter(v => v.capacity >= passengerCount);
  }, [vehicles, passengerCount]);

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(availableVehicles[0]?.id || 'SEDAN');

  useEffect(() => {
    if (!availableVehicles.find(v => v.id === selectedVehicleId) && availableVehicles.length > 0) {
      setSelectedVehicleId(availableVehicles[0].id);
    }
  }, [availableVehicles, selectedVehicleId]);

  const [routeInfo, setRouteInfo] = useState<any>(null);
  const [fareBreakdown, setFareBreakdown] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [assignedDriver, setAssignedDriver] = useState<DriverProfile | null>(null);
  const [otp] = useState(() => Math.floor(1000 + Math.random() * 9000).toString());
  
  const [trackingStatus, setTrackingStatus] = useState<TrackingStatus>('UNIT_ASSIGNED');
  const [trackingProgress, setTrackingProgress] = useState(0);
  const [eta, setEta] = useState('Calculating...');

  const searchRef = useRef<HTMLDivElement>(null);
  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId) || vehicles[0];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn(err)
      );
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setFocusedField(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (phase === 'CONFIRMED') {
      const stages: TrackingStatus[] = ['UNIT_ASSIGNED', 'EN_ROUTE', 'ARRIVING_SOON', 'AT_PICKUP'];
      const etaRanges = ['8-10 Min', '4-7 Min', '1-2 Min', 'Arrived'];
      let currentStageIdx = 0;
      setEta(etaRanges[0]);
      const interval = setInterval(() => {
        if (currentStageIdx < stages.length - 1) {
          currentStageIdx++;
          setTrackingStatus(stages[currentStageIdx]);
          setEta(etaRanges[currentStageIdx]);
          setTrackingProgress((currentStageIdx / (stages.length - 1)) * 100);
        } else clearInterval(interval);
      }, 7000); 
      return () => clearInterval(interval);
    }
  }, [phase]);

  const calculateRoute = async () => {
    if (!drop.trim()) return;
    setIsAnalyzing(true);
    setPhase('CALCULATION');
    const intel = await getTacticalRouteIntel(pickup || "Current Location", drop, userLocation || undefined);
    setRouteInfo(intel);
    if (intel.distanceKm > 0) {
      const breakdown = calculateMissionFare(intel.distanceKm, selectedVehicle, isAc);
      setFareBreakdown(breakdown);
    }
    setIsAnalyzing(false);
  };

  const finalizeBooking = () => {
    const booking: Booking = {
      id: `SG-${Date.now().toString().slice(-4)}`,
      customerName: "Neural Pilot",
      customerEmail: "pilot@neuralcore.io",
      pickup: pickup || "Current Location",
      drop, 
      status: BookingStatus.ASSIGNED,
      fare: fareBreakdown?.totalFare || 550,
      otp: otp,
      driverId: 'D1',
      timestamp: new Date(),
      isAc: isAc,
      vehicleType: selectedVehicleId
    };
    onNewBooking(booking);
    setAssignedDriver({ 
      id: 'D1', name: 'Sanjay S.', vehicleNo: 'TN 21 AX 1234', rating: 4.9,
      phone: '8608000999', isOnline: true, vehicleType: 'SEDAN'
    });
    setPhase('CONFIRMED');
  };

  const suggestions = focusedField === 'pickup' 
    ? NEURAL_LOCATION_REGISTRY.filter(loc => loc.name.toLowerCase().includes(pickup.toLowerCase())).slice(0, 8)
    : NEURAL_LOCATION_REGISTRY.filter(loc => loc.name.toLowerCase().includes(drop.toLowerCase())).slice(0, 8);

  return (
    <div className="h-screen w-full bg-slate-950 relative overflow-hidden flex flex-col lg:flex-row font-sans">
      <aside className="w-full lg:w-96 bg-slate-900 border-r border-white/5 flex flex-col p-6 md:p-8 z-[300] shadow-4xl relative">
        <div className="flex bg-white/5 p-1 rounded-2xl mb-6 border border-white/10">
          <button 
            onClick={() => { setActiveTab('BOOK'); setPhase('SELECTION'); }}
            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'BOOK' ? 'bg-yellow-400 text-black shadow-xl' : 'text-slate-500'}`}
          >
            Deploy
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-6" ref={searchRef}>
          <AnimatePresence mode="wait">
            {activeTab === 'BOOK' && phase !== 'CONFIRMED' ? (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="space-y-1">
                   <h2 className="text-white font-black text-xl italic uppercase tracking-tighter">Mission Control</h2>
                   <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Specify target coordinates</p>
                </div>
                
                <div className="space-y-3 relative">
                   <input placeholder="Origin (Current Location)" value={pickup} onChange={e => setPickup(e.target.value)} onFocus={() => setFocusedField('pickup')} className="w-full bg-black/40 pl-5 pr-5 py-4 rounded-2xl border border-white/10 text-white font-black italic outline-none focus:border-yellow-400 transition-all text-sm" />
                   <input placeholder="Target Destination" value={drop} onChange={e => setDrop(e.target.value)} onFocus={() => setFocusedField('drop')} className="w-full bg-black/40 pl-5 pr-5 py-4 rounded-2xl border border-white/10 text-white font-black italic outline-none focus:border-yellow-400 transition-all text-sm" />
                   
                   <AnimatePresence>
                    {(focusedField) && (
                      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} className="absolute left-0 right-0 top-full mt-2 bg-slate-900/98 border border-white/10 rounded-2xl p-2 z-[400] shadow-4xl backdrop-blur-3xl overflow-hidden max-h-[300px]">
                        {suggestions.map(loc => (
                          <button key={loc.id} onClick={() => { if (focusedField === 'pickup') setPickup(loc.name); else setDrop(loc.name); setFocusedField(null); }} className="w-full text-left p-3 rounded-xl hover:bg-yellow-400 hover:text-black transition-all group flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase italic truncate">{loc.name}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                   </AnimatePresence>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <label className="text-[7px] font-black text-slate-500 uppercase tracking-widest block px-1">Unit Capacity</label>
                     <div className="flex bg-black/40 p-1 rounded-xl border border-white/10">
                        {[1, 4, 7].map(num => (
                          <button key={num} onClick={() => setPassengerCount(num)} className={`flex-1 py-2 rounded-lg text-[9px] font-black transition-all ${passengerCount === num ? 'bg-yellow-400 text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}>{num === 1 ? 'Solo' : num === 4 ? 'Group' : 'XL'}</button>
                        ))}
                     </div>
                  </div>
                </div>

                <button disabled={isAnalyzing || availableVehicles.length === 0 || !drop} onClick={calculateRoute} className={`w-full bg-yellow-400 text-black py-6 rounded-3xl font-black uppercase text-xs tracking-widest shadow-2xl transition-all border-b-4 border-yellow-600 active:translate-y-1 ${isAnalyzing || availableVehicles.length === 0 || !drop ? 'opacity-50 pointer-events-none' : 'hover:scale-[1.02]'}`}>
                  {isAnalyzing ? 'Scanning Grid...' : 'Analyze Path'}
                </button>

                {phase === 'CALCULATION' && routeInfo && !isAnalyzing && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pt-6 border-t border-white/5">
                     <div className="bg-yellow-400 p-8 rounded-[40px] text-center shadow-yellow-tactical relative overflow-hidden">
                        <div className="flex justify-between items-center mb-4">
                           <div className="text-left">
                              <p className="text-[8px] font-black uppercase opacity-40">Distance</p>
                              <p className="text-xl font-black italic text-black">{routeInfo.distanceKm} KM</p>
                           </div>
                           <div className="text-right">
                              <p className="text-[8px] font-black uppercase opacity-40">Est. Time</p>
                              <p className="text-xl font-black italic text-black">{routeInfo.durationMin} MIN</p>
                           </div>
                        </div>
                        <p className="text-[10px] font-black uppercase opacity-40">Mission Yield Estimate</p>
                        <p className="text-4xl font-black italic text-black">₹{fareBreakdown?.totalFare || 550}</p>
                        
                        {routeInfo.routeDescription && (
                          <div className="mt-4 pt-4 border-t border-black/10">
                            <p className="text-[8px] font-black uppercase opacity-40 mb-1">Path Briefing</p>
                            <p className="text-[9px] font-bold italic text-black uppercase leading-tight">{routeInfo.routeDescription}</p>
                          </div>
                        )}
                     </div>
                     <button onClick={finalizeBooking} className="w-full bg-white text-black py-6 rounded-3xl font-black uppercase text-xs tracking-widest border-b-4 border-slate-300 active:translate-y-0.5 shadow-2xl">Deploy Mission</button>
                  </motion.div>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </aside>

      <div className="flex-1 relative bg-slate-900">
         <div className="absolute inset-0 tactical-grid opacity-30" />
         <NeuralPathVisualizer active={!!routeInfo && !isAnalyzing} />
      </div>
    </div>
  );
};