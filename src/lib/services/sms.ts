import coolsms, { MessageType } from 'coolsms-node-sdk'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { Config } from './notion'

dayjs.extend(utc)
dayjs.extend(timezone)

const messageService = new coolsms(
  process.env.MESSAGE_API_KEY!,
  process.env.MESSAGE_API_SECRET!
)

function getApplyHalfYear(): string {
  return dayjs().format('YYYY') + (dayjs().month() < 6 ? '-1' : '-2')
}

function formatDate(dateString: string): string {
  return dayjs(dateString).tz('Asia/Seoul').format('M/D(ddd)')
}

export function deriveCompleteMessage(
  type: string,
  name: string,
  config: Config
): string {
  const applicationStart = formatDate(config.applicationPeriod.start)
  const applicationEnd = formatDate(config.applicationPeriod.end)
  const documentResult = formatDate(config.documentResultAnnouncement)
  const interviewStart = formatDate(config.interview.start)
  const interviewEnd = formatDate(config.interview.end)
  const finalResult = formatDate(config.finalResultAnnouncement)

  return `안녕하세요, ${name}님! DevKor에 지원해주셔서 감사합니다.
${type} 지원서가 성공적으로 제출되었습니다.

앞으로의 DevKor 리크루팅 일정은 다음과 같습니다.

- 서류 접수 기간 : ${applicationStart} - ${applicationEnd}
- 서류 합격자 발표 : ${documentResult}
- 면접 심사 기간 : ${interviewStart} - ${interviewEnd} (비대면 면접)
- 최종 합격자 발표 : ${finalResult}

면접은 서류 발표와 함께 안내될 예정이며, 선택하신 시간대내에서 10분 정도의 비대면 면접으로 진행됩니다.

다시 한 번 지원해주셔서 감사하다는 말씀 드리며, 면접 일정 안내를 기다려주세요!

DevKor 운영진 드림`
}

export async function sendSMS(to: string, content: string): Promise<void> {
  const applyHalfYear = getApplyHalfYear()
  const body = {
    from: '01052196349',
    to,
    subject: `[DevKor ${applyHalfYear} 리크루팅 지원 완료 안내]`,
    text: content,
    type: 'LMS' as MessageType,
    autoTypeDetect: false,
  }

  await messageService.sendOne(body)
}
