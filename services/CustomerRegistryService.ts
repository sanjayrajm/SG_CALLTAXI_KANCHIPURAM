
import { getSgDb } from './FirebaseService';
import { doc, setDoc, getDoc, collection, query, getDocs } from 'firebase/firestore';
import { CustomerProfile } from '../types';

/**
 * SG NEURAL CORE: CUSTOMER REGISTRY SERVICE
 * Uses Email as the primary Neural Signature.
 * Optimized for resilience: Cloud failures automatically trigger local shadow protocols.
 */
class CustomerRegistryService {
  private LOCAL_STORAGE_KEY = 'sg_neural_client_base_v3';

  /**
   * SYNC CLIENT: Registers or updates a client signature in the database via Email.
   * Guaranteed to return a profile even if cloud services are offline.
   */
  async syncClient(email: string): Promise<CustomerProfile> {
    const normalizedEmail = email.toLowerCase().trim();
    // Safe ID transformation for Firestore
    const normalizedId = normalizedEmail.replace(/[.]/g, '_at_');
    
    let profile: CustomerProfile = {
      email: normalizedEmail,
      isVerified: true,
      joinedAt: new Date(),
      totalBookings: 0
    };

    try {
      const db = getSgDb();
      const docRef = doc(db, "customers", normalizedId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        profile = {
          ...cloudData,
          email: normalizedEmail,
          joinedAt: (cloudData.joinedAt as any)?.toDate ? (cloudData.joinedAt as any).toDate() : new Date(cloudData.joinedAt)
        } as CustomerProfile;
        console.log("SG Neural Core: Cloud Profile Synchronized.");
      } else {
        await setDoc(docRef, profile);
        console.log("SG Neural Core: New Cloud Signature Registered.");
      }
    } catch (err) {
      console.warn("SG Neural Core: Cloud DB Link Severed. Accessing Shadow Buffer.");
      const buffer = this.getShadowBuffer();
      const existing = buffer.find(c => c.email.toLowerCase() === normalizedEmail);
      if (existing) {
        profile = existing;
      } else {
        this.saveToShadowBuffer([...buffer, profile]);
      }
    }

    return profile;
  }

  async getAllClients(): Promise<CustomerProfile[]> {
    try {
      const db = getSgDb();
      const q = query(collection(db, "customers"));
      const querySnapshot = await getDocs(q);
      const clients: CustomerProfile[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as CustomerProfile;
        data.joinedAt = (data.joinedAt as any).toDate ? (data.joinedAt as any).toDate() : new Date(data.joinedAt);
        clients.push(data);
      });
      return clients;
    } catch (err) {
      return this.getShadowBuffer();
    }
  }

  private getShadowBuffer(): CustomerProfile[] {
    const saved = localStorage.getItem(this.LOCAL_STORAGE_KEY);
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((c: any) => ({ ...c, joinedAt: new Date(c.joinedAt) }));
    } catch (e) {
      return [];
    }
  }

  private saveToShadowBuffer(clients: CustomerProfile[]) {
    localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(clients));
  }
}

export const CustomerRegistry = new CustomerRegistryService();
