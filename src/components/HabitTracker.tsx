import React, { useState } from "react";
import { SustainableHabit } from "../types";
import { 
  Plus, Check, Award, Flame, Zap, Shield, HelpCircle, 
  Car, Lightbulb, Utensils, Trash2, Calendar, Bookmark, BookmarkCheck,
  TrendingDown
} from "lucide-react";

interface HabitTrackerProps {
  habits: SustainableHabit[];
  onCommit: (id: string) => void;
  onLogCompletion: (id: string) => void;
}

export default function HabitTracker({
  habits,
  onCommit,
  onLogCompletion,
}: HabitTrackerProps) {
  const [filter, setFilter] = useState<'all' | 'transport' | 'energy' | 'food' | 'waste'>('all');

  // Filtered habits
  const filteredHabits = habits.filter(h => filter === 'all' || h.category === filter);

  // Stats
  const committedCount = habits.filter(h => h.committed).length;
  const totalStreaks = habits.reduce((acc, h) => acc + h.streak, 0);
  const totalCarbonReduced = habits.reduce((acc, h) => acc + (h.streak * h.reductionKg), 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "transport": return Car;
      case "energy": return Lightbulb;
      case "food": return Utensils;
      case "waste": return Trash2;
      default: return Zap;
    }
  };

  const getImpactBadge = (level: string) => {
    switch (level) {
      case "high":
        return <span className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-100">High Impact</span>;
      case "medium":
        return <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-100">Med Impact</span>;
      default:
        return <span className="bg-slate-50 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-100">Low Impact</span>;
    }
  };

  // Helper check if logged today
  const isLoggedToday = (h: SustainableHabit) => {
    const todayStr = new Date().toISOString().split("T")[0];
    return h.lastLogged === todayStr;
  };

  return (
    <div id="habits-view" className="space-y-8">
      {/* Visual Analytics Summary row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <BookmarkCheck className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase font-sans">Active Habits committed</span>
            <span className="text-xl font-bold text-slate-800 font-mono">{committedCount} habits</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="h-11 w-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 animate-pulse">
            <Flame className="h-5.5 w-5.5" fill="currentColor" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase font-sans">Combined Streaks</span>
            <span className="text-xl font-bold text-slate-800 font-mono">{totalStreaks} days logged</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 flex items-center gap-4 shadow-sm">
          <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <TrendingDown className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase font-sans">Carbon mitigation total</span>
            <span className="text-xl font-bold text-slate-800 font-mono">{totalCarbonReduced.toFixed(1)} kg saved</span>
          </div>
        </div>
      </div>

      {/* Habits filtering controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-base font-bold text-slate-800">Sustainable habits registry</h2>
          <p className="text-xs text-slate-400">Select standard habits, commit to them, and log daily updates</p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {(["all", "transport", "energy", "food", "waste"] as const).map((cat) => {
            const isActive = filter === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  isActive ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Habits Display Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHabits.map((habit) => {
          const Icon = getCategoryIcon(habit.category);
          const completedToday = isLoggedToday(habit);

          return (
            <div 
              key={habit.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between shadow-xs transition-all duration-200 ${
                habit.committed 
                  ? "border-emerald-100 bg-emerald-50/15" 
                  : "border-slate-100 bg-white"
              }`}
            >
              <div className="space-y-4">
                {/* Header elements */}
                <div className="flex items-center justify-between gap-4">
                  <div className={`p-2 rounded-xl ${
                    habit.category === 'transport' ? "bg-emerald-50 text-emerald-600" :
                    habit.category === 'energy' ? "bg-amber-50 text-amber-600" :
                    habit.category === 'food' ? "bg-blue-50 text-blue-600" :
                    "bg-purple-50 text-purple-600"
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  {getImpactBadge(habit.impactLevel)}
                </div>

                {/* Info Text */}
                <div className="space-y-1">
                  <h3 className="font-sans text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    {habit.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed min-h-[40px]">
                    {habit.description}
                  </p>
                </div>

                {/* Footprint reduction metric banner */}
                <div className="flex items-center justify-between gap-1 border-t border-slate-100/60 pt-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-sans">Impact offset rate:</span>
                  <span className="text-xs font-mono font-bold text-emerald-700">
                    -{habit.reductionKg.toFixed(1)} kg CO2e / day
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3.5 border-t border-slate-100/60 flex items-center justify-between gap-3">
                {habit.committed ? (
                  <>
                    <div className="flex items-center gap-1.5 text-orange-600" title="Active Streak">
                      <Flame className="h-4 w-4" fill="currentColor" />
                      <span className="text-xs font-mono font-bold">{habit.streak}d streak</span>
                    </div>

                    <button
                      onClick={() => onLogCompletion(habit.id)}
                      disabled={completedToday}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1 ${
                        completedToday 
                          ? "bg-emerald-100 text-emerald-700 pointer-events-none" 
                          : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/10"
                      }`}
                    >
                      {completedToday ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth="3" /> Logged today
                        </>
                      ) : (
                        "Complete Today"
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => onCommit(habit.id)}
                    className="w-full py-2 px-4 rounded-xl border border-slate-150 text-xs font-semibold hover:bg-emerald-50 hover:text-emerald-700 transition-colors flex items-center justify-center gap-1.5 bg-white text-slate-600"
                  >
                    <Plus className="h-4 w-4" /> Commit to Habit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
