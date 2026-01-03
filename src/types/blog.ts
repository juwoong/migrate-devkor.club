/**
 * Blog 관련 타입 정의
 * devkor.club-back에서 마이그레이션
 */

// Position enum
export type Position = 'BE' | 'FE' | 'PM' | 'PD' | 'DevOps'

// Post entity (Supabase posts table)
export interface Post {
  id: string
  title: string
  content: string
  coverImageUrl: string | null
  viewCount: number
  token: string | null
  author: string
  position: Position
  tags: string[]
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

// Create post request
export interface CreatePostRequest {
  title: string
  content: string
  author: string
  position: Position
  tags: string[]
  coverImageUrl?: string | null
  token?: string | null
  createdAt?: string
  updatedAt?: string
}

// Update post request
export interface UpdatePostRequest {
  title?: string
  content?: string
  position?: Position
  tags?: string[]
  coverImageUrl?: string | null
  token?: string | null
}

// Sync request for Weekly I Learned
export type OuterSourceType = 'WEEKLY_I_LEARNED'

export interface SyncRequest {
  startDate: string
  type: OuterSourceType
}

// Weekly I Learned simple type (from Notion)
export interface WeeklyILearnedSimple {
  id: string
  title: string
  author: string
  position: string | null
  keywords: string[]
  createdTime: string
  lastEditedTime: string
  url: string
  coverImage: string | null
}

// API Response format
export interface ApiResponse<T> {
  data: T
  message: string
  status: number
}

// Paginated response
export interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  size: number
}
