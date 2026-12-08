/**
 * GymPro Master Seed Data
 * Contains realistic records for Manager, Employee, and Member roles,
 * plus attendance logs, payments, equipment, workout logs, body stats, and announcements.
 */

export const DEMO_USERS = [
  {
    id: "user-mgr-001",
    uid: "user-mgr-001",
    name: "Alex Rivera",
    email: "manager@gympro.com",
    phone: "+1 (555) 987-6543",
    role: "manager",
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    membershipType: "yearly",
    membershipStart: "2024-01-01",
    membershipEnd: "2027-12-31",
    isActive: true,
    joinedDate: "2024-01-01",
    assignedTrainer: "Self (Head Trainer)",
    dob: "1988-04-12",
    qrToken: "MGR-SECURE-9981",
  },
  {
    id: "user-emp-002",
    uid: "user-emp-002",
    name: "Marcus Vance",
    email: "employee@gympro.com",
    phone: "+1 (555) 321-7654",
    role: "employee",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    membershipType: "yearly",
    membershipStart: "2024-03-01",
    membershipEnd: "2026-03-01",
    isActive: true,
    joinedDate: "2024-03-01",
    assignedTrainer: "Alex Rivera",
    dob: "1994-08-22",
    qrToken: "EMP-SCAN-3312",
  },
  {
    id: "user-mbr-003",
    uid: "user-mbr-003",
    name: "John Connor",
    email: "user@gympro.com",
    phone: "+1 (555) 234-5678",
    role: "user",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    membershipType: "yearly",
    membershipStart: "2024-06-01",
    membershipEnd: "2025-06-01",
    isActive: true,
    joinedDate: "2024-06-01",
    assignedTrainer: "Marcus Vance",
    dob: "1996-05-14",
    customAmount: null,
    qrToken: "MBR-DAILY-TOKEN-TODAY",
  },
  {
    id: "user-mbr-004",
    uid: "user-mbr-004",
    name: "Sarah Connor",
    email: "sarah@gympro.com",
    phone: "+1 (555) 456-7890",
    role: "user",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    membershipType: "monthly",
    membershipStart: "2024-08-01",
    membershipEnd: "2024-12-01",
    isActive: true,
    joinedDate: "2024-08-01",
    assignedTrainer: "Alex Rivera",
    dob: "1998-11-03",
    qrToken: "MBR-DAILY-SARAH-88",
  },
  {
    id: "user-mbr-005",
    uid: "user-mbr-005",
    name: "David Miller",
    email: "david@gympro.com",
    phone: "+1 (555) 678-9012",
    role: "user",
    photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
    membershipType: "quarterly",
    membershipStart: "2024-05-01",
    membershipEnd: "2024-11-01",
    isActive: false, // inactive member test
    joinedDate: "2024-05-01",
    assignedTrainer: "Marcus Vance",
    dob: "1992-02-18",
    qrToken: "MBR-DAVID-EXPIRED",
  }
];

export const DEMO_EQUIPMENT = [
  {
    id: "eq-001",
    name: "Olympic Flat Bench Press",
    category: "Strength",
    muscleGroup: "Chest, Triceps, Shoulders",
    photoUrl: "https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?auto=format&fit=crop&w=800&q=80",
    purpose: "Heavy compound press designed to build chest mass, anterior deltoids, and tricep lockouts.",
    usageInstructions: "Keep shoulder blades retracted, feet flat on the floor, grip slightly wider than shoulder width. Lower barbell to mid-chest with control, press up explosively.",
    availability: "Available",
    addedBy: "user-mgr-001",
    createdAt: "2024-01-10",
  },
  {
    id: "eq-002",
    name: "Pro Commercial Treadmill 9000X",
    category: "Cardio",
    muscleGroup: "Cardiovascular, Calves, Quads",
    photoUrl: "https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80",
    purpose: "High-intensity interval training (HIIT), fat loss, and steady-state cardiovascular conditioning.",
    usageInstructions: "Clip the emergency safety lanyard to your shirt. Select desired incline (0-15%) and speed (up to 22 km/h). Maintain upright posture.",
    availability: "Available",
    addedBy: "user-mgr-001",
    createdAt: "2024-01-12",
  },
  {
    id: "eq-003",
    name: "Dual Adjustable Pulley (Cable Crossover)",
    category: "Strength",
    muscleGroup: "Chest, Back, Arms, Shoulders",
    photoUrl: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80",
    purpose: "Multi-functional cable station for chest flyes, face pulls, tricep pushdowns, bicep curls, and woodchoppers.",
    usageInstructions: "Adjust pin height on each side. Select matching weight stacks. Use appropriate handles (rope, single D-handles, or straight bar).",
    availability: "Available",
    addedBy: "user-mgr-001",
    createdAt: "2024-01-15",
  },
  {
    id: "eq-004",
    name: "Assault AirBike Pro",
    category: "Cardio",
    muscleGroup: "Full Body, Cardio, Core",
    photoUrl: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80",
    purpose: "Fan-resistance air bike providing infinite resistance proportional to pedaling and pushing effort.",
    usageInstructions: "Adjust seat height so knee has a slight bend at bottom of pedal stroke. Push handles while simultaneously pumping pedals.",
    availability: "Under Maintenance",
    addedBy: "user-mgr-001",
    createdAt: "2024-02-01",
  },
  {
    id: "eq-005",
    name: "Linear 45-Degree Leg Press",
    category: "Strength",
    muscleGroup: "Quadriceps, Glutes, Hamstrings",
    photoUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80",
    purpose: "High-capacity leg press machine for safe quad overloading without spinal compression.",
    usageInstructions: "Sit with back securely against pad. Place feet shoulder-width in middle of footplate. Release safety levers. Lower sled to 90 degrees knee flexion, press up without locking knees.",
    availability: "Available",
    addedBy: "user-mgr-001",
    createdAt: "2024-02-10",
  },
  {
    id: "eq-006",
    name: "Roman Chair & Back Hyperextension",
    category: "Core",
    muscleGroup: "Lower Back, Erector Spinae, Glutes, Core",
    photoUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80",
    purpose: "Core stabilization, posterior chain strengthening, and oblique conditioning.",
    usageInstructions: "Adjust thigh support pad just below hips. Lock ankles under lower rollers. Cross arms over chest. Lower torso slowly, contract lower back to return to neutral line.",
    availability: "Available",
    addedBy: "user-mgr-001",
    createdAt: "2024-02-15",
  }
];

