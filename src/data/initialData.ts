import { User, Checkpoint, RidePool, Driver, LostItemReport, NotificationItem } from '../types';

export const CAMPUS_CHECKPOINTS: Checkpoint[] = [
  { id: 'cp-1', name: 'Campus Gate 1 (Main Entrance)', category: 'Campus Gate', description: 'Main security checkpoint & TomTom standby stand' },
  { id: 'cp-2', name: 'Campus Gate 2 (Metro & Market Link)', category: 'Campus Gate', description: 'Close to external metro feeder & auto-stand' },
  { id: 'cp-3', name: 'Girls Hostel Complex (Sarojini & Gargi)', category: 'Hostel', description: 'Internal pickup circle & 24x7 security post' },
  { id: 'cp-4', name: 'Boys Hostel Hub (Raman & Bose Blocks)', category: 'Hostel', description: 'Hostel quadrangle near dining hall' },
  { id: 'cp-5', name: 'Central Library & Reading Hall', category: 'Academic', description: 'Night owl studying pickup spot' },
  { id: 'cp-6', name: 'Admin Block & Exam Center', category: 'Academic', description: 'Auditorium and exam halls' },
  { id: 'cp-7', name: 'City Railway Station (Junction)', category: 'Transit Hub', description: 'Main platform 1 portico & tomtom dropzone' },
  { id: 'cp-8', name: 'Airport Terminal 1 (Departures)', category: 'Transit Hub', description: 'Domestic flights departure ramp' },
  { id: 'cp-9', name: 'Inter-State Bus Terminal (ISBT)', category: 'Transit Hub', description: 'State bus bay 4' },
  { id: 'cp-10', name: 'Civil Lines City Mall & Food Street', category: 'Market/City', description: 'Weekend student hangout zone' },
  { id: 'cp-11', name: 'Medical College & Hospital Chowk', category: 'Transit Hub', description: 'Midway transit junction' },
];

