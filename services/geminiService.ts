
import { GoogleGenAI, Type } from "@google/genai";
import { MedicineData, DiseaseData, InteractionReport, ChatMessage, LicenseQuestion, SearchResult, DosageFormDetail } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const CACHE_PREFIX = 'rxpharma_v4_';

const getCachedData = <T>(type: string, query: string): T | null => {
  try {
    const key = `${CACHE_PREFIX}${type}_${query.toLowerCase().trim()}`;
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch (e) {
    console.warn("Cache retrieval failed", e);
    return null;
  }
};

const setCachedData = (type: string, query: string, data: any) => {
  try {
    const key = `${CACHE_PREFIX}${type}_${query.toLowerCase().trim()}`;
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn("Cache storage failed (possibly full)", e);
  }
};

const medicineSchema = {
  type: Type.OBJECT,
  properties: {
    genericName: { type: Type.STRING },
    drugClass: { type: Type.STRING },
    brandNames: { type: Type.ARRAY, items: { type: Type.STRING } },
    description: { type: Type.STRING },
    chemicalStructureDescription: { 
      type: Type.STRING, 
      description: "A detailed description of the chemical's 2D skeletal formula or molecular structure for visualization." 
    },
    uses: { type: Type.ARRAY, items: { type: Type.STRING } },
    dosageForms: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Available forms like Tablet, Capsule, Injection, Syrup, etc." 
    },
    dosageInstructions: { 
      type: Type.STRING,
      description: "Specific instructions for the patient, e.g., 'Take with food', 'Avoid alcohol', 'Take at bedtime'." 
    },
    sideEffectFrequencies: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          effect: { type: Type.STRING },
          percentage: { type: Type.NUMBER, description: "Estimated percentage frequency (0-100) of occurrence." }
        },
        required: ["effect", "percentage"]
      }
    },
    dosage: {
      type: Type.OBJECT,
      properties: {
        pediatric: { type: Type.STRING },
        adult: { type: Type.STRING },
        elderly: { type: Type.STRING },
      },
      required: ["pediatric", "adult", "elderly"],
    },
    routeOfAdministration: { type: Type.STRING },
    sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
    adverseEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
    contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["genericName", "drugClass", "description", "uses", "dosageForms", "dosageInstructions", "dosage", "routeOfAdministration", "sideEffects", "adverseEffects", "chemicalStructureDescription", "sideEffectFrequencies"],
};

const dosageFormDetailSchema = {
  type: Type.OBJECT,
  properties: {
    form: { type: Type.STRING },
    typicalStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    administrationNotes: { type: Type.STRING },
    storageRequirements: { type: Type.STRING }
  },
  required: ["form", "typicalStrengths", "administrationNotes", "storageRequirements"]
};

const diseaseSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    imageDescription: { 
      type: Type.STRING, 
      description: "A highly detailed scientific description of the disease's appearance for an image generator." 
    },
    causativeAgent: { type: Type.STRING },
    causativeType: { type: Type.STRING, enum: ['Viral', 'Bacterial', 'Fungal', 'Parasitic', 'Other'] },
    incubationPeriod: { type: Type.STRING },
    modeOfTransmission: { type: Type.STRING, enum: ['Airborne', 'Waterborne', 'Vector-borne', 'Direct Contact', 'Fecal-oral', 'Other'] },
    progressionStages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stage: { type: Type.STRING, description: "e.g., Incubation, Prodromal, Acute, Recovery" },
          duration: { type: Type.STRING, description: "Typical timeframe for this stage" },
          description: { type: Type.STRING, description: "Clinical characteristics of this stage" }
        },
        required: ["stage", "duration", "description"]
      }
    },
    signsAndSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    commonDrugsUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
    prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["name", "causativeType", "modeOfTransmission", "imageDescription", "causativeAgent", "incubationPeriod", "signsAndSymptoms", "commonDrugsUsed", "prevention", "progressionStages"],
};

const interactionReportSchema = {
  type: Type.OBJECT,
  properties: {
    overallRisk: { type: Type.STRING, enum: ['Safe', 'Caution', 'High Risk'] },
    interactions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          severity: { type: Type.STRING, enum: ['High', 'Moderate', 'Low'] },
          type: { type: Type.STRING, description: "One of: Drug-Drug, Drug-Food, Food-Food" },
          drugs: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Names of drugs or foods involved" },
          description: { type: Type.STRING },
          mechanism: { type: Type.STRING },
          recommendation: { type: Type.STRING },
        },
        required: ["severity", "type", "drugs", "description", "mechanism", "recommendation"],
      },
    },
    summary: { type: Type.STRING },
  },
  required: ["overallRisk", "interactions", "summary"],
};

const licensePrepSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: { type: Type.STRING },
      options: { type: Type.ARRAY, items: { type: Type.STRING } },
      answer: { type: Type.STRING },
      explanation: { type: Type.STRING }
    },
    required: ["question", "options", "answer", "explanation"]
  }
};

const searchResultsSchema = {
  type: Type.OBJECT,
  properties: {
    results: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          subtitle: { type: Type.STRING }
        },
        required: ["name", "subtitle"]
      }
    }
  },
  required: ["results"]
};

export const fetchLicenseQuestions = async (subject: string, forceRefresh: boolean = false): Promise<LicenseQuestion[]> => {
  const cacheKey = `license_prep_v4_${subject}`;
  if (!forceRefresh) {
    const cached = getCachedData<LicenseQuestion[]>('sys', cacheKey);
    if (cached) return cached;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Generate exactly 50 advanced, high-yield Multiple Choice Questions (MCQs) for the Nepal Pharmacy Council (NPC) License Examination specifically for the subject: "${subject}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: licensePrepSchema,
        systemInstruction: "You are the Chairman of the Examination Committee at the Nepal Pharmacy Council. Your goal is to provide students with a rigorous, syllabus-accurate mock exam experience.",
        thinkingConfig: { thinkingBudget: 2000 }
      },
    });

    const questions = JSON.parse(response.text || '[]');
    setCachedData('sys', cacheKey, questions);
    return questions;
  } catch (error) {
    console.error("License questions fetch failed", error);
    return [];
  }
};

export const analyzeInteractions = async (items: string[]): Promise<InteractionReport> => {
  const cacheKey = `interact_${items.sort().join('_')}`;
  const cached = getCachedData<InteractionReport>('sys', cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze all potential clinical interactions (Drug-Drug, Drug-Food, Food-Food) between the following substances: ${items.join(', ')}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: interactionReportSchema,
        systemInstruction: "You are a senior clinical pharmacologist. Provide precise analysis of interactions, focusing on mechanism of action, clinical severity, and actionable professional recommendations.",
      },
    });

    const data = JSON.parse(response.text || '{}');
    setCachedData('sys', cacheKey, data);
    return data;
  } catch (error) {
    console.error("Interaction analysis failed", error);
    return { overallRisk: 'Safe', interactions: [], summary: "Error analyzing clinical interactions." };
  }
};

export const fetchDrugList = async (category: string = "common", drugClass?: string): Promise<SearchResult[]> => {
  const cacheKey = `list_meds_v5_${category}_${drugClass || 'all'}`;
  const cached = getCachedData<SearchResult[]>('sys', cacheKey);
  if (cached) return cached;

  try {
    let prompt = `List 15 popular generic medications starting with or categorized by: "${category}". For each medication, include its generic name and its specific pharmacological class as a subtitle.`;
    if (drugClass) {
      prompt = `List 15 generic medications of the class "${drugClass}" that start with or are categorized by: "${category}". For each medication, include its generic name and "${drugClass}" as the subtitle.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: searchResultsSchema,
      },
    });
    const data = JSON.parse(response.text || '{}');
    const list = data.results || [];
    setCachedData('sys', cacheKey, list);
    return list;
  } catch (error) {
    return [
      { name: "Paracetamol", subtitle: "Analgesic & Antipyretic" },
      { name: "Amoxicillin", subtitle: "Beta-lactam Antibiotic" },
      { name: "Metformin", subtitle: "Biguanide Antidiabetic" }
    ];
  }
};

export const fetchDiseaseList = async (category: string): Promise<SearchResult[]> => {
  const cacheKey = `list_diseases_v5_${category}`;
  const cached = getCachedData<SearchResult[]>('sys', cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `List 12 common diseases categorized as "${category}". For each disease, provide the disease name and its primary causative agent as a subtitle.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: searchResultsSchema,
        systemInstruction: "You are a medical encyclopedia. Provide accurate names of diseases and their causative agents.",
      },
    });
    const data = JSON.parse(response.text || '{}');
    const list = data.results || [];
    setCachedData('sys', cacheKey, list);
    return list;
  } catch (error) {
    console.error("Disease list fetch failed", error);
    return [];
  }
};

