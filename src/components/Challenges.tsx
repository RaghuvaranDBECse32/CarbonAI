import React, { useState } from "react";
import { CommunityChallenge } from "../types";
import { 
  Trophy, Users, Calendar, ArrowRight, CheckCircle2, Star, 
  Flame, Award, Search, TrendingDown, Target, Zap, Heart 
} from "lucide-react";

interface ChallengesProps {
  challenges: CommunityChallenge[];
  onJoinChallenge: (id: string) => void;
  onLogProgress: (id: string, amount: number) => void;
  userPoints: number;
}

export default function Challenges({
  challenges,
  onJoinChallenge,
  onLogProgress,
  userPoints,
}: ChallengesProps) {
  const [tab, setTab] = useState<'explore' | 'joined'>('explore');
  const [inputLogged, setInputLogged] = useState<{ [key: string]: string }>({});

  const activeJoined = challenges.filter(c => c.joined);
  const displayChallenges = tab === 'explore' ? challenges : activeJoined;

  // Static mock community leaderboard entries
  const mockLeaderboard = [
    { rank: 1, name: "Sienna Rivers", points: 2840, level: 12, avatar: "🟢", streak: 15 },
    { rank: 2, name: "Kenji Sato", points: 2450, level: 10, avatar: "🟡", streak: 12 },
    { rank: 3, name: "Marcus Finch", points: 2190, level: 9, avatar: "🔵", streak: 8 },
    { rank: 4, name: "Elena Rostova", points: 1850, level: 7, avatar: "🟣", streak: 9 },
    // Inject the user dynamically based on points
    { rank: 5, name: "You (Carbon Guardian)", points: userPoints, level: Math.max(1, Math.floor(userPoints / 250)), avatar: "🌟", streak: 5, isUser: true },
    { rank: 6, name: "Amina Diop", points: 1200, level: 5, avatar: "⚫", streak: 6 },
    { rank: 7, name: "Lucas Vance", points: 940, level: 4, avatar: "🟤", streak: 3 },
  ].sort((a, b) => b.points - a.points); // Sort dynamically by points!

  // Re-map ranks after sorting
  const sortedLeaderboard = mockLeaderboard.map((item, idx) => ({
    ...item,
    rank: idx + 1
  }));

  const handleInputChange = (id: string, value: string) => {
    setInputLogged(prev => ({ ...prev, [id]: value }));
  };

  const handleLogSubmit = (e: React.FormEvent, cId: string) => {
    e.preventDefault();
    const val = parseFloat(inputLogged[cId] || "");
    if (isNaN(val) || val <= 0) return;
    onLogProgress(cId, val);
    setInputLogged(prev => ({ ...prev, [cId]: "" }));
  };

  // Helper calculation for total logged progress sum
  const getSumProgress = (challenge: CommunityChallenge) => {
    return challenge.history.reduce((sum, h) => sum + h.value, 0);
  };

  return (
    <div id="challenges-view" className="space-y-8">
      
      {/* Top Banner & Comm stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core panel challenges list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-sans text-base font-bold text-slate-800">Community Climate Challenges</h2>
              <p className="text-xs text-slate-400">Join active sustainable missions, reduce carbon metrics together</p>
            </div>

            {/* Navigation Tabs */}
            <div className="inline-flex bg-slate-100 p-1 rounded-xl w-fit">
              <button
                onClick={() => setTab('explore')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${tab === 'explore' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                All Challenges ({challenges.length})
              </button>
              <button
                onClick={() => setTab('joined')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${tab === 'joined' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                My Missions ({activeJoined.length})
              </button>
            </div>
          </div>

          {displayChallenges.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
              <Trophy className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-xs text-slate-500 font-semibold">No active missions in this section.</p>
              <p className="text-[11px] text-slate-400">Toggle "All Challenges" to explore new undertakings.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {displayChallenges.map((challenge) => {
                const totalLogged = getSumProgress(challenge);
                const percent = Math.min(100, Math.round((totalLogged / challenge.targetReductionKg) * 100));

                return (
                  <div 
                    key={challenge.id}
                    className="p-5 rounded-2xl border border-slate-100 bg-white shadow-xs space-y-4 hover:border-emerald-100 transition-colors"
                  >
                    
                    {/* Header elements: Title + Participants info */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-sans text-sm font-bold text-slate-800">{challenge.title}</h3>
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                            challenge.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700' :
                            challenge.difficulty === 'medium' ? 'bg-amber-50 text-amber-700' :
                            'bg-red-50 text-red-700'
                          }`}>
                            {challenge.difficulty}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">{challenge.description}</p>
                      </div>

                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-xl text-slate-500 text-xs font-bold shrink-0">
                        <Users className="h-4.5 w-4.5" />
                        <span>{challenge.participantsCount + (challenge.joined ? 1 : 0)} active</span>
                      </div>
                    </div>

                    {/* Stats strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-b border-slate-50 py-3.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <span>Duration: <strong>{challenge.durationDays} Days</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Target className="h-4 w-4 text-emerald-500" />
                        <span>Goal: <strong>{challenge.targetReductionKg} kg saved</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                        <Award className="h-4 w-4 text-amber-500" />
                        <span>Multiplier: <strong>x1.5 Eco pts</strong></span>
                      </div>
                    </div>

                    {/* Conditional Joined Progression */}
                    {challenge.joined ? (
                      <div className="space-y-4">
                        
                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[11px] font-bold text-slate-600">
                            <span>Emission Saved Progress:</span>
                            <span className="font-mono text-emerald-700">{totalLogged.toFixed(1)} / {challenge.targetReductionKg} kg ({percent}%)</span>
                          </div>
                          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        {/* Submission field log check */}
                        {challenge.completed ? (
                          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Challenge fully achieved! You earned maximum eco bonuses.
                          </div>
                        ) : (
                          <form 
                            onSubmit={(e) => handleLogSubmit(e, challenge.id)}
                            className="flex items-center gap-2"
                          >
                            <input 
                              type="number" 
                              step="0.1"
                              min="0"
                              placeholder="Submit kg of CO2e reduced today"
                              value={inputLogged[challenge.id] || ""}
                              onChange={(e) => handleInputChange(challenge.id, e.target.value)}
                              className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-emerald-500 placeholder:text-slate-400 bg-white text-slate-800"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 bg-slate-900 border text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors shrink-0"
                            >
                              Log Progress
                            </button>
                          </form>
                        )}

                      </div>
                    ) : (
                      <button
                        onClick={() => onJoinChallenge(challenge.id)}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs transition-transform flex items-center justify-center gap-1.5 shadow-sm shadow-orange-600/10"
                      >
                        Enroll in Mission <ArrowRight className="h-4 w-4" />
                      </button>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Community Leaderboard (Compete Aspect) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6 max-h-[640px] overflow-y-auto">
          <div>
            <h2 className="font-sans text-base font-bold text-slate-800 flex items-center gap-1.5">
              <Trophy className="h-5 w-5 text-amber-500" /> Eco Leaderboard
            </h2>
            <p className="text-xs text-slate-400">Compete with global climate guardians in real-time scoring</p>
          </div>

          <div className="space-y-3 pt-2">
            {sortedLeaderboard.map((player) => (
              <div 
                key={player.name}
                className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                  player.isUser 
                    ? "border-emerald-300 bg-emerald-50/20" 
                    : "border-slate-50 bg-slate-50/50"
                }`}
              >
                
                {/* Left Profile Rank & Info */}
                <div className="flex items-center gap-3">
                  <div className="w-6 text-center font-mono font-bold text-slate-400 text-xs">
                    #{player.rank}
                  </div>
                  <div className="text-base">{player.avatar}</div>
                  <div>
                    <h4 className={`text-xs font-bold leading-tight ${player.isUser ? "text-emerald-800" : "text-slate-700"}`}>
                      {player.name}
                    </h4>
                    <span className="text-[10px] font-medium text-slate-400">
                      Level {player.level} • {player.streak}d streak
                    </span>
                  </div>
                </div>

                {/* Right score */}
                <span className="font-mono text-xs font-extrabold text-slate-800">
                  {player.points} pts
                </span>

              </div>
            ))}
          </div>

          {/* Prompt banner bottom */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2.5">
            <Star className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
            <span>Earn points by logging daily carbon footprint, commiting to habits, and fulfilling active challenge milestones.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
