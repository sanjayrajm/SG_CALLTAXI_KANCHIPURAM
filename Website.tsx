
import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { BookingPage } from './components/BookingPage.tsx';
import { TempleBookingPage } from './components/TempleBookingPage.tsx';
import { TempleTourPage } from './components/TempleTourPage.tsx';
import { AuthPortal } from './components/AuthPortal.tsx';
import { BackgroundVideo } from './components/BackgroundVideo.tsx';
import { FleetPage } from './components/FleetPage.tsx';
import { LocationPage } from './components/LocationPage.tsx';
import { SmartAssistant } from './components/SmartAssistant.tsx';
import { FloatingSocials } from './components/FloatingSocials.tsx';
import { ContactPage } from './components/ContactPage.tsx';
import { AboutPage } from './components/AboutPage.tsx';
import { TariffPage } from './components/TariffPage.tsx';
import { LanguageSwitcher } from './components/LanguageSwitcher.tsx';
import { BookingConfirmationPage } from './components/BookingConfirmationPage.tsx';
import { VehicleTariffPage } from './components/VehicleTariffPage.tsx';
import { VEHICLES } from './constants.tsx';
import { TRANSLATIONS } from './translations.ts';
import { sgNotify } from './services/NotificationService.ts';
import { Vehicle, DriverProfile, Booking, DriverAuth, UserRole, AppSettings, CustomerProfile, Language, BookingStatus, AuthCredentials } from './types.ts';

// Lazy loaded heavy sectors
const AdminPanel = lazy(() => import('./components/AdminPanel.tsx').then(m => ({ default: (m as any).AdminPanel }))) as any;
const DriverApp = lazy(() => import('./components/DriverApp.tsx').then(m => ({ default: (m as any).DriverApp }))) as any;
const CustomerDashboard = lazy(() => import('./components/CustomerDashboard.tsx').then(m => ({ default: (m as any).CustomerDashboard }))) as any;

type View = 'home' | 'about' | 'fleet' | 'locations' | 'contact' | 'booking' | 'temple-booking' | 'temple-tour' | 'admin' | 'driver' | 'ride-history' | 'customer-login' | 'vehicle-tariff' | 'confirmation' | 'tariffs';
type Theme = 'dark' | 'light';

const STORAGE_KEYS = {
  SETTINGS: 'sg_settings_v2025_fixed',
  VEHICLES: 'sg_vehicles_v2025_fixed',
  DRIVERS: 'sg_drivers_v2025_fixed',
  DRIVER_AUTHS: 'sg_driver_auths_v2025_fixed',
  ADMIN_AUTH: 'sg_admin_auth_v2025_fixed',
  BOOKINGS: 'sg_bookings_v2025_fixed',
  CUSTOMERS: 'sg_customers_v2025_fixed',
  CURRENT_CUSTOMER: 'sg_current_customer_v2025_fixed',
  LANG: 'sg_lang_v2025_fixed',
  THEME: 'sg_theme_v2025_fixed',
  OFFLINE_QUEUE: 'sg_offline_queue_v2025'
};

const MAIN_VIDEO_SRC = "https://taxi-video-website.vercel.app/taxi-video.mp4";
const OFFICIAL_LOGO_URL = "https://sanjayrajm.github.io/SGCALLTAXI-LOGO/logo.png";

const LoadingFallback = () => (
  <div className="flex h-screen w-full items-center justify-center bg-transparent">
    <div className="space-y-4 text-center">
      <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
      <p className="text-[10px] font-black uppercase tracking-[5px] text-yellow-400">Syncing Sector...</p>
    </div>
  </div>
);

