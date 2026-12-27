export type AcademicPeriodLike = {
  id: number | string
  registrationNumber?: string | null
  year?: number | null
  startDate: string | Date
  endDate: string | Date
}
