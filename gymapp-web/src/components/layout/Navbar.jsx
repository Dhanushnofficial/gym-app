import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useGymData } from "../../context/GymDataContext";
import { 
  Bell, 
  Dumbbell, 
  Globe, 
  LogOut, 
  User as UserIcon, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Trash2,
  ChevronDown
} from "lucide-react";

export default function Navbar({ onOpenProfile }) {
  const { currentUser, role, logout } = useAuth();
  const { language, setLanguage, t } = useTheme();
  const { notifications, markNotificationRead, clearAllNotifications, pendingRequests = [] } = useGymData();

  const [showNotifications, setShowNotifications] = useState(false);

  // User-specific notifications or broadcast 'all'
  const myNotifications = notifications.filter(
    (n) => n.userId === currentUser?.id || n.userId === "all"
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-white/10 bg-[#0A0A0A]/95 px-4 backdrop-blur-md lg:px-8">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-500/20">
          <Dumbbell className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tight text-white">GYMPRO</span>
            <span className="hidden rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-400 sm:inline-block">
              ENTERPRISE
            </span>
          </div>
          <p className="hidden text-[10px] font-medium text-slate-400 sm:block">
            {t("tagline")}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Pending Requests Indicator for Manager */}
        {role === "manager" && pendingRequests.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-300 animate-pulse">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span>{pendingRequests.length} Pending Approval</span>
          </div>
        )}

        {/* User Role Badge */}
        <div className="flex items-center">
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              role === "manager"
                ? "border-purple-500/30 bg-purple-500/10 text-purple-300"
                : role === "employee"
                ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                role === "manager"
                  ? "bg-purple-400"
                  : role === "employee"
                  ? "bg-blue-400"
                  : "bg-emerald-400"
              }`}
            />
            <span className="capitalize font-bold">
              {role === "manager" ? "Manager" : role === "employee" ? "Staff" : "Member"}
            </span>
          </div>
        </div>

        {/* Language Selector */}
        <div className="relative">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="flex items-center rounded-lg border border-white/10 bg-[#161616] px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none hover:border-white/20"
          >
            <option value="en">🇺🇸 EN</option>
            <option value="es">🇪🇸 ES</option>
            <option value="hi">🇮🇳 HI</option>
          </select>
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-lg border border-white/10 bg-[#161616] p-2 text-slate-300 transition-colors hover:border-white/20 hover:text-white"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm shadow-red-500/50">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-white/10 bg-[#121212] p-4 shadow-2xl z-50">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">Notifications</span>
                  <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
                    {unreadCount} new
                  </span>
                </div>
                {myNotifications.length > 0 && (
                  <button
                    onClick={() => clearAllNotifications(currentUser?.id)}
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" /> Clear
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/5 py-2">
                {myNotifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No new notifications
                  </div>
                ) : (
                  myNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className={`cursor-pointer p-3 transition-colors rounded-xl ${
                        notif.read ? "opacity-60 hover:bg-white/5" : "bg-blue-500/10 hover:bg-blue-500/15"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-xs text-white">
                          {notif.title}
                        </div>
                        {!notif.read && (
                          <span className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="mt-1.5 block text-[9px] text-slate-500">
                        {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-3 pl-2 border-l border-white/10">
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 group"
          >
            <img
              src={currentUser?.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"}
              alt={currentUser?.name || "User"}
              className="h-9 w-9 rounded-full object-cover border border-white/20 transition-transform group-hover:scale-105"
            />
            <div className="hidden text-left xl:block">
              <div className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                {currentUser?.name || "Member"}
              </div>
              <div className="text-[10px] text-slate-400 capitalize">
                {role}
              </div>
            </div>
          </button>

          <button
            onClick={logout}
            title={t("nav.logout")}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
