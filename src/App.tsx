import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import HabitTracker from "./components/HabitTracker";
import Challenges from "./components/Challenges";
import Coach from "./components/Coach";
import { CarbonLog, SustainableHabit, CommunityChallenge, ChatMessage, AIInsight } from "./types";
import { Leaf, Award, Flame, User, Info, Trophy, Menu, X, Sparkles } from "lucide-react";

// Default realistic historical footprints logs (last 5 days) for first-time use
const DEFAULT_LOGS: CarbonLog[] = [
  {
    id: "log-1",
    date: "2026-06-17",
    categories: {
      transport: { carMiles: 25, fuelType: "gasoline", publicTransitMiles: 0, activeMiles: 0 },
      energy: { electricityKwh: 12, greenPercentage: 10, heatingType: "gas", heatingHours: 3 },
      food: { dietType: "heavy-meat", wastePercentage: 20, localFoodPercentage: 10 },
      waste: { trashBags: 2, recycledPercentage: 20 }
    },
    calculatedFootprint: { transport: 10.28, energy: 9.58, food: 7.91, waste: 1.91, total: 29.68 }
  },
  {
    id: "log-2",
    date: "2026-06-18",
    categories: {
      transport: { carMiles: 15, fuelType: "gasoline", publicTransitMiles: 5, activeMiles: 1 },
      energy: { electricityKwh: 10, greenPercentage: 20, heatingType: "gas", heatingHours: 2 },
      food: { dietType: "average-meat", wastePercentage: 15, localFoodPercentage: 20 },
      waste: { trashBags: 1, recycledPercentage: 40 }
    },
    calculatedFootprint: { transport: 6.87, energy: 6.68, food: 5.86, waste: 0.81, total: 20.22 }
  },
  {
    id: "log-3",
    date: "2026-06-19",
    categories: {
      transport: { carMiles: 20, fuelType: "hybrid", publicTransitMiles: 0, activeMiles: 2 },
      energy: { electricityKwh: 9, greenPercentage: 30, heatingType: "electric", heatingHours: 2 },
      food: { dietType: "vegetarian", wastePercentage: 10, localFoodPercentage: 30 },
      waste: { trashBags: 1, recycledPercentage: 50 }
    },
    calculatedFootprint: { transport: 4.11, energy: 3.69, food: 3.73, waste: 0.73, total: 12.26 }
  },
  {
    id: "log-4",
    date: "2026-06-20",
    categories: {
      transport: { carMiles: 8, fuelType: "electric", publicTransitMiles: 8, activeMiles: 3 },
      energy: { electricityKwh: 8, greenPercentage: 50, heatingType: "heatpump", heatingHours: 1 },
      food: { dietType: "vegan", wastePercentage: 5, localFoodPercentage: 50 },
      waste: { trashBags: 1, recycledPercentage: 80 }
    },
    calculatedFootprint: { transport: 1.82, energy: 1.52, food: 2.38, waste: 0.51, total: 6.23 }
  }
];

const DEFAULT_HABITS: SustainableHabit[] = [
  {
    id: "habit-1",
    title: "Eat Plant-Based Lunch",
    description: "Replace beef or other meat dishes with rich plants, beans, grain bowls, or legumes.",
    category: "food",
    impactLevel: "medium",
    reductionKg: 2.15,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  },
  {
    id: "habit-2",
    title: "Eco Cold Clothing Wash",
    description: "Wash your laundry in cool or cold water cycles instead of warm to save boiler energy.",
    category: "energy",
    impactLevel: "low",
    reductionKg: 0.75,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  },
  {
    id: "habit-3",
    title: "Utilize Transit / Bus route",
    description: "Hop on public lightrail, subways, or city buses to clear high vehicle footprint segments.",
    category: "transport",
    impactLevel: "high",
    reductionKg: 4.20,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  },
  {
    id: "habit-4",
    title: "Separate Organic Compost",
    description: "Move vegetable scraps and food scraps out of trash bags into a dedicated aerated composter bin.",
    category: "waste",
    impactLevel: "medium",
    reductionKg: 1.45,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  },
  {
    id: "habit-5",
    title: "Unplug Vampire Electronics",
    description: "Kill idle standby current by disconnecting power grids on unused home entertainment decks.",
    category: "energy",
    impactLevel: "low",
    reductionKg: 0.35,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  },
  {
    id: "habit-6",
    title: "Walk / Bike Under 3 Miles",
    description: "Walk or bike short community commutes to prevent cold-starts of combustion engines entirely.",
    category: "transport",
    impactLevel: "high",
    reductionKg: 4.80,
    frequency: "daily",
    streak: 0,
    lastLogged: null,
    committed: false
  }
];

