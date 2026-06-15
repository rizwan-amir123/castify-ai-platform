import { GoogleGenAI, Type } from '@google/genai';
import * as dotenv from 'dotenv';
import { PodcastScript } from './types';
import { getMatchingSponsor } from './sponsors';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const podcastSchema = {
  type: Type.OBJECT,
  properties: {
    podcastTitle: { type: Type.STRING },
    runtimeTargetSeconds: { type: Type.INTEGER },
    episodesTimeline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: { 
            type: Type.STRING, 
            enum: ['HOST', 'EXPERT', 'SKEPTIC', 'AD_CLIP'] // Added AD_CLIP here
          },
          text: { type: Type.STRING },
          pacingHint: { 
            type: Type.STRING, 
            enum: ['NORMAL', 'FAST', 'EMPHASIS', 'PAUSE_AFTER'] 
          }
        },
        required: ['speaker', 'text', 'pacingHint'],
      }
    }
  },
  required: ['podcastTitle', 'runtimeTargetSeconds', 'episodesTimeline'],
};

export async function generatePodcastScript(
  userTopic: string, 
  style: string = 'casual',
  includeAd: boolean = false // Added flag
): Promise<PodcastScript> {
  
  const sponsor = getMatchingSponsor(userTopic);
  const systemInstruction = `
    You are an expert audio drama and podcast director. Generate a dynamic, engaging script.
    Characters:
    1. HOST: Enthusiastic, guides the flow.
    2. EXPERT: Explains deeply but simply.
    3. SKEPTIC: Respectfully challenges ideas.
    
    ${includeAd ? `4. AD_CLIP: A professional, engaging mid-roll commercial break for a REAL sponsor using these exact company details:
       - Company: ${sponsor.companyName}
       - What they do: ${sponsor.productDescription}
       - Key selling points to mention: ${sponsor.keyBenefits.join(', ')}
       
       CRITICAL: Make the ad feel completely natural and contextual to the podcast topic ("${userTopic}"). Smoothly transition from the debate into the sponsor message, explaining why listeners of THIS specific topic need this product.` : ""}

    Rules:
    - Maximum 2 sentences per turn.
    - Follow a structure: Intro -> Deep Dive -> Conclusion.
    ${includeAd ? "- Exactly halfway through the script, insert ONE 'AD_CLIP' entry." : "- DO NOT include any AD_CLIP entries."}
    - Style: ${style}.
  `;

  // List of fallback models ordered by preference
	const modelsToTry = [
  'gemini-3.5-flash', 
  'gemini-2.5-flash', 
  'gemini-2.5-pro'
	];
	let lastError: any = null;

	for (const modelName of modelsToTry) {
		try {
		  console.log(`🧠 Attempting script generation using model: ${modelName}...`);
		  
		  const prompt = `Generate a short podcast episode (10-15 lines) about: "${userTopic}"`;
		  
		  const result = await ai.models.generateContent({
		    model: modelName, // Passes the clean identifier string
		    contents: prompt,
		    config: {
		      systemInstruction: systemInstruction,
		      responseMimeType: "application/json",
		      responseSchema: podcastSchema,
		      temperature: 0.7
		    },
		  });

		  const responseText = result.text;
		  if (!responseText) throw new Error("Empty response returned from model cluster.");
		  
		  console.log(`✅ Script generation successful using ${modelName}!`);
		  return JSON.parse(responseText) as PodcastScript;

		} catch (error: any) {
		  console.warn(`⚠️ Model ${modelName} failed or unavailable. Error: ${error.message || error}`);
		  lastError = error;
		  
		  // Wait a brief moment (500ms) before trying the next backup model
		  await new Promise(resolve => setTimeout(resolve, 500));
		}
	}

  // If all models in our list fail, explicitly reject the job so the queue captures it
  console.error('❌ All available free-tier Gemini models returned an error status.');
  throw lastError || new Error('Failed to generate script after executing fallback sequence.');
}
