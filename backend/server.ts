import Fastify from 'fastify';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import * as path from 'path';
import { fastifyStatic } from '@fastify/static';
import { startWorker, PODCAST_QUEUE_NAME } from './queueWorker';

const fastify = Fastify({ logger: true });
const redisConnection = new IORedis({ maxRetriesPerRequest: null });

// Initialize the execution dispatcher queue
const podcastQueue = new Queue(PODCAST_QUEUE_NAME, { connection: redisConnection });

// Expose the static build directory so mobile devices can read/stream files
fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'output'),
  prefix: '/static/',
});

/**
 * Route 1: Request creation endpoint (Dispatched immediately to Redis)
 */
fastify.post('/api/podcast/generate', async (request, reply) => {
  // Pull includeAd directly from request parameters
  const { topic, style = 'casual', includeAd = false } = request.body as { 
    topic: string; 
    style?: string; 
    includeAd?: boolean; 
  };

  if (!topic) {
    return reply.status(400).send({ error: 'A search or discussion topic is mandatory.' });
  }

  const jobId = `pod_${Date.now()}_${Math.random().toString(36).substring(4, 8)}`;

  // Pass it directly to the Redis background queue payload
  await podcastQueue.add(jobId, { topic, style, jobId, includeAd }, { jobId });

  return reply.status(202).send({
    jobId,
    status: 'pending'
  });
});

/**
 * Route 2: Live status lookup endpoint (Polled by React Native)
 */
fastify.get('/api/podcast/status/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const job = await podcastQueue.getJob(id);

  if (!job) {
    return reply.status(404).send({ error: 'Requested process generation handle not found.' });
  }

  const progress = job.progress || { status: 'pending', percentage: 0 };
  const isCompleted = await job.isCompleted();
  
  return reply.send({
    jobId: id,
    status: progress.status,
    progress: progress.percentage,
    resultUrl: isCompleted ? job.returnvalue?.fileUrl : null,
    error: progress.error || null
  });
});

// Launch System Instance
const start = async () => {
  try {
    // Spin up background worker thread parallel to interface API
    startWorker();

    await fastify.listen({ port: 5001, host: '0.0.0.0' }); // 0.0.0.0 allows local WiFi device testing
    console.log(`🚀 Edge Podcast Cluster Online -> Running on port 5001`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