const DEFAULT_CHALLENGES: CommunityChallenge[] = [
  {
    id: "chall-1",
    title: "Zero Solid Waste Week",
    description: "Aim to recycle, compost, and reuse to avoid generating more than a fraction of waste.",
    difficulty: "medium",
    category: "waste",
    durationDays: 7,
    targetReductionKg: 10,
    participantsCount: 384,
    joined: false,
    startDate: null,
    completed: false,
    history: []
  },
  {
    id: "chall-2",
    title: "Car-Free Weekend Marathon",
    description: "Keep the car entirely parked and travel exclusively via foot, bike, or city buses.",
    difficulty: "hard",
    category: "transport",
    durationDays: 3,
    targetReductionKg: 18,
    participantsCount: 512,
    joined: false,
    startDate: null,
    completed: false,
    history: []
  },
  {
    id: "chall-3",
    title: "Green Herbivore Streak",
    description: "Commit to eating 100% vegetarian/vegan diet to explore flavorful low-greenhouse plates.",
    difficulty: "easy",
    category: "food",
    durationDays: 5,
    targetReductionKg: 12,
    participantsCount: 789,
    joined: false,
    startDate: null,
    completed: false,
    history: []
  },
  {
    id: "chall-4",
    title: "HVAC Energy Slowdown",
    description: "Lower the heating or maximize efficiency to trace back home climate emission graphs.",
    difficulty: "easy",
    category: "energy",
    durationDays: 4,
    targetReductionKg: 6,
    participantsCount: 204,
    joined: false,
    startDate: null,
    completed: false,
    history: []
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Core Orchestrated State loaded from LocalStorage or pre-filled defaults
  const [logs, setLogs] = useState<CarbonLog[]>(() => {
    const cached = localStorage.getItem("ecopulse_logs");
    return cached ? JSON.parse(cached) : DEFAULT_LOGS;
  });

  const [habits, setHabits] = useState<SustainableHabit[]>(() => {
    const cached = localStorage.getItem("ecopulse_habits");
    return cached ? JSON.parse(cached) : DEFAULT_HABITS;
  });

  const [challenges, setChallenges] = useState<CommunityChallenge[]>(() => {
    const cached = localStorage.getItem("ecopulse_challenges");
    return cached ? JSON.parse(cached) : DEFAULT_CHALLENGES;
  });

  const [ecoPoints, setEcoPoints] = useState<number>(() => {
    const cached = localStorage.getItem("ecopulse_points");
    return cached ? parseInt(cached) : 150;
  });

  const [streak, setStreak] = useState<number>(() => {
    const cached = localStorage.getItem("ecopulse_streak");
    return cached ? parseInt(cached) : 4;
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const cached = localStorage.getItem("ecopulse_chat");
    return cached ? JSON.parse(cached) : [];
  });

  // AI Evaluation Cache states
  const [evaluationScore, setEvaluationScore] = useState<number>(() => {
    const cached = localStorage.getItem("ecopulse_score");
    return cached ? parseInt(cached) : 78;
  });

  const [evaluationSummary, setEvaluationSummary] = useState<string>(() => {
    const cached = localStorage.getItem("ecopulse_summary");
    return cached ? cached : "Your ecological choices are moving in the right direction! Your electricity heating uses moderately high resources. Building active commutes can help bypass transport spikes.";
  });

  const [isEvaluatingConfig, setIsEvaluatingConfig] = useState<boolean>(false);
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("ecopulse_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("ecopulse_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("ecopulse_challenges", JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem("ecopulse_points", ecoPoints.toString());
  }, [ecoPoints]);

  useEffect(() => {
    localStorage.setItem("ecopulse_streak", streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem("ecopulse_chat", JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem("ecopulse_score", evaluationScore.toString());
  }, [evaluationScore]);

  useEffect(() => {
    localStorage.setItem("ecopulse_summary", evaluationSummary);
  }, [evaluationSummary]);

  // Derived user level calculation
  const userLevel = Math.max(1, Math.floor(ecoPoints / 250));

  // Navigation tabs configuration
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: Leaf },
    { id: "habits", label: "Sustainable Habits", icon: Flame },
    { id: "challenges", label: "Challenges & Community", icon: Trophy },
    { id: "coach", label: "GreenCoach AI", icon: Award },
  ];

  // Calculate dynamic average daily footprint for the High-Density sidebar cap monitor
  const totalCarbon = logs.reduce((sum, log) => sum + log.calculatedFootprint.total, 0);
  const averageFootprint = logs.length > 0 ? parseFloat((totalCarbon / logs.length).toFixed(1)) : 14.6;

  // Handler: Add daily carbon log and compute ecological indices
  const handleAddLog = (newInput: Omit<CarbonLog, "id" | "calculatedFootprint">) => {
    const categories = newInput.categories;
    
    // Exact environmental formulas based on real scientific variables
    const transport = Math.max(0, parseFloat((
      (categories.transport.carMiles * (categories.transport.fuelType === "gasoline" ? 0.411 : categories.transport.fuelType === "diesel" ? 0.385 : categories.transport.fuelType === "hybrid" ? 0.205 : categories.transport.fuelType === "electric" ? 0.085 : 0)) +
      (categories.transport.publicTransitMiles * 0.140) +
      (categories.transport.activeMiles * 0.005)
    ).toFixed(2)));

    const energy = Math.max(0, parseFloat((
      (categories.energy.electricityKwh * 0.380 * (1 - categories.energy.greenPercentage / 100)) +
      (categories.energy.heatingHours * (categories.energy.heatingType === "gas" ? 1.82 : categories.energy.heatingType === "oil" ? 2.45 : categories.energy.heatingType === "electric" ? 0.65 : 0))
    ).toFixed(2)));

    const food = Math.max(0, parseFloat((
      (categories.food.dietType === "heavy-meat" ? 7.26 : categories.food.dietType === "average-meat" ? 5.63 : categories.food.dietType === "seafood" ? 3.91 : categories.food.dietType === "vegetarian" ? 3.81 : 2.89) *
      (1 + (categories.food.wastePercentage / 200)) *
      (1 - (categories.food.localFoodPercentage / 300))
    ).toFixed(2)));

    const waste = Math.max(0, parseFloat((
      (categories.waste.trashBags * 1.1) * (1 - (categories.waste.recycledPercentage / 150))
    ).toFixed(2)));

    const total = parseFloat((transport + energy + food + waste).toFixed(2));

    const finalLog: CarbonLog = {
      id: "log-" + Date.now(),
      date: newInput.date,
      categories,
      calculatedFootprint: { transport, energy, food, waste, total }
    };

    setLogs(prev => [...prev, finalLog]);
    setEcoPoints(prev => prev + 50); // Log bonus points!
    setStreak(prev => prev + 1);    // Increment active logging streak!
  };

  // Handler: Request profile evaluation via Gemini API server route
  const handleRefreshEvaluation = async () => {
    setIsEvaluatingConfig(true);
    try {
      const response = await fetch("/api/evaluate-footprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logs,
          profile: { ecoPoints, userLevel, streak }
        })
      });

      const data = await response.json();
      if (response.ok) {
        setEvaluationScore(data.score || 75);
        setEvaluationSummary(data.summary || "Evaluation finished!");
      } else {
        // Fallback to error resilience handling
        if (data.fallbackData) {
          setEvaluationScore(data.fallbackData.score);
          setEvaluationSummary(data.fallbackData.summary);
        }
      }
    } catch (err) {
      console.error("Evaluation response failed:", err);
    } finally {
      setIsEvaluatingConfig(false);
    }
  };

  // Handler: Commit to sustainable habit
  const handleCommitHabit = (id: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, committed: true } : h));
    setEcoPoints(prev => prev + 25); // Commit rewards!
  };

  // Handler: Confirm daily habit completion
  const handleLogHabitCompletion = (id: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        return {
          ...h,
          streak: h.streak + 1,
          lastLogged: todayStr
        };
      }
      return h;
    }));
    // Award 40 eco-points for each logged task completion!
    setEcoPoints(prev => prev + 45);
  };

  // Handler: Enroll in a community challenge
  const handleJoinChallenge = (id: string) => {
    const nowISO = new Date().toISOString();
    setChallenges(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          joined: true,
          startDate: nowISO
        };
      }
      return c;
    }));
    setEcoPoints(prev => prev + 30); // Join mission bonus!
  };

  // Handler: Track/Log active progress into joined mission
  const handleLogChallengeProgress = (id: string, amount: number) => {
    const todayStr = new Date().toISOString().split("T")[0];
    setChallenges(prev => prev.map(c => {
      if (c.id === id) {
        const updatedHistory = [...c.history, { date: todayStr, value: amount }];
        const sumVal = updatedHistory.reduce((sum, item) => sum + item.value, 0);
        const completed = sumVal >= c.targetReductionKg;
        
        if (completed && !c.completed) {
          setEcoPoints(p => p + 150); // Massive completed milestone points!
        } else {
          setEcoPoints(p => p + Math.round(amount * 5)); // Instant log progress points!
        }

        return {
          ...c,
          history: updatedHistory,
          completed: completed
        };
      }
      return c;
    }));
  };

  // Handler: Submit chat message to GreenCoach API
  const handleSendMessageToAI = async (text: string) => {
    const timestampStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text,
      timestamp: timestampStr
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsSendingMessage(true);

    try {
      const response = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatHistory, userMsg],
          logs: logs
        })
      });

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        sender: "coach",
        text: data.reply || "I didn't quite get that, but keep moving forward!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setChatHistory(prev => [...prev, aiMsg]);

    } catch (err) {
      console.error("AI Coach communication failure:", err);
      // Hard fallback
      const errorMsg: ChatMessage = {
        id: "msg-err",
        sender: "coach",
        text: "My high-capacity server is resolving some minor infrastructure routing. Meanwhile, maintain active walking habits or check utility limits to manage sustainable gains!",
        timestamp: timestampStr
      };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans selection:bg-emerald-100 selection:text-emerald-950" id="app-root-container">
      
      {/* 1. Left Navigation Sidebar - Hidden on mobile, permanently docked on MD+ */}
      <aside className="hidden md:flex flex-col w-64 bg-emerald-950 border-r border-emerald-900 text-emerald-100 shrink-0 h-full">
        {/* Brand Logo Header */}
        <div className="h-16 px-6 border-b border-emerald-900 flex items-center gap-3 bg-emerald-950/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 shadow-md shadow-emerald-400/20">
            <Leaf className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="font-sans text-base font-extrabold tracking-tight text-white block">
              EcoPulse
            </span>
            <span className="text-[10px] font-mono tracking-wider text-emerald-400 font-bold uppercase block -mt-1">
              Carbon Aware
            </span>
          </div>
        </div>

        {/* User Account/Telemetry High Density Widget */}
        <div className="mx-4 mt-4 p-4 rounded-xl bg-emerald-900/40 border border-emerald-900/60 space-y-2.5">
          <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-wider text-emerald-400">
            <span>Climate Tier</span>
            <span className="font-mono bg-emerald-800 px-2 py-0.5 rounded text-white font-bold border border-emerald-700">
              LVL {userLevel}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs text-emerald-200">
              <span>Eco points:</span>
              <span className="font-mono text-white font-bold">{ecoPoints} pts</span>
            </div>
            <div className="flex justify-between items-center text-xs text-emerald-200">
              <span>Logging Streak:</span>
              <span className="font-mono font-bold text-amber-300 flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 fill-current text-amber-400 animate-pulse" /> {streak}d
              </span>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${
                  isActive
                    ? "bg-emerald-900 text-white font-bold border-l-4 border-emerald-400 shadow-inner"
                    : "text-emerald-300 hover:text-white hover:bg-emerald-900/40"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-emerald-400" : "text-emerald-400/60"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* High Density Carbon Limit Indicator */}
        <div className="p-4 m-4 rounded-xl bg-emerald-950/80 border border-emerald-900/80 space-y-2">
          <div className="flex justify-between font-mono text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
            <span>Carbon Cup Load</span>
            <span className={averageFootprint < 15 ? "text-emerald-300" : "text-orange-300"}>
              {Math.min(100, Math.round((averageFootprint / 15) * 100))}%
            </span>
          </div>
          <div className="h-2 w-full bg-emerald-900 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${averageFootprint < 15 ? "bg-emerald-400" : "bg-orange-400"}`}
              style={{ width: `${Math.min(100, (averageFootprint / 15) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-emerald-400 font-mono">
            <span>{averageFootprint} kg</span>
            <span>15 kg Cap</span>
          </div>
        </div>
      </aside>

      {/* 2. Responsive Mobile Drawer - Overlay side tray */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" id="mobile-drawer-overlay">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative flex flex-col w-64 max-w-full bg-emerald-950 text-emerald-100 z-50 h-full">
            <div className="h-16 px-6 border-b border-emerald-900 flex items-center justify-between bg-emerald-950/80">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500">
                  <Leaf className="h-4.5 w-4.5 text-white" />
                </div>
                <span className="font-sans text-base font-extrabold text-white">EcoPulse</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg text-emerald-300 hover:text-white" id="close-drawer-btn">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-4 border-b border-emerald-900/60 space-y-2">
              <div className="flex justify-between items-center text-xs text-emerald-300">
                <span>Eco Points:</span>
                <span className="font-mono text-white font-bold">{ecoPoints} pts</span>
              </div>
              <div className="flex justify-between items-center text-xs text-emerald-300">
                <span>Streak:</span>
                <span className="font-mono text-orange-400 font-bold">{streak} days</span>
              </div>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${
                      isActive ? "bg-emerald-900 text-white border-l-4 border-emerald-400" : "text-emerald-300 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* 3. Right side - Main Layout container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* Top Header Node */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shrink-0 z-10" id="desktop-toolbar">
          
          <div className="flex items-center gap-3">
            {/* Mobile Menu Open Button */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 md:hidden transition-colors"
              id="mobile-menu-toggle"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Dynamic Segment Description context */}
            <div className="hidden sm:block">
              <h2 className="font-sans text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                {activeTab === "dashboard" && "Carbon Telemetry & Analytics"}
                {activeTab === "habits" && "Green Offset Stewardship"}
                {activeTab === "challenges" && "Active Alliance Missions"}
                {activeTab === "coach" && "GreenCoach AI Advisory Studio"}
              </h2>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-none">
                Node ID: ECO-PULSE-2026 // Status: Active
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Ecopoints count display */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span className="text-xs font-mono font-bold text-slate-800">{ecoPoints}</span>
              <span className="text-[10px] text-slate-400 lowercase font-medium">pts</span>
            </div>

            {/* Streak count display */}
            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 font-mono text-xs font-bold shadow-xs">
              <Flame className="h-3.5 w-3.5 fill-current text-orange-500 animate-pulse" />
              <span>{streak}d</span>
            </div>

            {/* Client Guardian Profile Indicator */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex flex-col items-end leading-none">
                <span className="text-xs font-bold text-slate-700">Guardian GP</span>
                <span className="text-[9px] font-mono text-slate-400">Host Member</span>
              </div>
              <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-emerald-500/10 hover:opacity-95 transition-opacity">
                GP
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
              </div>
            </div>

          </div>

        </header>

        {/* Main Dashboard body canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8 bg-slate-50">
          
          {activeTab === "dashboard" && (
            <Dashboard
              logs={logs}
              onAddLog={handleAddLog}
              onRefreshEvaluation={handleRefreshEvaluation}
              evaluationScore={evaluationScore}
              evaluationSummary={evaluationSummary}
              isEvaluatingConfig={isEvaluatingConfig}
            />
          )}

          {activeTab === "habits" && (
            <HabitTracker
              habits={habits}
              onCommit={handleCommitHabit}
              onLogCompletion={handleLogHabitCompletion}
            />
          )}

          {activeTab === "challenges" && (
            <Challenges
              challenges={challenges}
              onJoinChallenge={handleJoinChallenge}
              onLogProgress={handleLogChallengeProgress}
              userPoints={ecoPoints}
            />
          )}

          {activeTab === "coach" && (
            <Coach
              chatHistory={chatHistory}
              onSendMessage={handleSendMessageToAI}
              isSendingMessage={isSendingMessage}
              logs={logs}
            />
          )}

        </main>

        {/* Clean telemetry footer */}
        <footer className="border-t border-slate-200 bg-white py-3 px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-400 font-mono shrink-0">
          <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-slate-500">
            <Leaf className="h-3.5 w-3.5 text-emerald-500" />
            <span>EcoPulse Platform © 2026</span>
          </div>
          <p className="tracking-wider uppercase text-slate-400">Carbon Footprint Awareness Network Frame // SSL</p>
        </footer>

      </div>

    </div>
  );
}
