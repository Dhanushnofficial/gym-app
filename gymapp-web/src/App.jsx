import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { GymDataProvider, useGymData } from "./context/GymDataContext";
import { ThemeProvider } from "./context/ThemeContext";

// Layout & Modals
import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import ProfileModal from "./components/shared/ProfileModal";
import MemberModal from "./components/shared/MemberModal";
import PaymentModal from "./components/shared/PaymentModal";
import EquipmentModal from "./components/shared/EquipmentModal";
import TrainerNotesModal from "./components/shared/TrainerNotesModal";
import WorkoutModal from "./components/shared/WorkoutModal";
import OnboardingModal from "./components/shared/OnboardingModal";

// Pages
import Login from "./pages/auth/Login";
import VerificationPending from "./pages/auth/VerificationPending";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import MembersManagement from "./pages/manager/MembersManagement";
import PaymentsManagement from "./pages/manager/PaymentsManagement";
import AttendanceManagement from "./pages/manager/AttendanceManagement";
import EquipmentManagement from "./pages/manager/EquipmentManagement";
import WorkoutAnalytics from "./pages/manager/WorkoutAnalytics";
import AnnouncementsManagement from "./pages/manager/AnnouncementsManagement";

import EmployeeScanner from "./pages/employee/EmployeeScanner";

import UserDashboard from "./pages/user/UserDashboard";
import UserAttendance from "./pages/user/UserAttendance";
import UserPayments from "./pages/user/UserPayments";
import UserEquipment from "./pages/user/UserEquipment";
import UserWorkoutTracker from "./pages/user/UserWorkoutTracker";
import UserBodyStats from "./pages/user/UserBodyStats";

