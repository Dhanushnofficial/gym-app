import React, { useState } from "react";
import { QrCode, Dumbbell, Calendar, HeartPulse, ArrowRight, Check } from "lucide-react";

export default function OnboardingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: "Welcome to GymPro Fitness!",
      desc: "Your elite training companion. Track workouts, log attendance with seamless digital QR check-in, and manage memberships effortlessly.",
      icon: Dumbbell,
      color: "from-blue-600 to-indigo-600",
    },
    {
      title: "Fast Touchless QR Access",
      desc: "Show your personal QR pass at the gym front desk. Our staff terminal scans and verifies your check-in in under 2 seconds.",
      icon: QrCode,
      color: "from-emerald-600 to-teal-600",
    },
    {
      title: "Daily Workout & Volume Tracking",
      desc: "Record sets, reps, weight lifted, and auto-detect your Personal Records (PRs). Monitor your consistency heatmap and streaks.",
      icon: HeartPulse,
      color: "from-indigo-600 to-purple-600",
    },
  ];

  const current = steps[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem("gympro_onboarded", "true");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212] p-8 text-center shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Icon */}
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr ${current.color} shadow-xl shadow-blue-500/20`}>
          <Icon className="h-10 w-10 text-white" />
        </div>

        <h3 className="mt-6 text-xl font-black text-white">{current.title}</h3>
        <p className="mt-2 text-xs text-slate-400 leading-relaxed">{current.desc}</p>

        {/* Step dots */}
        <div className="mt-6 flex justify-center gap-1.5">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? "w-6 bg-blue-500" : "w-1.5 bg-white/20"
              }`}
            />
          ))}
        </div>

        {/* Button */}
        <button
          onClick={handleNext}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500 transition-colors"
        >
          <span>{step === steps.length - 1 ? "Get Started" : "Continue"}</span>
          {step === steps.length - 1 ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
