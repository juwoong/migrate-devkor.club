/**
 * Blog 서비스
 * Post CRUD 및 Weekly I Learned 동기화 로직
 * devkor.club-back에서 마이그레이션
 */

import { supabaseAdmin } from '@/lib/supabase/admin'
import { v4 as uuidv4 } from 'uuid'
import type { Post, CreatePostRequest, UpdatePostRequest, Position } from '@/types/blog'
import { getAllWeeklyILearnedSimple, getPageContentAsMarkdown } from './weeklyILearned'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const VALID_POSITIONS: Position[] = ['BE', 'FE', 'PM', 'PD', 'DevOps']

/**
 * Position 문자열 검증 및 변환
 */
function toPosition(positionString: string | null): Position {
  if (!positionString) {
    throw new Error('Position is required')
  }

  if (!VALID_POSITIONS.includes(positionString as Position)) {
    throw new Error(`Invalid position: ${positionString}. Must be one of: ${VALID_POSITIONS.join(', ')}`)
  }

  return positionString as Position
}

/**
 * 게시물 생성
 */
export async function createPost(data: CreatePostRequest): Promise<Post> {
  const id = uuidv4()
  const now = new Date().toISOString()

  const { data: post, error } = await supabaseAdmin
    .from('posts')
    .insert({
      id,
      title: data.title,
      content: data.content,
      author: data.author,
      position: data.position,
      tags: data.tags || [],
      coverImageUrl: data.coverImageUrl || null,
      token: data.token || null,
      viewCount: 0,
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now,
      deletedAt: null,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create post: ${error.message}`)
  }

  return post
}

/**
 * 게시물 수정
 */
export async function updatePost(id: string, data: UpdatePostRequest): Promise<Post> {
  const updateData: Record<string, unknown> = {}

  if (data.title !== undefined) updateData.title = data.title
  if (data.content !== undefined) updateData.content = data.content
  if (data.position !== undefined) updateData.position = data.position
  if (data.tags !== undefined) updateData.tags = data.tags
  if (data.coverImageUrl !== undefined) updateData.coverImageUrl = data.coverImageUrl
  if (data.token !== undefined) updateData.token = data.token

  const { data: post, error } = await supabaseAdmin
    .from('posts')
    .update(updateData)
    .eq('id', id)
    .is('deletedAt', null)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new Error(`Post not found: ${id}`)
    }
    throw new Error(`Failed to update post: ${error.message}`)
  }

  return post
}

/**
 * 게시물 삭제 (soft delete)
 */
export async function deletePost(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('posts')
    .update({ deletedAt: new Date().toISOString() })
    .eq('id', id)
    .is('deletedAt', null)

  if (error) {
    throw new Error(`Failed to delete post: ${error.message}`)
  }
}

/**
 * 제목으로 게시물 찾기
 */
export async function findPostByTitle(title: string): Promise<Post | null> {
  const { data, error } = await supabaseAdmin
    .from('posts')
    .select('*')
    .eq('title', title)
    .is('deletedAt', null)
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to find post by title: ${error.message}`)
  }

  return data
}

/**
 * token으로 게시물 찾기 (Notion page ID)
 */
export async function findPostByToken(token: string): Promise<Post | null> {
  const { data, error } = await supabaseAdmin
    .from('posts')
    .select('*')
    .eq('token', token)
    .is('deletedAt', null)
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to find post by token: ${error.message}`)
  }

  return data
}

/**
 * Weekly I Learned 동기화
 * Notion에서 Weekly I Learned 데이터를 가져와 posts 테이블에 upsert
 */
export async function synchronizeWeeklyILearned(startDate: string): Promise<Post[]> {
  const weeklyILearneds = await getAllWeeklyILearnedSimple(startDate)
  const results: Post[] = []

  for (const weekly of weeklyILearneds) {
    try {
      const { content, coverImage } = await getPageContentAsMarkdown(weekly.id)
      const position = toPosition(weekly.position)

      // token(Notion page ID)으로 기존 게시물 확인
      let existingPost = await findPostByToken(weekly.id)

      // token으로 못찾으면 제목으로 검색 (하위 호환)
      if (!existingPost) {
        existingPost = await findPostByTitle(weekly.title)
      }

      if (existingPost) {
        // 업데이트
        const updated = await updatePost(existingPost.id, {
          title: weekly.title,
          content,
          position,
          tags: weekly.keywords,
          coverImageUrl: coverImage || weekly.coverImage,
          token: weekly.id,
        })
        results.push(updated)
      } else {
        // 새로 생성
        const created = await createPost({
          title: weekly.title,
          content,
          author: weekly.author,
          position,
          tags: weekly.keywords,
          coverImageUrl: coverImage || weekly.coverImage,
          token: weekly.id,
          createdAt: dayjs(weekly.createdTime).tz('Asia/Seoul').toISOString(),
          updatedAt: dayjs(weekly.lastEditedTime).tz('Asia/Seoul').toISOString(),
        })
        results.push(created)
      }
    } catch (error) {
      // 개별 실패는 로깅하고 계속 진행
      console.error(`Failed to sync: ${weekly.title}`, error)
    }
  }

  return results
}
