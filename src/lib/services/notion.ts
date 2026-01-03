import { Client } from '@notionhq/client'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
})

const CONFIG_DATABASE_ID = '23c1a845ed3e80c08df4d2f8ade23763'
const APPLICANT_DATABASE_ID = '2361a845ed3e80ebb039d4717d9e6124'

export interface Config {
  applicationPeriod: {
    start: string
    end: string
  }
  documentResultAnnouncement: string
  interview: {
    start: string
    end: string
    timeSlots: string[]
  }
  finalResultAnnouncement: string
  feQuestions: string[]
  beQuestions: string[]
  pmQuestions: string[]
  pdQuestions: string[]
}

// In-memory cache for config
let configCache: Config | null = null
let configCacheTime: number | null = null
const CACHE_TTL = 60 * 60 * 1000 // 1 hour

function parseMarkdownQuestions(content: string, sectionTitle: string): string[] {
  const regex = new RegExp(`## ${sectionTitle}\\s*([\\s\\S]*?)(?=## |$)`, 'i')
  const match = content.match(regex)
  if (!match) return []

  const section = match[1]
  const questions: string[] = []
  const lines = section.split('\n')

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
      const question = trimmed.replace(/^[-*]\s*/, '').trim()
      if (question) {
        questions.push(question)
      }
    }
  }

  return questions
}

function parseDateRange(dateStr: string): { start: string; end: string } {
  if (dateStr.includes('→')) {
    const [start, end] = dateStr.split('→').map(s => s.trim())
    return { start, end }
  }
  return { start: dateStr, end: dateStr }
}

function extractPropertyValue(properties: Record<string, unknown>, propertyName: string): string {
  const prop = properties[propertyName] as Record<string, unknown> | undefined
  if (!prop) return ''

  switch (prop.type) {
    case 'date': {
      const dateVal = prop.date as { start?: string; end?: string } | null
      if (dateVal?.start && dateVal?.end) {
        return `${dateVal.start} → ${dateVal.end}`
      }
      return dateVal?.start || ''
    }
    case 'rich_text': {
      const richText = prop.rich_text as Array<{ plain_text: string }> | undefined
      return richText?.map(t => t.plain_text).join('') || ''
    }
    case 'title': {
      const title = prop.title as Array<{ plain_text: string }> | undefined
      return title?.map(t => t.plain_text).join('') || ''
    }
    default:
      return ''
  }
}

interface NotionBlock {
  type: string
  heading_1?: { rich_text?: Array<{ plain_text: string }> }
  heading_2?: { rich_text?: Array<{ plain_text: string }> }
  heading_3?: { rich_text?: Array<{ plain_text: string }> }
  paragraph?: { rich_text?: Array<{ plain_text: string }> }
  bulleted_list_item?: { rich_text?: Array<{ plain_text: string }> }
  numbered_list_item?: { rich_text?: Array<{ plain_text: string }> }
}

async function getPageContentAsMarkdown(pageId: string): Promise<string> {
  const blocks = await notion.blocks.children.list({ block_id: pageId })
  let content = ''

  for (const block of blocks.results as NotionBlock[]) {
    switch (block.type) {
      case 'heading_1':
        content += `# ${block.heading_1?.rich_text?.map(t => t.plain_text).join('') || ''}\n\n`
        break
      case 'heading_2':
        content += `## ${block.heading_2?.rich_text?.map(t => t.plain_text).join('') || ''}\n\n`
        break
      case 'heading_3':
        content += `### ${block.heading_3?.rich_text?.map(t => t.plain_text).join('') || ''}\n\n`
        break
      case 'paragraph':
        content += `${block.paragraph?.rich_text?.map(t => t.plain_text).join('') || ''}\n\n`
        break
      case 'bulleted_list_item':
        content += `- ${block.bulleted_list_item?.rich_text?.map(t => t.plain_text).join('') || ''}\n`
        break
      case 'numbered_list_item':
        content += `1. ${block.numbered_list_item?.rich_text?.map(t => t.plain_text).join('') || ''}\n`
        break
    }
  }

  return content
}

export async function getConfig(): Promise<Config> {
  if (configCache && configCacheTime && Date.now() - configCacheTime < CACHE_TTL) {
    return configCache
  }

  const response = await notion.databases.query({
    database_id: CONFIG_DATABASE_ID,
  })

  if (!response.results || response.results.length === 0) {
    throw new Error('Config page not found')
  }

  const configPage = response.results[0] as { id: string; properties: Record<string, unknown> }
  const properties = configPage.properties

  const pageContent = await getPageContentAsMarkdown(configPage.id)

  const applicationPeriodStr = extractPropertyValue(properties, '서류접수기간')
  const interviewStr = extractPropertyValue(properties, '면접심사기간')
  const documentResultStr = extractPropertyValue(properties, '서류합격자발표')
  const finalResultStr = extractPropertyValue(properties, '최종합격자발표')

  const config: Config = {
    applicationPeriod: parseDateRange(applicationPeriodStr),
    documentResultAnnouncement: documentResultStr,
    interview: {
      ...parseDateRange(interviewStr),
      timeSlots: [],
    },
    finalResultAnnouncement: finalResultStr,
    feQuestions: parseMarkdownQuestions(pageContent, 'FE 질문'),
    beQuestions: parseMarkdownQuestions(pageContent, 'BE 질문'),
    pmQuestions: parseMarkdownQuestions(pageContent, 'PM 질문'),
    pdQuestions: parseMarkdownQuestions(pageContent, 'PD 질문'),
  }

  configCache = config
  configCacheTime = Date.now()

  return config
}

