export type NotificationType = 'absence' | 'risk_confirmed' | 'announcement'

export type NotificationContent = {
  type: NotificationType
  title: string
  message: string
  sourceId: string
}

/**
 * @summary
 * Builds the guardian notification content for a recorded absence.
 *
 * @param args - Student name, subject, class, date and attendance ID.
 * @returns Notification content.
 *
 * @example
 * ```ts
 * buildAbsenceNotification({ studentName: 'Ana', subject: 'Matemática', className: '1º A', dateLabel: '25/12/2026', attendanceId: 3 })
 * ```
 */
export function buildAbsenceNotification(args: {
  studentName: string
  subject: string
  className: string
  dateLabel: string
  attendanceId: string | number
}): NotificationContent {
  return {
    type: 'absence',
    title: 'Falta registrada',
    message: `Foi registrada uma falta para ${args.studentName} em ${args.subject} (${args.className}) no dia ${args.dateLabel}.`,
    sourceId: `attendance:${args.attendanceId}:absence`,
  }
}

/**
 * @summary
 * Builds the guardian notification content for a confirmed risk alert.
 *
 * @param args - Student name, subject, class, criterion, observed value and alert ID.
 * @returns Notification content.
 *
 * @example
 * ```ts
 * buildConfirmedRiskNotification({ ... })
 * ```
 */
export function buildConfirmedRiskNotification(args: {
  studentName: string
  subject: string
  className: string
  criterion: string
  observed: number
  alertId: string | number
}): NotificationContent {
  const criterionLabel = args.criterion === 'average' ? 'média' : 'frequência'
  const valueLabel = args.criterion === 'absence' ? `${args.observed}% de faltas` : `média ${args.observed}`
  return {
    type: 'risk_confirmed',
    title: 'Alerta de risco confirmado',
    message: `Foi confirmado um alerta de ${criterionLabel} para ${args.studentName} (${args.subject}, ${args.className}): ${valueLabel}.`,
    sourceId: `risk-alert:${args.alertId}:confirmed`,
  }
}

/**
 * @summary
 * Validates the fields of a guardian-to-teacher message.
 *
 * @param args - Recipient, subject and body.
 * @returns An error message, or null when valid.
 *
 * @example
 * ```ts
 * validateMessageInput({ to: '4', subject: 'Dúvida', body: 'Olá' }) // null
 * ```
 */
export function validateMessageInput(args: {
  to: string
  subject: string
  body: string
}): string | null {
  if (!args.to || !args.subject || !args.body) {
    return 'Preencha professor, assunto e mensagem.'
  }
  return null
}
