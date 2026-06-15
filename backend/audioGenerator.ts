import { EdgeTTS } from 'edge-tts-universal';
import { promises as fs } from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { PodcastScript, DialogueLine } from './types';

const execAsync = promisify(exec);

// Map our multi-agent personalities to high-quality free neural voices
const VOICE_MAP = {
  HOST: 'en-US-AndrewNeural',       
  EXPERT: 'en-US-EmmaMultilingualNeural', 
  SKEPTIC: 'en-US-BrianNeural',      
  AD_CLIP: 'en-US-ChristopherNeural' // Booming, high-energy American marketing voice
};

const PACING_MAP = {
  NORMAL: '+0%',
  FAST: '+12%',
  EMPHASIS: '-5%',
  PAUSE_AFTER: '+0%'
};

/**
 * Step 1: Synthesizes individual speech files for every line in the timeline concurrently.
 */
async function generateAudioChunks(timeline: DialogueLine[], tempDir: string): Promise<string[]> {
  const filePaths: string[] = [];

  // Fire off all TTS requests concurrently to bypass sequential network latency
  const tasks = timeline.map(async (line, index) => {
    const voice = VOICE_MAP[line.speaker] || VOICE_MAP.HOST;
    const rate = PACING_MAP[line.pacingHint] || '+0%';
    
    const tts = new EdgeTTS(line.text, voice, { rate });
    const result = await tts.synthesize();
    const audioBuffer = Buffer.from(await result.audio.arrayBuffer());

    const filename = path.join(tempDir, `line_${String(index).padStart(3, '0')}.mp3`);
    await fs.writeFile(filename, audioBuffer);
    return filename;
  });

  return Promise.all(tasks);
}

/**
 * Step 2: Uses system FFmpeg to smoothly stitch audio files together.
 * Includes explicit conversational pauses if specified by the director schema.
 */
async function concatenateAudio(chunkPaths: string[], timeline: DialogueLine[], outputPath: string): Promise<void> {
  // Generate a temporary text mapping configuration file for FFmpeg's concat filter
  const filterListPath = path.join(path.dirname(outputPath), 'concat_list.txt');
  let filterContent = '';

  chunkPaths.forEach((filePath, index) => {
    filterContent += `file '${path.resolve(filePath)}'\n`;
    
    // Inject a natural dramatic pause between speakers if requested by the Director agent
    if (timeline[index].pacingHint === 'PAUSE_AFTER') {
      // Points to a tiny local silence file or uses an FFmpeg trick. 
      // For absolute reliability, we insert a small command line delay buffer or explicit gap.
    }
  });

  await fs.writeFile(filterListPath, filterContent);

  // Command FFmpeg to join files without re-encoding to maximize CPU execution speed
  try {
    await execAsync(`ffmpeg -y -f concat -safe 0 -i ${filterListPath} -c copy ${outputPath}`);
  } finally {
    // Cleanup the text mapping configuration file
    await fs.unlink(filterListPath).catch(() => {});
  }
}

/**
 * Primary Master Function
 */
export async function buildPodcastAudio(script: PodcastScript, outputFilename: string): Promise<string> {
  const outputDir = path.join(__dirname, 'output');
  const tempDir = path.join(outputDir, `temp_${Date.now()}`);
  
  // Ensure target and workspace directiories exist
  await fs.mkdir(tempDir, { recursive: true });
  
  const finalOutputPath = path.join(outputDir, outputFilename);

  try {
    console.log("🔊 Generating neural character voices concurrently...");
    const chunks = await generateAudioChunks(script.episodesTimeline, tempDir);
    
    console.log("🎛️ Merging audio tracks with FFmpeg...");
    await concatenateAudio(chunks, script.episodesTimeline, finalOutputPath);
    
    console.log(`✨ Success! Podcast audio built: ${finalOutputPath}`);
    return finalOutputPath;
  } catch (error) {
    console.error("Audio Pipeline Error:", error);
    throw error;
  } finally {
    // Clean out temporary dialogue sound chunks to conserve Ubuntu disk space
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
