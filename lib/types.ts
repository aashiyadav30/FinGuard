export type RiskLevel = 'high' | 'medium' | 'low'

export type DecisionType = 'Approve' | 'Reject' | 'Manual Review' | 'Escalate'

export type DocumentType =
  | 'Invoice'
  | 'Purchase Order'
  | 'Bank Statement'
  | 'Receipt'
  | 'Contract'

export type AgentStatus = 'pending' | 'running' | 'completed'

export interface ExtractedEntity {
  label: string
  value: string
}

export interface DetectedRisk {
  id: string
  title: string
  severity: RiskLevel
  description: string
}

export interface AgentDefinition {
  id: number
  name: string
  role: string
  responsibilities: string[]
}

export interface AgentRun {
  id: number
  name: string
  role: string
  status: AgentStatus
  logs: string[]
  startedAt?: string
  completedAt?: string
}

export interface FraudDocument {
  id: string
  fileName: string
  docType: DocumentType
  vendor: string
  invoiceNumber: string
  amount: number
  gstin: string
  invoiceDate: string
  uploadedAt: string
  riskScore: number
  fraudProbability: number
  confidence: number
  riskLevel: RiskLevel
  decision: DecisionType
  financialExposure: number
  reviewedBy: string
  status: 'Processed' | 'Pending Review' | 'Under Investigation'
  entities: ExtractedEntity[]
  detectedRisks: DetectedRisk[]
  aiExplanation: string
  recommendations: string[]
}

export interface AuditEntry {
  id: string
  documentId: string
  documentName: string
  vendor: string
  riskScore: number
  riskLevel: RiskLevel
  action: string
  status: string
  reviewedBy: string
  timestamp: string
}

export interface DashboardStat {
  key: string
  label: string
  value: string
  delta: string
  trend: 'up' | 'down' | 'neutral'
}
