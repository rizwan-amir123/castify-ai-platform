import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { generatePodcastScript } from './scriptGenerator';
import { buildPodcastAudio } from './audioGenerator';
import * as path from 'path';

// Establish a completely free connection to the local Ubuntu Redis instance
const redisConnection = new IORedis({ maxRetriesPerRequest: null });

export const PODCAST_QUEUE_NAME = 'podcast-generation-queue';

export function startWorker() {
  const worker = new Worker(
    PODCAST_QUEUE_NAME,
    async (job: Job) => {
      // FIX: Added includeAd to the destructured variables here
      const { topic, style, jobId, includeAd } = job.data;
      
      try {
        await job.updateProgress({ status: 'generating_script', percentage: 20 });
        console.log(`[Job ${jobId}]: Generating dynamic script layout...`);
        
        // Pass includeAd down to the generator service safely
        const script = await generatePodcastScript(topic, style, includeAd);

        await job.updateProgress({ status: 'synthesizing_audio', percentage: 50 });
        console.log(`[Job ${jobId}]: Rendering neural character matrix...`);
        const outputFilename = `${jobId}.mp3`;
        
        await buildPodcastAudio(script, outputFilename);

        await job.updateProgress({ 
          status: 'completed', 
          percentage: 100, 
          fileUrl: `/static/${outputFilename}` 
        });
        console.log(`[Job ${jobId}]: Successfully built target artifact.`);
        
        return { fileUrl: `/static/${outputFilename}` };
      } catch (error: any) {
        console.error(`[Job ${jobId}] Failed execution window:`, error);
        await job.updateProgress({ status: 'failed', percentage: 100, error: error.message });
        throw error;
      }
    },
    { connection: redisConnection, concurrency: 1 }
  );

  worker.on('failed', (job, err) => {
    console.error(`🚨 Job ${job?.id} permanently failed: ${err.message}`);
  });
}
