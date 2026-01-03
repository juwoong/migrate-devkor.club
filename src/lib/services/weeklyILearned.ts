/**
 * Weekly I Learned 서비스
 * Notion에서 Weekly I Learned 데이터를 조회하고 변환
 * devkor.club-back에서 마이그레이션
 */

import { Client } from '@notionhq/client'
import { NotionToMarkdown } from 'notion-to-md'
import type { WeeklyILearnedSimple } from '@/types/blog'

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
})

const WEEKLY_I_LEARNED_DATABASE_ID = '1c61a845ed3e802b8435c96614262b82'

interface NotionPage {
  id: string
  created_time: string
  last_edited_time: string
  url: string
  cover: {
    type: 'external' | 'file'
    external?: { url: string }
    file?: { url: string }
  } | null
  properties: {
    '제목': {
      title: Array<{ plain_text: string }>
    }
    '작성자': {
      rich_text: Array<{ plain_text: string }>
    }
    '직군': {
      select: { name: string } | null
    }
    '키워드': {
      multi_select: Array<{ name: string }>
    }
  }
}

/**
 * Notion 페이지를 Simple 타입으로 변환
 */
function pageToSimple(page: NotionPage): WeeklyILearnedSimple {
  let coverImage: string | null = null
  if (page.cover) {
    if (page.cover.type === 'external' && page.cover.external) {
      coverImage = page.cover.external.url
    } else if (page.cover.type === 'file' && page.cover.file) {
      coverImage = page.cover.file.url
    }
  }

  return {
    id: page.id,
    title: page.properties['제목']?.title?.[0]?.plain_text || '제목 없음',
    author: page.properties['작성자']?.rich_text?.[0]?.plain_text || '작성자 없음',
    position: page.properties['직군']?.select?.name || null,
    keywords: page.properties['키워드']?.multi_select?.map(item => item.name) || [],
    createdTime: page.created_time,
    lastEditedTime: page.last_edited_time,
    url: page.url,
    coverImage,
  }
}

/**
 * Notion 페이지 내용을 Markdown으로 변환
 */
export async function getPageContentAsMarkdown(
  pageId: string
): Promise<{ content: string; coverImage: string | null }> {
  const n2m = new NotionToMarkdown({ notionClient: notion })

  // 이미지 커스텀 트랜스포머
  n2m.setCustomTransformer('image', async (block) => {
    const { image } = block as { id: string; image?: { type: string; external?: { url: string }; file?: { url: string } } }
    if (!image) return ''

    let imageUrl = ''
    if (image.type === 'external' && image.external) {
      imageUrl = image.external.url
    } else if (image.type === 'file' && image.file) {
      // Notion 이미지 URL을 공개 URL로 변환
      const workspaceDomain = 'devkor-official.notion.site'
      const url = image.file.url.split('?')[0]
      imageUrl = `https://${workspaceDomain}/image/${encodeURIComponent(url)}?table=block&id=${block.id}&cache=v2`
    }

    return imageUrl ? `![image](${imageUrl})` : ''
  })

  const mdBlocks = await n2m.pageToMarkdown(pageId)

  // 첫 번째 이미지를 커버 이미지로 사용
  let coverImage: string | null = null
  const firstImageBlock = mdBlocks.find(block => block.type === 'image')
  if (firstImageBlock) {
    const imageUrlMatch = firstImageBlock.parent.match(/\(([^)]+)\)/)
    if (imageUrlMatch && imageUrlMatch[1]) {
      coverImage = imageUrlMatch[1]
    }
  }

  const content = n2m.toMarkdownString(mdBlocks).parent
  return { content, coverImage }
}

/**
 * 모든 Weekly I Learned 조회 (startDate 이후)
 */
export async function getAllWeeklyILearnedSimple(
  startDate: string
): Promise<WeeklyILearnedSimple[]> {
  const allItems: WeeklyILearnedSimple[] = []
  let hasMore = true
  let startCursor: string | undefined

  while (hasMore) {
    const response = await notion.databases.query({
      database_id: WEEKLY_I_LEARNED_DATABASE_ID,
      filter: {
        timestamp: 'last_edited_time',
        last_edited_time: { on_or_after: startDate },
      },
      sorts: [{ timestamp: 'last_edited_time', direction: 'ascending' }],
      start_cursor: startCursor,
      page_size: 100,
    })

    const items = (response.results as unknown as NotionPage[]).map(pageToSimple)
    allItems.push(...items)

    hasMore = response.has_more
    startCursor = response.next_cursor || undefined
  }

  return allItems
}
