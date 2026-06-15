import { generatePodcastScript } from './scriptGenerator';
import { buildPodcastAudio } from './audioGenerator';

async function runFullPipeline() {
  console.log("🎬 Starting End-to-End Production Process...");
  const topic = "Should open-source AI models be regulated by law?";
  
  try {
    // 1. Brainstorm and assemble the script via Gemini 2.5 Flash
    console.log("🧠 Step 1: Brainstorming dialogue script via AI Studio...");
    const script = await generatePodcastScript(topic, 'critical debate');
    
    console.log(`\n🎙️ Topic Approved: "${script.podcastTitle}"`);
    script.episodesTimeline.forEach((line) => {
      console.log(`   [${line.speaker}]: ${line.text}`);
    });
    console.log("\n");

    // 2. Synthesize audio lines and stitch into final MP3
    console.log("💿 Step 2: Passing script directly to local audio production...");
    const outputFile = 'open_source_debate.mp3';
    const finalPath = await buildPodcastAudio(script, outputFile);

    console.log(`🚀 Production complete! You can listen to your podcast file at:\n👉 ${finalPath}`);

  } catch (err) {
    console.error("❌ Production pipeline failed:", err);
  }
}

runFullPipeline();
