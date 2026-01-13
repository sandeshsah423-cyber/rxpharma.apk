
import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Menu, User, Pill, Activity, BookOpen, LogOut, ChevronRight,
  ShieldCheck, Stethoscope, X, Check, Loader2, FlaskConical, ShieldPlus,
  ZoomIn, ZoomOut, Layers, Thermometer, Bug, Wind, UserRound, AlertCircle,
  MessageSquare, Send, Bot, Smartphone, Globe, ArrowRight, GraduationCap,
  AlertTriangle, Microscope, RefreshCw, List as ListIcon, BadgeCheck,
  Heart, Users, Shield, Coffee, AlertOctagon, ArrowDownCircle, Plus,
  Trash2, Info, Apple, WifiOff, History as HistoryIcon, Clock, Filter,
  Calendar, LayoutGrid, Droplet, Brain, Heart as HeartIcon, Dna,
  Syringe, Microscope as MicroIcon, Trophy, Target, Lock, SmartphoneNfc,
  Sparkles, Cpu, Zap as PowerIcon, HelpCircle, Download, Star, Code, Terminal,
  Link as LinkIcon, Info as InfoIcon, Box, ListChecks, BarChart3, TrendingUp,
  Eye, EyeOff, Mail, KeyRound, ShieldAlert
} from 'lucide-react';
import { ViewState, MedicineData, DiseaseData, ChatMessage, LicenseQuestion, InteractionReport, HistoryItem, SearchResult, DosageFormDetail, SideEffectFrequency, ProgressionStage } from './types';
import { 
  fetchMedicineInfo, fetchDiseaseInfo, fetchLicenseQuestions, 
  sendClinicalChatMessage, fetchDrugList, fetchDiseaseList, analyzeInteractions,
  fetchInteractionList, fetchDosageFormDetails
} from './services/geminiService';

// --- Constants & Data ---
const PHARMACY_SUBJECTS = [
  { name: 'Pharmacology', desc: 'Pharmacokinetics, Pharmacodynamics, and MOA.' },
  { name: 'Pharmaceutics', desc: 'Formulations, Posology, and Manufacturing.' },
  { name: 'Pharmaceutical Chemistry', desc: 'SAR Analysis, QC, and Synthesis.' },
  { name: 'Pharmacognosy', desc: 'Alkaloids, Glycosides, and Plant Sources.' },
  { name: 'Forensic Pharmacy', desc: 'Drug Act 2035 & NPC Professional Ethics.' },
  { name: 'Hospital Pharmacy', desc: 'Inventory, Formularies, and Dispensing.' }
];

const DRUG_CLASSES = [
  { id: 'All', label: 'All Classes', icon: Pill, color: 'emerald' },
  { id: 'Antibiotics', label: 'Antibiotics', icon: Microscope, color: 'blue' },
  { id: 'Analgesics', label: 'Analgesics', icon: Droplet, color: 'rose' },
  { id: 'Cardiovascular', label: 'Heart', icon: HeartIcon, color: 'red' },
  { id: 'Antidiabetic', label: 'Diabetes', icon: Syringe, color: 'amber' },
  { id: 'CNS Drugs', label: 'CNS', icon: Brain, color: 'purple' }
];

const DISEASE_TYPES = [
  { id: 'All', label: 'All Types', icon: Activity, color: 'emerald' },
  { id: 'Viral', label: 'Viral', icon: Globe, color: 'purple' },
  { id: 'Bacterial', label: 'Bacterial', icon: Bug, color: 'rose' },
  { id: 'Fungal', label: 'Fungal', icon: MicroIcon, color: 'amber' },
  { id: 'Parasitic', label: 'Parasitic', icon: UserRound, color: 'orange' }
];

const INTERACTION_CATEGORIES = [
  { id: 'All', label: 'Common', icon: AlertOctagon, color: 'emerald' },
  { id: 'Emergency', label: 'Emergency', icon: PowerIcon as any, color: 'red' },
  { id: 'NSAIDs', label: 'NSAID Risks', icon: Droplet, color: 'rose' },
  { id: 'Antibiotics', label: 'Antibiotics', icon: Microscope, color: 'blue' },
  { id: 'Cardiovascular', label: 'Cardio', icon: HeartIcon, color: 'purple' },
  { id: 'Antidiabetics', label: 'Diabetes', icon: Syringe, color: 'amber' }
];

const MASTER_ADMIN_EMAIL = "sandeshsah812@gmail.com";
const MASTER_ADMIN_PASS = "Sand@#123";
const CREATOR_NAME = "Sandesh Sah";
const CREATOR_LICENSE = "NPC #7359";

// --- Specialized components for visualization ---

