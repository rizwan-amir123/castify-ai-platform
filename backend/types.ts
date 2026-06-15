export type Speaker = 'HOST' | 'EXPERT' | 'SKEPTIC';
export type Pacing = 'NORMAL' | 'FAST' | 'EMPHASIS' | 'PAUSE_AFTER';

export interface DialogueLine {
  speaker: Speaker;
  text: string;
  pacingHint: Pacing;
}

export interface PodcastScript {
  podcastTitle: string;
  runtimeTargetSeconds: number;
  episodesTimeline: DialogueLine[];
}

export type JobStatus = 'pending' | 'generating_script' | 'synthesizing_audio' | 'completed' | 'failed';

export interface JobState {
  id: string;
  topic: string;
  style: string;
  status: JobStatus;
  progress: number;
  resultUrl?: string;
  error?: string;
}

// backend/types.ts
export type Speaker = 'HOST' | 'EXPERT' | 'SKEPTIC' | 'AD_CLIP'; // Added AD_CLIP
export type Pacing = 'NORMAL' | 'FAST' | 'EMPHASIS' | 'PAUSE_AFTER';

export interface DialogueLine {
  speaker: Speaker;
  text: string;
  pacingHint: Pacing;
}

export interface PodcastScript {
  podcastTitle: string;
  runtimeTargetSeconds: number;
  episodesTimeline: DialogueLine[];
}