export const fetchInteractionList = async (category: string): Promise<SearchResult[]> => {
  const cacheKey = `list_interact_v5_${category}`;
  const cached = getCachedData<SearchResult[]>('sys', cacheKey);
  if (cached) return cached;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `List 10 common clinical drug-drug interactions related to "${category}". For each result, use the format "Drug A + Drug B" as the name, and a short description of the interaction severity/effect (e.g., "High Risk of Bleeding") as the subtitle.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: searchResultsSchema,
        systemInstruction: "You are a clinical database. Provide accurate, well-known drug-drug interaction pairs and their primary risks.",
      },
    });
    const data = JSON.parse(response.text || '{}');
    const list = data.results || [];
    setCachedData('sys', cacheKey, list);
    return list;
  } catch (error) {
    console.error("Interaction list fetch failed", error);
    return [
      { name: "Warfarin + Aspirin", subtitle: "Severe Bleeding Risk" },
      { name: "Sildenafil + Nitrates", subtitle: "Critical Hypotension" }
    ];
  }
};

export const generateChemicalStructureImage = async (drugName: string, prompt: string): Promise<string | undefined> => {
  const finalPrompt = `CHEMICAL STRUCTURE DIAGRAM: ${drugName}. Visual representation: 2D skeletal formula. Clean black lines on white background.`.trim();
  const imageResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: finalPrompt }] },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });
  for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  return undefined;
};

export const fetchMedicineInfo = async (query: string): Promise<MedicineData> => {
  const cacheKey = `med_info_v7_${query}`;
  const cached = getCachedData<MedicineData>('med', cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Provide detailed medical information for: ${query}. Include available dosage forms, clear patient instructions, and estimated frequencies for at least 5 common side effects.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: medicineSchema,
      systemInstruction: "You are a clinical pharmacist. Provide accurate data. For side effect frequencies, provide estimated percentage of patient incidence.",
    },
  });
  
  const data = JSON.parse(response.text || '{}') as MedicineData;
  try {
    const chemicalUrl = await generateChemicalStructureImage(data.genericName, data.chemicalStructureDescription || "");
    if (chemicalUrl) data.chemicalStructureUrl = chemicalUrl;
  } catch (err) {}

  setCachedData('med', cacheKey, data);
  return data;
};

export const fetchDosageFormDetails = async (drugName: string, form: string): Promise<DosageFormDetail> => {
  const cacheKey = `form_detail_${drugName}_${form}`;
  const cached = getCachedData<DosageFormDetail>('sys', cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Provide granular details for the specific dosage form "${form}" of the drug "${drugName}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: dosageFormDetailSchema,
      systemInstruction: "Provide typical concentrations/strengths, specific administration notes for this form, and storage requirements.",
    },
  });
  
  const data = JSON.parse(response.text || '{}') as DosageFormDetail;
  setCachedData('sys', cacheKey, data);
  return data;
};

export const generateDiseaseImage = async (diseaseName: string, prompt: string): Promise<string | undefined> => {
  const finalPrompt = `MEDICAL VISUALIZATION: ${diseaseName}. ${prompt}. 8k resolution.`.trim();
  const imageResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: finalPrompt }] },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });
  for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  return undefined;
};

export const fetchDiseaseInfo = async (query: string): Promise<DiseaseData> => {
  const cacheKey = `dis_info_v7_${query}`;
  const cached = getCachedData<DiseaseData>('dis', cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Detailed info for disease: ${query}. Include structured progression stages (e.g., Incubation, Acute, Recovery) with durations.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: diseaseSchema,
      systemInstruction: "You are a medical consultant. Provide accurate timing for disease stages.",
    },
  });

  const diseaseData = JSON.parse(response.text || '{}');
  try {
    const imageUrl = await generateDiseaseImage(diseaseData.name, diseaseData.imageDescription);
    if (imageUrl) diseaseData.imageUrl = imageUrl;
  } catch (err) {}

  setCachedData('dis', cacheKey, diseaseData);
  return diseaseData;
};

export const sendClinicalChatMessage = async (history: ChatMessage[], message: string): Promise<string> => {
  const contents = [
    ...history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    { role: 'user', parts: [{ text: message }] }
  ];
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents,
    config: {
      systemInstruction: "You are RxPharma AI. Disclaim educational use.",
    },
  });
  return response.text || "Error processing clinical inquiry.";
};
