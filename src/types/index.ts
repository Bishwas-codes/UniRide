export interface University {
  id: string;
  name: string;
  adminId: string;
  driverPhone?: string;
  driverName?: string;
  driverVehicleNumber?: string;
  interestedDrivers?: InterestedDriver[];
  createdAt: string;
}

export type UserRole = 'student' | 'admin' | 'driver';

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  phone: string;
  department: string;
  year: string;
  gender: 'Female' | 'Male' | 'Other';
  hostel: string;
  emergencyContact?: EmergencyContact;
  avatar: string;
  isVerifiedStudent: boolean;
  role: UserRole;
  driverId?: string;
  universityId?: string;
  universityName?: string;
}

export interface Checkpoint {
  id: string;
  universityId?: string;
  name: string;
  category: 'Campus Gate' | 'Hostel' | 'Academic' | 'Transit Hub' | 'Market/City';
  description?: string;
}

export interface JoinRequest {
  id: string;
  userId: string;
  name: string;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  rollNo: string;
  dropPoint: string;
  requestedSeats: number;
  message?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
}

export interface ConfirmedRider {
  userId: string;
  name: string;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  rollNo: string;
  dropPoint: string;
  fareShare: number;
  joinedAt: string;
  isHost?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderGender?: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface InterestedDriver {
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  standbyZone: string;
  offeredFare?: number;
  note?: string;
  timestamp: string;
}

export type RideStatus = 'LOOKING' | 'FULL' | 'DEPARTED' | 'COMPLETED' | 'CANCELLED';

export interface RidePool {
  id: string;
  hostId: string;
  hostName: string;
  hostGender: 'Female' | 'Male' | 'Other';
  hostPhone: string;
  hostEmail?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
  hostRollNo: string;
  hostDepartment: string;
  hostAvatar: string;
  vehicleType: 'tomtom' | 'auto' | 'taxi' | 'bike' | 'car' | 'cab';
  vehicleTypeName: string; // e.g. "TomTom E-Rickshaw (7-Seater)"
  origin: string;
  destination: string;
  intermediateStoppages: string[];
  departureDate: string;
  departureTime: string;
  poolCategory: 'Station Pool' | 'Exam Pool' | 'Airport Pool' | 'Campus Regular' | 'Late Night Transit' | 'Market Run';
  totalCapacity: number; // e.g. 7
  currentConfirmed: number;
  seatsAvailable: number; // totalCapacity - currentConfirmed
  totalEstimatedFare: number; // e.g. 140
  estimatedFarePerSeat: number; // totalEstimatedFare / totalCapacity
  isWomenOnly: boolean;
  luggageFriendly: boolean;
  notes?: string;
  status: RideStatus;
  confirmedRiders: ConfirmedRider[];
  joinRequests: JoinRequest[];
  chatMessages: ChatMessage[];
  driverPhone?: string;
  driverName?: string;
  driverVehicleNumber?: string;
  interestedDrivers?: InterestedDriver[];
  createdAt: string;
}

export interface DriverReview {
  studentId?: string;
  id: string;
  studentName: string;
  studentRollNo: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  photo: string;
  vehicleNumber: string; // e.g. UP-65-TT-1042
  vehicleColor: string;
  vehicleType: 'tomtom' | 'auto' | 'taxi' | 'bike' | 'car';
  maxCapacity?: number;
  standbyZone: string; // e.g. "Stands near Gate 2 & Station"
  currentStatus: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
  verifiedByProctor: boolean;
  liveLocation?: { lat: number; lng: number; updatedAt: string } | null;
  universityId?: string;
  universityName?: string;
  licenseData?: string;
  licenseFileName?: string;
  rating: number | null;
  totalTrips: number;
  experienceYears?: number;
  reportedExperienceYears?: number | null;
  upiId?: string;
  reviews: DriverReview[];
}

export interface LostItemReport {
  id: string;
  itemName: string;
  category: 'Electronics' | 'Bag/Luggage' | 'Documents/ID' | 'Clothing' | 'Keys/Wallet' | 'Other';
  vehicleNumber?: string;
  driverName?: string;
  rideRoute?: string;
  reportType?: 'LOST' | 'FOUND';
  photoData?: string;
  dateLost: string;
  description: string;
  rewardOffered?: string;
  contactName: string;
  contactPhone: string;
  reporterId: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'REQUEST' | 'ACCEPTED' | 'REJECTED' | 'POOL_FULL' | 'STATUS_CHANGE' | 'SYSTEM';
  rideId?: string;
  read: boolean;
  timestamp: string;
}

export interface FareCalculationResult {
  basePerSeat: number;
  stoppageBreakdowns: {
    stoppage: string;
    suggestedFare: number;
    distanceRatio: number;
  }[];
  totalFare: number;
  confirmedRidersFare: {
    name: string;
    dropPoint: string;
    fare: number;
  }[];
  savingsVsSolo: number;
}

export interface TicketListing {
  id: string;
  universityId?: string;
  sellerId: string;
  sellerName: string;
  contactPhone: string;
  title: string;
  category: 'Bus' | 'Train' | 'Flight' | 'Event' | 'Other';
  routeOrVenue?: string;
  validDate: string;
  originalPrice: number;
  offeredPrice: number;
  quantity: number;
  description: string;
  status: 'AVAILABLE' | 'SOLD';
  createdAt: string;
}
