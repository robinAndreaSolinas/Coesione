// Le URL che iniziano con / sono relative al prefisso di pubblicazione (VITE_BASE).
export function withBase(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path
}

const API_BASE = withBase(import.meta.env.VITE_API_URL || '/api/v1')

export interface ApiUser {
  id: string
  name: string
  email: string
  active: boolean
  role: string
}

export type ApiKeyType = 'jwt' | 'api_key' | 'secret_client' | 'token_json' | 'piano_esp'

export interface ApiKeyEntry {
  hash: string
  name: string
  source: string
  type: ApiKeyType
  createdAt: number
}

export interface ApiObjective {
  id: string
  title: string
  category: string
  path: string
  value: number
  unit: string
}

export interface PageVisibility {
  isPublic: boolean
  isVisibleForUsers: boolean
}

export interface NewsletterMetrics {
  openRate: number
  clickRate: number
  subscribersTotal: number
  subscribersActive: number
  sentTotal: number
  /** Gradimento survey, già in percentuale (es. 83.5). Null se API assente. */
  feedbackPositiveRate: number | null
  feedbackResponses: number
}

export interface NewsletterDailyPoint {
  day: string
  sent: number
  open: number
  click: number
  openRate: number
  clickRate: number
  subscribersTotal: number
}

export interface NewsletterCampaignRow {
  sendDate: string
  sent: number
  open: number
  click: number
  openRate: number
  clickRate: number
}

export interface SiteMetrics {
  uniqueUsers: number
  pageviews: number
  articlesDigitalCount: number
  articlesPrintedCount: number
  articlesPublishedCount: number
}

export interface VideoDailyPoint {
  date: string
  stream: number
  vth: number
  watchedSeconds: number
}

export interface VideoStats {
  audiovisualCount: number
  audience: number
  minutesWatched: number
  vthAvg: number
  daily: VideoDailyPoint[]
}

export interface SocialSummaryData {
  interactionsTotal: number
  reachTotal: number
  sharesTotal: number
  commentsTotal: number
  engagementRateTotalPercent: number
  postsCount: number
}

export interface SocialPlatformPoint {
  reach: number
  reachTotal?: number
  interactions: number
  engagementRatePercent: number
  postsCount: number
}

export interface SocialPlatformsData {
  facebook: SocialPlatformPoint
  instagram: SocialPlatformPoint
  x: SocialPlatformPoint
  tiktok: SocialPlatformPoint
}

export interface SocialPostCountData {
  all?: number
  facebook?: number
  instagram?: number
  x?: number
  tiktok?: number
  youtube?: number
  other?: number
  total?: number
  unique_count?: number
  duplicate_count?: number
  postsCount?: number
}

export interface SocialDashboardData {
  summary: SocialSummaryData
  platforms: SocialPlatformsData
  postCount: SocialPostCountData
}

export interface ApiMetricSummary {
  category: string
  key: string
  title: string
  unit: string
  goal: number
  current: number
}

export interface SondaggiStats {
  surveysCount: number
  participantsCount: number
  totalResponses: number
  engagementRatePercent: number
  satisfactionScore: number | null
  satisfactionResponses: number
  regionalDevelopmentRatePercent: number | null
  regionalDevelopmentAverage: number
  regionalDevelopmentResponses: number
  regionalDevelopmentBySheet: Record<string, number>
}

function getToken(): string | null {
  return localStorage.getItem('coesione-token')
}

export function decodeToken(): { role?: string } | null {
  const token = getToken()
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return { role: payload.role }
  } catch {
    return null
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${path}`
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(url, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data as T
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: ApiUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => request<ApiUser>('/auth/me'),
    updateMe: (data: { name?: string; email?: string; currentPassword?: string; newPassword?: string }) =>
      request<ApiUser>('/auth/me', { method: 'PATCH', body: JSON.stringify(data) }),
    logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  },
  users: {
    list: () => request<ApiUser[]>('/users'),
    create: (data: { name: string; email: string; password: string; role?: string }) =>
      request<ApiUser>('/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<ApiUser & { password?: string }>) =>
      request<ApiUser>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE' }),
  },
  apiKeys: {
    list: () => request<ApiKeyEntry[]>('/api-keys'),
    create: (data: { name: string; type: ApiKeyType; key: string | Record<string, unknown> }) =>
      request<ApiKeyEntry>('/api-keys', { method: 'POST', body: JSON.stringify(data), cache: 'no-store' }),
    update: (hash: string, data: { name?: string; source?: string; type?: ApiKeyType; key?: string | Record<string, unknown> }) =>
      request<ApiKeyEntry>(`/api-keys/${hash}`, { method: 'PUT', body: JSON.stringify(data), cache: 'no-store' }),
    delete: (hash: string) => request<void>(`/api-keys/${hash}`, { method: 'DELETE' }),
  },
  objectives: {
    list: () => request<ApiObjective[]>('/objectives'),
    update: (id: string, data: { value: number; unit: string }) =>
      request<ApiObjective>(`/objectives/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  pages: {
    getVisibility: () => request<Record<string, PageVisibility>>('/pages/visibility'),
    getPageVisibility: (pageKey: string) =>
      request<PageVisibility>(`/pages/visibility/${pageKey}`),
    setVisibility: (pageKey: string, data: PageVisibility) =>
      request<PageVisibility>(`/pages/visibility/${pageKey}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },
  newsletter: {
    getMetrics: () => request<NewsletterMetrics>('/newsletter/metrics'),
    getDailyMetrics: () => request<NewsletterDailyPoint[]>('/newsletter/metrics/daily'),
    getCampaigns: () =>
      request<{ campaigns: NewsletterCampaignRow[]; openRate: number; clickRate: number }>(
        '/newsletter/campaigns',
      ),
  },
  site: {
    getMetrics: () => request<SiteMetrics>('/site/metrics'),
  },
  video: {
    getStats: () => request<VideoStats>('/video/stats'),
  },
  sondaggi: {
    getStats: () => request<SondaggiStats>('/sondaggi/stats'),
  },
  social: {
    summary: () => request<{ success: boolean; data: SocialSummaryData }>('/social/summary'),
    platforms: () => request<{ success: boolean; data: SocialPlatformsData }>('/social/platforms'),
    postCount: () => request<{ success: boolean; data: SocialPostCountData }>('/social/post-count'),
    dashboard: () => request<{ success: boolean; data: SocialDashboardData }>('/social/dashboard'),
  },
  metrics: {
    summary: () => request<ApiMetricSummary[]>('/metrics/summary'),
  },
}