function MainApp() {
  const { currentUser, role, loading, guestPreview, toggleManagerGuestPreview } = useAuth();
  const { 
    addMember, 
    updateMember, 
    pricingConfig, 
    markPaymentPaid, 
    addEquipment, 
    updateEquipment, 
    trainerNotes, 
    saveTrainerNote, 
    logWorkout 
  } = useGymData();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState("dashboard");

  // Modals state
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const [equipmentToEdit, setEquipmentToEdit] = useState(null);
  const [trainerNotesModalOpen, setTrainerNotesModalOpen] = useState(false);
  const [selectedMemberForNotes, setSelectedMemberForNotes] = useState(null);
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Sync activeTab when role changes
  useEffect(() => {
    if (role === "employee") {
      setActiveTab("scanner");
    } else {
      setActiveTab("dashboard");
    }
  }, [role]);

  // Check onboarding for first-time launch
  useEffect(() => {
    const onboarded = localStorage.getItem("gympro_onboarded");
    if (!onboarded) {
      setOnboardingOpen(true);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0A]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            Loading GymPro...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login />;
  }

  // Verification Gate: New users awaiting manager approval
  if (role !== "manager" && (currentUser.status === "pending_approval" || currentUser.isApproved === false || currentUser.status === "rejected")) {
    return <VerificationPending />;
  }

  // Member modal actions
  const handleOpenAddMember = () => {
    setMemberToEdit(null);
    setMemberModalOpen(true);
  };
  const handleEditMember = (member) => {
    setMemberToEdit(member);
    setMemberModalOpen(true);
  };
  const handleSaveMember = (data) => {
    if (memberToEdit) {
      updateMember(memberToEdit.id, data);
    } else {
      addMember(data);
    }
  };

  // Payment modal actions
  const handleOpenPaymentModal = (payment) => {
    setSelectedPayment(payment);
    setPaymentModalOpen(true);
  };

  // Equipment modal actions
  const handleOpenAddEquipment = () => {
    setEquipmentToEdit(null);
    setEquipmentModalOpen(true);
  };
  const handleEditEquipment = (eq) => {
    setEquipmentToEdit(eq);
    setEquipmentModalOpen(true);
  };
  const handleSaveEquipment = (data) => {
    if (equipmentToEdit) {
      updateEquipment(equipmentToEdit.id, data);
    } else {
      addEquipment(data);
    }
  };

  // Trainer notes modal action
  const handleOpenTrainerNotes = (member) => {
    setSelectedMemberForNotes(member);
    setTrainerNotesModalOpen(true);
  };

  // Render role-appropriate content
  const renderContent = () => {
    // ---------------- MANAGER ----------------
    if (role === "manager") {
      switch (activeTab) {
        case "dashboard":
          return (
            <ManagerDashboard
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenAddMember={handleOpenAddMember}
              onOpenAddEquipment={handleOpenAddEquipment}
            />
          );
        case "members":
          return (
            <MembersManagement
              onOpenAddMember={handleOpenAddMember}
              onEditMember={handleEditMember}
              onOpenTrainerNotes={handleOpenTrainerNotes}
            />
          );
        case "payments":
          return <PaymentsManagement onOpenPaymentModal={handleOpenPaymentModal} />;
        case "attendance":
          return <AttendanceManagement />;
        case "equipment":
          return (
            <EquipmentManagement
              onOpenAddEquipment={handleOpenAddEquipment}
              onEditEquipment={handleEditEquipment}
            />
          );
        case "workouts":
          return <WorkoutAnalytics />;
        case "announcements":
          return <AnnouncementsManagement />;
        default:
          return <ManagerDashboard onNavigate={(tab) => setActiveTab(tab)} />;
      }
    }

    // ---------------- EMPLOYEE ----------------
    if (role === "employee") {
      switch (activeTab) {
        case "scanner":
        case "dashboard":
          return <EmployeeScanner />;
        case "attendance":
          return <AttendanceManagement />;
        default:
          return <EmployeeScanner />;
      }
    }

    // ---------------- USER / MEMBER ----------------
    switch (activeTab) {
      case "dashboard":
        return (
          <UserDashboard
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenWorkoutModal={() => setWorkoutModalOpen(true)}
          />
        );
      case "attendance":
        return <UserAttendance />;
      case "workouts":
        return (
          <UserWorkoutTracker
            onOpenWorkoutModal={() => setWorkoutModalOpen(true)}
          />
        );
      case "payments":
        return <UserPayments />;
      case "equipment":
        return <UserEquipment />;
      case "bodystats":
        return <UserBodyStats />;
      default:
        return (
          <UserDashboard
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenWorkoutModal={() => setWorkoutModalOpen(true)}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-[#0A0A0A] overflow-hidden text-slate-100">
      {/* Manager Guest Preview Floating Top Banner */}
      {guestPreview && (
        <div className="bg-gradient-to-r from-purple-900 via-purple-950 to-indigo-950 px-4 py-2 text-xs border-b border-purple-500/40 flex items-center justify-between text-purple-200 z-50">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span>👑</span> MANAGER GUEST MODE
            </span>
            <span className="text-purple-300 hidden sm:inline">•</span>
            <span className="text-purple-300 hidden sm:inline">Viewing interface as Member</span>
          </div>
          <button
            onClick={toggleManagerGuestPreview}
            className="rounded-lg bg-purple-600 px-3 py-1 text-xs font-bold text-white hover:bg-purple-500 transition-colors shadow-sm cursor-pointer"
          >
            Return to Manager Console ➜
          </button>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar onOpenProfile={() => setProfileModalOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl pb-16">{renderContent()}</div>
        </main>
      </div>

      {/* Global Modals */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />

      <MemberModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        memberToEdit={memberToEdit}
        onSave={handleSaveMember}
        pricingConfig={pricingConfig}
      />

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        payment={selectedPayment}
        onMarkPaid={markPaymentPaid}
      />

      <EquipmentModal
        isOpen={equipmentModalOpen}
        onClose={() => setEquipmentModalOpen(false)}
        equipmentToEdit={equipmentToEdit}
        onSave={handleSaveEquipment}
      />

      <TrainerNotesModal
        isOpen={trainerNotesModalOpen}
        onClose={() => setTrainerNotesModalOpen(false)}
        member={selectedMemberForNotes}
        currentNote={selectedMemberForNotes ? trainerNotes[selectedMemberForNotes.id] : ""}
        onSave={saveTrainerNote}
      />

      <WorkoutModal
        isOpen={workoutModalOpen}
        onClose={() => setWorkoutModalOpen(false)}
        onSave={logWorkout}
        currentUserId={currentUser?.id}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <GymDataProvider>
          <MainApp />
        </GymDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