export const Website: React.FC = () => {
  const load = (key: string, defaultValue: any) => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return defaultValue;
      return JSON.parse(saved);
    } catch (e) {
      return defaultValue;
    }
  };

  const [lang, setLang] = useState<Language>(() => load(STORAGE_KEYS.LANG, Language.ENGLISH));
  const [theme, setTheme] = useState<Theme>(() => load(STORAGE_KEYS.THEME, 'dark'));
  const [view, setView] = useState<View>('home');
  const [history, setHistory] = useState<View[]>(['home']);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedTemple, setSelectedTemple] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [securityStatus, setSecurityStatus] = useState<'VERIFYING' | 'SECURED'>('VERIFYING');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [theme]);

  const [settings, setSettings] = useState<AppSettings>(() => load(STORAGE_KEYS.SETTINGS, {
    appName: 'SG CALL TAXI',
    logoText: 'SG',
    logoUrl: OFFICIAL_LOGO_URL,
    supportPhone: '+91 86080 00999',
    serviceEnabled: true
  }));

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const defaultVehicles = Object.keys(VEHICLES).map(key => ({ 
      id: key, 
      ...VEHICLES[key], 
      baseFare: VEHICLES[key].tariff?.ac?.[0] || 450 
    }));
    return load(STORAGE_KEYS.VEHICLES, defaultVehicles);
  });

  const [drivers, setDrivers] = useState<DriverProfile[]>(() => load(STORAGE_KEYS.DRIVERS, [
    { id: 'D1', name: 'Sanjay S.', phone: '8608000999', email: 'sanjay@sgtaxi.com', licenseNo: 'TN-21-2025', rating: 5.0, totalTrips: 0, earnings: 0, vehicleNo: 'TN 21 AX 1234', vehicleType: 'Sedan', isOnline: false },
    { id: 'D2', name: 'Rajesh K.', phone: '9003155667', email: 'rajesh@sgtaxi.com', licenseNo: 'TN-21-2026', rating: 4.8, totalTrips: 0, earnings: 0, vehicleNo: 'TN 21 BY 5678', vehicleType: 'HATCHBACK', isOnline: false },
    { id: 'D3', name: 'Vijay M.', phone: '7358122334', email: 'vijay@sgtaxi.com', licenseNo: 'TN-21-2027', rating: 4.9, totalTrips: 0, earnings: 0, vehicleNo: 'TN 21 CZ 9012', vehicleType: 'SUV', isOnline: false }
  ]));

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const b = load(STORAGE_KEYS.BOOKINGS, []);
    return b.map((item: any) => ({...item, timestamp: new Date(item.timestamp)}));
  });

  const [offlineQueue, setOfflineQueue] = useState<Booking[]>(() => {
    const q = load(STORAGE_KEYS.OFFLINE_QUEUE, []);
    return q.map((item: any) => ({...item, timestamp: new Date(item.timestamp)}));
  });

  const [customers, setCustomers] = useState<CustomerProfile[]>(() => {
    const c = load(STORAGE_KEYS.CUSTOMERS, []);
    return c.map((item: any) => ({...item, joinedAt: new Date(item.joinedAt)}));
  });
  
  const [adminAuth, setAdminAuth] = useState<AuthCredentials>(() => load(STORAGE_KEYS.ADMIN_AUTH, { username: 'ADMIN', password: '123' }));
  const [driverAuths, setDriverAuths] = useState<DriverAuth[]>(() => load(STORAGE_KEYS.DRIVER_AUTHS, [
    { driverId: 'D1', username: 'SANJAY', password: '123' }
  ]));

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [authenticatedDriverId, setAuthenticatedDriverId] = useState<string | null>(null);
  const [currentCustomer, setCurrentCustomer] = useState<CustomerProfile | null>(() => {
    const saved = load(STORAGE_KEYS.CURRENT_CUSTOMER, null);
    if (saved) return { ...saved, joinedAt: new Date(saved.joinedAt) };
    return null;
  });

  const t = TRANSLATIONS[lang] || TRANSLATIONS[Language.ENGLISH];

  useEffect(() => { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles)); }, [vehicles]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.DRIVERS, JSON.stringify(drivers)); }, [drivers]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.CURRENT_CUSTOMER, JSON.stringify(currentCustomer)); }, [currentCustomer]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(offlineQueue)); }, [offlineQueue]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(lang)); }, [lang]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme)); }, [theme]);

  const activeMission = useMemo(() => {
    return bookings.find(b => b.status === BookingStatus.ASSIGNED || b.status === BookingStatus.PENDING) || null;
  }, [bookings]);

  const processOfflineQueue = async () => {
    if (offlineQueue.length === 0 || isSyncing) return;
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    const syncedBookings = offlineQueue.map(b => ({ ...b, isQueued: false, status: BookingStatus.PENDING }));
    setBookings(prev => [...prev, ...syncedBookings]);
    setOfflineQueue([]);
    setIsSyncing(false);
    sgNotify.playSmsSound();
  };

  useEffect(() => {
    const handleOnline = () => { setIsOnline(true); processOfflineQueue(); };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    if (navigator.onLine) processOfflineQueue();
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [offlineQueue]);

  useEffect(() => {
    const timer = setTimeout(() => {
        setSecurityStatus('SECURED');
        setTimeout(() => setIsInitializing(false), 500);
    }, 1800); 
    return () => clearTimeout(timer);
  }, []);

  const handleCustomerLoginSuccess = (id?: string, email?: string) => {
    if (email) {
      let profile: CustomerProfile;
      const existing = customers.find(c => c.email === email);
      if (existing) profile = existing;
      else {
        profile = { email, isVerified: true, joinedAt: new Date(), totalBookings: 0 };
        setCustomers(prev => [...prev, profile]);
      }
      setCurrentCustomer(profile);
      navigateTo('ride-history');
    }
  };

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const navigateTo = (newView: View) => {
    setIsMobileMenuOpen(false);
    setHistory(prev => [...prev, newView]);
    setView(newView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    if (view !== 'home') {
      setView('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  const goBack = () => {
    if (history.length <= 1) { setView('home'); return; }
    const newHistory = [...history];
    newHistory.pop(); 
    const previousView = newHistory[newHistory.length - 1];
    setHistory(newHistory);
    setView(previousView);
  };

  const handleViewTariff = (v: Vehicle) => {
    setSelectedVehicle(v);
    navigateTo('vehicle-tariff');
  };

  const handleNewBooking = (b: Booking) => {
    if (!isOnline) {
      const queuedBooking = { ...b, isQueued: true, status: BookingStatus.QUEUED };
      setOfflineQueue(prev => [...prev, queuedBooking]);
      setSelectedBooking(queuedBooking);
    } else {
      setBookings(prev => [...prev, b]);
      setSelectedBooking(b);
    }
    navigateTo('confirmation');
  };

  const handleRateBooking = (bookingId: string, rating: number) => {
    const updatedBookings = bookings.map(b => b.id === bookingId ? { ...b, rating } : b);
    setBookings(updatedBookings);
    sgNotify.playSmsSound();
  };

  const navLinks = useMemo(() => {
    const isTamil = lang === Language.TAMIL;
    return [
      { id: 'home', label: isTamil ? 'முகப்பு' : 'HOME', type: 'scroll', target: 'hero-section' },
      { id: 'about', label: isTamil ? 'எங்களைப் பற்றி' : 'ABOUT US', type: 'page' },
      { id: 'fleet', label: isTamil ? 'வாகனங்கள்' : 'FLEET', type: 'page' },
      { id: 'temple-tour', label: isTamil ? 'ஆன்மீக உலா' : 'TOURS', type: 'page' },
      { id: 'tariffs', label: isTamil ? 'கட்டணங்கள்' : 'TARIFFS', type: 'page' },
      { id: 'locations', label: isTamil ? 'இடங்கள்' : 'LOCATIONS', type: 'page' },
      { id: 'driver', label: isTamil ? 'டிரைவர்' : 'DRIVER', type: 'page' },
      { id: 'admin', label: isTamil ? 'நிர்வாகம்' : 'ADMIN', type: 'page' },
    ];
  }, [lang]);

  const commonProps = { theme, lang };

  const renderView = () => {
    switch(view) {
      case 'about': return <AboutPage t={t.about} common={t.common} onBack={goBack} {...commonProps} />;
      case 'fleet': return <FleetPage t={t.fleet} common={t.common} vehicles={vehicles} onBack={goBack} onBook={() => navigateTo('booking')} onViewTariff={handleViewTariff} {...commonProps} />;
      case 'locations': return <LocationPage t={t.locations} common={t.common} onBack={goBack} {...commonProps} />;
      case 'contact': return <ContactPage t={t.contact} common={t.common} supportPhone={settings.supportPhone} onBack={goBack} {...commonProps} />;
      case 'booking': return <BookingPage onBack={goBack} drivers={drivers} vehicles={vehicles} onNewBooking={handleNewBooking} {...commonProps} />;
      case 'tariffs': return <TariffPage onBack={goBack} onBook={() => navigateTo('booking')} vehicles={vehicles} {...commonProps} />;
      case 'vehicle-tariff': return selectedVehicle ? <VehicleTariffPage vehicle={selectedVehicle} onBack={goBack} onBook={() => navigateTo('booking')} /> : null;
      case 'temple-tour': return <TempleTourPage onBack={goBack} settings={settings} onSelectTemple={(name: string) => { setSelectedTemple(name); navigateTo('temple-booking'); }} {...commonProps} />;
      case 'temple-booking': return selectedTemple ? <TempleBookingPage onBack={goBack} drivers={drivers} vehicles={vehicles} onNewBooking={handleNewBooking} selectedTemple={selectedTemple} /> : null;
      case 'confirmation': return selectedBooking ? <BookingConfirmationPage booking={selectedBooking} driver={drivers.find(d => d.id === selectedBooking.driverId) || null} onReturnHome={() => navigateTo('home')} {...commonProps} /> : null;
      case 'customer-login': return <AuthPortal role={UserRole.CUSTOMER} onBack={goBack} onSuccess={(id?: string, email?: string) => handleCustomerLoginSuccess(id, email)} {...commonProps} />;
      case 'ride-history': 
        if (!currentCustomer) return <AuthPortal role={UserRole.CUSTOMER} onBack={goBack} onSuccess={(id?: string, email?: string) => handleCustomerLoginSuccess(id, email)} {...commonProps} />;
        return (
          <Suspense fallback={<LoadingFallback />}>
            <CustomerDashboard customer={currentCustomer} bookings={[...bookings, ...offlineQueue]} drivers={drivers} onBack={goBack} onBookNew={() => navigateTo('booking')} onLogout={() => { setCurrentCustomer(null); navigateTo('home'); }} onRateBooking={handleRateBooking} />
          </Suspense>
        );
      case 'admin':
        if (!isAdminAuthenticated) return <AuthPortal role={UserRole.ADMIN} onBack={goBack} onSuccess={() => setIsAdminAuthenticated(true)} adminCredentials={adminAuth} {...commonProps} />;
        return (
          <Suspense fallback={<LoadingFallback />}>
            <AdminPanel vehicles={vehicles} setVehicles={setVehicles} drivers={drivers} setDrivers={setDrivers} bookings={bookings} setBookings={setBookings} adminAuth={adminAuth} setAdminAuth={setAdminAuth} driverAuths={driverAuths} setDriverAuths={setDriverAuths} settings={settings} setSettings={setSettings} customers={customers} setCustomers={setCustomers} onLogout={() => { setIsAdminAuthenticated(false); navigateTo('home'); }} {...commonProps} />
          </Suspense>
        );
      case 'driver':
        if (!authenticatedDriverId) return <AuthPortal role={UserRole.DRIVER} onBack={goBack} onSuccess={(id?: string) => setAuthenticatedDriverId(id || null)} driverAuths={driverAuths} {...commonProps} />;
        const activeDriver = drivers.find(d => d.id === authenticatedDriverId);
        return activeDriver ? (
          <Suspense fallback={<LoadingFallback />}>
            <DriverApp onLogout={() => { setAuthenticatedDriverId(null); navigateTo('home'); }} profile={activeDriver} onStatusChange={(isOnline: boolean) => setDrivers(drivers.map(d => d.id === activeDriver.id ? {...d, isOnline} : d))} bookings={bookings.filter(b => b.driverId === activeDriver.id || b.status === BookingStatus.PENDING)} onUpdateBookingStatus={(id: string, s: BookingStatus) => setBookings(bookings.map(b => b.id === id ? {...b, status: s} : b))} {...commonProps} />
          </Suspense>
        ) : null;
      default: return null;
    }
  };

  const isAppView = (view === 'admin' && isAdminAuthenticated) || (view === 'driver' && authenticatedDriverId);

  return (
    <MotionConfig transition={{ duration: 0.25, ease: "easeInOut" }}>
      <div className="w-full min-h-screen flex flex-col relative">
        <BackgroundVideo src={MAIN_VIDEO_SRC} theme={theme} />

        <AnimatePresence>
          {isInitializing && (
            <motion.div 
              key="splash" 
              initial={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center ${theme === 'dark' ? 'bg-[#020617]' : 'bg-white'}`}
            >
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4 flex flex-col items-center">
                  <img src={settings.logoUrl || OFFICIAL_LOGO_URL} className="h-24 md:h-32 mb-6" alt="Logo" />
                  <h1 className={`text-6xl font-black italic tracking-widest uppercase ${theme === 'dark' ? 'text-white' : 'text-black'}`}>{settings.appName}</h1>
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-yellow-400 font-bold tracking-[8px] uppercase text-[10px] opacity-80 italic">Neural Core Synchronized</p>
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: 200 }} 
                      className="h-1 bg-yellow-400/20 rounded-full overflow-hidden"
                    >
                      <motion.div 
                        animate={{ x: [-200, 200] }} 
                        transition={{ repeat: Infinity, duration: 1.5 }} 
                        className="w-1/2 h-full bg-yellow-400 shadow-[0_0_10px_#FFC107]" 
                      />
                    </motion.div>
                    <p className={`text-[8px] font-black uppercase tracking-[3px] mt-2 ${securityStatus === 'SECURED' ? 'text-green-500' : 'text-slate-500'}`}>
                      {securityStatus === 'SECURED' ? '● SSL CERTIFICATE VERIFIED' : '○ INITIATING TLS 1.3 HANDSHAKE...'}
                    </p>
                  </div>
               </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="flex-1 relative z-[10] flex flex-col w-full h-full bg-transparent">
          {!isAppView && (
            <header className={`fixed top-0 left-0 right-0 z-[5000] px-4 lg:px-10 py-4 flex items-center justify-between glass-panel border-b shadow-2xl ${theme === 'light' ? 'border-black' : 'border-white/10'}`}>
              <div className="flex items-center gap-6 cursor-pointer shrink-0" onClick={() => scrollToSection('hero-section')}>
                <img src={settings.logoUrl || OFFICIAL_LOGO_URL} className="h-10 md:h-12" alt="Logo" />
                <div className="hidden lg:flex flex-col">
                  <button onClick={(e) => { e.stopPropagation(); navigateTo('temple-tour'); }} className={`header-pilot-button ${theme === 'light' ? 'border-black text-black' : 'border-white/20 text-white'}`}>KANCHI TOURS</button>
                  <div className="flex items-center gap-1 mt-1 ml-1">
                     <span className="text-[7px] text-green-500 font-black tracking-widest">● SECURE UPLINK (TLS 1.3)</span>
                  </div>
                </div>
              </div>

              <nav className="hidden lg:flex items-center gap-6">
                {navLinks.map((link) => (
                  <button 
                    key={link.id} 
                    onClick={() => link.type === 'scroll' ? scrollToSection(link.target!) : navigateTo(link.id as View)} 
                    className={`text-[10px] font-black uppercase tracking-[1.5px] transition-all hover:text-yellow-400 ${view === link.id ? 'text-yellow-400' : theme === 'light' ? 'text-black' : 'text-white/80'}`}
                  >
                    {link.label}
                  </button>
                ))}
              </nav>

              <div className="flex items-center gap-2">
                <button onClick={toggleTheme} className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all duration-500 overflow-hidden z-[5001] shadow-lg ${theme === 'light' ? 'bg-slate-100 border-black text-black' : 'bg-black/60 border-white/20 text-white'}`}>
                   <AnimatePresence mode="wait" initial={false}>
                     <motion.span
                       key={theme}
                       initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                       animate={{ rotate: 0, opacity: 1, scale: 1 }}
                       exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                       transition={{ duration: 0.3 }}
                       className="text-xl select-none"
                     >
                       {theme === 'light' ? '🌙' : '☀️'}
                     </motion.span>
                   </AnimatePresence>
                </button>

                <div className="hidden lg:flex items-center gap-3">
                   <LanguageSwitcher current={lang} onChange={setLang} />
                   <button onClick={() => navigateTo(currentCustomer ? 'ride-history' : 'customer-login')} className={`header-pilot-button ${currentCustomer ? 'border-green-500 text-green-500 font-black' : theme === 'light' ? 'border-black text-black' : 'border-white/40 text-white'}`}>
                     {currentCustomer ? 'DASHBOARD' : 'PILOT LOGIN'}
                   </button>
                   <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigateTo('booking')} className="header-book-button">
                     {lang === Language.TAMIL ? 'முன்பதிவு' : 'BOOK NOW'}
                   </motion.button>
                </div>

                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden w-11 h-11 flex flex-col items-center justify-center gap-1.5 z-[9999] relative bg-yellow-400 rounded-xl shadow-yellow-tactical active:scale-95 transition-transform">
                  <motion.div animate={isMobileMenuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} className="w-5 h-[2px] bg-black rounded-full" />
                  <motion.div animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }} className="w-5 h-[2px] bg-black rounded-full" />
                  <motion.div animate={isMobileMenuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} className="w-5 h-[2px] bg-black rounded-full" />
                </button>
              </div>
            </header>
          )}

          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'tween', ease: 'easeOut', duration: 0.3 }}
                className={`fixed inset-0 z-[9000] lg:hidden flex flex-col p-8 pt-32 overflow-y-auto no-scrollbar ${theme === 'light' ? 'bg-white' : 'bg-[#020617]'}`}
              >
                <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
                <div className="space-y-4 relative z-10">
                  <p className="text-yellow-400 text-[10px] font-black uppercase tracking-[10px] mb-8 italic">Operational Nodes</p>
                  {navLinks.map((link) => (
                    <motion.button 
                      key={link.id} 
                      onClick={() => link.type === 'scroll' ? scrollToSection(link.target!) : navigateTo(link.id as View)} 
                      className={`block w-full text-left text-4xl font-black italic uppercase tracking-tighter transition-colors py-2 ${view === link.id ? 'text-yellow-400' : theme === 'light' ? 'text-black' : 'text-white'} hover:text-yellow-400/80`}
                    >
                      {link.label}.
                    </motion.button>
                  ))}
                  <div className="pt-12 mt-12 border-t border-current/10 space-y-8">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Neural Language</span>
                      <LanguageSwitcher current={lang} onChange={setLang} />
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <button onClick={() => navigateTo(currentCustomer ? 'ride-history' : 'customer-login')} className={`w-full bg-white/5 border py-6 rounded-3xl font-black uppercase text-xs tracking-[4px] ${theme === 'light' ? 'border-black text-black' : 'border-white/20 text-white'}`}>
                        {currentCustomer ? 'DASHBOARD' : 'PILOT ACCESS'}
                      </button>
                      <button onClick={() => navigateTo('booking')} className="w-full bg-yellow-400 text-black py-6 rounded-3xl font-black uppercase text-xs tracking-[4px] shadow-yellow-tactical">
                        {lang === Language.TAMIL ? 'முன்பதிவு' : 'INITIATE BOOKING'}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-4 justify-center">
                       <span className="text-[8px] text-green-500 font-black tracking-widest">ENCRYPTED PROTOCOL ACTIVE</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {view === 'home' ? (
              <motion.div key="home-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col min-h-screen pt-20 bg-transparent relative z-10">
                {/* HERO SECTION */}
                <section id="hero-section" className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-transparent relative">
                  <div className="absolute inset-0 tactical-grid opacity-20 pointer-events-none" />
                  
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-16 max-w-7xl relative z-10">
                    
                    <AnimatePresence>
                      {activeMission && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          onClick={() => navigateTo('confirmation')}
                          className="bg-yellow-400 p-6 rounded-[35px] border-b-8 border-yellow-600 shadow-yellow-tactical text-black cursor-pointer flex flex-col md:flex-row items-center gap-6 max-w-4xl mx-auto mb-10 group"
                        >
                           <div className="w-12 h-12 bg-black/10 rounded-2xl flex items-center justify-center text-2xl animate-pulse">🚕</div>
                           <div className="flex-1 text-left">
                              <p className="text-[10px] font-black uppercase tracking-[5px] opacity-60 mb-1 text-black">Live Mission Protocol Active</p>
                              <h3 className="text-xl font-black italic uppercase tracking-tighter">Objective: {activeMission.drop}</h3>
                              <p className="text-[9px] font-bold uppercase mt-1">Status: {activeMission.status.toUpperCase()} • Driver: {drivers.find(d => d.id === activeMission.driverId)?.name || 'Unit Assigned'}</p>
                           </div>
                           <div className="bg-black/10 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest group-hover:bg-black group-hover:text-yellow-400 transition-colors">TRACK MISSION ➔</div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <h2 className={`text-7xl md:text-9xl lg:text-[11rem] font-black italic tracking-tighter leading-[0.8] uppercase whitespace-pre-line ${theme === 'dark' ? 'text-white' : 'text-black'} text-glow-dark`}>
                      {t.hero.title}
                    </h2>
                    <p className={`text-base md:text-2xl max-w-4xl mx-auto font-black uppercase tracking-[6px] italic leading-relaxed ${theme === 'dark' ? 'text-white' : 'text-black'} text-glow-dark`}>
                      {t.hero.subtitle}
                    </p>
                    
                    <div className="relative pt-20">
                      <div className="flex flex-col md:flex-row gap-16 md:gap-24 justify-center relative z-10 items-center">
                        <motion.button 
                          whileHover={{ scale: 1.05 }} 
                          whileTap={{ scale: 0.95 }} 
                          onClick={() => navigateTo('booking')} 
                          className="bg-yellow-400 text-black px-16 py-6 rounded-[30px] font-black text-2xl italic uppercase shadow-yellow-tactical border-b-8 border-yellow-600 transition-all"
                        >
                          {t.hero.ctaBook}
                        </motion.button>
                        
                        <motion.button 
                          whileHover={{ scale: 1.05 }} 
                          whileTap={{ scale: 0.95 }} 
                          onClick={() => scrollToSection('fleet-section')} 
                          className={`bg-white text-black px-16 py-6 rounded-[30px] font-black text-2xl uppercase border ${theme === 'light' ? 'border-black' : 'border-white/20'} backdrop-blur-md transition-all shadow-xl`}
                        >
                          VIEW FLEET
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </section>

                <section id="about-section" className="relative">
                  <AboutPage t={t.about} common={t.common} asSection theme={theme} />
                </section>

                <section id="tours-section" className="relative border-b border-current/5">
                  <TempleTourPage lang={lang} onBack={() => {}} settings={settings} onSelectTemple={(name: string) => { setSelectedTemple(name); navigateTo('temple-booking'); }} asSection theme={theme} />
                </section>

                <section id="tariffs-section" className="relative border-b border-current/5">
                  <TariffPage onBook={() => navigateTo('booking')} vehicles={vehicles} asSection lang={lang} theme={theme} />
                </section>

                <section id="fleet-section" className="relative border-b border-current/5">
                  <FleetPage t={t.fleet} common={t.common} vehicles={vehicles} onBack={() => {}} onBook={() => navigateTo('booking')} asSection onViewTariff={handleViewTariff} theme={theme} />
                </section>

                <section id="locations-section" className="relative border-b border-current/5">
                  <LocationPage onBack={() => {}} t={t.locations} common={t.common} asSection theme={theme} />
                </section>

                <section id="contact-section" className="relative border-b border-current/10">
                  <ContactPage supportPhone={settings.supportPhone} t={t.contact} common={t.common} asSection theme={theme} />
                </section>

                <footer className={`pt-32 pb-16 px-6 border-t border-white/10 bg-black`}>
                  <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 text-left">
                    <div className="space-y-10 md:col-span-1">
                      <img src={settings.logoUrl || OFFICIAL_LOGO_URL} className="h-16" alt="Logo" />
                      <p className="text-base leading-relaxed font-bold italic opacity-70 text-white">
                        {t.about.description}
                      </p>
                      <div className="flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                        <span className="text-2xl">🛡️</span>
                        <div>
                          <p className="text-[10px] font-black text-white uppercase tracking-widest">SSL SECURED</p>
                          <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">TLS 1.3 Handshake Protocol</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-10">
                      <h3 className="text-yellow-400 font-black text-2xl uppercase tracking-[8px] leading-none">EXPLORE</h3>
                      <div className="grid grid-cols-1 gap-4">
                          {navLinks.slice(0, 5).map((link, idx) => (
                            <button key={idx} onClick={() => link.type === 'scroll' ? scrollToSection(link.target!) : navigateTo(link.id as View)} className="text-left text-sm font-black uppercase tracking-widest text-white/50 hover:text-white transition-colors">
                              {link.label}
                            </button>
                          ))}
                      </div>
                    </div>
                    <div className="space-y-10">
                      <h3 className="text-yellow-400 font-black text-2xl uppercase tracking-[8px] leading-none">FOLLOW US</h3>
                      <div className="flex gap-4">
                         <span className="text-[10px] opacity-40 uppercase tracking-widest text-white">Signal Nodes Active</span>
                      </div>
                    </div>
                    <div className="space-y-10">
                      <h3 className="text-yellow-400 font-black text-2xl uppercase tracking-[8px] leading-none">CONTACT US</h3>
                      <div className="space-y-4">
                        <p className="text-yellow-400 font-black text-[12px] uppercase tracking-[5px]">Headquarters:</p>
                        <address className="not-italic text-base leading-relaxed font-black italic text-white">SG Call Taxi Cab Tours and Travels,<br />16, Vandavasi Salai, Vedachalam Nagar Extension,<br />Gem Nagar, Kanchipuram - 631502.</address>
                        <a href={`tel:${settings.supportPhone.replace(/\s/g, '')}`} className="text-2xl font-black italic block mt-4 text-yellow-400">{settings.supportPhone}</a>
                      </div>
                    </div>
                  </div>
                  <div className="max-w-7xl mx-auto mt-32 pt-16 border-t border-white/10 text-center">
                    <p className="text-[12px] font-black uppercase tracking-[15px] opacity-20 italic text-white">
                      {settings.appName} 2025 © ALL RIGHTS RESERVED.
                    </p>
                  </div>
                </footer>
              </motion.div>
            ) : (
              <motion.div key="sub-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className={`fixed inset-0 z-[1000] w-full h-full overflow-y-auto ${isAppView ? 'pt-0' : 'pt-24'} ${theme === 'dark' ? 'bg-[#020617]' : 'bg-white'}`}>
                <div className="w-full min-h-full">
                  {renderView()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <FloatingSocials theme={theme} />
        <SmartAssistant theme={theme} />
      </div>
    </MotionConfig>
  );
};
