export type LetterReceptionKind = 'email' | 'original'

export interface LetterReceptionLetter {
  type: 'warranty' | 'entrust'
  id: number
  agent: string | null
  port: string | null
  valid_from: string
  valid_to: string
  email_received_at: string | null
  email_received_by: string | null
  original_received_at: string | null
  original_received_by: string | null
}

export interface LetterReceptionSummary {
  total: number
  email: number
  original: number
  email_date: string | null
  original_date: string | null
}

export interface LetterReceptionClient {
  consignee_id: number
  name: string
  warranty: LetterReceptionSummary
  entrust: LetterReceptionSummary
  letters: LetterReceptionLetter[]
}

export interface LetterReceptionFilters {
  year: number
  status?: string
  search?: string
}
