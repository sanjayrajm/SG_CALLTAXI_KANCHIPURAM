
export enum UserRole {
  CUSTOMER = 'customer',
  DRIVER = 'driver',
  ADMIN = 'admin'
}

export enum BookingStatus {
  PENDING = 'Pending',
  ASSIGNED = 'Assigned',
  ON_TRIP = 'On Trip',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  QUEUED = 'Queued'
}

export enum Language {
  ENGLISH = 'en',
  TAMIL = 'ta'
}

export interface AuthCredentials {
  username?: string;
  password?: string;
}

export interface DriverAuth {
  driverId: string;
  username: string;
  password?: string;
  pin?: string;
}

export interface CustomerProfile {
  email: string;
  isVerified: boolean;
  name?: string;
  joinedAt: Date;
  totalBookings: number;
}

export interface Vehicle {
  id: string;
  type: string;
  models: string[];
  capacity: number;
  maxSeats: number;
  image: string;
  imageUrl?: string;
  baseFare: number;
  tariff: {
    nonAc: number[];
    ac: number[];
    extraKm: {
      nonAc: number;
      ac: number;
    };
  };
}

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  passengerCount?: number;
  pickup: string;
  pickupCoords?: { lat: number; lng: number };
  drop: string;
  dropCoords?: { lat: number; lng: number };
  status: BookingStatus;
  fare: number;
  paymentStatus?: string;
  paymentMethod?: string;
  otp: string;
  driverId?: string;
  timestamp: Date;
  isAc: boolean;
  vehicleType: string;
  isQueued?: boolean;
  rating?: number;
}

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  licenseNo?: string;
  vehicleNo: string;
  vehicleType: string;
  isOnline: boolean;
  rating: number;
  totalTrips?: number;
  earnings?: number;
  status?: string;
  photo?: string;
}

export interface AppSettings {
  appName: string;
  supportPhone: string;
  logoUrl?: string;
  logoText?: string;
  serviceEnabled?: boolean;
}

export interface InstagramHighlight {
  id: string;
  label: string;
  img: string;
  icon?: string;
}

export interface InstagramProfile {
  username: string;
  name: string;
  posts: string | number;
  followers: string | number;
  following: string | number;
  bioLines: string[];
  websiteUrl: string;
  profileImg: string;
  highlights?: InstagramHighlight[];
}

export interface InstagramPost {
  id: string;
  url: string;
  img: string;
  videoUrl?: string | null;
  label: string;
  views: string | number;
  likes: string | number;
  type?: 'reel' | 'post';
}
