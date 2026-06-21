import React, { useState } from "react";
import { CarbonLog } from "../types";
import { 
  Car, Lightbulb, Utensils, Trash2, Plus, TrendingDown, 
  Info, Sparkles, MapPin, Share2, HelpCircle, AlertCircle, CheckCircle2 
} from "lucide-react";

interface DashboardProps {
  logs: CarbonLog[];
  onAddLog: (newConfig: Omit<CarbonLog, "id" | "calculatedFootprint">) => void;
  onRefreshEvaluation: () => void;
  evaluationScore: number;
  evaluationSummary: string;
  isEvaluatingConfig: boolean;
}

export default function Dashboard({
  logs,
  onAddLog,
  onRefreshEvaluation,
  evaluationScore,
  evaluationSummary,
  isEvaluatingConfig,
}: DashboardProps) {
  // Current active range: '7days' | 'all'
  const [range, setRange] = useState<'7days' | 'all'>('7days');
  // Log entry form states
  const [showLogForm, setShowLogForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Form Fields
  const [carMiles, setCarMiles] = useState<number>(12);
  const [fuelType, setFuelType] = useState<CarbonLog["categories"]["transport"]["fuelType"]>("gasoline");
  const [publicTransitMiles, setPublicTransitMiles] = useState<number>(0);
  const [activeMiles, setActiveMiles] = useState<number>(2);

  const [electricityKwh, setElectricityKwh] = useState<number>(8);
  const [greenPercentage, setGreenPercentage] = useState<number>(20);
  const [heatingType, setHeatingType] = useState<CarbonLog["categories"]["energy"]["heatingType"]>("electric");
  const [heatingHours, setHeatingHours] = useState<number>(2);

  const [dietType, setDietType] = useState<CarbonLog["categories"]["food"]["dietType"]>("average-meat");
  const [wastePercentage, setWastePercentage] = useState<number>(15);
  const [localFoodPercentage, setLocalFoodPercentage] = useState<number>(25);

  const [trashBags, setTrashBags] = useState<number>(1);
  const [recycledPercentage, setRecycledPercentage] = useState<number>(50);

  // Quick facts box
  const ecoFacts = [
    { title: "Active Commuting", desc: "Walking or cycling has close to zero emissions and improves cardiovascular wellness.", icon: Car, bg: "bg-emerald-50", text: "text-emerald-700" },
    { title: "Cold Washing", desc: "Using cold cycles for water laundry cuts appliance electrical footprint by nearly 90%.", icon: Lightbulb, bg: "bg-amber-50", text: "text-amber-700" },
    { title: "Plant-Based Power", desc: "Switching just one beef burger to a grain/bean replacement saves about 2.5 kg of greenhouse gases.", icon: Utensils, bg: "bg-blue-50", text: "text-blue-700" },
    { title: "Waste Sorting", desc: "Organics decomposition in landfill produces methane, a GHG 28x more potent than carbon dioxide.", icon: Trash2, bg: "bg-purple-50", text: "text-purple-700" }
  ];

  // Live auto-calculation parameters for immediate feedback inside form
  const computedLive = {
    transport: Math.max(0, parseFloat((
      (carMiles * (fuelType === "gasoline" ? 0.411 : fuelType === "diesel" ? 0.385 : fuelType === "hybrid" ? 0.205 : fuelType === "electric" ? 0.085 : 0)) +
      (publicTransitMiles * 0.140) + (activeMiles * 0.005)
    ).toFixed(2))),
    energy: Math.max(0, parseFloat((
      (electricityKwh * 0.380 * (1 - greenPercentage / 100)) +
      (heatingHours * (heatingType === "gas" ? 1.82 : heatingType === "oil" ? 2.45 : heatingType === "electric" ? 0.65 : 0))
    ).toFixed(2))),
    food: Math.max(0, parseFloat((
      (dietType === "heavy-meat" ? 7.26 : dietType === "average-meat" ? 5.63 : dietType === "seafood" ? 3.91 : dietType === "vegetarian" ? 3.81 : 2.89) *
      (1 + (wastePercentage / 200)) * (1 - (localFoodPercentage / 300))
    ).toFixed(2))),
    waste: Math.max(0, parseFloat((
      (trashBags * 1.10) * (1 - (recycledPercentage / 150))
    ).toFixed(2)))
  };
  const computedLiveTotal = parseFloat((computedLive.transport + computedLive.energy + computedLive.food + computedLive.waste).toFixed(2));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog({
      date: new Date().toISOString().split('T')[0],
      categories: {
        transport: { carMiles, fuelType, publicTransitMiles, activeMiles },
        energy: { electricityKwh, greenPercentage, heatingType, heatingHours },
        food: { dietType, wastePercentage, localFoodPercentage },
        waste: { trashBags, recycledPercentage }
      }
    });

    setSuccessMsg("Footprint successfully logged for today! Eco-Points awarded.");
    setTimeout(() => {
      setSuccessMsg("");
      setShowLogForm(false);
    }, 2500);
  };

  // Process logs for visualization
  const displayLogs = range === '7days' ? logs.slice(-7) : logs;
  
  // Calculate average category emissions from display logs
  const catSums = { transport: 0, energy: 0, food: 0, waste: 0, total: 0 };
  displayLogs.forEach(l => {
    catSums.transport += l.calculatedFootprint.transport;
    catSums.energy += l.calculatedFootprint.energy;
    catSums.food += l.calculatedFootprint.food;
    catSums.waste += l.calculatedFootprint.waste;
    catSums.total += l.calculatedFootprint.total;
  });
  
  const len = displayLogs.length || 1;
  const averageShares = {
    transport: parseFloat((catSums.transport / len).toFixed(1)),
    energy: parseFloat((catSums.energy / len).toFixed(1)),
    food: parseFloat((catSums.food / len).toFixed(1)),
    waste: parseFloat((catSums.waste / len).toFixed(1)),
    total: parseFloat((catSums.total / len).toFixed(1))
  };

  // Max value in logs for chart scaling
  const maxVal = Math.max(...displayLogs.map(l => l.calculatedFootprint.total), 30);

  // SVG Chart parameters
  const chartHeight = 220;
  const chartWidth = 600;
  const paddingX = 40;
  const paddingY = 20;
  
  const getCoordinates = () => {
    if (displayLogs.length === 0) return "";
    return displayLogs.map((log, index) => {
      const x = paddingX + (index / (displayLogs.length - 1 || 1)) * (chartWidth - paddingX * 2);
      const y = chartHeight - paddingY - (log.calculatedFootprint.total / maxVal) * (chartHeight - paddingY * 2);
      return `${x},${y}`;
    }).join(" ");
  };

  const coordinates = getCoordinates();

  return (
    <div id="dashboard-view" className="space-y-8">
      {/* Welcome Banner with Carbon Counter Dial */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl md:px-12 md:py-12">
        <div className="absolute inset-x-0 bottom-0 top-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle, #059669 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> Environmental Accountability
            </span>
            <h1 className="font-sans text-3xl md:text-4xl font-extrabold tracking-tight">
              Visualize & Reduce Your <br className="hidden sm:inline" /> Environmental Footprint
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed max-w-md">
              Check key historical metrics, submit daily logs, and coordinate with Gemini powered GreenCoach AI to reach carbon neutral metrics.
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button 
                onClick={() => setShowLogForm(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-400 transition-all duration-200"
              >
                <Plus className="h-4 w-4" /> Log Daily Activity
              </button>
              <button 
                onClick={onRefreshEvaluation}
                disabled={isEvaluatingConfig}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/20 transition-all duration-200 disabled:opacity-50"
              >
                {isEvaluatingConfig ? "Analyzing Profile..." : "Evaluate via Gemini AI"}
              </button>
            </div>
          </div>

          {/* Large Analog Footprint Dial */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-800/60 border border-slate-700/50 backdrop-blur-sm min-w-[220px]">
            <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">Latest Clean-Daily avg</span>
            <span className="mt-2 text-5xl font-mono font-extrabold text-emerald-400">
              {averageShares.total}
            </span>
            <span className="text-xs text-slate-400 font-medium">kg CO2e per day</span>
            <div className="mt-4 flex flex-col gap-1.5 w-full border-t border-slate-700/60 pt-3 text-[11px] text-slate-300">
              <div className="flex justify-between items-center">
                <span>Your Average vs Global Ref (16.0kg):</span>
                <span className={`font-mono font-bold ${averageShares.total < 16 ? "text-emerald-400" : "text-amber-400"}`}>
                  {averageShares.total < 16 ? `${Math.round((1 - averageShares.total/16)*100)}% lower` : "Above Average"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sustainability Evaluation Insights Box */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-slate-50 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-sans text-sm font-bold text-slate-800">Gemini Sustainability Evaluation</h2>
              <p className="text-[11px] text-slate-400">Personalized climate impact review</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-1.5 px-3 rounded-xl bg-teal-50 border border-teal-100">
            <span className="text-emerald-800 font-bold font-mono text-sm">{evaluationScore} points</span>
            <span className="text-[10px] text-slate-400">AI Score</span>
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed font-sans italic">
          "{evaluationSummary}"
        </p>
      </div>

      {/* Core Real-Time Analytics & Graph Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SVG Chart Trends */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-sans text-base font-bold text-slate-800">Carbon Trend over Time</h2>
              <p className="text-xs text-slate-400">Real-time footprint logs compiled sequentially (kg CO2e)</p>
            </div>
            {/* Range Toggle */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              <button 
                onClick={() => setRange('7days')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${range === '7days' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                7 Entries
              </button>
              <button 
                onClick={() => setRange('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${range === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                All Selected
              </button>
            </div>
          </div>

          {logs.length < 2 ? (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-100 rounded-xl">
              <AlertCircle className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs text-slate-500 font-medium">Log at least 2 entries to compute trends.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-full overflow-x-auto">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto text-emerald-500">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="#f1f5f9" strokeWidth="1" />
                  <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="#f1f5f9" strokeWidth="1" />
                  <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="#e2e8f0" strokeWidth="1.5" />
                  
                  {/* Area Under Curve */}
                  <path
                    d={`M ${paddingX},${chartHeight - paddingY} L ${coordinates} L ${chartWidth - paddingX},${chartHeight - paddingY} Z`}
                    fill="url(#chartGradient)"
                  />

                  {/* Trend Line */}
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={coordinates}
                  />

                  {/* Interactive Nodes */}
                  {displayLogs.map((log, idx) => {
                    const x = paddingX + (idx / (displayLogs.length - 1 || 1)) * (chartWidth - paddingX * 2);
                    const y = chartHeight - paddingY - (log.calculatedFootprint.total / maxVal) * (chartHeight - paddingY * 2);
                    return (
                      <g key={log.id} className="group cursor-pointer">
                        <circle
                          cx={x}
                          cy={y}
                          r="5.5"
                          fill="#ffffff"
                          stroke="#059669"
                          strokeWidth="3"
                        />
                        <rect 
                          x={x - 30} 
                          y={y - 32} 
                          width="60" 
                          height="20" 
                          rx="4" 
                          fill="#1e293b" 
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
                        />
                        <text 
                          x={x} 
                          y={y - 18} 
                          fill="#ffffff" 
                          fontSize="9" 
                          fontFamily="monospace" 
                          textAnchor="middle" 
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none font-bold"
                        >
                          {log.calculatedFootprint.total.toFixed(1)}kg
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="flex justify-between px-10 text-[10px] font-mono text-slate-400">
                <span>Start Point</span>
                <span>Seq Trend</span>
                <span>Active Today</span>
              </div>
            </div>
          )}
        </div>

        {/* Categories Distribution */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6">
          <div>
            <h2 className="font-sans text-base font-bold text-slate-800">Footprint Shares</h2>
            <p className="text-xs text-slate-400">Contribution per climate theme</p>
          </div>

          <div className="space-y-4 pt-1">
            {/* Transport */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 font-medium"><Car className="h-4 w-4 text-emerald-500" /> Transport</span>
                <span className="font-mono font-bold text-slate-800">{averageShares.transport} kg CO2e</span>
              </div>
              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (averageShares.transport / (averageShares.total || 1)) * 100)}%` }} />
              </div>
            </div>

            {/* Energy */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 font-medium"><Lightbulb className="h-4 w-4 text-amber-500" /> Utility Energy</span>
                <span className="font-mono font-bold text-slate-800">{averageShares.energy} kg CO2e</span>
              </div>
              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (averageShares.energy / (averageShares.total || 1)) * 100)}%` }} />
              </div>
            </div>

            {/* Food */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 font-medium"><Utensils className="h-4 w-4 text-blue-500" /> Dietary Footprint</span>
                <span className="font-mono font-bold text-slate-800">{averageShares.food} kg CO2e</span>
              </div>
              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (averageShares.food / (averageShares.total || 1)) * 100)}%` }} />
              </div>
            </div>

            {/* Waste */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 font-medium"><Trash2 className="h-4 w-4 text-purple-500" /> Waste & Trash</span>
                <span className="font-mono font-bold text-slate-800">{averageShares.waste} kg CO2e</span>
              </div>
              <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (averageShares.waste / (averageShares.total || 1)) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sustainable Habit Curations (Fact-Cards Grid) */}
      <div className="space-y-4">
        <div>
          <h2 className="font-sans text-base font-bold text-slate-800">Learn Sustainability Realities</h2>
          <p className="text-xs text-slate-400">Science statistics behind daily footprint calculations</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ecoFacts.map((fact, index) => {
            const Icon = fact.icon;
            return (
              <div key={index} className="flex flex-col p-4 rounded-2xl border border-slate-100 bg-white space-y-2.5 shadow-sm">
                <div className={`p-2 rounded-lg w-fit ${fact.bg} ${fact.text}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="font-sans text-xs font-bold text-slate-800">{fact.title}</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">{fact.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Slideup Bottom Sheet Form Modal */}
      {showLogForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]">
            
            {/* Form Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div>
                <h3 className="font-sans text-base font-extrabold text-slate-800">Log Eco-Activity Choices</h3>
                <p className="text-xs text-slate-500">Calculate footprint from today's active metrics</p>
              </div>
              <button 
                onClick={() => setShowLogForm(false)}
                className="text-slate-400 hover:text-slate-800 text-sm font-semibold p-1 px-3 bg-white border border-slate-100 rounded-xl"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" /> {successMsg}
                </div>
              )}

              {/* Grid content split by Categories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. TRANSPORT ATTR */}
                <div className="p-4 rounded-2xl border border-slate-100 space-y-3">
                  <label className="flex items-center gap-2 font-sans text-xs font-bold text-emerald-800">
                    <Car className="h-4 w-4" /> Transport Category
                  </label>
                  
                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Car Commuted Distance (miles)</span>
                    <input 
                      type="number" 
                      min="0"
                      value={carMiles}
                      onChange={(e) => setCarMiles(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Vehicle Fuel/Propulsion Type</span>
                    <select
                      value={fuelType}
                      onChange={(e) => setFuelType(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="gasoline">Gasoline / Standard IC</option>
                      <option value="diesel">Diesel Commuter</option>
                      <option value="hybrid">Efficient Hybrid</option>
                      <option value="electric">Electric Vehicle (EV)</option>
                      <option value="none">No driving</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Public Transit (Bus / Subway miles)</span>
                    <input 
                      type="number" 
                      min="0"
                      value={publicTransitMiles}
                      onChange={(e) => setPublicTransitMiles(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Active Commute (Walk/Cycle miles)</span>
                    <input 
                      type="number" 
                      min="0"
                      value={activeMiles}
                      onChange={(e) => setActiveMiles(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* 2. UTILITY ENERGY */}
                <div className="p-4 rounded-2xl border border-slate-100 space-y-3">
                  <label className="flex items-center gap-2 font-sans text-xs font-bold text-amber-800">
                    <Lightbulb className="h-4 w-4" /> Heating & Utility Power
                  </label>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Electric usage allocation (kWh)</span>
                    <input 
                      type="number" 
                      min="0"
                      value={electricityKwh}
                      onChange={(e) => setElectricityKwh(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Renewables Clean Mix share (%)</span>
                    <input 
                      type="range" 
                      min="0"
                      max="100"
                      value={greenPercentage}
                      onChange={(e) => setGreenPercentage(parseInt(e.target.value) || 0)}
                      className="w-full accent-emerald-600"
                    />
                    <span className="block text-[9px] text-slate-400 text-right font-mono">{greenPercentage}% Clean Solar/Wind</span>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Space HVAC Heating fuel</span>
                    <select
                      value={heatingType}
                      onChange={(e) => setHeatingType(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs outline-none"
                    >
                      <option value="heatpump">Electric Heat Pump (Highly Clean)</option>
                      <option value="gas">Natural Gas Furnace</option>
                      <option value="oil">Fuel Oil/Boiler</option>
                      <option value="electric">Standard Electric Furnace</option>
                      <option value="none">No Space Heating today</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Heating run duration (hours)</span>
                    <input 
                      type="number" 
                      min="0"
                      value={heatingHours}
                      onChange={(e) => setHeatingHours(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* 3. DIET FOODS */}
                <div className="p-4 rounded-2xl border border-slate-100 space-y-3">
                  <label className="flex items-center gap-2 font-sans text-xs font-bold text-blue-800">
                    <Utensils className="h-4 w-4" /> Dietary Choices
                  </label>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Diet profile classification</span>
                    <select
                      value={dietType}
                      onChange={(e) => setDietType(e.target.value as any)}
                      className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs outline-none"
                    >
                      <option value="heavy-meat">Heavy Red Meat Consumer</option>
                      <option value="average-meat">Average Omni Diet</option>
                      <option value="seafood">Pescatarian (Pesce only)</option>
                      <option value="vegetarian">Vegetarian (Dairy, Eggs, Plant)</option>
                      <option value="vegan">Strict Herbivore/Vegan (Lowest GHG)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Food scraps/Waste thrown out (%)</span>
                    <input 
                      type="number" 
                      min="0"
                      max="100"
                      value={wastePercentage}
                      onChange={(e) => setWastePercentage(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Local/Seasonal grocery portion (%)</span>
                    <input 
                      type="number" 
                      min="0"
                      max="100"
                      value={localFoodPercentage}
                      onChange={(e) => setLocalFoodPercentage(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* 4. SOLID WASTE */}
                <div className="p-4 rounded-2xl border border-slate-100 space-y-3">
                  <label className="flex items-center gap-2 font-sans text-xs font-bold text-purple-800">
                    <Trash2 className="h-4 w-4" /> Solid Waste & Trash
                  </label>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Bags of solid garbage disposed</span>
                    <input 
                      type="number" 
                      min="0"
                      value={trashBags}
                      onChange={(e) => setTrashBags(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] text-slate-400 font-medium">Recycled & Composted ratio (%)</span>
                    <input 
                      type="range" 
                      min="0"
                      max="100"
                      value={recycledPercentage}
                      onChange={(e) => setRecycledPercentage(parseInt(e.target.value) || 0)}
                      className="w-full accent-purple-600"
                    />
                    <span className="block text-[9px] text-slate-400 text-right font-mono">{recycledPercentage}% Sorted Materials</span>
                  </div>
                </div>

              </div>

              {/* Instant Calculations Footprint Box and Submit button */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <span className="text-[10px] text-slate-500 font-bold uppercase font-sans">Calculated Live CO2e Impact</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5 justify-center sm:justify-start">
                    <span className="text-2xl font-mono font-extrabold text-emerald-800">{computedLiveTotal}</span>
                    <span className="text-xs text-emerald-600 font-semibold font-sans">kg CO2e today</span>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    (Transport: {computedLive.transport}kg | Energy: {computedLive.energy}kg | Food: {computedLive.food}kg | Waste: {computedLive.waste}kg)
                  </span>
                </div>

                <button 
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold text-xs text-center border hover:bg-slate-800 transition-colors"
                >
                  Save Entry & Earn Points
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
