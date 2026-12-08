import React, { useState, useEffect } from "react";
import { X, Save, FileText, User } from "lucide-react";

export default function TrainerNotesModal({ isOpen, onClose, member, currentNote, onSave }) {
  const [note, setNote] = useState("");

  useEffect(() => {
    setNote(currentNote || "");
  }, [currentNote, isOpen]);

  if (!isOpen || !member) return null;

  const handleSave = () => {
    onSave(member.id, note);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121212] p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Trainer Assessment Notes</h3>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/5 bg-[#181818] p-3">
          <img src={member.photo} alt={member.name} className="h-10 w-10 rounded-full object-cover border border-white/10" />
          <div>
            <div className="text-xs font-bold text-white">{member.name}</div>
            <div className="text-[11px] text-slate-400">Assigned Trainer: {member.assignedTrainer}</div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Internal Training & Health Notes
          </label>
          <textarea
            rows={5}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Log form corrections, injuries, dietary targets, or upcoming PR milestones..."
            className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] p-3 text-xs text-white outline-none focus:border-amber-400 resize-none leading-relaxed"
          />
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-black shadow-lg shadow-amber-500/30 hover:bg-amber-400 transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Notes
          </button>
        </div>
      </div>
    </div>
  );
}
