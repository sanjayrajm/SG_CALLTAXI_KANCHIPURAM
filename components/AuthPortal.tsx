
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthCredentials, DriverAuth, UserRole } from '../types';
import { sgNotify } from '../services/NotificationService';
import { OtpApi } from '../services/OtpApiService';
import { CustomerRegistry } from '../services/CustomerRegistryService';

interface Props {
  role: UserRole;
  onBack: () => void;
  onSuccess: (id?: string, identifier?: string) => void;
  adminCredentials?: AuthCredentials;
  driverAuths?: DriverAuth[];
}

export const AuthPortal: React.FC<Props> = ({ role, onBack, onSuccess, adminCredentials, driverAuths }) => {
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [interceptedCode, setInterceptedCode] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState(['', '', '', '', '', '']); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isDbSyncing, setIsDbSyncing] = useState(false);

  const otpRefs = [
    useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), 
    useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)
  ];

  // SIGNAL INTERCEPT: Listens for the simulated network broadcast of the OTP
  useEffect(() => {
    const handleIntercept = (e: any) => {
      if (e.detail.email.toLowerCase() === email.toLowerCase()) {
        setTimeout(() => setInterceptedCode(e.detail.code), 800);
      }
    };
    window.addEventListener('SG_SIGNAL_INTERCEPT', handleIntercept);
    return () => window.removeEventListener('SG_SIGNAL_INTERCEPT', handleIntercept);
  }, [email]);

  // AUTO-VERIFY: Triggers when the 6th digit is entered
  useEffect(() => {
    const fullCode = enteredOtp.join('');
    if (fullCode.length === 6 && otpSent && !isAuthenticating) {
      verifyToken(fullCode);
    }
  }, [enteredOtp, otpSent]);

  const handleEmailSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('SIGNAL ERROR: INVALID EMAIL FORMAT');
      return;
    }
    
    setIsAuthenticating(true);
    setError('');

    try {
      await OtpApi.requestUplink(email);
      setOtpSent(true);
      sgNotify.playSmsSound();
    } catch (err: any) {
      setError(`UPLINK FAILED: ${err.message || 'Check connection'}`);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.slice(-1);
    if (!/^\d*$/.test(digit)) return;
    
    setEnteredOtp(prev => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    
    if (digit && index < 5) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !enteredOtp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const verifyToken = async (codeValue: string) => {
    setIsAuthenticating(true);
    setError('');
    
    try {
      // 1. Verify Token with Neural API
      await OtpApi.verifyToken(codeValue);
      
      // 2. Synchronize with Client Registry (Firebase/Local)
      setIsDbSyncing(true);
      // CustomerRegistry.syncClient is now internally resilient and won't throw
      const profile = await CustomerRegistry.syncClient(email);
      
      // 3. Initiate Uplink Handshake
      onSuccess(undefined, profile.email);
    } catch (err: any) {
      console.error("Verification error:", err);
      if (err.message === "TOKEN_INVALID") {
        setError('REJECTED: INVALID TOKEN');
        setEnteredOtp(['', '', '', '', '', '']);
        otpRefs[0].current?.focus();
      } else if (err.message === "SESSION_EXPIRED") {
        setError('SIGNAL LOST: SESSION EXPIRED');
        setOtpSent(false);
        setEnteredOtp(['', '', '', '', '', '']);
      } else {
        // Fallback: If sync logic somehow failed despite resilience, allow login but show warning
        setError('REGISTRY FAULT: DATA SYNC FAILED');
      }
    } finally {
      setIsAuthenticating(false);
      setIsDbSyncing(false);
    }
  };

  const handleSecureLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('IDENT MISSING: DATA REQUIRED');
      return;
    }
    setIsAuthenticating(true);
    setTimeout(() => {
      if (role === UserRole.ADMIN) {
        if (username.toUpperCase() === adminCredentials?.username?.toUpperCase() && password === adminCredentials?.password) {
          onSuccess();
        } else {
          setError('REJECTED: UNKNOWN COMMANDER');
          setIsAuthenticating(false);
        }
      } else if (role === UserRole.DRIVER) {
        const authItem = driverAuths?.find(a => a.username.toUpperCase() === username.toUpperCase() && a.password === password);
        if (authItem) {
          onSuccess(authItem.driverId);
        } else {
          setError('PILOT FAULT: SIGNAL REJECTED');
          setIsAuthenticating(false);
        }
      }
    }, 1000);
  };

  const autoFillCode = () => {
    if (interceptedCode && interceptedCode.length === 6) {
      setEnteredOtp(interceptedCode.split(''));
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950/90 backdrop-blur-3xl relative z-[5000]">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md bg-black border-2 border-yellow-400/30 p-10 md:p-14 rounded-[60px] shadow-4xl text-center space-y-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400/10">
           <motion.div initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-1/2 h-full bg-yellow-400" />
        </div>
        <button onClick={onBack} className="absolute top-8 right-8 text-slate-500 font-black hover:text-white transition-colors p-2">✕</button>
        
        <div className="space-y-4">
          <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center text-black font-black text-2xl mx-auto italic shadow-2xl">SG</div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white leading-none">{role.toUpperCase()} ACCESS</h2>
          <p className="text-[8px] font-black text-yellow-500 uppercase tracking-[5px] italic opacity-60">Neural Email Uplink</p>
        </div>

        {role === UserRole.CUSTOMER ? (
          <div className="space-y-8">
            {!otpSent ? (
              <form onSubmit={handleEmailSubmit} className="space-y-6">
                 <div className={`bg-white/5 border-2 ${error ? 'border-red-500/50' : 'border-white/10'} rounded-3xl p-6 flex flex-col focus-within:border-yellow-400 transition-all ${isAuthenticating ? 'opacity-50' : ''}`}>
                    <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest text-left mb-2 ml-1">Secure Neural Address</label>
                    <input 
                      type="email" 
                      autoFocus
                      disabled={isAuthenticating}
                      placeholder="pilot@neuralcore.io" 
                      className="bg-transparent flex-1 outline-none text-xl font-black italic tracking-tight text-white placeholder:text-white/10" 
                      value={email} 
                      onChange={e => { setEmail(e.target.value); if(error) setError(''); }} 
                    />
                 </div>
                 
                 <div className="h-auto min-h-[1.5rem] px-4">
                    {isAuthenticating ? (
                      <p className="text-yellow-400 font-black text-[10px] uppercase tracking-widest animate-pulse italic">Establishing Uplink...</p>
                    ) : (
                      error && (
                        <p className="text-red-500 font-black text-[10px] uppercase tracking-widest leading-relaxed italic">
                          {error}
                        </p>
                      )
                    )}
                 </div>

                 <button 
                  disabled={!email || isAuthenticating} 
                  className="w-full bg-yellow-400 text-black py-6 rounded-3xl font-black uppercase tracking-[8px] border-b-8 border-yellow-600 shadow-2xl active:translate-y-1 transition-all italic disabled:opacity-50"
                 >
                   {isAuthenticating ? 'REQUESTING...' : 'INITIATE UPLINK'}
                 </button>
              </form>
            ) : (
              <div className="space-y-8">
                 <div className="space-y-3">
                    <p className="text-[9px] text-yellow-400 font-black uppercase tracking-widest break-all">
                      {isDbSyncing ? '📡 SYNCING WITH NEURAL REGISTRY...' : `TOKEN DISPATCHED TO: ${email}`}
                    </p>
                    <AnimatePresence>
                      {interceptedCode && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          onClick={autoFillCode}
                          className="bg-green-500/10 border border-green-500/30 p-4 rounded-2xl cursor-pointer hover:bg-green-500/20 transition-all group"
                        >
                          <p className="text-[9px] font-black text-green-400 uppercase tracking-widest mb-1">Signal Decoded (Tap to Fill)</p>
                          <p className="text-3xl font-black text-white italic tracking-[8px] group-hover:scale-110 transition-transform">{interceptedCode}</p>
                          <p className="text-[7px] font-bold text-slate-500 mt-1 italic">Click here to auto-handshake.</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {!interceptedCode && !isDbSyncing && (
                       <div className="bg-yellow-400/5 border border-yellow-400/20 p-4 rounded-2xl animate-pulse">
                         <p className="text-[9px] font-black text-yellow-400 uppercase tracking-widest">Awaiting Remote Link...</p>
                       </div>
                    )}
                    {!isDbSyncing && <button onClick={() => { setOtpSent(false); setEmail(''); setError(''); setInterceptedCode(null); setEnteredOtp(['','','','','','']); }} className="block mx-auto text-[7px] font-black text-slate-500 uppercase tracking-widest hover:text-white underline mt-2">Change Address</button>}
                 </div>
                 
                 <div className="flex justify-center gap-2">
                    {enteredOtp.map((digit, idx) => (
                      <input 
                        key={idx} 
                        ref={otpRefs[idx]} 
                        maxLength={1} 
                        disabled={isAuthenticating || isDbSyncing}
                        className={`w-12 h-16 bg-white/5 border-2 ${error ? 'border-red-500' : 'border-white/10'} rounded-xl text-center text-2xl font-black text-yellow-400 focus:border-yellow-400 transition-all ${(isAuthenticating || isDbSyncing) ? 'opacity-50' : ''}`} 
                        value={digit} 
                        onKeyDown={(e) => handleKeyDown(idx, e)}
                        onChange={e => { handleOtpChange(idx, e.target.value); if(error) setError(''); }} 
                      />
                    ))}
                 </div>
                 
                 <div className="h-6">
                    {isAuthenticating ? (
                       <p className="text-yellow-400 font-black text-[9px] uppercase tracking-widest animate-pulse">
                         {isDbSyncing ? 'Synchronizing Base...' : 'Verifying Token...'}
                       </p>
                    ) : (
                       error && (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 font-black text-[10px] uppercase tracking-widest italic leading-tight">
                          {error}
                        </motion.p>
                       )
                    )}
                 </div>
              </div>
            )}
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSecureLogin}>
             <div className="space-y-4">
                <input placeholder="IDENTITY KEY" value={username} onChange={e => { setUsername(e.target.value); if(error) setError(''); }} className={`w-full bg-white/5 border-2 ${error ? 'border-red-500' : 'border-white/10'} p-6 rounded-3xl outline-none focus:border-yellow-400 font-black text-center uppercase tracking-widest italic text-white placeholder:text-white/10`} />
                <input type="password" placeholder="SECRET PHRASE" value={password} onChange={e => { setPassword(e.target.value); if(error) setError(''); }} className={`w-full bg-white/5 border-2 ${error ? 'border-red-500' : 'border-white/10'} p-6 rounded-3xl outline-none focus:border-yellow-400 font-black text-center text-white placeholder:text-white/10`} />
             </div>
             {error && <p className="text-red-500 font-black text-[10px] uppercase tracking-widest bg-red-500/10 py-3 rounded-xl border border-red-500/20 italic">{error}</p>}
             <button disabled={isAuthenticating} className="w-full bg-yellow-400 text-black py-6 rounded-3xl font-black uppercase tracking-[8px] border-b-8 border-yellow-600 shadow-2xl active:translate-y-1 transition-all italic">
                {isAuthenticating ? 'SYNCING...' : 'ESTABLISH LINK'}
             </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
