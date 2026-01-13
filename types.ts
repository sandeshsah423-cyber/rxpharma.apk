
export interface SideEffectFrequency {
  effect: string;
  percentage: number;
}

export interface ProgressionStage {
  stage: string;
  duration: string;
  description: string;
}

export interface MedicineData {
  genericName: string;
  drugClass: string;
  brandNames?: string[];
  description: string;
  chemicalStructureDescription?: string;
  chemicalStructureUrl?: string;
  uses: string[];
  dosageForms: string[];
  dosageInstructions: string;
  sideEffectFrequencies: SideEffectFrequency[];
  dosage: {
    pediatric: string;
    adult: string;
    elderly: string;
  };
  routeOfAdministration: string;
  sideEffects: string[];
  adverseEffects: string[];
  contraindications: string[];
}

export interface DosageFormDetail {
  form: string;
  typicalStrengths: string[];
  administrationNotes: string;
  storageRequirements: string;
}

export interface DiseaseData {
  name: string;
  imageDescription: string;
  imageUrl?: string;
  causativeAgent: string;
  causativeType: 'Viral' | 'Bacterial' | 'Fungal' | 'Parasitic' | 'Other';
  incubationPeriod: string;
  modeOfTransmission: 'Airborne' | 'Waterborne' | 'Vector-borne' | 'Direct Contact' | 'Fecal-oral' | 'Other';
  progressionStages: ProgressionStage[];
  signsAndSymptoms: string[];
  commonDrugsUsed: string[];
  prevention: string[];
}

export interface SearchResult {
  name: string;
  subtitle: string;
}

export interface InteractionDetail {
  severity: 'High' | 'Moderate' | 'Low';
  type: string;
  drugs: string[];
  description: string;
  mechanism: string;
  recommendation: string;
}

export interface InteractionReport {
  overallRisk: 'Safe' | 'Caution' | 'High Risk';
  interactions: InteractionDetail[];
  summary: string;
}

export interface HistoryItem {
  id: string;
  type: 'medicine' | 'disease';
  name: string;
  timestamp: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface LicenseQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
}

export type ViewState = 
  | 'landing' 
  | 'login' 
  | 'login-2fa' 
  | 'signup' 
  | 'dashboard' 
  | 'medicine' 
  | 'disease' 
  | 'interactions' 
  | 'history' 
  | 'chat' 
  | 'license-prep' 
  | 'about';
