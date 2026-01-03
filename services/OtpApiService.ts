
import { sgNotify } from './NotificationService';

/**
 * SG NEURAL CORE: OTP API SERVICE (Email Edition)
 * Simulates real-world delivery using System Notification Handshakes.
 */

export interface OtpSession {
  email: string;
  code: string;
  isSimulated: boolean;
  expiresAt: number;
}

class OtpApiService {
  private currentSession: OtpSession | null = null;

  /**
   * REQUEST UPLINK: Initiates email verification handshake.
   * Dispatches code via Notifications AND a Global Event for UI visibility.
   */
  async requestUplink(email: string): Promise<OtpSession> {
    console.log(`SG Neural Core: Initiating Email Uplink to ${email}...`);
    
    // Generate a unique 6-digit token
    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    this.currentSession = { 
      email, 
      code: generatedCode,
      isSimulated: true,
      expiresAt: Date.now() + (10 * 60 * 1000)
    };

    // 1. DISPATCH TO SYSTEM TRAY
    sgNotify.sendNotification(
      "SG NEURAL EMAIL", 
      `Your verification token for ${email} is: ${generatedCode}`
    );

    // 2. DISPATCH SIGNAL INTERCEPT (For UI fallback if notifications blocked)
    window.dispatchEvent(new CustomEvent('SG_SIGNAL_INTERCEPT', { 
      detail: { code: generatedCode, email } 
    }));

    return this.currentSession;
  }

  async verifyToken(code: string): Promise<boolean> {
    if (!this.currentSession) throw new Error("SESSION_EXPIRED");
    
    if (Date.now() > this.currentSession.expiresAt) {
      this.currentSession = null;
      throw new Error("SESSION_EXPIRED");
    }

    if (code === this.currentSession.code) {
      return true;
    }

    throw new Error("TOKEN_INVALID");
  }

  getCurrentEmail(): string | null {
    return this.currentSession?.email || null;
  }
}

export const OtpApi = new OtpApiService();
