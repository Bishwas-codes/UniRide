import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  User,
  RidePool,
  Driver,
  LostItemReport,
  NotificationItem,
  Checkpoint,
  RideStatus,
  JoinRequest,
  ChatMessage,
  UserRole,
  University,
  TicketListing
} from '../types';

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'student' | 'driver';
  universityId: string;
  rollNo?: string;
  department?: string;
  year?: string;
  gender?: 'Female' | 'Male' | 'Other';
  hostel?: string;
  reportedExperienceYears?: number;
  vehicleNumber?: string;
  vehicleColor?: string;
  vehicleType?: 'tomtom' | 'auto' | 'taxi' | 'bike' | 'car';
  maxCapacity?: number;
  standbyZone?: string;
  licenseData?: string;
  licenseFileName?: string;
}

interface AppContextType {
  currentUser: User | null;
  allUsers: User[];
  universities: University[];
  ridePools: RidePool[];
  drivers: Driver[];
  lostItems: LostItemReport[];
  tickets: TicketListing[];
  notifications: NotificationItem[];
  checkpoints: Checkpoint[];
  allowedDomains: string[];
  unreadNotificationCount: number;
  isLiveConnected: boolean;
  isLoadingBackend: boolean;

  // Auth & User Actions
  login: (
    email: string,
    password: string,
    expectedRole?: UserRole,
    universityId?: string
  ) => Promise<{ success: boolean; error?: string; pendingVerification?: boolean }>;
  registerAccount: (
    data: RegisterPayload
  ) => Promise<{ success: boolean; error?: string; pendingVerification?: boolean; message?: string }>;
  requestOtp: (phone: string, expectedRole: "student" | "driver", universityId: string, purpose?: "login" | "reset") => Promise<{ success: boolean; error?: string; pendingVerification?: boolean }>;
  loginWithOtp: (email: string, otp: string, expectedRole: "student" | "driver", universityId: string) => Promise<{ success: boolean; error?: string; pendingVerification?: boolean }>;
  resetPasswordWithOtp: (email: string, otp: string, newPassword: string, expectedRole: "student" | "driver", universityId: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  updateDriverLocation: (driverId: string, coords: { lat: number; lng: number } | null) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => void;
  toggleStudentVerification: (userId: string) => void;
  deleteUser: (userId: string) => Promise<{ success: boolean; error?: string }>;
  deleteDriver: (driverId: string) => Promise<{ success: boolean; error?: string }>;
  addAdmin: (data: { name: string; email: string; password: string; phone?: string }) => Promise<{ success: boolean; error?: string }>;
  addAllowedDomain: (domain: string) => Promise<{ success: boolean; error?: string }>;
  removeAllowedDomain: (domain: string) => Promise<{ success: boolean; error?: string }>;

  // University & Checkpoints (Admin)
  claimUniversity: (name: string) => Promise<{ success: boolean; error?: string }>;
  addCheckpoint: (name: string, category: Checkpoint['category'], description?: string) => Promise<{ success: boolean; error?: string }>;
  deleteCheckpoint: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Ride Pool Actions
  createRidePool: (poolData: {
    origin: string;
    destination: string;
    intermediateStoppages: string[];
    departureDate: string;
    departureTime: string;
    poolCategory: RidePool['poolCategory'];
    vehicleType: 'tomtom' | 'auto' | 'taxi' | 'bike' | 'car' | 'cab';
    totalCapacity: number;
    totalEstimatedFare: number;
    isWomenOnly: boolean;
    luggageFriendly: boolean;
    notes?: string;
    driverPhone?: string;
    driverName?: string;
    driverVehicleNumber?: string;
  }) => string;
  expressInterestInPool: (poolId: string, offeredFare?: number, note?: string) => Promise<{ success: boolean; error?: string }>;
  assignDriverToPool: (poolId: string, driverName: string, driverPhone: string, driverVehicleNumber: string, newTotalFare?: number) => Promise<{ success: boolean; error?: string }>;
  requestToJoinPool: (poolId: string, requestedSeats: number, dropPoint: string, message?: string) => { success: boolean; message: string };
  respondToJoinRequest: (poolId: string, requestId: string, decision: 'ACCEPT' | 'REJECT') => void;
  updatePoolStatus: (poolId: string, status: RideStatus) => void;
  sendChatMessage: (poolId: string, text: string) => void;
  deleteRidePool: (poolId: string) => void;

  // Driver Actions
  updateDriverStatus: (driverId: string, status: 'AVAILABLE' | 'BUSY' | 'OFFLINE', standbyZone?: string) => void;
  toggleDriverProctorVerification: (driverId: string) => void;
  addDriverReview: (driverId: string, rating: number, comment: string) => Promise<void>;
  saveExperience: (years: number) => Promise<void>;
  registerNewDriver: (driverData: {
    name: string;
    phone: string;
    vehicleNumber: string;
    vehicleColor: string;
    vehicleType: 'tomtom' | 'auto';
    standbyZone: string;
  }) => void;

  // Lost & Found Actions
  reportLostItem: (itemData: Omit<LostItemReport, 'id' | 'createdAt' | 'status' | 'reporterId' | 'contactName'>) => void;
  toggleLostItemStatus: (itemId: string) => void;
  postTicket: (data: Omit<TicketListing, "id" | "sellerId" | "sellerName" | "status" | "createdAt">) => Promise<{ success: boolean; error?: string }>;
  toggleTicketStatus: (ticketId: string) => void;
  deleteTicket: (ticketId: string) => void;

  // Notification Actions
  markNotificationAsRead: (notifId: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotification: (notifId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  AUTH_TOKEN: 'uniride_auth_token',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [authToken, setAuthToken] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || '';
  });
  const [ridePools, setRidePools] = useState<RidePool[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [lostItems, setLostItems] = useState<LostItemReport[]>([]);
  const [tickets, setTickets] = useState<TicketListing[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [allowedDomains, setAllowedDomains] = useState<string[]>(['@tezu.ac.in']);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [isLoadingBackend, setIsLoadingBackend] = useState<boolean>(true);

  const authTokenRef = useRef(authToken);
  authTokenRef.current = authToken;

  const apiHeaders = useCallback((overrideToken?: string): Record<string, string> => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const tok = overrideToken ?? authTokenRef.current;
    if (tok) {
      h['Authorization'] = `Bearer ${tok}`;
    }
    return h;
  }, []);

  const fetchBootstrap = useCallback(async (overrideToken?: string) => {
    try {
      const res = await fetch('/api/bootstrap', { headers: apiHeaders(overrideToken) });
      if (!res.ok) return;
      const data = await res.json();
      setCurrentUser(data.currentUser || null);
      if (Array.isArray(data.users)) setAllUsers(data.users);
      if (Array.isArray(data.universities)) setUniversities(data.universities);
      if (Array.isArray(data.checkpoints)) setCheckpoints(data.checkpoints);
      if (Array.isArray(data.pools)) setRidePools(data.pools);
      if (Array.isArray(data.drivers)) setDrivers(data.drivers);
      if (Array.isArray(data.lostItems)) setLostItems(data.lostItems);
      if (Array.isArray(data.tickets)) setTickets(data.tickets);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (Array.isArray(data.allowedDomains)) setAllowedDomains(data.allowedDomains);
    } catch {
      // Backend unreachable
    } finally {
      setIsLoadingBackend(false);
    }
  }, [apiHeaders]);

  useEffect(() => {
    fetchBootstrap();

    const es = new EventSource('/api/events');
    es.addEventListener('connected', () => setIsLiveConnected(true));
    es.addEventListener('sync', () => {
      fetchBootstrap();
    });
    es.onerror = () => {
      setIsLiveConnected(false);
    };

    return () => {
      es.close();
    };
  }, [fetchBootstrap]);

  useEffect(() => {
    if (authToken) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, authToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }
  }, [authToken]);

  const login = async (
    email: string,
    password: string,
    expectedRole?: UserRole,
    universityId?: string
  ): Promise<{ success: boolean; error?: string; pendingVerification?: boolean }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, expectedRole, universityId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Login failed',
          pendingVerification: Boolean(data.pendingVerification),
        };
      }
      setAuthToken(data.token);
      setCurrentUser(data.user);
      await fetchBootstrap(data.token);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const registerAccount = async (
    data: RegisterPayload
  ): Promise<{ success: boolean; error?: string; pendingVerification?: boolean; message?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        return { success: false, error: result.error || 'Registration failed' };
      }
      if (result.pendingVerification) {
        await fetchBootstrap();
        return { success: true, pendingVerification: true, message: result.message };
      }
      setAuthToken(result.token);
      setCurrentUser(result.user);
      await fetchBootstrap(result.token);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };


  const requestOtp = async (
    email: string,
    expectedRole: "student" | "driver",
    universityId: string,
    purpose: "login" | "reset" = "login"
  ) => {
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, expectedRole, universityId, purpose }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Failed to send OTP.", pendingVerification: Boolean(data.pendingVerification) };
      }
      return { success: true };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const loginWithOtp = async (
    email: string,
    otp: string,
    expectedRole: "student" | "driver",
    universityId: string
  ) => {
    try {
      const res = await fetch("/api/auth/verify-otp-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, expectedRole, universityId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || "Invalid OTP.", pendingVerification: Boolean(data.pendingVerification) };
      }
      setAuthToken(data.token);
      setCurrentUser(data.user);
      await fetchBootstrap(data.token);
      return { success: true };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const resetPasswordWithOtp = async (
    email: string,
    otp: string,
    newPassword: string,
    expectedRole: "student" | "driver",
    universityId: string
  ) => {
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword, expectedRole, universityId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || "Reset failed." };
      return { success: true, message: data.message };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const updateDriverLocation = async (driverId: string, coords: { lat: number; lng: number } | null) => {
    setDrivers(prev =>
      prev.map(d =>
        d.id === driverId
          ? {
              ...d,
              liveLocation: coords
                ? { ...coords, updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
                : null,
            }
          : d
      )
    );
    await fetch(`/api/drivers/${driverId}/location`, {
      method: "PATCH",
      headers: apiHeaders(),
      body: JSON.stringify(coords ? coords : { clear: true }),
    }).catch(() => {});
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', headers: apiHeaders() });
    } catch {
      // ignore
    }
    setAuthToken('');
    setCurrentUser(null);
    setAllUsers([]);
    setRidePools([]);
    setLostItems([]);
    setNotifications([]);
  };

  const updateUserProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    setCurrentUser(prev => (prev ? { ...prev, ...data } : null));
    fetch('/api/auth/profile', {
      method: 'PUT',
      headers: apiHeaders(),
      body: JSON.stringify(data),
    }).catch(() => {});
  };

  const toggleStudentVerification = (userId: string) => {
    setAllUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, isVerifiedStudent: !u.isVerifiedStudent } : u))
    );
    fetch(`/api/admin/users/${userId}/verify`, {
      method: 'PATCH',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const deleteUser = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: apiHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Delete failed' };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const deleteDriver = async (driverId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/admin/drivers/${driverId}`, {
        method: 'DELETE',
        headers: apiHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Delete failed' };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const addAdmin = async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        return { success: false, error: result.error || 'Failed to add admin' };
      }
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const addAllowedDomain = async (domain: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/domains', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ domain }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Failed to add domain' };
      if (Array.isArray(data.allowedDomains)) setAllowedDomains(data.allowedDomains);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const removeAllowedDomain = async (domain: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/admin/domains/${encodeURIComponent(domain)}`, {
        method: 'DELETE',
        headers: apiHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Failed to remove domain' };
      if (Array.isArray(data.allowedDomains)) setAllowedDomains(data.allowedDomains);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const claimUniversity = async (name: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/university', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Failed to register university' };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const addCheckpoint = async (
    name: string,
    category: Checkpoint['category'],
    description?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/checkpoints', {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ name, category, description }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Failed to add stop point' };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const deleteCheckpoint = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/admin/checkpoints/${id}`, {
        method: 'DELETE',
        headers: apiHeaders(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || 'Failed to delete stop point' };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach server.' };
    }
  };

  const createRidePool = (poolData: {
    origin: string;
    destination: string;
    intermediateStoppages: string[];
    departureDate: string;
    departureTime: string;
    poolCategory: RidePool['poolCategory'];
    vehicleType: 'tomtom' | 'auto' | 'taxi' | 'bike' | 'car' | 'cab';
    totalCapacity: number;
    totalEstimatedFare: number;
    isWomenOnly: boolean;
    luggageFriendly: boolean;
    notes?: string;
    driverPhone?: string;
    driverName?: string;
    driverVehicleNumber?: string;
  }): string => {
    if (!currentUser) return '';
    const newId = `pool-${Date.now()}`;
    const vehicleNames: Record<string, string> = {
      tomtom: 'TomTom E-Rickshaw',
      auto: 'Auto-Rickshaw',
      taxi: 'Taxi',
      bike: 'Bike',
      car: 'Car',
      cab: 'Campus Shared Cab'
    };

    const newPool: RidePool = {
      id: newId,
      hostId: currentUser.id,
      hostName: currentUser.name,
      hostGender: currentUser.gender,
      hostPhone: currentUser.phone,
      hostRollNo: currentUser.rollNo,
      hostDepartment: `${currentUser.department}, ${currentUser.year}`,
      hostAvatar: currentUser.avatar,
      vehicleType: poolData.vehicleType,
      vehicleTypeName: vehicleNames[poolData.vehicleType],
      origin: poolData.origin,
      destination: poolData.destination,
      intermediateStoppages: poolData.intermediateStoppages,
      departureDate: poolData.departureDate,
      departureTime: poolData.departureTime,
      poolCategory: poolData.poolCategory,
      totalCapacity: poolData.totalCapacity,
      currentConfirmed: 1,
      seatsAvailable: poolData.totalCapacity - 1,
      totalEstimatedFare: poolData.totalEstimatedFare,
      estimatedFarePerSeat: Math.round(poolData.totalEstimatedFare / poolData.totalCapacity),
      isWomenOnly: poolData.isWomenOnly,
      luggageFriendly: poolData.luggageFriendly,
      notes: poolData.notes,
      driverPhone: poolData.driverPhone,
      driverName: poolData.driverName,
      driverVehicleNumber: poolData.driverVehicleNumber,
      interestedDrivers: [],
      status: 'LOOKING',
      confirmedRiders: [
        {
          userId: currentUser.id,
          name: `${currentUser.name} (Host)`,
          gender: currentUser.gender,
          phone: currentUser.phone,
          rollNo: currentUser.rollNo,
          dropPoint: poolData.destination,
          fareShare: Math.round(poolData.totalEstimatedFare / poolData.totalCapacity),
          joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isHost: true
        }
      ],
      joinRequests: [],
      chatMessages: [
        {
          id: `msg-${Date.now()}`,
          senderId: 'system',
          senderName: 'UniRide System',
          text: `${currentUser.name} created this pool (${poolData.origin} → ${poolData.destination}).`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: true
        }
      ],
      createdAt: new Date().toISOString()
    };

    setRidePools(prev => [newPool, ...prev]);

    fetch('/api/pools', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify(poolData),
    })
      .then(() => fetchBootstrap())
      .catch(() => {});

    return newId;
  };


  const expressInterestInPool = async (
    poolId: string,
    offeredFare?: number,
    note?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/pools/${poolId}/interested`, {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify({ offeredFare, note }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || "Failed to send interest." };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const assignDriverToPool = async (
    poolId: string,
    driverName: string,
    driverPhone: string,
    driverVehicleNumber: string,
    newTotalFare?: number
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/pools/${poolId}/assign-driver`, {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify({ driverName, driverPhone, driverVehicleNumber, newTotalFare }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return { success: false, error: data.error || "Failed to assign driver." };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const requestToJoinPool = (
    poolId: string,
    requestedSeats: number,
    dropPoint: string,
    message?: string
  ): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Please sign in first.' };
    const pool = ridePools.find(p => p.id === poolId);
    if (!pool) return { success: false, message: 'Ride pool not found.' };

    if (pool.isWomenOnly && currentUser.gender !== 'Female') {
      return {
        success: false,
        message: 'This is a Women-Only safe pool restricted to female students.'
      };
    }

    if (pool.hostId === currentUser.id) {
      return { success: false, message: 'You are the host of this ride pool.' };
    }

    if (pool.confirmedRiders.some(r => r.userId === currentUser.id)) {
      return { success: false, message: 'You are already confirmed in this pool.' };
    }

    if (pool.joinRequests.some(r => r.userId === currentUser.id && r.status === 'PENDING')) {
      return { success: false, message: 'You already have a pending request for this pool.' };
    }

    if (pool.seatsAvailable < requestedSeats) {
      return {
        success: false,
        message: `Only ${pool.seatsAvailable} seat(s) left in this pool.`
      };
    }

    const newReq: JoinRequest = {
      id: `req-${Date.now()}`,
      userId: currentUser.id,
      name: currentUser.name,
      gender: currentUser.gender,
      phone: currentUser.phone,
      rollNo: currentUser.rollNo,
      dropPoint,
      requestedSeats,
      message,
      status: 'PENDING',
      createdAt: 'Just now'
    };

    setRidePools(prev =>
      prev.map(p =>
        p.id === poolId ? { ...p, joinRequests: [...p.joinRequests, newReq] } : p
      )
    );

    fetch(`/api/pools/${poolId}/join`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ requestedSeats, dropPoint, message }),
    })
      .then(() => fetchBootstrap())
      .catch(() => {});

    return {
      success: true,
      message: 'Join request sent to host! You will be notified once accepted.'
    };
  };

  const respondToJoinRequest = (
    poolId: string,
    requestId: string,
    decision: 'ACCEPT' | 'REJECT'
  ) => {
    setRidePools(prev =>
      prev.map(pool => {
        if (pool.id !== poolId) return pool;
        const targetReq = pool.joinRequests.find(r => r.id === requestId);
        if (!targetReq) return pool;

        const updatedRequests = pool.joinRequests.map(r =>
          r.id === requestId ? { ...r, status: (decision === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED') as JoinRequest['status'] } : r
        );

        if (decision === 'ACCEPT') {
          const newConfirmedCount = pool.currentConfirmed + targetReq.requestedSeats;
          const newSeatsAvail = Math.max(0, pool.totalCapacity - newConfirmedCount);
          const updatedFarePerPerson = Math.round(pool.totalEstimatedFare / newConfirmedCount);

          const newRider = {
            userId: targetReq.userId,
            name: targetReq.name,
            gender: targetReq.gender,
            phone: targetReq.phone,
            rollNo: targetReq.rollNo,
            dropPoint: targetReq.dropPoint,
            fareShare: updatedFarePerPerson,
            joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };

          const updatedConfirmedRiders = [...pool.confirmedRiders, newRider].map(r => ({
            ...r,
            fareShare: updatedFarePerPerson
          }));

          const newStatus: RideStatus = newSeatsAvail <= 0 ? 'FULL' : pool.status;

          return {
            ...pool,
            currentConfirmed: newConfirmedCount,
            seatsAvailable: newSeatsAvail,
            status: newStatus,
            confirmedRiders: updatedConfirmedRiders,
            joinRequests: updatedRequests
          };
        }
        return { ...pool, joinRequests: updatedRequests };
      })
    );

    fetch(`/api/pools/${poolId}/requests/${requestId}/respond`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ decision }),
    })
      .then(() => fetchBootstrap())
      .catch(() => {});
  };

  const updatePoolStatus = (poolId: string, status: RideStatus) => {
    setRidePools(prev =>
      prev.map(pool => (pool.id === poolId ? { ...pool, status } : pool))
    );
    fetch(`/api/pools/${poolId}/status`, {
      method: 'PATCH',
      headers: apiHeaders(),
      body: JSON.stringify({ status }),
    }).catch(() => {});
  };

  const sendChatMessage = (poolId: string, text: string) => {
    if (!currentUser || !text.trim()) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderGender: currentUser.gender,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setRidePools(prev =>
      prev.map(p => (p.id === poolId ? { ...p, chatMessages: [...p.chatMessages, msg] } : p))
    );

    fetch(`/api/pools/${poolId}/chat`, {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ text: text.trim() }),
    }).catch(() => {});
  };

  const deleteRidePool = (poolId: string) => {
    setRidePools(prev => prev.filter(p => p.id !== poolId));
    fetch(`/api/pools/${poolId}`, {
      method: 'DELETE',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const updateDriverStatus = (
    driverId: string,
    status: 'AVAILABLE' | 'BUSY' | 'OFFLINE',
    standbyZone?: string
  ) => {
    setDrivers(prev =>
      prev.map(d =>
        d.id === driverId
          ? { ...d, currentStatus: status, ...(status !== "AVAILABLE" ? { liveLocation: null } : {}), ...(standbyZone ? { standbyZone } : {}) }
          : d
      )
    );
    fetch(`/api/drivers/${driverId}/status`, {
      method: 'PATCH',
      headers: apiHeaders(),
      body: JSON.stringify({ status, standbyZone }),
    }).catch(() => {});
  };

  const toggleDriverProctorVerification = (driverId: string) => {
    setDrivers(prev =>
      prev.map(d => (d.id === driverId ? { ...d, verifiedByProctor: !d.verifiedByProctor } : d))
    );
    fetch(`/api/drivers/${driverId}/verify`, {
      method: 'PATCH',
      headers: apiHeaders(),
    })
      .then(() => fetchBootstrap())
      .catch(() => {});
  };

  const saveDriverData = async (url: string, method: string, body: object) => {
    const res = await fetch(url, {method, headers: apiHeaders(), body: JSON.stringify(body)});
    const result = await res.json();
    if (!res.ok || !result.success) throw new Error(result.error || 'Could not save. Try again.');
    setDrivers(prev => prev.map(d => d.id === result.driver.id ? result.driver : d));
  };
  const saveExperience = (years: number) => saveDriverData('/api/driver/experience','PATCH',{years});
  const addDriverReview = (id: string, rating: number, comment: string) =>
    saveDriverData(`/api/drivers/${id}/reviews`,'POST',{rating,comment});

  const registerNewDriver = () => {};


  const postTicket = async (
    data: Omit<TicketListing, "id" | "sellerId" | "sellerName" | "status" | "createdAt">
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: apiHeaders(),
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) return { success: false, error: result.error || "Failed to post ticket." };
      await fetchBootstrap();
      return { success: true };
    } catch {
      return { success: false, error: "Unable to reach server." };
    }
  };

  const toggleTicketStatus = (ticketId: string) => {
    setTickets(prev =>
      prev.map(t => (t.id === ticketId ? { ...t, status: t.status === "AVAILABLE" ? "SOLD" : "AVAILABLE" } : t))
    );
    fetch(`/api/tickets/${ticketId}/toggle`, { method: "PATCH", headers: apiHeaders() }).catch(() => {});
  };

  const deleteTicket = (ticketId: string) => {
    setTickets(prev => prev.filter(t => t.id !== ticketId));
    fetch(`/api/tickets/${ticketId}`, { method: "DELETE", headers: apiHeaders() }).catch(() => {});
  };

  const reportLostItem = (
    itemData: Omit<LostItemReport, 'id' | 'createdAt' | 'status' | 'reporterId' | 'contactName'>
  ) => {
    if (!currentUser) return;
    const newItem: LostItemReport = {
      ...itemData,
      id: `lost-${Date.now()}`,
      reporterId: currentUser.id,
      contactName: currentUser.name,
      status: 'OPEN',
      createdAt: 'Just now'
    };
    setLostItems(prev => [newItem, ...prev]);
    fetch('/api/lost-found', {
      method: 'POST',
      headers: apiHeaders(),
      body: JSON.stringify(itemData),
    }).catch(() => {});
  };

  const toggleLostItemStatus = (itemId: string) => {
    setLostItems(prev =>
      prev.map(item =>
        item.id === itemId
          ? { ...item, status: item.status === 'OPEN' ? 'RESOLVED' : 'OPEN' }
          : item
      )
    );
    fetch(`/api/lost-found/${itemId}/toggle`, {
      method: 'PATCH',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const markNotificationAsRead = (notifId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === notifId ? { ...n, read: true } : n))
    );
    fetch(`/api/notifications/${notifId}/read`, {
      method: 'PATCH',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const markAllNotificationsAsRead = () => {
    if (!currentUser) return;
    setNotifications(prev =>
      prev.map(n => (n.userId === currentUser.id ? { ...n, read: true } : n))
    );
    fetch('/api/notifications/read-all', {
      method: 'POST',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const clearNotification = (notifId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notifId));
    fetch(`/api/notifications/${notifId}`, {
      method: 'DELETE',
      headers: apiHeaders(),
    }).catch(() => {});
  };

  const userNotifications = currentUser
    ? notifications.filter(n => n.userId === currentUser.id || currentUser.role === 'admin')
    : [];
  const unreadNotificationCount = userNotifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        universities,
        ridePools,
        drivers,
        lostItems,
        tickets,
        notifications: userNotifications,
        checkpoints,
        allowedDomains,
        unreadNotificationCount,
        isLiveConnected,
        isLoadingBackend,
        login,
        requestOtp,
        loginWithOtp,
        resetPasswordWithOtp,
        updateDriverLocation,
        registerAccount,
        logout,
        updateUserProfile,
        toggleStudentVerification,
        deleteUser,
        deleteDriver,
        addAdmin,
        addAllowedDomain,
        removeAllowedDomain,
        claimUniversity,
        addCheckpoint,
        deleteCheckpoint,
        createRidePool,
        expressInterestInPool,
        assignDriverToPool,
        requestToJoinPool,
        respondToJoinRequest,
        updatePoolStatus,
        sendChatMessage,
        deleteRidePool,
        updateDriverStatus,
        toggleDriverProctorVerification,
        addDriverReview, saveExperience,
        registerNewDriver,
        reportLostItem,
        toggleLostItemStatus,
        postTicket,
        toggleTicketStatus,
        deleteTicket,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotification
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
