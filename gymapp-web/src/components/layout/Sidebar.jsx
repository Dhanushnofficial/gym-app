import React from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  QrCode,
  CalendarCheck,
  Dumbbell,
  LineChart,
  Megaphone,
  Activity,
  HeartPulse,
  ScanLine,
} from "lucide-react";

export default function Sidebar({ activeTab, setActiveTab }) {
  const { role } = useAuth();
  const { t } = useTheme();

  // Navigation items per role
  const managerNav = [
    { id: "dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { id: "members", label: t("nav.members"), icon: Users },
    { id: "payments", label: t("nav.payments"), icon: CreditCard },
    { id: "attendance", label: t("nav.attendance"), icon: CalendarCheck },
    { id: "equipment", label: t("nav.equipment"), icon: Dumbbell },
    { id: "workouts", label: t("nav.workouts"), icon: LineChart },
    { id: "announcements", label: t("nav.announcements"), icon: Megaphone },
  ];

  const employeeNav = [
    { id: "scanner", label: t("nav.scanner"), icon: ScanLine },
    { id: "attendance", label: "Today's Check-ins", icon: CalendarCheck },
  ];

  const userNav = [
    { id: "dashboard", label: "My Gym Pass", icon: QrCode },
    { id: "attendance", label: t("nav.attendance"), icon: CalendarCheck },
    { id: "workouts", label: "Workout Tracker", icon: Activity },
    { id: "payments", label: t("nav.payments"), icon: CreditCard },
    { id: "equipment", label: t("nav.equipment"), icon: Dumbbell },
    { id: "bodystats", label: t("nav.bodyStats"), icon: HeartPulse },
  ];

  const currentNav = role === "manager" ? managerNav : role === "employee" ? employeeNav : userNav;

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/10 bg-[#0E0E0E] p-4 flex flex-col justify-between hidden md:flex">
      <div>
        <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          {role === "manager"
            ? "Management Console"
            : role === "employee"
            ? "Staff Terminal"
            : "Member Portal"}
        </div>

        <nav className="mt-2 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Role Card at bottom */}
      <div className="rounded-2xl border border-white/5 bg-[#141414] p-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-medium text-slate-400">System Status</span>
        </div>
        <p className="mt-1 text-[11px] font-semibold text-white">
          Active Database Synced
        </p>
        <div className="mt-2 text-[10px] text-slate-500">
          GymPro v2.4 • Live RBAC
        </div>
      </div>
    </aside>
  );
}
