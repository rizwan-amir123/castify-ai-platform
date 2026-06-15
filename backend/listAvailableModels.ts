// listAvailableModels.ts
import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function listModels() {
  console.log("🔍 Querying Gemini ModelService cluster...\n");
  try {
    // Call the official models listing API
    const response = await ai.models.list();
    
    console.log("📋 Verified Available Models for your API Key:");
    console.log("==================================================");
    
    if (response && response.models) {
      for (const model of response.models) {
        // Clean the prefix 'models/' out if it exists
        const cleanName = model.name?.replace('models/', '') || '';
        
        // Filter out embedding or legacy models to show only content generators
        const supportsGeneration = model.supportedGenerationMethods?.includes('generateContent');
        
        if (supportsGeneration) {
          console.log(`💡 Name: "${cleanName}"`);
          console.log(`   Display: ${model.displayName}`);
          console.log(`   Methods: ${model.supportedGenerationMethods?.join(', ')}`);
          console.log("--------------------------------------------------");
        }
      }
    } else {
      console.log("⚠️ No active models returned in the response object.");
    }
  } catch (error: any) {
    console.error("❌ Failed to query ModelService:", error.message || error);
  }
}

listModels();
