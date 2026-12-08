import React, { useState } from "react";
import { useGymData } from "../../context/GymDataContext";
import { 
  Megaphone, 
  Plus, 
  Trash2, 
  Calendar, 
  Bell, 
  AlertCircle, 
  Clock 
} from "lucide-react";

export default function AnnouncementsManagement() {
  const { announcements, addAnnouncement, deleteAnnouncement, closures, addClosure, deleteClosure } = useGymData();

  // Announcement form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General Update");

  // Closure form
  const [closureDate, setClosureDate] = useState("");
  const [closureReason, setClosureReason] = useState("");

  const handlePostAnnouncement = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    addAnnouncement({
      title,
      content,
      category,
      author: "Manager",
    });

    setTitle("");
    setContent("");
    alert("Announcement published and broadcast notification sent to all members!");
  };

  const handleAddClosure = (e) => {
    e.preventDefault();
    if (!closureDate || !closureReason.trim()) return;

    addClosure({
      date: closureDate,
      reason: closureReason,
    });

    setClosureDate("");
    setClosureReason("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-white">Broadcast Announcements & Facility Schedule</h1>
        <p className="text-xs text-slate-400">
          Push gym-wide notifications, equipment notices, and upcoming holiday closure hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Post New Announcement */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="h-5 w-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Publish Broadcast Announcement</h3>
          </div>

          <form onSubmit={handlePostAnnouncement} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Announcement Title *</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. New Functional Training Zone Open!"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
              >
                <option value="General Update">General Update</option>
                <option value="Equipment Update">Equipment Update</option>
                <option value="Facility Hours">Facility Hours</option>
                <option value="Special Offer">Special Offer / Discount</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Message Content *</label>
              <textarea
                required
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write detailed broadcast message for member apps..."
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] p-3 text-white outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
            >
              <Bell className="h-4 w-4" /> Broadcast Announcement to All Members
            </button>
          </form>
        </div>

        {/* Mark Gym Holiday / Closure Date */}
        <div className="gym-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Schedule Gym Closure / Special Hours</h3>
          </div>

          <form onSubmit={handleAddClosure} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Closure / Holiday Date *</label>
              <input
                required
                type="date"
                value={closureDate}
                onChange={(e) => setClosureDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Reason / Modified Hours *</label>
              <input
                required
                type="text"
                value={closureReason}
                onChange={(e) => setClosureReason(e.target.value)}
                placeholder="e.g. Thanksgiving (Closes early at 1:00 PM)"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2 text-white outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-black shadow-lg shadow-amber-500/30 hover:bg-amber-400"
            >
              <Clock className="h-4 w-4" /> Add Closure Date
            </button>
          </form>

          {/* List of scheduled closures */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Upcoming Scheduled Closures
            </span>
            <div className="space-y-2">
              {closures.map((c, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-[#1A1A1A] p-2.5 text-xs">
                  <div>
                    <span className="font-bold text-white">{c.date}</span>
                    <span className="text-slate-400 block text-[11px]">{c.reason}</span>
                  </div>
                  <button
                    onClick={() => deleteClosure(c.date)}
                    className="p-1 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Active Announcements List */}
      <div className="gym-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4">Published Member Announcements</h3>
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann.id} className="rounded-xl border border-white/5 bg-[#161616] p-4 text-xs">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{ann.title}</span>
                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-400">
                      {ann.category}
                    </span>
                  </div>
                  <p className="mt-2 text-slate-300 leading-relaxed">{ann.content}</p>
                  <span className="mt-2 block text-[10px] text-slate-500">
                    Posted on {ann.date} by {ann.author}
                  </span>
                </div>
                <button
                  onClick={() => deleteAnnouncement(ann.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