export const DEMO_USERS: User[] = [
  {
    id: 'user-priya',
    name: 'Priya Sharma',
    email: 'priya.sharma@college.edu.in',
    rollNo: '22BCSE104',
    phone: '+91 98765 43210',
    department: 'Computer Science & Engg',
    year: '3rd Year',
    gender: 'Female',
    hostel: 'Sarojini Naidu Girls Hostel (Room 304)',
    emergencyContact: {
      name: 'Ramesh Sharma (Father)',
      phone: '+91 98111 22334',
      relation: 'Father'
    },
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    isVerifiedStudent: true,
    role: 'student'
  },
  {
    id: 'user-rahul',
    name: 'Rahul Verma',
    email: 'rahul.verma@college.edu.in',
    rollNo: '23BECE042',
    phone: '+91 98222 33445',
    department: 'Electronics & Comm.',
    year: '2nd Year',
    gender: 'Male',
    hostel: 'Raman Boys Hostel (Room 112)',
    emergencyContact: {
      name: 'Sunita Verma (Mother)',
      phone: '+91 98222 99887',
      relation: 'Mother'
    },
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    isVerifiedStudent: true,
    role: 'student'
  },
  {
    id: 'user-ananya',
    name: 'Ananya Gupta',
    email: 'ananya.gupta@college.edu.in',
    rollNo: '21BARCH015',
    phone: '+91 97333 44556',
    department: 'Architecture & Planning',
    year: '4th Year',
    gender: 'Female',
    hostel: 'Gargi Girls Hostel (Room 218)',
    emergencyContact: {
      name: 'Hostel Proctor Office',
      phone: '+91 98444 00001',
      relation: 'Campus Proctor'
    },
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    isVerifiedStudent: true,
    role: 'student'
  },
  {
    id: 'user-admin',
    name: 'Prof. S. K. Mishra',
    email: 'proctor.security@college.edu.in',
    rollNo: 'FACULTY-PROCTOR-01',
    phone: '+91 94150 99999',
    department: 'Chief Campus Proctor & Transport Officer',
    year: 'Faculty / Admin',
    gender: 'Male',
    hostel: 'Faculty Enclave Quarters B-4',
    emergencyContact: {
      name: 'Campus Security Control Room',
      phone: '0542-2300000',
      relation: 'Control Room'
    },
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    isVerifiedStudent: true,
    role: 'admin'
  }
];

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'drv-1',
    name: 'Ramu Yadav (Ramu Bhaiya)',
    phone: '+919876543210',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    vehicleNumber: 'UP-65-TT-1042',
    vehicleColor: 'Green & White Leaf Motif',
    vehicleType: 'tomtom',
    standbyZone: 'Stands near Gate 1 & Station Road',
    currentStatus: 'AVAILABLE',
    verifiedByProctor: true,
    rating: 4.9,
    totalTrips: 1420,
    experienceYears: 4,
    upiId: 'ramuyadav@upi',
    reviews: [
      {
        id: 'rev-1',
        studentName: 'Priya Sharma',
        studentRollNo: '22BCSE104',
        rating: 5,
        comment: 'Always punctual for the 6:00 AM Vande Bharat train pool! Very respectful bhaiya.',
        date: '2026-10-28'
      },
      {
        id: 'rev-2',
        studentName: 'Rahul Verma',
        studentRollNo: '23BECE042',
        rating: 5,
        comment: 'Safe driving inside campus, never overspeeds near hostel curves.',
        date: '2026-10-15'
      }
    ]
  },
  {
    id: 'drv-2',
    name: 'Manoj Kumar (Manoj Auto)',
    phone: '+919876543211',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    vehicleNumber: 'UP-65-AT-4421',
    vehicleColor: 'Yellow & Black Classic Auto',
    vehicleType: 'auto',
    standbyZone: 'Stands near Gate 2 & Metro Feeder',
    currentStatus: 'AVAILABLE',
    verifiedByProctor: true,
    rating: 4.8,
    totalTrips: 980,
    experienceYears: 6,
    upiId: 'manojkumar@upi',
    reviews: [
      {
        id: 'rev-3',
        studentName: 'Ananya Gupta',
        studentRollNo: '21BARCH015',
        rating: 5,
        comment: 'Helped carry my large drafting board and model without extra charge. Very polite!',
        date: '2026-10-22'
      }
    ]
  },
  {
    id: 'drv-3',
    name: 'Vikram Singh (Vikram TomTom)',
    phone: '+919876543212',
    photo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    vehicleNumber: 'UP-65-TT-8833',
    vehicleColor: 'Sky Blue Eco Rickshaw',
    vehicleType: 'tomtom',
    standbyZone: 'Girls Hostel Circle & Civil Lines Mall',
    currentStatus: 'BUSY',
    verifiedByProctor: true,
    rating: 4.7,
    totalTrips: 650,
    experienceYears: 2,
    upiId: 'vikram.singh@oksbi',
    reviews: [
      {
        id: 'rev-4',
        studentName: 'Divya Nair',
        studentRollNo: '23BME019',
        rating: 4,
        comment: 'Good music and clean seat cushions.',
        date: '2026-10-10'
      }
    ]
  },
  {
    id: 'drv-4',
    name: 'Santosh Tiwari',
    phone: '+919876543213',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    vehicleNumber: 'UP-65-TT-2020',
    vehicleColor: 'Emerald Green Solar Hybrid',
    vehicleType: 'tomtom',
    standbyZone: 'Central Library & Food Court Area',
    currentStatus: 'OFFLINE',
    verifiedByProctor: true,
    rating: 4.95,
    totalTrips: 2100,
    experienceYears: 5,
    upiId: 'santosh.tiwari@paytm',
    reviews: [
      {
        id: 'rev-5',
        studentName: 'Kunal Sen',
        studentRollNo: '21BCSE090',
        rating: 5,
        comment: 'Best driver for midnight library drops. Extremely safe and reliable.',
        date: '2026-10-30'
      }
    ]
  }
];

