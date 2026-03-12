export interface VideoItem {
  id: number
  title: string
  topic: string
  genre: string
  format: string
  vstyle: string
  voice: string
  script: string
  hashtags: string
  virality: number
  status: 'ready' | 'posted' | 'posting'
  audioUrl?: string
  videoUrl?: string
  createdAt: string
  postedAt?: string
}

export interface PlatformStats {
  name: string
  icon: string
  color: string
  connected: boolean
  subs?: number
  followers?: number
  watchHours?: number
  views: number
  videos?: number
  reels?: number
}

export interface Platforms {
  youtube: PlatformStats
  tiktok: PlatformStats
  instagram: PlatformStats
}