export const DEMO_PAYMENTS = [
  {
    id: "pay-101",
    userId: "user-mbr-003",
    userName: "John Connor",
    amount: 12000,
    dueDate: "2024-06-01",
    paidDate: "2024-06-01",
    mode: "upi",
    status: "paid",
    referenceId: "UPI/20240601/998124819",
    receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80",
    notes: "Annual gym pass cleared via Google Pay UPI.",
    createdBy: "user-mgr-001",
  },
  {
    id: "pay-102",
    userId: "user-mbr-004",
    userName: "Sarah Connor",
    amount: 1500,
    dueDate: "2024-11-05",
    paidDate: "2024-11-04",
    mode: "cash",
    status: "paid",
    referenceId: "CASH-REC-449",
    receiptUrl: "",
    notes: "Monthly fee paid in cash at front desk.",
    createdBy: "user-emp-002",
  },
  {
    id: "pay-103",
    userId: "user-mbr-005",
    userName: "David Miller",
    amount: 4000,
    dueDate: "2024-10-15",
    paidDate: null,
    mode: null,
    status: "overdue",
    referenceId: null,
    receiptUrl: null,
    notes: "Quarterly fee overdue. Sent 2 SMS/FCM reminders.",
    createdBy: "user-mgr-001",
  },
  {
    id: "pay-104",
    userId: "user-mbr-004",
    userName: "Sarah Connor",
    amount: 1500,
    dueDate: "2024-12-05",
    paidDate: null,
    mode: null,
    status: "pending",
    referenceId: null,
    receiptUrl: null,
    notes: "Upcoming December monthly renewal dues.",
    createdBy: "user-mgr-001",
  }
];

// Generate last 30 days attendance records for realistic stats and calendar heatmap
export const generateDemoAttendance = () => {
  const list = [];
  const today = new Date();

  // Add today's checkins
  list.push({
    id: "att-today-001",
    userId: "user-mbr-003",
    userName: "John Connor",
    userPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    date: today.toISOString().split("T")[0],
    checkInTime: "07:15 AM",
    scannedBy: "user-emp-002",
    scannedByName: "Marcus Vance",
    status: "present"
  });

  list.push({
    id: "att-today-002",
    userId: "user-mbr-004",
    userName: "Sarah Connor",
    userPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    date: today.toISOString().split("T")[0],
    checkInTime: "08:30 AM",
    scannedBy: "user-emp-002",
    scannedByName: "Marcus Vance",
    status: "present"
  });

  // Past 28 days for John Connor to create a solid 5-day streak and 20 total days
  for (let i = 1; i <= 28; i++) {
    // skip Sundays and some Wednesdays
    const dayDate = new Date();
    dayDate.setDate(today.getDate() - i);
    const dayOfWeek = dayDate.getDay();

    if (dayOfWeek !== 0 && (i % 7 !== 3)) {
      list.push({
        id: `att-past-${i}`,
        userId: "user-mbr-003",
        userName: "John Connor",
        userPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
        date: dayDate.toISOString().split("T")[0],
        checkInTime: i % 2 === 0 ? "06:45 AM" : "07:20 AM",
        scannedBy: "user-emp-002",
        scannedByName: "Marcus Vance",
        status: "present"
      });
    }
  }

  return list;
};