const SideEffectVisualization: React.FC<{ data: SideEffectFrequency[] }> = ({ data }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
      <BarChart3 size={16} className="text-emerald-500" /> Statistical Incidence Node
    </div>
    <div className="space-y-4">
      {data.map((item, i) => (
        <div key={i} className="space-y-2">
          <div className="flex justify-between text-[11px] font-black uppercase tracking-tight">
            <span className="text-slate-300">{item.effect}</span>
            <span className="text-emerald-400">{item.percentage}%</span>
          </div>
          <div className="h-3 w-full bg-slate-950 rounded-full border border-slate-800 overflow-hidden shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-1000"
              style={{ width: `${item.percentage}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ProgressionTimeline: React.FC<{ stages: ProgressionStage[] }> = ({ stages }) => (
  <div className="space-y-8">
    <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
      <TrendingUp size={16} className="text-purple-500" /> Clinical Progression Timeline
    </div>
    <div className="relative pl-8 space-y-12">
      <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-slate-800 border-l border-dashed border-slate-700"></div>
      {stages.map((s, i) => (
        <div key={i} className="relative group">
          <div className="absolute -left-[29px] top-1.5 w-6 h-6 rounded-full bg-slate-900 border-2 border-purple-500 shadow-lg shadow-purple-500/20 z-10 group-hover:scale-125 transition-transform duration-300"></div>
          <div className="bg-slate-950 border border-slate-800 rounded-[2rem] p-8 shadow-inner hover:border-purple-500/30 transition-all group-hover:-translate-y-1">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-black text-white uppercase tracking-tighter">{s.stage}</h4>
              <span className="text-[10px] font-black text-purple-400 uppercase bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">{s.duration}</span>
            </div>
            <p className="text-slate-400 text-sm font-medium leading-relaxed italic">"{s.description}"</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// --- Core Components ---

const FilterChip: React.FC<{ 
  item: any, 
  isActive: boolean, 
  onClick: () => void 
}> = ({ item, isActive, onClick }) => {
  const Icon = item.icon;
  const colors: Record<string, string> = {
    emerald: 'emerald',
    blue: 'blue',
    rose: 'rose',
    red: 'red',
    amber: 'amber',
    purple: 'purple',
    orange: 'orange'
  };
  const baseColor = colors[item.color] || 'emerald';

  return (
    <button
      onClick={onClick}
      className={`shrink-0 flex items-center gap-3 px-6 py-3.5 rounded-2xl border-2 transition-all duration-300 text-[11px] font-black uppercase tracking-widest active:scale-95 ${
        isActive 
          ? `bg-${baseColor}-500 border-${baseColor}-400 text-white shadow-lg shadow-${baseColor}-500/30` 
          : `bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700 hover:text-white`
      }`}
    >
      <Icon size={16} className={isActive ? 'text-white' : `text-${baseColor}-500`} />
      {item.label}
    </button>
  );
};

const ZoomableChemicalViewer: React.FC<{ url: string, name: string }> = ({ url, name }) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.5, 1));
  const handleReset = () => { setScale(1); setOffset({ x: 0, y: 0 }); };

  return (
    <div className="relative w-full h-full bg-white rounded-[2.5rem] border border-slate-700 overflow-hidden shadow-2xl group transition-all duration-500">
      <div 
        className={`w-full h-full flex items-center justify-center ${scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
        onMouseDown={(e) => { if (scale <= 1) return; setIsDragging(true); setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y }); }}
        onMouseMove={(e) => { if (!isDragging) return; setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); }}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        <img 
          src={url} 
          alt={name}
          className="max-w-full max-h-full object-contain p-10 select-none transition-transform duration-200"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`, pointerEvents: 'none' }}
        />
      </div>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/90 backdrop-blur-xl p-2.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-all border border-white/10 shadow-2xl">
        <button onClick={handleZoomOut} className="p-2 text-slate-400 hover:text-white"><ZoomOut size={18} /></button>
        <button onClick={handleReset} className="px-3 text-[10px] font-black text-slate-400 hover:text-emerald-400 uppercase tracking-widest">{Math.round(scale * 100)}%</button>
        <button onClick={handleZoomIn} className="p-2 text-slate-400 hover:text-white"><ZoomIn size={18} /></button>
      </div>
    </div>
  );
};

const MedicineCard: React.FC<{ data: MedicineData }> = ({ data }) => {
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [formDetail, setFormDetail] = useState<DosageFormDetail | null>(null);
  const [isFormLoading, setIsFormLoading] = useState(false);

  const handleFormClick = async (form: string) => {
    setSelectedForm(form);
    setIsFormLoading(true);
    try {
      const detail = await fetchDosageFormDetails(data.genericName, form);
      setFormDetail(detail);
    } catch (err) {
      console.error("Failed to fetch form details");
    } finally {
      setIsFormLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-700 relative">
      {/* Dosage Form Detail Modal */}
      {selectedForm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[3rem] p-10 lg:p-14 shadow-4xl relative overflow-hidden">
            <button 
              onClick={() => { setSelectedForm(null); setFormDetail(null); }} 
              className="absolute top-8 right-8 p-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full transition-all"
            >
              <X size={24} />
            </button>
            
            {isFormLoading ? (
              <div className="py-20 flex flex-col items-center gap-6">
                <Loader2 className="animate-spin text-emerald-500" size={60} />
                <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-xs">Analyzing Form Profile...</p>
              </div>
            ) : formDetail && (
              <div className="space-y-10 animate-in slide-in-from-bottom-5">
                <div className="flex items-center gap-6">
                  <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-3xl"><Box size={40} /></div>
                  <div>
                    <h3 className="text-4xl font-black text-white uppercase tracking-tighter">{selectedForm}</h3>
                    <p className="text-[11px] text-emerald-500 font-black uppercase tracking-[0.3em]">{data.genericName} Specifics</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-3"><ListChecks size={14} className="text-emerald-500"/> Standard Strengths</h4>
                    <div className="flex flex-wrap gap-3">
                      {formDetail.typicalStrengths.map((s, i) => (
                        <span key={i} className="px-5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white font-black text-xs shadow-inner uppercase tracking-tight">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="p-8 bg-slate-950 border border-slate-800 rounded-[2.5rem] shadow-inner space-y-3">
                    <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Administration Node</h4>
                    <p className="text-slate-300 text-sm font-medium leading-relaxed">{formDetail.administrationNotes}</p>
                  </div>

                  <div className="p-8 bg-slate-950 border border-slate-800 rounded-[2.5rem] shadow-inner space-y-3">
                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Logistics & Storage</h4>
                    <p className="text-slate-300 text-sm font-medium leading-relaxed">{formDetail.storageRequirements}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] shadow-4xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5"><FlaskConical size={140} /></div>
            <h3 className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.4em] mb-6">Chemical Profile</h3>
            <h2 className="text-5xl font-black text-white uppercase tracking-tighter mb-3">{data.genericName}</h2>
            <p className="text-slate-400 font-black text-sm uppercase mb-8 flex items-center gap-3">
              <Layers size={16} className="text-emerald-500" /> {data.drugClass}
            </p>
            <p className="text-slate-300 text-base leading-relaxed mb-10 font-medium">{data.description}</p>
            
            <div className="space-y-6 border-t border-slate-800 pt-8 mt-4">
              <SideEffectVisualization data={data.sideEffectFrequencies} />
            </div>

            <div className="space-y-6 mt-10">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Therapeutic Indications</h4>
              <div className="flex flex-wrap gap-3">
                {data.uses.map((u, i) => (
                  <span key={i} className="px-5 py-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl text-[11px] font-black uppercase">{u}</span>
                ))}
              </div>
            </div>

            <div className="mt-10 space-y-5">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-3">
                Available Dosage Forms <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded text-[8px] tracking-normal">Interactive Node</span>
              </h4>
              <div className="flex flex-wrap gap-3">
                {data.dosageForms.map((f, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleFormClick(f)}
                    className="group px-5 py-3 bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-2xl text-[11px] font-black text-slate-300 hover:text-white uppercase tracking-wider transition-all active:scale-95 flex items-center gap-3 shadow-inner"
                  >
                    {f}
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-emerald-500" />
                  </button>
                ))}
              </div>
            </div>
            {data.dosageInstructions && (
              <div className="mt-8 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-[2.5rem] space-y-4">
                <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                  <InfoIcon size={14}/> Clinical Administration Instructions
                </h4>
                <p className="text-slate-300 text-sm font-medium leading-relaxed italic">"{data.dosageInstructions}"</p>
              </div>
            )}
          </div>
          <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] shadow-4xl space-y-8">
             <h3 className="text-[11px] font-black text-blue-500 uppercase tracking-[0.4em]">Administration Matrix</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {Object.entries(data.dosage).map(([k, v], i) => (
                  <div key={i} className="bg-slate-950 p-6 rounded-3xl border border-slate-800 hover:border-blue-500/30 transition-all shadow-inner">
                    <p className="text-[9px] text-slate-500 font-black uppercase mb-2 tracking-widest">{k}</p>
                    <p className="text-white text-xs font-black leading-tight">{v}</p>
                  </div>
                ))}
             </div>
             <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-3xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <PowerIcon size={20} className="text-blue-500" />
                  <span className="text-[11px] font-black text-blue-500 uppercase tracking-widest">Protocol Route</span>
                </div>
                <p className="text-white text-sm font-black uppercase">{data.routeOfAdministration}</p>
             </div>
          </div>
        </div>
        <div className="space-y-8">
          {data.chemicalStructureUrl && (
            <div className="h-[450px] hover:scale-[1.01] transition-transform duration-700">
              <ZoomableChemicalViewer url={data.chemicalStructureUrl} name={data.genericName} />
            </div>
          )}
          <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] shadow-4xl space-y-8">
             <h3 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.4em]">Safety Evaluation</h3>
             <div className="space-y-6">
                <div className="bg-rose-500/5 p-6 rounded-3xl border border-rose-500/10">
                   <p className="text-[10px] text-rose-500 font-black uppercase mb-4 flex items-center gap-3"><AlertTriangle size={16}/> Adverse Reactions</p>
                   <div className="flex flex-wrap gap-3">
                      {data.adverseEffects.map((e, i) => <span key={i} className="px-4 py-2 bg-slate-950 rounded-xl text-[11px] text-slate-300 font-bold border border-slate-800">{e}</span>)}
                   </div>
                </div>
                <div className="bg-amber-500/5 p-6 rounded-3xl border border-amber-500/10">
                   <p className="text-[10px] text-amber-500 font-black uppercase mb-4 flex items-center gap-3"><Lock size={16}/> Critical Contraindications</p>
                   <div className="flex flex-wrap gap-3">
                      {data.contraindications.map((e, i) => <span key={i} className="px-4 py-2 bg-slate-950 rounded-xl text-[11px] text-slate-300 font-bold border border-slate-800">{e}</span>)}
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DiseaseCard: React.FC<{ data: DiseaseData }> = ({ data }) => (
  <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-700">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] shadow-4xl">
          <h3 className="text-[11px] font-black text-purple-500 uppercase tracking-[0.4em] mb-6">Pathology Node</h3>
          <h2 className="text-5xl font-black text-white uppercase tracking-tighter mb-4">{data.name}</h2>
          <div className="flex flex-wrap items-center gap-4 mb-10">
             <span className="px-5 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-full text-[11px] font-black uppercase tracking-[0.2em]">{data.causativeType}</span>
             <span className="text-slate-500 font-black text-xs uppercase tracking-widest opacity-60">ID: {data.causativeAgent}</span>
          </div>

          <div className="mb-10 p-8 bg-slate-950 border border-slate-800 rounded-[2.5rem]">
            <ProgressionTimeline stages={data.progressionStages} />
          </div>

          <div className="grid grid-cols-2 gap-6 mb-10">
             <div className="bg-slate-950 p-6 rounded-[2rem] border border-slate-800 flex flex-col gap-2 shadow-inner">
                <Wind size={20} className="text-purple-500 mb-2" />
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Transmission Vector</p>
                <p className="text-white text-sm font-black uppercase">{data.modeOfTransmission}</p>
             </div>
             <div className="bg-slate-950 p-6 rounded-[2rem] border border-slate-800 flex flex-col gap-2 shadow-inner">
                <Clock size={20} className="text-purple-500 mb-2" />
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Incubation Period</p>
                <p className="text-white text-sm font-black uppercase">{data.incubationPeriod}</p>
             </div>
          </div>
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Clinical Manifestations</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.signsAndSymptoms.map((s, i) => (
                <div key={i} className="flex items-center gap-4 p-5 bg-slate-950 border border-slate-800/50 rounded-3xl group hover:border-purple-500/40 transition-all shadow-inner">
                   <div className="w-2.5 h-2.5 rounded-full bg-purple-500/40 group-hover:scale-150 transition-transform"></div>
                   <span className="text-slate-300 text-xs font-bold leading-tight">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] shadow-4xl space-y-10">
           <h3 className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.4em]">Management Framework</h3>
           <div className="space-y-8">
              <div>
                 <p className="text-[10px] text-emerald-500 font-black uppercase mb-5 flex items-center gap-3"><Syringe size={18}/> Recommended Interventions</p>
                 <div className="flex flex-wrap gap-3">
                    {data.commonDrugsUsed.map((d, i) => <span key={i} className="px-5 py-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl text-[11px] font-black uppercase tracking-wide">{d}</span>)}
                 </div>
              </div>
              <div className="p-8 bg-blue-500/5 border border-blue-500/10 rounded-[2.5rem] shadow-inner">
                 <p className="text-[10px] text-blue-500 font-black uppercase mb-6 flex items-center gap-3"><Shield size={18}/> Prophylactic Strategy</p>
                 <ul className="text-[13px] text-slate-400 space-y-4">
                    {data.prevention.map((p, i) => <li key={i} className="flex items-start gap-4"><Check className="text-blue-500 shrink-0 mt-1" size={16}/> <span className="font-medium leading-relaxed">{p}</span></li>)}
                 </ul>
              </div>
           </div>
        </div>
      </div>
      <div className="space-y-8">
         {data.imageUrl && (
           <div className="bg-white rounded-[4rem] border border-slate-800 overflow-hidden shadow-4xl aspect-square hover:rotate-1 transition-transform duration-1000">
              <img src={data.imageUrl} alt={data.name} className="w-full h-full object-cover p-3" />
           </div>
         )}
         <div className="p-10 bg-slate-950/50 border border-slate-800 rounded-[3rem] shadow-inner">
            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Morphological Synthesis</h3>
            <p className="text-slate-400 text-sm italic leading-relaxed font-medium">"{data.imageDescription}"</p>
         </div>
      </div>
    </div>
  </div>
);

// --- Main Application Node ---

export default function App() {
  const [view, setView] = useState<ViewState>('landing'); 
  const [user, setUser] = useState<{name: string, licenseId?: string, role?: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeResults, setActiveResults] = useState<{med?: MedicineData, dis?: DiseaseData}>({});
  const [interactionItems, setInteractionItems] = useState<string[]>([]);
  const [interactionReport, setInteractionReport] = useState<InteractionReport | null>(null);
  const [browseList, setBrowseList] = useState<SearchResult[]>([]);
  const [recentViewed, setRecentViewed] = useState<HistoryItem[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [selectedDrugClass, setSelectedDrugClass] = useState('All');
  const [selectedCausativeType, setSelectedCausativeType] = useState('All');
  const [selectedInteractionCategory, setSelectedInteractionCategory] = useState('All');
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Authentication Context
  const [loginEmail, setLoginEmail] = useState(''); 
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState<'Public' | 'Student' | 'Professional'>('Public');
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Security & 2FA Mock
  const [pendingUser, setPendingUser] = useState<{name: string, licenseId?: string, role?: string} | null>(null);
  const [pending2FACode, setPending2FACode] = useState('');
  const [user2FAInput, setUser2FAInput] = useState('');
  const [show2FANotification, setShow2FANotification] = useState(false);

  // License Prep Matrix
  const [prepSubject, setPrepSubject] = useState<string | null>(null);
  const [prepQuestions, setPrepQuestions] = useState<LicenseQuestion[]>([]);
  const [userSelections, setUserSelections] = useState<Record<number, string>>({});
  const [score, setScore] = useState({ correct: 0, total: 0 });

  // AI Clinician Sessions
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); setDeferredPrompt(e); setShowInstallBanner(true); });

    const savedHistory = localStorage.getItem('rxpharma_view_history');
    if (savedHistory) setRecentViewed(JSON.parse(savedHistory));

    const handleClickOutside = (event: MouseEvent) => { if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) setShowSuggestions(false); };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Sync Browse Lists based on active filters
  useEffect(() => {
    if (view === 'medicine') fetchDrugList('common', selectedDrugClass !== 'All' ? selectedDrugClass : undefined).then(setBrowseList);
    else if (view === 'disease') fetchDiseaseList(selectedCausativeType !== 'All' ? selectedCausativeType : 'common').then(setBrowseList);
    else if (view === 'interactions') fetchInteractionList(selectedInteractionCategory).then(setBrowseList);
  }, [view, selectedDrugClass, selectedCausativeType, selectedInteractionCategory]);

  const handleInstallClick = async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; setDeferredPrompt(null); setShowInstallBanner(false); };

  const updateHistory = (type: 'medicine' | 'disease', name: string) => {
    const newItem: HistoryItem = { id: `${type}_${name}_${Date.now()}`, type, name, timestamp: Date.now() };
    setRecentViewed(prev => {
      const filtered = prev.filter(item => item.name !== name || item.type !== type);
      const updated = [newItem, ...filtered].slice(0, 50);
      localStorage.setItem('rxpharma_view_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleQueryChange = async (val: string, type: 'medicine' | 'disease' | 'interaction') => {
    setSearchQuery(val);
    if (val.length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    try {
      let list: SearchResult[] = [];
      if (type === 'medicine' || type === 'interaction') list = await fetchDrugList(val);
      else if (type === 'disease') list = await fetchDiseaseList(val);
      setSuggestions(list.filter(item => item.name.toLowerCase().includes(val.toLowerCase())));
      setShowSuggestions(true);
    } catch (e) { console.error("Suggestions node timeout"); }
  };

  const handleSearch = async (type: 'medicine' | 'disease', overrideQuery?: string) => {
    const q = overrideQuery || searchQuery;
    if (!q.trim()) return;
    setIsLoading(true); setShowSuggestions(false);
    try {
      if (type === 'medicine') {
        const data = await fetchMedicineInfo(q);
        setActiveResults({ med: data });
        updateHistory('medicine', q);
      } else {
        const data = await fetchDiseaseInfo(q);
        setActiveResults({ dis: data });
        updateHistory('disease', q);
      }
      setView(type);
      setSearchQuery('');
    } catch (e) { setFormError("Clinical node link interrupted."); } finally { setIsLoading(false); }
  };

  const handleSignup = () => {
    setFormError(null);
    if (!signupEmail || !signupPassword || !signupName) return setFormError("Incomplete registration data.");
    const users = JSON.parse(localStorage.getItem('rxpharma_users') || '[]');
    if (users.find((u: any) => u.email === signupEmail)) return setFormError("Identity already exists.");
    const licenseId = signupRole === 'Professional' ? `NPC-${Math.floor(1000 + Math.random() * 9000)}` : undefined;
    users.push({ name: signupName, email: signupEmail, password: signupPassword, role: signupRole, licenseId });
    localStorage.setItem('rxpharma_users', JSON.stringify(users));
    setView('login');
  };

  const handleLogin = () => {
    setFormError(null);
    if (!loginEmail || !loginPassword) return setFormError("Credentials required.");
    
    // Master Admin Entry
    if (loginEmail === MASTER_ADMIN_EMAIL && loginPassword === MASTER_ADMIN_PASS) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setPending2FACode(code);
      setPendingUser({ name: CREATOR_NAME, role: "Systems Architect", licenseId: "NPC-7359" });
      setView('login-2fa');
      setShow2FANotification(true);
      return;
    }

    const users = JSON.parse(localStorage.getItem('rxpharma_users') || '[]');
    const found = users.find((u: any) => u.email === loginEmail && u.password === loginPassword);
    
    if (found) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setPending2FACode(code);
      setPendingUser({ name: found.name, role: found.role, licenseId: found.licenseId });
      setView('login-2fa');
      setShow2FANotification(true);
    } else setFormError("Authentication node mismatch.");
  };

  const handleVerify2FA = () => {
    if (user2FAInput === pending2FACode) { setUser(pendingUser); setView('dashboard'); setPendingUser(null); setPending2FACode(''); }
    else setFormError("Security handshake failed.");
  };

  const handleNavigate = (target: ViewState) => {
    if (target === 'chat' && (activeResults.med || activeResults.dis)) {
      const context = activeResults.med ? `MEDICINE PROFILE: ${activeResults.med.genericName}` : `PATHOLOGY PROFILE: ${activeResults.dis!.name}`;
      handleSendChatMessage(`System Briefing: Investigative context established for ${context}. Please elaborate on current pharmacological research findings.`);
    }
    setView(target);
    setFormError(null);
    if (target !== 'medicine' && target !== 'disease') setActiveResults({});
    if (target === 'interactions') {
      setInteractionReport(null);
      setInteractionItems([]);
    }
  };

  const handleSendChatMessage = async (override?: string) => {
    const msg = override || chatInput;
    if (!msg.trim() || isChatLoading) return;
    if (!override) setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: msg, timestamp: Date.now() }]);
    setIsChatLoading(true);
    try {
      const resp = await sendClinicalChatMessage(chatMessages, msg);
      setChatMessages(prev => [...prev, { role: 'model', text: resp, timestamp: Date.now() }]);
    } catch (e) { setChatMessages(prev => [...prev, { role: 'model', text: "AI Node Timeout. Check connectivity.", timestamp: Date.now() }]); }
    finally { setIsChatLoading(false); }
  };

  const handleAddInteractionItem = () => { if (searchQuery && !interactionItems.includes(searchQuery)) { setInteractionItems([...interactionItems, searchQuery]); setSearchQuery(''); setShowSuggestions(false); } };
  const handleRemoveInteractionItem = (item: string) => { setInteractionItems(prev => prev.filter(i => i !== item)); };
  
  const handleCheckInteractions = async (overrideItems?: string[]) => { 
    const items = overrideItems || interactionItems;
    if (items.length < 2) return; 
    setIsLoading(true); 
    try { 
      const report = await analyzeInteractions(items); 
      setInteractionReport(report); 
    } catch (e) { 
      setFormError("Interaction lab failure."); 
    } finally { 
      setIsLoading(false); 
    } 
  };

  const handleSelectExampleInteraction = (pairString: string) => {
    const drugs = pairString.split(' + ').map(d => d.trim());
    setInteractionItems(drugs);
    handleCheckInteractions(drugs);
  };

  const handlePrepSubjectSelect = async (subject: string, force: boolean = false) => { setPrepSubject(subject); setIsLoading(true); setUserSelections({}); setScore({ correct: 0, total: 0 }); try { const q = await fetchLicenseQuestions(subject, force); setPrepQuestions(q); } catch (e) { setFormError("Mock exam engine failure."); } finally { setIsLoading(false); } };
  const handleSelectOption = (idx: number, opt: string) => { if (userSelections[idx]) return; const correct = opt.startsWith(prepQuestions[idx].answer.charAt(0)); setUserSelections(prev => ({ ...prev, [idx]: opt })); setScore(prev => ({ correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 })); };

  const Logo = () => (
    <div className="flex items-center gap-4 cursor-pointer group" onClick={() => setView(user ? 'dashboard' : 'landing')}>
      <div className="p-3.5 bg-emerald-500 rounded-2xl shadow-2xl shadow-emerald-500/30 group-hover:rotate-12 transition-all duration-500">
        <Stethoscope className="text-white" size={32} />
      </div>
      <span className="text-3xl font-black tracking-tighter text-white">Rx<span className="text-emerald-500">Pharma</span></span>
    </div>
  );

  const SuggestionDropdown = ({ type }: { type: 'medicine' | 'disease' | 'interaction' }) => {
    if (!showSuggestions || suggestions.length === 0) return null;
    return (
      <div ref={suggestionRef} className="absolute top-full left-0 right-0 mt-3 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-4xl z-[100] overflow-hidden backdrop-blur-3xl">
        {suggestions.map((s, i) => (
          <button key={i} onClick={() => { if (type === 'interaction') { setSearchQuery(s.name); setShowSuggestions(false); } else handleSearch(type as any, s.name); }} className="w-full px-8 py-5 text-left text-white hover:bg-slate-800 border-b border-slate-800 last:border-0 transition-colors uppercase tracking-tight flex flex-col gap-1">
            <span className="text-sm font-black">{s.name}</span>
            <span className="text-[10px] text-slate-500 font-bold tracking-widest">{s.subtitle}</span>
          </button>
        ))}
      </div>
    );
  };

  // --- View Nodes ---

  if (view === 'landing') {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 overflow-y-auto">
        <div className="max-w-4xl text-center space-y-16">
          <div className="flex justify-center"><Logo /></div>
          <div className="space-y-8">
            <h1 className="text-7xl lg:text-9xl font-black text-white uppercase tracking-tighter leading-none">The <span className="text-emerald-500">Clinical</span> <br/> Mastermind</h1>
            <p className="text-slate-400 text-xl lg:text-3xl font-medium leading-relaxed max-w-3xl mx-auto">High-integrity workspace for clinical research, pathology monitoring, and NPC licensure mastery. Designed for the professionals of tomorrow.</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-12">
            <button onClick={() => setView('login')} className="w-full sm:w-auto px-20 py-7 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-[2.5rem] transition-all shadow-4xl shadow-emerald-500/40 uppercase tracking-[0.2em] text-xs active:scale-95">Verify Registry</button>
            <button onClick={() => setView('signup')} className="w-full sm:w-auto px-20 py-7 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-[2.5rem] border border-slate-800 transition-all uppercase tracking-[0.2em] text-xs">Request Identity</button>
          </div>
        </div>
        <div className="mt-28 flex items-center gap-20 opacity-20 grayscale hover:grayscale-0 transition-all duration-1000">
          <div className="flex items-center gap-4"><Cpu size={36}/> <span className="font-black uppercase tracking-[0.4em] text-[11px]">Gemini 3.5 Pro Hub</span></div>
          <div className="flex items-center gap-4"><Lock size={36}/> <span className="font-black uppercase tracking-[0.4em] text-[11px]">Secure Crypt-Node</span></div>
          <div className="flex items-center gap-4"><Smartphone size={36}/> <span className="font-black uppercase tracking-[0.4em] text-[11px]">PWA Standalone</span></div>
        </div>
        <div className="fixed bottom-10 text-center">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.8em] opacity-40">System Architect: {CREATOR_NAME}</p>
        </div>
      </div>
    );
  }

  if (['login', 'signup', 'login-2fa'].includes(view)) {
    return (
      <div className="h-screen bg-[#020617] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {show2FANotification && (
           <div className="fixed top-10 right-10 max-w-sm w-full bg-slate-900/40 backdrop-blur-2xl border border-emerald-500/50 p-8 rounded-[3.5rem] shadow-4xl z-[200] animate-in slide-in-from-right-10 border-l-[12px]">
              <div className="flex items-center gap-6">
                 <div className="p-5 bg-emerald-500/20 text-emerald-500 rounded-3xl shadow-inner"><SmartphoneNfc size={32} /></div>
                 <div>
                    <h5 className="text-[11px] font-black uppercase text-emerald-500 tracking-[0.3em] mb-2">Security Hub</h5>
                    <p className="text-white font-black text-sm">HANDSHAKE CODE: <span className="text-emerald-400 text-3xl font-black ml-2 tracking-widest">{pending2FACode}</span></p>
                 </div>
              </div>
           </div>
        )}

        <div className="w-full max-w-xl bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[4rem] p-12 lg:p-16 shadow-4xl relative z-10">
          <div className="mb-14 text-center">
            <div className="flex justify-center mb-10"><Logo /></div>
            <h2 className="text-white font-black text-2xl lg:text-3xl uppercase tracking-tighter">
              {view === 'login' ? 'Clinical Gateway' : view === 'signup' ? 'New Node Entry' : 'Encrypted Access'}
            </h2>
            <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.4em] mt-3">
              {view === 'login' ? 'Authenticate System Identity' : view === 'signup' ? 'Initialize Practitioner Profile' : 'Verify Secure Token'}
            </p>
          </div>

          {formError && (
            <div className="mb-8 p-6 bg-rose-500/10 border border-rose-500/20 rounded-[2rem] text-rose-500 text-[11px] font-black text-center uppercase tracking-widest flex items-center justify-center gap-4 animate-in zoom-in-95 duration-300">
              <ShieldAlert size={20} /> {formError}
            </div>
          )}
          
          {view === 'login' ? (
            <div className="space-y-6">
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors"><Mail size={20} /></div>
                <input 
                  type="email" 
                  placeholder="Identity Registry Email" 
                  value={loginEmail} 
                  onChange={(e) => setLoginEmail(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-6 pl-16 rounded-3xl text-white text-sm font-bold focus:border-emerald-500 outline-none transition-all shadow-inner placeholder:text-slate-700" 
                />
              </div>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors"><KeyRound size={20} /></div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Secure Access Key" 
                  value={loginPassword} 
                  onChange={(e) => setLoginPassword(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-6 pl-16 pr-16 rounded-3xl text-white text-sm font-bold focus:border-emerald-500 outline-none transition-all shadow-inner placeholder:text-slate-700" 
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <button 
                onClick={handleLogin} 
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-7 rounded-3xl uppercase tracking-[0.4em] text-xs shadow-4xl active:scale-95 transition-all group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                Authenticate Node
              </button>
              <div className="flex items-center justify-between px-6 pt-6">
                 <button onClick={() => setView('signup')} className="text-slate-500 text-[10px] font-black uppercase hover:text-emerald-400 tracking-widest flex items-center gap-2">
                    <Plus size={14} /> Request Access
                 </button>
                 <button onClick={() => setView('landing')} className="text-slate-500 text-[10px] font-black uppercase hover:text-white tracking-widest">
                    Portal Exit
                 </button>
              </div>
            </div>
          ) : view === 'signup' ? (
            <div className="space-y-6">
              <div className="flex bg-slate-950/50 p-1.5 rounded-3xl border border-white/5 mb-2 shadow-inner">
                {(['Public', 'Student', 'Professional'] as const).map(role => (
                  <button 
                    key={role} 
                    onClick={() => setSignupRole(role)} 
                    className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${signupRole === role ? 'bg-emerald-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors"><User size={20} /></div>
                <input 
                  type="text" 
                  placeholder="Full Clinical Designation" 
                  value={signupName} 
                  onChange={(e) => setSignupName(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-6 pl-16 rounded-3xl text-white text-sm font-bold outline-none focus:border-emerald-500 shadow-inner placeholder:text-slate-700" 
                />
              </div>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors"><Mail size={20} /></div>
                <input 
                  type="email" 
                  placeholder="Clinical Registry Email" 
                  value={signupEmail} 
                  onChange={(e) => setSignupEmail(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-6 pl-16 rounded-3xl text-white text-sm font-bold outline-none focus:border-emerald-500 shadow-inner placeholder:text-slate-700" 
                />
              </div>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors"><KeyRound size={20} /></div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Set Access Key" 
                  value={signupPassword} 
                  onChange={(e) => setSignupPassword(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-6 pl-16 pr-16 rounded-3xl text-white text-sm font-bold outline-none focus:border-emerald-500 shadow-inner placeholder:text-slate-700" 
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <button 
                onClick={handleSignup} 
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-7 rounded-3xl uppercase tracking-[0.4em] text-xs shadow-4xl active:scale-95 transition-all"
              >
                Initialize Registry
              </button>
              <button onClick={() => setView('login')} className="w-full text-slate-500 text-[10px] font-black uppercase pt-4 tracking-[0.4em] hover:text-white transition-colors">
                Back to Authentication
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="relative w-32 h-32 mx-auto">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping"></div>
                <div className="relative w-32 h-32 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center shadow-inner border border-emerald-500/30">
                  <Lock size={48} />
                </div>
              </div>
              <div className="space-y-6">
                <input 
                  type="text" 
                  placeholder="••••••" 
                  value={user2FAInput} 
                  maxLength={6} 
                  onChange={(e) => setUser2FAInput(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-white/5 p-8 rounded-[3rem] text-white text-6xl font-black text-center tracking-[0.8em] focus:border-emerald-500 outline-none shadow-inner" 
                />
                <p className="text-center text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Code dispatched to verified device</p>
                <button 
                  onClick={handleVerify2FA} 
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-7 rounded-3xl uppercase tracking-[0.4em] text-xs shadow-4xl active:scale-95 transition-all"
                >
                  Verify Handshake
                </button>
              </div>
            </div>
          )}
          
          <div className="mt-14 flex items-center justify-center gap-10 opacity-30">
            <div className="flex flex-col items-center gap-2">
              <Smartphone size={24} className="text-slate-400" />
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Trusted Node</span>
            </div>
            <div className="h-8 w-px bg-slate-800"></div>
            <div className="flex flex-col items-center gap-2">
              <ShieldCheck size={24} className="text-slate-400" />
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">256-bit Node</span>
            </div>
          </div>

          <div className="absolute bottom-8 left-0 right-0 text-center opacity-30">
             <p className="text-[9px] text-slate-600 uppercase font-black tracking-[0.6em] flex items-center justify-center gap-3">
               <Terminal size={12} /> Architect Node: {CREATOR_NAME}
             </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-950 flex overflow-hidden">
      {showInstallBanner && (
        <div className="fixed bottom-24 left-6 right-6 bg-slate-900 border-2 border-emerald-500/40 p-7 z-[100] flex items-center justify-between rounded-[3rem] shadow-4xl animate-in slide-in-from-bottom-10 backdrop-blur-3xl">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-emerald-500 rounded-3xl text-white shadow-2xl"><Download size={32} /></div>
            <div>
              <p className="text-white font-black text-sm uppercase tracking-tight">Offline Clinical Deployment</p>
              <p className="text-[11px] text-slate-500 uppercase tracking-[0.3em] font-black">Install standalone terminal</p>
            </div>
          </div>
          <div className="flex gap-6">
            <button onClick={() => setShowInstallBanner(false)} className="px-5 text-slate-500 text-[11px] font-black uppercase tracking-widest">Defer</button>
            <button onClick={handleInstallClick} className="px-8 py-4 bg-emerald-600 text-white rounded-[1.5rem] text-[11px] font-black uppercase shadow-2xl">Install</button>
          </div>
        </div>
      )}

      {/* Persistent Navigation - Desktop Sidebar */}
      <aside className="w-80 bg-slate-900/50 border-r border-slate-800 flex flex-col hidden lg:flex">
        <div className="p-12 border-b border-slate-800/50"><Logo /></div>
        <nav className="flex-1 p-8 space-y-3 mt-8 overflow-y-auto no-scrollbar">
          {[
            { id: 'dashboard', icon: LayoutGrid, label: 'Control Center' },
            { id: 'medicine', icon: Pill, label: 'Drug Library' },
            { id: 'disease', icon: Activity, label: 'Pathology Index' },
            { id: 'interactions', icon: AlertOctagon, label: 'Substance Lab' },
            { id: 'license-prep', icon: GraduationCap, label: 'NPC Mock Exams' },
            { id: 'chat', icon: MessageSquare, label: 'AI Clinician' },
            { id: 'history', icon: HistoryIcon, label: 'Clinical Cache' },
            { id: 'about', icon: Info, label: 'Terminal Info' }
          ].map(item => (
            <button key={item.id} onClick={() => handleNavigate(item.id as ViewState)} className={`w-full flex items-center gap-5 px-8 py-6 rounded-[2rem] text-[13px] font-black uppercase tracking-widest transition-all ${view === item.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-2xl' : 'text-slate-500 hover:text-white hover:bg-slate-800/50'}`}>
              <item.icon size={26} /> {item.label}
            </button>
          ))}
          <button onClick={() => { setUser(null); setView('landing'); }} className="w-full flex items-center gap-5 px-8 py-6 rounded-[2rem] text-[13px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-500/5 mt-auto active:scale-95 transition-all"><LogOut size={26} /> Terminate</button>
        </nav>
        <div className="p-10 border-t border-slate-800/50 bg-slate-950/30">
           <div className="flex items-center gap-5">
              <div className="p-3 bg-slate-900 rounded-xl text-emerald-500 border border-slate-800"><Terminal size={20}/></div>
              <div>
                 <p className="text-[10px] font-black text-white uppercase tracking-tight">{CREATOR_NAME}</p>
                 <p className="text-[8px] text-slate-500 uppercase font-black tracking-widest">{CREATOR_LICENSE}</p>
              </div>
           </div>
        </div>
      </aside>

      {/* Native Navigation - Mobile Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-24 bg-slate-900/90 backdrop-blur-3xl border-t border-slate-800 flex items-center justify-around z-50 px-6">
         {[
           { id: 'dashboard', icon: LayoutGrid },
           { id: 'medicine', icon: Pill },
           { id: 'disease', icon: Activity },
           { id: 'interactions', icon: AlertOctagon },
           { id: 'chat', icon: MessageSquare }
         ].map(item => (
           <button key={item.id} onClick={() => handleNavigate(item.id as ViewState)} className={`p-5 rounded-[2rem] transition-all duration-300 ${view === item.id ? 'bg-emerald-500 text-white shadow-2xl shadow-emerald-500/40 active:scale-125' : 'text-slate-500'}`}><item.icon size={26} /></button>
         ))}
      </nav>

      {/* Main Execution Flow */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative bg-slate-950 no-scrollbar">
        <header className="h-28 bg-slate-950/80 backdrop-blur-3xl border-b border-slate-800 flex items-center justify-between px-10 lg:px-16 sticky top-0 z-20">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-black text-white uppercase tracking-tighter hidden sm:block">{view.replace('-', ' ')}</h1>
            <div className="sm:hidden"><Logo /></div>
            {!isOnline && <div className="px-5 py-2 bg-rose-500/10 border-2 border-rose-500/30 rounded-full flex items-center gap-3"><WifiOff size={16} className="text-rose-500" /><span className="text-[11px] font-black text-rose-500 uppercase tracking-[0.4em]">Node Offline</span></div>}
          </div>
          <div className="flex items-center gap-8">
            {user && (
              <div className="flex items-center gap-5 px-6 py-4 bg-slate-900 border border-slate-800 rounded-[2.5rem] group cursor-pointer hover:border-emerald-500/40 transition-all shadow-inner">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-black text-lg relative shadow-inner">
                   {user.name.charAt(0)}
                   <div className="absolute -top-1.5 -right-1.5 p-1 bg-emerald-500 rounded-full border-2 border-slate-900"><Check size={10} strokeWidth={4} className="text-white" /></div>
                </div>
                <div className="hidden md:block">
                  <p className="text-[12px] font-black text-white uppercase tracking-tight leading-none mb-1">{user.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{user.role} {user.licenseId ? `• ${user.licenseId}` : ''}</p>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="p-10 lg:p-16 max-w-7xl mx-auto w-full pb-36 lg:pb-24">
          {view === 'dashboard' ? (
            <div className="space-y-16 animate-in fade-in duration-1000">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-950 rounded-[4rem] p-12 lg:p-20 text-white relative overflow-hidden shadow-4xl group">
                <div className="relative z-10 space-y-8">
                  <h2 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase leading-[0.9]">Station online, <br/> {user?.name}</h2>
                  <p className="text-emerald-100/70 text-xl max-w-2xl leading-relaxed font-bold">Clinical systems synchronized. Access real-time pharmaceutical libraries, pathognomonic indices, and mock licensing nodes.</p>
                  <div className="flex flex-wrap gap-6 pt-8">
                    <button onClick={() => handleNavigate('medicine')} className="bg-white text-emerald-950 px-12 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-4xl flex items-center gap-4 active:scale-95 transition-all"><Search size={22}/> Generic Index</button>
                    <button onClick={() => handleNavigate('license-prep')} className="bg-emerald-500/20 border-2 border-emerald-400/40 px-12 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] active:scale-95 transition-all backdrop-blur-xl">NPC Master Test</button>
                  </div>
                  <div className="pt-10 flex items-center gap-6 border-t border-white/10 mt-10">
                    <div className="flex items-center gap-3">
                       <ShieldCheck size={16} className="text-emerald-400" />
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-100/60">System Architect: {CREATOR_NAME}</span>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-100/60">Node Integrity: 100%</span>
                  </div>
                </div>
                <div className="absolute -top-16 -right-16 p-24 opacity-10 transform scale-150 group-hover:rotate-45 transition-transform duration-[2000ms]"><Star size={400} /></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { icon: HistoryIcon, label: 'Node Cache', val: recentViewed.length, target: 'history', color: 'blue' },
                  { icon: AlertOctagon, label: 'Risk Lab', val: interactionReport ? 'Verified' : 'Ready', target: 'interactions', color: 'rose' },
                  { icon: GraduationCap, label: 'NPC Mastery', val: score.total > 0 ? `${Math.round((score.correct/score.total)*100)}%` : '0%', target: 'license-prep', color: 'emerald' },
                  { icon: MessageSquare, label: 'AI Clinician', val: chatMessages.length > 0 ? 'Active' : 'Standby', target: 'chat', color: 'amber' }
                ].map((stat, i) => (
                  <div key={i} onClick={() => handleNavigate(stat.target as any)} className="bg-slate-900 border border-slate-800 p-10 rounded-[3.5rem] hover:border-slate-600 transition-all cursor-pointer group shadow-2xl relative overflow-hidden">
                    <div className={`w-16 h-16 bg-${stat.color}-500/10 rounded-3xl flex items-center justify-center mb-10 text-${stat.color}-400 group-hover:scale-110 transition-transform shadow-inner`}>
                      <stat.icon size={32} />
                    </div>
                    <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.3em] mb-3">{stat.label}</p>
                    <p className="text-4xl font-black text-white tracking-tighter">{stat.val}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : view === 'about' ? (
            <div className="space-y-20 animate-in fade-in duration-1000">
               <div className="text-center space-y-8">
                <div className="inline-flex p-8 bg-emerald-500/10 text-emerald-500 rounded-[3.5rem] border-2 border-emerald-500/20 mb-8 shadow-4xl"><Sparkles size={64} /></div>
                <h2 className="text-7xl font-black text-white tracking-tighter uppercase leading-none">RxPharma Terminal <br/> <span className="text-emerald-500">Node v3.5-Build</span></h2>
                <p className="text-slate-400 text-2xl max-w-4xl mx-auto font-black uppercase tracking-widest opacity-60 leading-relaxed">Integrated Pharmaceutical Intelligence Platform for High-Integrity Clinical Research and Licensure Preparation.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                  { icon: Target, label: 'Vision', desc: 'Standardizing pharmaceutical intelligence for NPC licensure candidates and practicing pharmacists across Nepal.', color: 'emerald' },
                  { icon: Cpu, label: 'Systems', desc: 'Advanced reasoning powered by Gemini 3.5 Pro with specialized Vision models for molecular structure analysis.', color: 'blue' },
                  { icon: ShieldCheck, label: 'Reliability', desc: 'High-fidelity clinical data verified against global pharmacopoeia and WHO epidemiological standards.', color: 'rose' }
                ].map((card, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 p-14 rounded-[4rem] shadow-4xl space-y-10 group hover:border-slate-600 transition-all">
                    <div className={`w-20 h-20 bg-${card.color}-500/10 text-${card.color}-500 rounded-3xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner`}><card.icon size={44}/></div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">{card.label}</h3>
                    <p className="text-slate-400 text-lg leading-relaxed font-bold">{card.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-[5rem] p-16 lg:p-24 shadow-4xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-24 opacity-5 grayscale group-hover:rotate-12 transition-transform duration-[3000ms]"><BadgeCheck size={400}/></div>
                <div className="flex flex-col md:flex-row items-center gap-20 relative z-10">
                  <div className="w-56 h-56 shrink-0 bg-emerald-600 rounded-[4rem] flex items-center justify-center text-white text-7xl font-black shadow-4xl hover:scale-110 transition-transform duration-700">SS</div>
                  <div className="space-y-10">
                    <div>
                      <h4 className="text-5xl font-black text-white uppercase tracking-tighter mb-4">{CREATOR_NAME}</h4>
                      <p className="text-emerald-500 font-black uppercase tracking-[0.4em] text-sm flex items-center gap-3"><BadgeCheck size={20}/> Lead Terminal Architect • {CREATOR_LICENSE}</p>
                    </div>
                    <p className="text-slate-400 leading-relaxed font-black uppercase tracking-widest text-sm opacity-60 max-w-3xl">This station was engineered to bridge the clinical knowledge gap using high-integrity AI models, providing a singular workspace for the pharmacy community of Nepal.</p>
                  </div>
                </div>
              </div>
            </div>
          ) : view === 'chat' ? (
            <div className="h-[calc(100vh-250px)] lg:h-[850px] flex flex-col bg-slate-900 border border-slate-800 rounded-[4rem] overflow-hidden shadow-4xl animate-in zoom-in duration-700">
               <div className="p-10 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-3xl">
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-emerald-500 text-white rounded-[1.5rem] shadow-2xl"><Bot size={36} /></div>
                    <div>
                      <h2 className="text-lg font-black text-white uppercase tracking-widest leading-none mb-2">AI Clinician Terminal</h2>
                      <p className="text-[11px] text-emerald-400 font-black uppercase tracking-[0.3em] flex items-center gap-3"><Sparkles size={14}/> Secure Research Mode Active</p>
                    </div>
                  </div>
               </div>
               <div className="flex-1 overflow-y-auto p-10 space-y-10 no-scrollbar">
                  {chatMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center opacity-5 animate-pulse"><Bot size={160} className="mb-10" /><p className="text-xl font-black uppercase tracking-[0.5em]">Awaiting clinical inquiry...</p></div>
                  )}
                  {chatMessages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-8 rounded-[3rem] text-sm font-bold leading-relaxed shadow-4xl ${m.role === 'user' ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'}`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && <div className="flex items-center gap-5 text-[11px] font-black text-slate-500 uppercase px-6 tracking-widest"><Loader2 className="animate-spin text-emerald-500" size={20} /> Analyzing biochemical pathways...</div>}
               </div>
               <div className="p-10 bg-slate-950/80 backdrop-blur-3xl border-t border-slate-800">
                  <div className="flex gap-6">
                    <input type="text" placeholder="Dispatch clinical inquiry..." className="flex-1 bg-slate-900 border border-slate-800 p-7 rounded-[2.5rem] text-white font-black outline-none focus:border-emerald-500 transition-all text-sm shadow-inner" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()} />
                    <button onClick={() => handleSendChatMessage()} className="p-7 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[2.5rem] transition-all shadow-4xl active:scale-90"><Send size={32} /></button>
                  </div>
               </div>
            </div>
          ) : view === 'medicine' || view === 'disease' ? (
             <div className="space-y-14 animate-in fade-in duration-700">
                <div className="flex flex-col gap-10">
                   <h2 className="text-6xl lg:text-8xl font-black text-white uppercase tracking-tighter flex items-center gap-8"><Search className="text-emerald-500" size={56} /> {view === 'medicine' ? 'Library retrieval' : 'Pathology lookup'}</h2>
                   
                   {!activeResults.med && !activeResults.dis && (
                     <div className="flex gap-5 overflow-x-auto pb-8 no-scrollbar">
                        {(view === 'medicine' ? DRUG_CLASSES : DISEASE_TYPES).map(f => (
                          <FilterChip
                            key={f.id}
                            item={f}
                            isActive={(view === 'medicine' ? selectedDrugClass : selectedCausativeType) === f.id}
                            onClick={() => view === 'medicine' ? setSelectedDrugClass(f.id) : setSelectedCausativeType(f.id)}
                          />
                        ))}
                     </div>
                   )}

                   <div className="flex gap-6 relative group">
                      <div className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors duration-500"><Search size={28} /></div>
                      <input type="text" placeholder={`Query generic descriptor or index identifier...`} className="flex-1 bg-slate-900 border border-slate-800 p-8 pl-20 rounded-[3rem] text-white font-black outline-none focus:ring-8 focus:ring-emerald-500/10 focus:border-emerald-500/50 transition-all text-sm shadow-inner" value={searchQuery} onChange={(e) => handleQueryChange(e.target.value, view as any)} onKeyDown={(e) => e.key === 'Enter' && handleSearch(view as any)} />
                      <button onClick={() => handleSearch(view as any)} className="bg-emerald-600 px-16 rounded-[3rem] font-black text-white uppercase tracking-[0.3em] text-[11px] shadow-4xl active:scale-95 transition-all">Retrieve</button>
                      <SuggestionDropdown type={view as any} />
                   </div>
                </div>

                {isLoading ? (
                   <div className="py-40 flex flex-col items-center gap-12"><Loader2 size={100} className="animate-spin text-emerald-500" /><p className="text-slate-500 font-black uppercase tracking-[0.5em] text-[13px] animate-pulse">Syncing with global clinical nodes...</p></div>
                ) : activeResults.med ? (
                   <div>
                      <button onClick={() => setActiveResults({})} className="mb-10 flex items-center gap-4 text-slate-500 font-black uppercase text-[12px] hover:text-white transition-colors group tracking-widest"><ChevronRight className="rotate-180 group-hover:-translate-x-2 transition-transform" size={24} /> Return to clinical index</button>
                      <MedicineCard data={activeResults.med} />
                   </div>
                ) : activeResults.dis ? (
                   <div>
                      <button onClick={() => setActiveResults({})} className="mb-10 flex items-center gap-4 text-slate-500 font-black uppercase text-[12px] hover:text-white transition-colors group tracking-widest"><ChevronRight className="rotate-180 group-hover:-translate-x-2 transition-transform" size={24} /> Return to pathology index</button>
                      <DiseaseCard data={activeResults.dis} />
                   </div>
                ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {browseList.map((item, i) => (
                        <button key={i} onClick={() => handleSearch(view as any, item.name)} className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] text-left flex items-center justify-between group active:scale-95 hover:border-emerald-500/40 transition-all shadow-2xl relative overflow-hidden">
                           <div className="flex flex-col gap-1 z-10 relative">
                              <span className="text-white font-black uppercase text-base tracking-tight group-hover:text-emerald-400 transition-colors">{item.name}</span>
                              <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest opacity-60">{item.subtitle}</span>
                           </div>
                           <ChevronRight className="text-slate-700 group-hover:text-emerald-500 transition-all group-hover:translate-x-3 z-10" size={28} />
                           <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </button>
                      ))}
                   </div>
                )}
             </div>
          ) : view === 'interactions' ? (
             <div className="space-y-14 animate-in fade-in duration-700">
                <div className="flex flex-col gap-10">
                   <h2 className="text-6xl lg:text-8xl font-black text-white uppercase tracking-tighter flex items-center gap-8"><AlertOctagon className="text-rose-500" size={64} /> Substance Lab</h2>
                   
                   {!interactionReport && (
                     <div className="flex gap-5 overflow-x-auto pb-8 no-scrollbar">
                        {INTERACTION_CATEGORIES.map(f => (
                          <FilterChip
                            key={f.id}
                            item={f}
                            isActive={selectedInteractionCategory === f.id}
                            onClick={() => setSelectedInteractionCategory(f.id)}
                          />
                        ))}
                     </div>
                   )}

                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-14">
                      <div className="lg:col-span-1 space-y-10">
                         <div className="bg-slate-900 border border-slate-800 rounded-[4rem] p-12 shadow-4xl space-y-10">
                            <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Node Input Matrix</h4>
                            <div className="relative group">
                               <input type="text" placeholder="Add Chemical Node..." className="w-full bg-slate-950 border border-slate-800 p-7 pr-20 rounded-[2.5rem] text-white font-bold outline-none focus:border-rose-500 transition-all shadow-inner text-sm" value={searchQuery} onChange={(e) => handleQueryChange(e.target.value, 'interaction')} onKeyDown={(e) => e.key === 'Enter' && handleAddInteractionItem()} />
                               <button onClick={handleAddInteractionItem} className="absolute right-5 top-1/2 -translate-y-1/2 p-4 bg-rose-600 text-white rounded-[1.5rem] shadow-2xl active:scale-90 transition-all"><Plus size={28} /></button>
                               <SuggestionDropdown type="interaction" />
                            </div>
                            <div className="flex flex-wrap gap-4 min-h-[4rem]">
                               {interactionItems.map((item, i) => (
                                 <div key={i} className="flex items-center gap-4 px-5 py-3 bg-slate-800 border border-slate-700 rounded-2xl group shadow-inner animate-in zoom-in duration-300">
                                    <span className="text-[12px] font-black text-white uppercase tracking-widest">{item}</span>
                                    <button onClick={() => handleRemoveInteractionItem(item)} className="text-slate-500 hover:text-rose-500 transition-colors"><X size={18} /></button>
                                 </div>
                               ))}
                               {interactionItems.length === 0 && <p className="text-[11px] text-slate-600 font-black uppercase tracking-widest leading-relaxed">Awaiting substances for analysis hub...</p>}
                            </div>
                            {interactionItems.length >= 2 && (
                              <button onClick={() => handleCheckInteractions()} className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black py-7 rounded-[2.5rem] uppercase tracking-[0.3em] text-[11px] shadow-4xl active:scale-95 transition-all">Initialize Risk Analysis</button>
                            )}
                         </div>
                      </div>

                      <div className="lg:col-span-2 space-y-10">
                         {isLoading ? (
                           <div className="py-40 text-center bg-slate-900/50 rounded-[5rem] border border-slate-800 border-dashed flex flex-col items-center gap-10">
                              <Loader2 size={80} className="animate-spin text-rose-500" />
                              <p className="text-slate-500 font-black uppercase text-[12px] tracking-[0.4em]">Simulating biochemical interactions...</p>
                           </div>
                         ) : interactionReport ? (
                           <div className="space-y-10 animate-in slide-in-from-bottom-10 duration-700">
                              <div className="flex items-center justify-between mb-4">
                                <button onClick={() => {setInteractionReport(null); setInteractionItems([]);}} className="flex items-center gap-4 text-slate-500 font-black uppercase text-[12px] hover:text-white transition-colors group tracking-widest"><ChevronRight className="rotate-180 group-hover:-translate-x-2 transition-transform" size={24} /> Reset Simulation</button>
                              </div>
                              <div className={`p-14 rounded-[5rem] border shadow-4xl ${interactionReport.overallRisk === 'High Risk' ? 'bg-rose-500/10 border-rose-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                                 <h3 className="text-5xl font-black text-white uppercase tracking-tighter mb-5 leading-none">{interactionReport.overallRisk}</h3>
                                 <p className="text-slate-300 text-lg leading-relaxed font-bold opacity-80 uppercase tracking-widest text-xs">{interactionReport.summary}</p>
                              </div>
                              <div className="space-y-8">
                                 {interactionReport.interactions.map((d, i) => (
                                   <div key={i} className="bg-slate-900 border border-slate-800 rounded-[4rem] p-10 space-y-8 hover:border-slate-600 transition-all shadow-4xl relative overflow-hidden group">
                                      <div className="flex justify-between items-center"><span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl ${d.severity === 'High' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-black'}`}>{d.severity}</span><span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">{d.type}</span></div>
                                      <p className="text-white font-black text-2xl uppercase tracking-tight z-10 relative flex items-center gap-4">{d.drugs.join(' ')} <LinkIcon className="text-rose-500 opacity-50" size={24} /></p>
                                      <p className="text-slate-400 text-base italic font-bold leading-relaxed opacity-70 z-10 relative">"{d.description}"</p>
                                      <div className="p-8 bg-emerald-500/5 border border-emerald-500/20 rounded-[2.5rem] shadow-inner z-10 relative"><p className="text-emerald-400 text-sm font-black leading-relaxed tracking-wide">PROTOCOL: {d.recommendation}</p></div>
                                   </div>
                                 ))}
                              </div>
                           </div>
                         ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              {browseList.map((item, i) => (
                                <button key={i} onClick={() => handleSelectExampleInteraction(item.name)} className="p-10 bg-slate-900 border border-slate-800 rounded-[3.5rem] text-left flex items-center justify-between group active:scale-95 hover:border-rose-500/40 transition-all shadow-2xl relative overflow-hidden">
                                   <div className="flex flex-col gap-1 z-10 relative">
                                      <span className="text-white font-black uppercase text-base tracking-tight group-hover:text-rose-400 transition-colors flex items-center gap-3">{item.name} <LinkIcon size={16} className="opacity-40" /></span>
                                      <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest opacity-60">{item.subtitle}</span>
                                   </div>
                                   <ChevronRight className="text-slate-700 group-hover:text-emerald-500 transition-all group-hover:translate-x-3 z-10" size={28} />
                                   <div className="absolute inset-0 bg-gradient-to-r from-rose-500/0 to-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                </button>
                              ))}
                           </div>
                         )}
                      </div>
                   </div>
                </div>
             </div>
          ) : view === 'license-prep' ? (
             <div className="space-y-16 animate-in fade-in duration-700">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                   <h2 className="text-6xl lg:text-8xl font-black text-white uppercase tracking-tighter flex items-center gap-8"><GraduationCap className="text-emerald-500" size={64} /> NPC mastery node</h2>
                   {prepSubject && <div className="bg-slate-900 p-8 rounded-[3rem] border border-slate-800 flex items-center gap-14 shadow-4xl"><div className="text-center"><p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.4em] mb-2">Score</p><p className="text-3xl font-black text-white leading-none">{score.correct}/{score.total}</p></div><div className="text-center"><p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.4em] mb-2">Accuracy</p><p className="text-3xl font-black text-emerald-500 leading-none">{score.total > 0 ? Math.round((score.correct/score.total)*100) : 0}%</p></div></div>}
                </div>
                
                {!prepSubject ? (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {PHARMACY_SUBJECTS.map((s, i) => (
                        <button key={i} onClick={() => handlePrepSubjectSelect(s.name)} className="p-12 bg-slate-900 border border-slate-800 rounded-[4.5rem] text-left hover:border-emerald-500/50 transition-all active:scale-95 group shadow-4xl relative overflow-hidden">
                           <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mb-10 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-inner"><BookOpen size={32}/></div>
                           <h3 className="text-white font-black uppercase tracking-tighter text-2xl mb-3">{s.name}</h3>
                           <p className="text-slate-500 text-[12px] leading-relaxed font-black uppercase tracking-widest opacity-60">{s.desc}</p>
                           <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </button>
                      ))}
                   </div>
                ) : (
                   <div className="space-y-12">
                      <div className="flex items-center justify-between bg-slate-900 p-8 rounded-[3.5rem] border border-slate-800 shadow-4xl backdrop-blur-3xl"><button onClick={() => setPrepSubject(null)} className="p-3 text-slate-500 hover:text-white transition-colors"><X size={36}/></button><span className="text-emerald-400 font-black uppercase tracking-[0.5em] text-sm">{prepSubject} Activation</span><button onClick={() => handlePrepSubjectSelect(prepSubject!, true)} className="p-3 text-slate-500 hover:text-emerald-500 transition-all"><RefreshCw size={32}/></button></div>
                      {isLoading ? (
                         <div className="py-40 text-center"><Loader2 size={80} className="animate-spin text-emerald-500 mx-auto mb-10" /><p className="text-slate-500 uppercase font-black tracking-[0.5em] text-[13px] animate-pulse">Initializing high-yield question nodes...</p></div>
                      ) : (
                         <div className="space-y-12">
                            {prepQuestions.map((q, idx) => (
                               <div key={idx} className="bg-slate-900 border border-slate-800 p-14 rounded-[5rem] space-y-12 shadow-4xl animate-in slide-in-from-bottom-10 duration-700">
                                  <p className="text-white font-black text-2xl leading-relaxed tracking-tighter">{idx+1}. {q.question}</p>
                                  <div className="grid grid-cols-1 gap-5">
                                     {q.options.map((opt, optIdx) => {
                                        const label = String.fromCharCode(65+optIdx);
                                        const isSelected = userSelections[idx] === opt;
                                        const isCorrect = opt.startsWith(q.answer.charAt(0));
                                        let style = "bg-slate-950 border-slate-800 text-slate-400 shadow-inner";
                                        if (userSelections[idx]) {
                                           if (isCorrect) style = "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-4xl shadow-emerald-500/20";
                                           else if (isSelected) style = "bg-rose-500/20 border-rose-500 text-rose-400 shadow-4xl shadow-rose-500/20";
                                           else style = "opacity-30 grayscale scale-95";
                                        }
                                        return (
                                           <button key={optIdx} disabled={!!userSelections[idx]} onClick={() => handleSelectOption(idx, opt)} className={`p-8 rounded-[2rem] border-2 text-left text-sm transition-all flex items-center gap-7 ${style}`}>
                                              <span className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center font-black text-[13px] shadow-inner border border-slate-800">{label}</span>
                                              <span className="font-black uppercase tracking-tight">{opt}</span>
                                           </button>
                                        );
                                     })}
                                  </div>
                                  {userSelections[idx] && <div className="p-10 bg-slate-950 rounded-[3rem] text-[13px] leading-relaxed italic text-slate-400 border-l-[12px] border-emerald-500 font-black uppercase tracking-widest shadow-inner opacity-80 animate-in fade-in duration-500">Rationale Matrix: {q.explanation}</div>}
                               </div>
                            ))}
                         </div>
                      )}
                   </div>
                )}
             </div>
          ) : view === 'history' ? (
             <div className="space-y-12 animate-in fade-in duration-700">
                <div className="flex items-center justify-between"><h2 className="text-5xl font-black text-white uppercase tracking-tighter flex items-center gap-8"><HistoryIcon className="text-emerald-500" size={56} /> Clinical Node history</h2><button onClick={() => { localStorage.removeItem('rxpharma_view_history'); setRecentViewed([]); }} className="p-4 text-rose-500 bg-rose-500/10 rounded-[1.5rem] hover:bg-rose-500/20 transition-all shadow-2xl active:scale-90"><Trash2 size={32}/></button></div>
                <div className="grid grid-cols-1 gap-7">
                   {recentViewed.map(item => (
                     <div key={item.id} onClick={() => handleSearch(item.type, item.name)} className="bg-slate-900 border border-slate-800 p-10 rounded-[4rem] flex items-center justify-between group active:bg-slate-800 transition-all cursor-pointer shadow-4xl relative overflow-hidden">
                        <div className="flex items-center gap-10 z-10 relative">
                           <div className={`p-7 rounded-[2.5rem] shadow-inner ${item.type === 'medicine' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                             {item.type === 'medicine' ? <Pill size={44}/> : <Activity size={44}/>}
                           </div>
                           <div>
                              <h4 className="text-white font-black uppercase text-2xl group-hover:text-emerald-400 transition-all tracking-tighter">{item.name}</h4>
                              <p className="text-[12px] text-slate-500 uppercase font-black mt-3 tracking-[0.4em] opacity-60">{new Date(item.timestamp).toLocaleString()}</p>
                           </div>
                        </div>
                        <ChevronRight className="text-slate-700 group-hover:text-emerald-500 transition-all group-hover:translate-x-4 z-10 relative" size={44}/>
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     </div>
                   ))}
                </div>
             </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
