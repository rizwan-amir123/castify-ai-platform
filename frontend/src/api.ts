// Replace this placeholder string with the physical IP your Ubuntu machine spits out above
const UBUNTU_HOST_IP = '192.168.10.30'; 
const BASE_URL = `http://${UBUNTU_HOST_IP}:5001/api`;
export const STATIC_URL = `http://${UBUNTU_HOST_IP}:5001`;

export interface PodcastJobResponse {
  jobId: string;
  status: 'pending' | 'generating_script' | 'synthesizing_audio' | 'completed' | 'failed';
  progress: number;
  resultUrl: string | null;
  error: string | null;
}

/**
 * Dispatches a generation request directly to our backend queue
 */
export async function startPodcastGeneration(
  topic: string, 
  style: string = 'casual', 
  includeAd: boolean = false // Added flag here
): Promise<string> {
  const response = await fetch(`${BASE_URL}/podcast/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, style, includeAd }), // Sent down the wire
  });

  if (!response.ok) throw new Error('Failed to initiate generation sequence.');
  const data = await response.json();
  return data.jobId;
}

/**
 * Polls the job tracker endpoint for status updates
 */
export async function checkPodcastStatus(jobId: string): Promise<PodcastJobResponse> {
  const response = await fetch(`${BASE_URL}/podcast/status/${jobId}`);
  if (!response.ok) throw new Error('Failed to read engine task state.');
  return await response.json();
}