export async function isApplicationPeriodOpen(): Promise<boolean> {
  const config = await getConfig()
  const now = dayjs().tz('Asia/Seoul')
  const start = dayjs(config.applicationPeriod.start).tz('Asia/Seoul')
  const end = dayjs(config.applicationPeriod.end).tz('Asia/Seoul').endOf('day')

  return now.isAfter(start) && now.isBefore(end)
}

export async function isInterviewOpen(): Promise<boolean> {
  const config = await getConfig()
  const now = dayjs().tz('Asia/Seoul')
  const start = dayjs(config.interview.start).tz('Asia/Seoul')
  const end = dayjs(config.interview.end).tz('Asia/Seoul').endOf('day')

  return now.isAfter(start) && now.isBefore(end)
}

export async function getQuestionsByPosition(position: string): Promise<string[]> {
  const config = await getConfig()

  switch (position.toUpperCase()) {
    case 'FE':
      return config.feQuestions
    case 'BE':
      return config.beQuestions
    case 'PM':
      return config.pmQuestions
    case 'PD':
      return config.pdQuestions
    default:
      return []
  }
}

export interface ApplyData {
  name: string
  email: string
  phone: string
  major: string
  position: string
  studentId: string
  interviewTime: string[]
  answer: Record<string, string>
}

function calculateCurrentGeneration(): string {
  const now = dayjs()
  const currentYear = now.year()
  const currentMonth = now.month()

  const baseGeneration = 1
  const baseYear = 2020

  const yearDifference = currentYear - baseYear
  const generationOffsetFromYears = yearDifference * 2
  const generationOffsetFromHalf = currentMonth >= 6 ? 1 : 0

  const currentGeneration = baseGeneration + generationOffsetFromYears + generationOffsetFromHalf
  return `${currentGeneration}기`
}

function createTitleProperty(content: string) {
  return {
    title: [{ text: { content } }],
  }
}

function createTextProperty(content: string) {
  return {
    rich_text: [{ text: { content } }],
  }
}

function createEmailProperty(email: string) {
  return { email }
}

function createPhoneNumberProperty(phone: string) {
  return { phone_number: phone }
}

function createSelectProperty(name: string) {
  return { select: { name } }
}

function createMultiSelectProperty(names: string[]) {
  return { multi_select: names.map(name => ({ name })) }
}

type HeadingLevel = 1 | 2 | 3

interface NotionBlockInput {
  object: string
  type: string
  [key: string]: unknown
}

function createHeadingBlock(content: string, level: HeadingLevel = 2): NotionBlockInput {
  const blockType = `heading_${level}`
  return {
    object: 'block',
    type: blockType,
    [blockType]: {
      rich_text: [{ type: 'text', text: { content } }],
    },
  }
}

function createParagraphBlock(content: string): NotionBlockInput {
  return {
    object: 'block',
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content } }],
    },
  }
}

export async function saveApplication(data: ApplyData): Promise<{ id: string }> {
  const properties: Record<string, unknown> = {
    이름: createTitleProperty(data.name),
    이메일: createEmailProperty(data.email),
    '휴대폰 번호': createPhoneNumberProperty(data.phone),
    학과: createTextProperty(data.major),
    학번: createTextProperty(data.studentId),
    기수: createSelectProperty(calculateCurrentGeneration()),
    직군: createSelectProperty(data.position),
    '면접 일정': createMultiSelectProperty(
      data.interviewTime.map(time =>
        dayjs(time).tz('Asia/Seoul').format('YYYY-MM-DD HH:mm')
      )
    ),
  }

  const children: NotionBlockInput[] = []
  children.push(createHeadingBlock('질의응답', 2))

  for (const [question, answer] of Object.entries(data.answer)) {
    children.push(createHeadingBlock(question, 3), createParagraphBlock(answer))
  }

  const response = await notion.pages.create({
    parent: { database_id: APPLICANT_DATABASE_ID },
    properties: properties as Parameters<typeof notion.pages.create>[0]['properties'],
    children: children as Parameters<typeof notion.pages.create>[0]['children'],
  })

  return { id: response.id }
}

export async function getRecruitConfig() {
  const config = await getConfig()

  return {
    applicationPeriod: config.applicationPeriod,
    documentResultAnnouncement: config.documentResultAnnouncement,
    interview: config.interview,
    finalResultAnnouncement: config.finalResultAnnouncement,
    isApplicationPeriodOpen: await isApplicationPeriodOpen(),
    isInterviewPeriodOpen: await isInterviewOpen(),
  }
}