export const DEMO_WORKOUTS = [
  {
    id: "wlog-today",
    userId: "user-mbr-003",
    date: new Date().toISOString().split("T")[0],
    category: "Chest",
    completed: true,
    totalVolume: 5200, // kg total
    workoutPhoto: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=600&q=80",
    createdAt: new Date().toISOString(),
    exercises: [
      {
        id: "ex-1",
        name: "Barbell Bench Press",
        sets: 4,
        reps: 10,
        weight: 85,
        duration: "12 min",
        notes: "Hit a new PR on 3rd set! Felt strong."
      },
      {
        id: "ex-2",
        name: "Incline Dumbbell Press",
        sets: 3,
        reps: 12,
        weight: 30,
        duration: "10 min",
        notes: "Kept elbows at 45 degree angle for upper chest activation."
      },
      {
        id: "ex-3",
        name: "Cable Chest Fly",
        sets: 3,
        reps: 15,
        weight: 15,
        duration: "8 min",
        notes: "Peak contraction squeeze held for 2 seconds."
      },
      {
        id: "ex-4",
        name: "Tricep Rope Pushdowns",
        sets: 4,
        reps: 12,
        weight: 25,
        duration: "8 min",
        notes: "Finished workout with high pump."
      }
    ]
  },
  {
    id: "wlog-yesterday",
    userId: "user-mbr-003",
    date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    category: "Back",
    completed: true,
    totalVolume: 6100,
    workoutPhoto: null,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    exercises: [
      {
        id: "ex-b1",
        name: "Deadlift",
        sets: 4,
        reps: 6,
        weight: 140,
        duration: "15 min",
        notes: "Solid form, no lower back strain."
      },
      {
        id: "ex-b2",
        name: "Lat Pulldown",
        sets: 4,
        reps: 10,
        weight: 70,
        duration: "10 min",
        notes: "Wide grip to upper chest."
      },
      {
        id: "ex-b3",
        name: "Seated Cable Row",
        sets: 3,
        reps: 12,
        weight: 65,
        duration: "8 min",
        notes: "Squeeze lats."
      }
    ]
  },
  {
    id: "wlog-legday",
    userId: "user-mbr-003",
    date: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0],
    category: "Legs",
    completed: true,
    totalVolume: 7800,
    workoutPhoto: null,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    exercises: [
      {
        id: "ex-l1",
        name: "Barbell Back Squats",
        sets: 5,
        reps: 8,
        weight: 120,
        duration: "20 min",
        notes: "Deep squat depth below parallel."
      },
      {
        id: "ex-l2",
        name: "Leg Press 45°",
        sets: 4,
        reps: 12,
        weight: 220,
        duration: "12 min",
        notes: "Controlled tempo."
      },
      {
        id: "ex-l3",
        name: "Standing Calf Raises",
        sets: 4,
        reps: 20,
        weight: 40,
        duration: "6 min",
        notes: "Deep stretch at bottom."
      }
    ]
  }
];

export const DEMO_BODY_STATS = [
  { date: "2024-07-01", weight: 82.5, height: 178, bmi: 26.0, bodyFat: 18.5 },
  { date: "2024-08-01", weight: 81.2, height: 178, bmi: 25.6, bodyFat: 17.8 },
  { date: "2024-09-01", weight: 80.0, height: 178, bmi: 25.2, bodyFat: 16.9 },
  { date: "2024-10-01", weight: 78.8, height: 178, bmi: 24.8, bodyFat: 15.8 },
  { date: "2024-11-01", weight: 77.9, height: 178, bmi: 24.5, bodyFat: 15.0 },
];

export const DEMO_ANNOUNCEMENTS = [
  {
    id: "ann-01",
    title: "New Functional Training Zone & Assault Bikes Ready!",
    content: "We have upgraded our cross-training section with 4 new Assault AirBikes, kettlebell racks, and Olympic lifting platforms. Drop by and test your limits!",
    date: "2024-11-02",
    author: "Alex Rivera (Head Manager)",
    category: "Equipment Update"
  },
  {
    id: "ann-02",
    title: "Holiday Operating Schedule - Thanksgiving Weekend",
    content: "Gym hours for Thanksgiving: Thursday 6:00 AM - 1:00 PM. Friday normal 24/7 access resumes. Plan your sessions accordingly!",
    date: "2024-11-04",
    author: "Alex Rivera (Head Manager)",
    category: "Facility Hours"
  }
];

export const DEMO_CLOSURES = [
  { date: "2024-11-28", reason: "Thanksgiving Afternoon Limited Hours" },
  { date: "2024-12-25", reason: "Christmas Day Gym Closed" },
  { date: "2025-01-01", reason: "New Year's Day (Opens 10:00 AM)" }
];

export const DEMO_NOTIFICATIONS = [
  {
    id: "notif-1",
    userId: "user-mbr-003",
    type: "attendance_confirmed",
    title: "Check-in Confirmed! 💪",
    message: "You checked into GymPro at 07:15 AM today. 5-day streak active!",
    read: false,
    createdAt: new Date().toISOString()
  },
  {
    id: "notif-2",
    userId: "user-mbr-003",
    type: "payment_receipt",
    title: "Payment Receipt Available",
    message: "Your annual membership payment receipt #pay-101 has been generated.",
    read: true,
    createdAt: "2024-06-01"
  },
  {
    id: "notif-3",
    userId: "user-mbr-003",
    type: "announcement",
    title: "New Functional Training Zone!",
    message: "Check out the new Assault Bikes and Olympic platforms.",
    read: true,
    createdAt: "2024-11-02"
  }
];
