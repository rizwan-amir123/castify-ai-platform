// backend/sponsors.ts

export interface SponsorBrief {
  companyName: string;
  productDescription: string;
  keyBenefits: string[];
  targetKeywords: string[];
}

// Mock database of paying sponsors providing raw info
export const SPONSOR_DATABASE: SponsorBrief[] = [
  {
    companyName: "DevFuel Elixir",
    productDescription: "An organic, sugar-free energy drink designed specifically for developers and night-shift engineers.",
    keyBenefits: ["Zero sugar crash", "Infused with L-Theanine for focus", "Nootropic brain support"],
    targetKeywords: ["software", "ai", "coding", "tech", "engineering", "simulation"]
  },
  {
    companyName: "CyberShield VPN",
    productDescription: "A military-grade encrypted network tunnel built for open-source advocates and privacy enthusiasts.",
    keyBenefits: ["No logs policy", "Ubuntu native GUI app", "WireGuard protocol integration"],
    targetKeywords: ["privacy", "regulation", "law", "open-source", "security"]
  }
];

/**
 * Helper function to match an active sponsor to the user's podcast topic
 */
export function getMatchingSponsor(topic: string): SponsorBrief {
  const cleanTopic = topic.toLowerCase();
  
  // Try to find a sponsor that matches keywords in the user's topic
  const match = SPONSOR_DATABASE.find(sponsor => 
    sponsor.targetKeywords.some(keyword => cleanTopic.includes(keyword))
  );

  // Fallback to the first sponsor if no keyword match is found
  return match || SPONSOR_DATABASE[0];
}
