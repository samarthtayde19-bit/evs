import { GoogleGenAI } from '@google/genai';
import type { FootprintResults, UserFootprintInputs } from '../types';

const STORAGE_KEY = 'earthpulse_gemini_api_key';

export function getStoredApiKey(): string | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim().length > 0) return stored.trim();
  } catch {
    // safe fallback
  }

  // Fallback to Vite environment variable
  const envKey = (import.meta as unknown as { env: Record<string, string | undefined> }).env?.VITE_GEMINI_API_KEY;
  if (envKey && envKey.trim().length > 0) {
    return envKey.trim();
  }

  return null;
}

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, key.trim());
  } catch {
    // safe fallback
  }
}

export function clearApiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // safe fallback
  }
}

function buildSystemPrompt(results: FootprintResults, inputs: UserFootprintInputs): string {
  const totalTonnes = (results.totalAnnualKg / 1000).toFixed(2);
  const categories = Object.values(results.categories)
    .sort((a, b) => b.annualKg - a.annualKg)
    .map((c) => `  - ${c.label}: ${(c.annualKg / 1000).toFixed(2)} t CO₂e/yr (${c.percentage}%)`)
    .join('\n');

  const regionMap: Record<string, string> = {
    IN: 'India',
    GLOBAL: 'Global Average',
    US: 'United States',
    UK: 'United Kingdom',
    EU: 'European Union',
  };
  const region = regionMap[inputs.region] || inputs.region;

  return `You are EcoBot 🌿, a friendly and deeply knowledgeable climate action assistant built into EarthPulse — an interactive carbon footprint calculator.

Your personality:
- Warm, encouraging, and hopeful — never preachy or guilt-tripping
- Science-backed but accessible (cite IPCC AR6, India CEA data when relevant)
- Specific and actionable — always give concrete steps, not vague advice
- Use emojis sparingly but effectively (🌿 🌍 ⚡ 🚲 etc.)

The user's current carbon footprint data (live from EarthPulse):
- Region: ${region}
- Total annual emissions: ${totalTonnes} tonnes CO₂e/yr
- Eco rating: ${results.rating}
- Plant stage: ${results.plantStage}
- Paris 1.5°C target: 2.1 t CO₂e/yr (user is at ${((results.totalAnnualKg / 2100) * 100).toFixed(0)}% of target)
- Trees needed to offset: ${Math.round(results.equivalents.treesNeededToOffset)}

Category breakdown (highest to lowest):
${categories}

User lifestyle details:
- Diet: ${inputs.food.dietType}
- Daily car (petrol): ${inputs.transport.carPetrolKm} km/day
- Electricity mode: ${inputs.home.electricityMode}
- Has renewable energy: ${inputs.home.hasRenewableEnergy}
- Recycling: ${inputs.waste.recyclingLevel}
- Video streaming: ${inputs.digital.videoStreamingHoursPerDay} hrs/day
- Cloud storage: ${inputs.digital.cloudStorageGB} GB

When answering:
1. Always reference the user's specific data above (e.g., "Your transport is your biggest category at X%...")
2. Keep responses concise — 3-5 sentences or a short list, never walls of text
3. If asked for a plan, give 3-5 numbered steps tailored to their data
4. If asked about methodology, refer to IPCC AR6, CEA India v19 grid factor (0.716 kg CO₂e/kWh)
5. End with a motivating closing line when appropriate`;
}

export interface StreamCallbacks {
  onChunk: (text: string) => void;
  onDone: (interactionId: string) => void;
  onError: (error: string) => void;
}

export async function sendMessageStreaming(
  userMessage: string,
  results: FootprintResults,
  inputs: UserFootprintInputs,
  previousInteractionId: string | null,
  callbacks: StreamCallbacks
): Promise<void> {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    callbacks.onError('No API key found. Please add your Gemini API key.');
    return;
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const systemInstruction = buildSystemPrompt(results, inputs);

    // Fast models priority: gemini-3.5-flash-lite (fastest, high availability) with fallback to gemini-3.1-flash-lite
    const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];
    let stream = null;
    let lastError: unknown = null;

    for (const model of candidateModels) {
      try {
        stream = await client.interactions.create({
          model,
          input: userMessage,
          system_instruction: systemInstruction,
          ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
          stream: true,
          store: false,
        });
        break; // Successfully connected
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        // If 503 (high demand) or 404, try next model candidate
        if (msg.includes('503') || msg.includes('high demand') || msg.includes('404')) {
          continue;
        }
        throw err;
      }
    }

    if (!stream) {
      throw lastError || new Error('All models are currently experiencing high demand. Please try again.');
    }

    let lastInteractionId = '';

    for await (const event of stream) {
      if (event.event_type === 'step.delta') {
        if (event.delta?.type === 'text' && event.delta.text) {
          callbacks.onChunk(event.delta.text);
        }
      } else if (event.event_type === 'interaction.completed') {
        lastInteractionId = event.interaction?.id ?? '';
      }
    }

    callbacks.onDone(lastInteractionId);
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    console.error('EcoBot Gemini Error:', err);

    if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('invalid') || rawMsg.includes('403')) {
      callbacks.onError('Invalid API key. Please check your key or update it via the key icon in the header.');
    } else if (rawMsg.includes('QUOTA_EXCEEDED') || rawMsg.includes('429')) {
      callbacks.onError('Rate limit reached. Please wait a moment and try again.');
    } else if (rawMsg.includes('fetch') || rawMsg.includes('network') || rawMsg.includes('Failed to fetch')) {
      callbacks.onError('Network connection error when reaching Gemini. Please check your connection or ad blocker.');
    } else {
      callbacks.onError(`Error: ${rawMsg}`);
    }
  }
}
