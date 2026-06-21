export interface CarbonLog {
  id: string;
  date: string; // ISO date YYYY-MM-DD
  categories: {
    transport: {
      carMiles: number;
      fuelType: 'gasoline' | 'diesel' | 'hybrid' | 'electric' | 'none';
      publicTransitMiles: number;
      activeMiles: number; // walking, biking, etc.
    };
    energy: {
      electricityKwh: number;
      greenPercentage: number; // 0 to 100
      heatingType: 'heatpump' | 'gas' | 'oil' | 'electric' | 'none';
      heatingHours: number;
    };
    food: {
      dietType: 'heavy-meat' | 'average-meat' | 'seafood' | 'vegetarian' | 'vegan';
      wastePercentage: number; // percentage of food thrown away
      localFoodPercentage: number; // local/seasonal produce
    };
    waste: {
      trashBags: number;
      recycledPercentage: number; // 0 to 100
    };
  };
  calculatedFootprint: {
    transport: number; // kg CO2e
    energy: number;   // kg CO2e
    food: number;     // kg CO2e
    waste: number;    // kg CO2e
    total: number;    // kg CO2e
  };
}

export interface SustainableHabit {
  id: string;
  title: string;
  description: string;
  category: 'transport' | 'energy' | 'food' | 'waste';
  impactLevel: 'low' | 'medium' | 'high';
  reductionKg: number; // daily footprint reduction estimate
  frequency: 'daily' | 'weekly';
  streak: number;
  lastLogged: string | null; // ISO Date YYYY-MM-DD
  committed: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'transport' | 'energy' | 'food' | 'waste';
  durationDays: number;
  targetReductionKg: number;
  participantsCount: number;
  joined: boolean;
  startDate: string | null; // ISO Date
  completed: boolean;
  history: { date: string; value: number }[]; // daily log of active participation
}

export interface AIInsight {
  id: string;
  date: string;
  score: number; // Overall sustainability score (0-100)
  summary: string;
  highImpactArea: 'transport' | 'energy' | 'food' | 'waste' | 'none';
  quickWins: string[];
  longTermTips: string[];
  nextSteps: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: string;
}