export const INITIAL_RIDE_POOLS: RidePool[] = [
  {
    id: 'pool-1',
    hostId: 'user-priya',
    hostName: 'Priya Sharma',
    hostGender: 'Female',
    hostPhone: '+91 98765 43210',
    hostRollNo: '22BCSE104',
    hostDepartment: 'CSE, 3rd Year',
    hostAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    vehicleType: 'tomtom',
    vehicleTypeName: 'TomTom E-Rickshaw (7-Seater)',
    origin: 'Campus Gate 1 (Main Entrance)',
    destination: 'City Railway Station (Junction)',
    intermediateStoppages: ['Girls Hostel Complex', 'Central Library', 'Medical College Chowk'],
    departureDate: '2026-11-08',
    departureTime: '05:30',
    poolCategory: 'Station Pool',
    totalCapacity: 7,
    currentConfirmed: 5,
    seatsAvailable: 2,
    totalEstimatedFare: 140,
    estimatedFarePerSeat: 20,
    isWomenOnly: false,
    luggageFriendly: true,
    notes: 'Heading for Sunday 06:15 AM Vande Bharat Express to New Delhi. TomTom is pre-booked with Ramu Bhaiya. 2 seats remaining!',
    status: 'LOOKING',
    confirmedRiders: [
      {
        userId: 'user-priya',
        name: 'Priya Sharma (Host)',
        gender: 'Female',
        phone: '+91 98765 43210',
        rollNo: '22BCSE104',
        dropPoint: 'City Railway Station (Junction)',
        fareShare: 20,
        joinedAt: '2026-11-03 10:00 AM',
        isHost: true
      },
      {
        userId: 'rider-2',
        name: 'Rohit Deshmukh',
        gender: 'Male',
        phone: '+91 98333 11223',
        rollNo: '22BME055',
        dropPoint: 'City Railway Station (Junction)',
        fareShare: 20,
        joinedAt: '2026-11-03 11:30 AM'
      },
      {
        userId: 'rider-3',
        name: 'Simran Kaur',
        gender: 'Female',
        phone: '+91 98444 22334',
        rollNo: '23BCE012',
        dropPoint: 'City Railway Station (Junction)',
        fareShare: 20,
        joinedAt: '2026-11-03 01:15 PM'
      },
      {
        userId: 'rider-4',
        name: 'Aman Patel',
        gender: 'Male',
        phone: '+91 98555 33445',
        rollNo: '22BEE089',
        dropPoint: 'Medical College Chowk',
        fareShare: 15,
        joinedAt: '2026-11-03 02:20 PM'
      },
      {
        userId: 'rider-5',
        name: 'Neha Roy',
        gender: 'Female',
        phone: '+91 98666 44556',
        rollNo: '23BIT034',
        dropPoint: 'City Railway Station (Junction)',
        fareShare: 20,
        joinedAt: '2026-11-03 03:00 PM'
      }
    ],
    joinRequests: [
      {
        id: 'req-1',
        userId: 'user-rahul',
        name: 'Rahul Verma',
        gender: 'Male',
        phone: '+91 98222 33445',
        rollNo: '23BECE042',
        dropPoint: 'City Railway Station (Junction)',
        requestedSeats: 1,
        message: 'Hey Priya, catching the same train! Have a medium trolley bag.',
        status: 'PENDING',
        createdAt: '15 mins ago'
      }
    ],
    chatMessages: [
      {
        id: 'msg-1',
        senderId: 'user-priya',
        senderName: 'Priya Sharma (Host)',
        senderGender: 'Female',
        text: 'Hey everyone! Please assemble near Gate 1 ATM booth by 05:25 AM sharp so we do not miss the train.',
        timestamp: '10:15 AM'
      },
      {
        id: 'msg-2',
        senderId: 'rider-2',
        senderName: 'Rohit Deshmukh',
        senderGender: 'Male',
        text: 'Got it! I will be wearing a grey hoodie.',
        timestamp: '11:45 AM'
      },
      {
        id: 'msg-3',
        senderId: 'system',
        senderName: 'UniRide System',
        text: 'Driver Ramu Bhaiya (UP-65-TT-1042) contacted and confirmed arrival at Gate 1.',
        timestamp: '12:00 PM',
        isSystem: true
      }
    ],
    createdAt: '2026-11-03T10:00:00Z'
  },
  {
    id: 'pool-2',
    hostId: 'user-ananya',
    hostName: 'Ananya Gupta',
    hostGender: 'Female',
    hostPhone: '+91 97333 44556',
    hostRollNo: '21BARCH015',
    hostDepartment: 'Architecture, 4th Year',
    hostAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    vehicleType: 'tomtom',
    vehicleTypeName: 'TomTom E-Rickshaw (7-Seater)',
    origin: 'Central Library & Reading Hall',
    destination: 'Girls Hostel Complex (Sarojini & Gargi)',
    intermediateStoppages: ['Admin Block & Exam Center'],
    departureDate: '2026-11-04',
    departureTime: '23:15',
    poolCategory: 'Late Night Transit',
    totalCapacity: 7,
    currentConfirmed: 4,
    seatsAvailable: 3,
    totalEstimatedFare: 70,
    estimatedFarePerSeat: 10,
    isWomenOnly: true,
    luggageFriendly: false,
    notes: 'Late night library closing pool exclusively for female students. Drops directly at Sarojini and Gargi hostel gates.',
    status: 'LOOKING',
    confirmedRiders: [
      {
        userId: 'user-ananya',
        name: 'Ananya Gupta (Host)',
        gender: 'Female',
        phone: '+91 97333 44556',
        rollNo: '21BARCH015',
        dropPoint: 'Girls Hostel Complex (Sarojini & Gargi)',
        fareShare: 10,
        joinedAt: '2026-11-03 04:00 PM',
        isHost: true
      },
      {
        userId: 'rider-f2',
        name: 'Megha Singhal',
        gender: 'Female',
        phone: '+91 97444 55667',
        rollNo: '22BCSE045',
        dropPoint: 'Girls Hostel Complex (Sarojini & Gargi)',
        fareShare: 10,
        joinedAt: '2026-11-03 04:30 PM'
      },
      {
        userId: 'rider-f3',
        name: 'Tanya Joshi',
        gender: 'Female',
        phone: '+91 97555 66778',
        rollNo: '23BEE011',
        dropPoint: 'Girls Hostel Complex (Sarojini & Gargi)',
        fareShare: 10,
        joinedAt: '2026-11-03 05:00 PM'
      },
      {
        userId: 'rider-f4',
        name: 'Ritu Agarwal',
        gender: 'Female',
        phone: '+91 97666 77889',
        rollNo: '21BME098',
        dropPoint: 'Admin Block & Exam Center',
        fareShare: 10,
        joinedAt: '2026-11-03 05:15 PM'
      }
    ],
    joinRequests: [],
    chatMessages: [
      {
        id: 'msg-w1',
        senderId: 'user-ananya',
        senderName: 'Ananya Gupta',
        senderGender: 'Female',
        text: 'We will board right in front of Library gate stairs around 11:15 PM once the bell rings.',
        timestamp: '04:10 PM'
      }
    ],
    createdAt: '2026-11-03T16:00:00Z'
  },
  {
    id: 'pool-3',
    hostId: 'user-rahul',
    hostName: 'Rahul Verma',
    hostGender: 'Male',
    hostPhone: '+91 98222 33445',
    hostRollNo: '23BECE042',
    hostDepartment: 'ECE, 2nd Year',
    hostAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    vehicleType: 'auto',
    vehicleTypeName: 'Bajaj Auto Rickshaw (4-Seater)',
    origin: 'Boys Hostel Hub (Raman & Bose Blocks)',
    destination: 'Airport Terminal 1 (Departures)',
    intermediateStoppages: ['Campus Gate 1 (Main Entrance)'],
    departureDate: '2026-11-10',
    departureTime: '13:00',
    poolCategory: 'Airport Pool',
    totalCapacity: 4,
    currentConfirmed: 3,
    seatsAvailable: 1,
    totalEstimatedFare: 280,
    estimatedFarePerSeat: 70,
    isWomenOnly: false,
    luggageFriendly: true,
    notes: 'Heading for Diwali break flights (IndiGo 15:40). Auto with rooftop rack booked with Manoj Bhaiya. 1 seat left!',
    status: 'LOOKING',
    confirmedRiders: [
      {
        userId: 'user-rahul',
        name: 'Rahul Verma (Host)',
        gender: 'Male',
        phone: '+91 98222 33445',
        rollNo: '23BECE042',
        dropPoint: 'Airport Terminal 1 (Departures)',
        fareShare: 70,
        joinedAt: '2026-11-03 09:00 AM',
        isHost: true
      },
      {
        userId: 'rider-a2',
        name: 'Aditya Srivastava',
        gender: 'Male',
        phone: '+91 98777 88990',
        rollNo: '23BECE014',
        dropPoint: 'Airport Terminal 1 (Departures)',
        fareShare: 70,
        joinedAt: '2026-11-03 09:30 AM'
      },
      {
        userId: 'rider-a3',
        name: 'Karan Mehra',
        gender: 'Male',
        phone: '+91 98888 99001',
        rollNo: '22BCH002',
        dropPoint: 'Airport Terminal 1 (Departures)',
        fareShare: 70,
        joinedAt: '2026-11-03 10:15 AM'
      }
    ],
    joinRequests: [],
    chatMessages: [],
    createdAt: '2026-11-03T09:00:00Z'
  },
  {
    id: 'pool-4',
    hostId: 'user-priya',
    hostName: 'Priya Sharma',
    hostGender: 'Female',
    hostPhone: '+91 98765 43210',
    hostRollNo: '22BCSE104',
    hostDepartment: 'CSE, 3rd Year',
    hostAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    vehicleType: 'tomtom',
    vehicleTypeName: 'TomTom E-Rickshaw (7-Seater)',
    origin: 'Campus Gate 1 (Main Entrance)',
    destination: 'Civil Lines City Mall & Food Street',
    intermediateStoppages: ['Medical College & Hospital Chowk'],
    departureDate: '2026-11-07',
    departureTime: '17:00',
    poolCategory: 'Market Run',
    totalCapacity: 7,
    currentConfirmed: 7,
    seatsAvailable: 0,
    totalEstimatedFare: 140,
    estimatedFarePerSeat: 20,
    isWomenOnly: false,
    luggageFriendly: false,
    notes: 'Saturday evening movie & food court run! Pool is full.',
    status: 'FULL',
    confirmedRiders: [
      { userId: 'user-priya', name: 'Priya Sharma (Host)', gender: 'Female', phone: '+91 98765 43210', rollNo: '22BCSE104', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03', isHost: true },
      { userId: 'r-1', name: 'Arjun Das', gender: 'Male', phone: '+91 99111 00001', rollNo: '22BCSE011', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03' },
      { userId: 'r-2', name: 'Deepa Jain', gender: 'Female', phone: '+91 99111 00002', rollNo: '22BCSE012', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03' },
      { userId: 'r-3', name: 'Kabir Thapar', gender: 'Male', phone: '+91 99111 00003', rollNo: '23BCE050', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03' },
      { userId: 'r-4', name: 'Sneha Rao', gender: 'Female', phone: '+91 99111 00004', rollNo: '23BCE051', dropPoint: 'Medical College & Hospital Chowk', fareShare: 15, joinedAt: '2026-11-03' },
      { userId: 'r-5', name: 'Yash Goyal', gender: 'Male', phone: '+91 99111 00005', rollNo: '21BME040', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03' },
      { userId: 'r-6', name: 'Naveen Raj', gender: 'Male', phone: '+91 99111 00006', rollNo: '21BME041', dropPoint: 'Civil Lines City Mall', fareShare: 20, joinedAt: '2026-11-03' }
    ],
    joinRequests: [],
    chatMessages: [],
    createdAt: '2026-11-02T14:00:00Z'
  }
];

export const INITIAL_LOST_ITEMS: LostItemReport[] = [
  {
    id: 'lost-1',
    itemName: 'boAt Rockerz 450 Bluetooth Headphones (Matte Black)',
    category: 'Electronics',
    vehicleNumber: 'UP-65-TT-1042',
    driverName: 'Ramu Yadav',
    rideRoute: 'Gate 1 to City Railway Station',
    dateLost: '2026-11-02',
    description: 'Left on the back seat corner in a blue pouch after 06:00 AM pool ride. Small scratch on left ear-cup.',
    rewardOffered: '₹200 & Cadbury treat',
    contactName: 'Rahul Verma',
    contactPhone: '+91 98222 33445',
    reporterId: 'user-rahul',
    status: 'OPEN',
    createdAt: '2026-11-02T19:30:00Z'
  },
  {
    id: 'lost-2',
    itemName: 'Casio fx-991EX Scientific Calculator & Fluid Mechanics Notes',
    category: 'Documents/ID',
    vehicleNumber: 'UP-65-AT-4421',
    driverName: 'Manoj Kumar',
    rideRoute: 'Boys Hostel Hub to Exam Center',
    dateLost: '2026-10-30',
    description: 'Spiral notebook with green cover and calculator with roll number sticker on back.',
    contactName: 'Kunal Sen',
    contactPhone: '+91 98455 12345',
    reporterId: 'user-kunal',
    status: 'RESOLVED',
    createdAt: '2026-10-30T14:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'user-priya',
    title: 'New Seat Request from Rahul Verma',
    message: 'Rahul Verma (23BECE042) requested 1 seat for Sunday Station Pool to Railway Station.',
    type: 'REQUEST',
    rideId: 'pool-1',
    read: false,
    timestamp: '15 mins ago'
  },
  {
    id: 'notif-2',
    userId: 'user-rahul',
    title: 'Seat Request Submitted',
    message: 'Your seat request for Sunday Station Pool is pending Priya Sharma\'s confirmation.',
    type: 'SYSTEM',
    rideId: 'pool-1',
    read: true,
    timestamp: '15 mins ago'
  },
  {
    id: 'notif-3',
    userId: 'user-ananya',
    title: 'Pool Created Successfully',
    message: 'Your Women-Only Late Night Library Return pool is live with 3 available seats.',
    type: 'SYSTEM',
    rideId: 'pool-2',
    read: true,
    timestamp: '2 hours ago'
  }
];
