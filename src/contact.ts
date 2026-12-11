export interface Inquiry {
  name: string
  email: string
  project: string
  message: string
}

export function formatInquiry(inquiry: Inquiry) {
  return {
    subject: 'Projeto para a GR · ' + inquiry.project,
    body: [inquiry.name, inquiry.email, '', inquiry.message].join('\n'),
  }
}

export function isInquiry(value: unknown): value is Inquiry {
  if (!value || typeof value !== 'object') return false
  const { name, email, project, message } = value as Record<string, unknown>
  const line = (s: unknown, limit: number): s is string =>
    typeof s === 'string' && s.trim().length > 0 && s.length <= limit && !/[\r\n\0]/.test(s)
  return (
    line(name, 90) &&
    line(email, 254) &&
    /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) &&
    line(project, 60) &&
    typeof message === 'string' &&
    message.trim().length >= 10 &&
    message.length <= 1500
  )
}
