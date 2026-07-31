import type {
  AgentDefinition,
  AuditEntry,
  DashboardStat,
  FraudDocument,
} from './types'

export const dashboardStats: DashboardStat[] = [
  { key: 'processed', label: 'Documents Processed', value: '12,480', delta: '+4.2%', trend: 'up' },
  { key: 'high', label: 'High Risk Documents', value: '318', delta: '+1.1%', trend: 'up' },
  { key: 'medium', label: 'Medium Risk', value: '946', delta: '-0.6%', trend: 'down' },
  { key: 'low', label: 'Low Risk', value: '11,216', delta: '+3.4%', trend: 'up' },
  { key: 'prevented', label: 'Fraud Prevented', value: '₹ 8.42 Cr', delta: '+12.8%', trend: 'up' },
  { key: 'pending', label: 'Pending Reviews', value: '57', delta: '-9.0%', trend: 'down' },
]

export const fraudTrend = [
  { month: 'Jan', detected: 42, prevented: 38 },
  { month: 'Feb', detected: 51, prevented: 47 },
  { month: 'Mar', detected: 63, prevented: 55 },
  { month: 'Apr', detected: 48, prevented: 44 },
  { month: 'May', detected: 72, prevented: 66 },
  { month: 'Jun', detected: 81, prevented: 74 },
  { month: 'Jul', detected: 69, prevented: 64 },
  { month: 'Aug', detected: 88, prevented: 80 },
  { month: 'Sep', detected: 76, prevented: 71 },
]

export const riskDistribution = [
  { name: 'Low Risk', value: 11216, color: 'var(--success)' },
  { name: 'Medium Risk', value: 946, color: 'var(--warning)' },
  { name: 'High Risk', value: 318, color: 'var(--danger)' },
]

export const vendorAnalysis = [
  { vendor: 'Meridian Supplies', flagged: 24, total: 210 },
  { vendor: 'Orbit Traders', flagged: 41, total: 180 },
  { vendor: 'Sunrise Logistics', flagged: 9, total: 320 },
  { vendor: 'Apex Infratech', flagged: 33, total: 145 },
  { vendor: 'Nimbus Retail', flagged: 6, total: 275 },
  { vendor: 'Vega Enterprises', flagged: 18, total: 132 },
]

export const agentDefinitions: AgentDefinition[] = [
  {
    id: 1,
    name: 'Document Understanding Agent',
    role: 'OCR & Entity Extraction',
    responsibilities: [
      'Optical Character Recognition (OCR)',
      'Identify document type',
      'Extract vendor & invoice number',
      'Extract amount, GST and dates',
    ],
  },
  {
    id: 2,
    name: 'Fraud Detection Agent',
    role: 'Anomaly & Fraud Signals',
    responsibilities: [
      'Duplicate invoice detection',
      'Fake vendor detection',
      'Amount manipulation checks',
      'Fake GSTIN validation',
      'Suspicious payment terms',
      'Invoice tampering analysis',
    ],
  },
  {
    id: 3,
    name: 'Risk Assessment Agent',
    role: 'Scoring & Exposure',
    responsibilities: [
      'Calculate overall risk score',
      'Estimate financial exposure',
      'Determine priority',
      'Assess business impact',
    ],
  },
  {
    id: 4,
    name: 'Decision Agent',
    role: 'Recommendation & Audit',
    responsibilities: [
      'Generate final recommendation',
      'Produce detailed audit report',
      'List actionable recommendations',
    ],
  },
]

export const agentLogSequences: Record<number, string[]> = {
  1: [
    'Loading document into OCR pipeline...',
    'Text layer extracted (98.4% confidence).',
    'Document classified as: Tax Invoice.',
    'Extracted vendor: Orbit Traders Pvt. Ltd.',
    'Extracted invoice no: ORB/2026/00417, amount ₹ 4,85,200.',
    'GSTIN parsed: 29ABCDE1234F1Z5 · Dates normalised.',
  ],
  2: [
    'Cross-referencing invoice hash against 12,480 records...',
    'Match found: near-duplicate of INV ORB/2026/00391.',
    'Vendor bank account changed 3 days before submission.',
    'GSTIN status: filing gap detected in returns.',
    'Line-item totals exceed PO ceiling by 18.6%.',
    'Fraud score computed: 0.87 (High).',
  ],
  3: [
    'Aggregating fraud signals and historical priors...',
    'Financial exposure estimated at ₹ 4,85,200.',
    'Priority set to CRITICAL (P1).',
    'Business impact: potential duplicate disbursement.',
    'Overall risk score: 88 / 100.',
  ],
  4: [
    'Weighing detection confidence against policy thresholds...',
    'Policy FIN-2026-11 triggered: high-value anomaly.',
    'Recommendation: REJECT & escalate to investigation.',
    'Audit report generated and signed.',
  ],
}

export const fraudDocuments: FraudDocument[] = [
  {
    id: 'DOC-2026-0417',
    fileName: 'orbit_invoice_apr2026.pdf',
    docType: 'Invoice',
    vendor: 'Orbit Traders Pvt. Ltd.',
    invoiceNumber: 'ORB/2026/00417',
    amount: 485200,
    gstin: '29ABCDE1234F1Z5',
    invoiceDate: '2026-04-12',
    uploadedAt: '2026-07-27 10:42',
    riskScore: 88,
    fraudProbability: 87,
    confidence: 94,
    riskLevel: 'high',
    decision: 'Reject',
    financialExposure: 485200,
    reviewedBy: 'System (Auto)',
    status: 'Under Investigation',
    entities: [
      { label: 'Vendor', value: 'Orbit Traders Pvt. Ltd.' },
      { label: 'Invoice No.', value: 'ORB/2026/00417' },
      { label: 'Amount', value: '₹ 4,85,200' },
      { label: 'GSTIN', value: '29ABCDE1234F1Z5' },
      { label: 'Invoice Date', value: '12 Apr 2026' },
      { label: 'Due Date', value: '19 Apr 2026' },
    ],
    detectedRisks: [
      { id: 'r1', title: 'Duplicate Invoice', severity: 'high', description: 'Near-identical to invoice ORB/2026/00391 submitted 3 days earlier.' },
      { id: 'r2', title: 'Vendor Bank Account Change', severity: 'high', description: 'Beneficiary account modified 3 days before submission.' },
      { id: 'r3', title: 'GST Return Gap', severity: 'medium', description: 'Vendor has not filed GSTR-1 for the previous quarter.' },
      { id: 'r4', title: 'Amount Manipulation', severity: 'medium', description: 'Line-item totals exceed the linked purchase order by 18.6%.' },
    ],
    aiExplanation:
      'This invoice exhibits a high-confidence duplicate-payment pattern. It is a near-duplicate of an earlier submission, combined with a recent beneficiary bank account change and an inflated total relative to the purchase order. Together these signals strongly indicate an attempted duplicate disbursement and warrant rejection and escalation.',
    recommendations: [
      'Reject the invoice and place a payment hold on vendor Orbit Traders.',
      'Escalate to the Financial Investigation Unit for vendor review.',
      'Request revised GST filings before reinstating the vendor.',
    ],
  },
  {
    id: 'DOC-2026-0416',
    fileName: 'meridian_po_2026.pdf',
    docType: 'Purchase Order',
    vendor: 'Meridian Supplies',
    invoiceNumber: 'MER/PO/8841',
    amount: 129400,
    gstin: '27MERID5678K1Z2',
    invoiceDate: '2026-07-20',
    uploadedAt: '2026-07-26 16:18',
    riskScore: 54,
    fraudProbability: 49,
    confidence: 90,
    riskLevel: 'medium',
    decision: 'Manual Review',
    financialExposure: 129400,
    reviewedBy: 'A. Nair',
    status: 'Pending Review',
    entities: [
      { label: 'Vendor', value: 'Meridian Supplies' },
      { label: 'PO No.', value: 'MER/PO/8841' },
      { label: 'Amount', value: '₹ 1,29,400' },
      { label: 'GSTIN', value: '27MERID5678K1Z2' },
      { label: 'PO Date', value: '20 Jul 2026' },
      { label: 'Delivery', value: '05 Aug 2026' },
    ],
    detectedRisks: [
      { id: 'r1', title: 'Round-Number Anomaly', severity: 'medium', description: 'Order value is an unusually round figure inconsistent with itemised quantities.' },
      { id: 'r2', title: 'New Vendor', severity: 'low', description: 'Vendor onboarded 21 days ago with limited transaction history.' },
    ],
    aiExplanation:
      'The purchase order shows moderate anomaly signals, primarily a round-number total and a short vendor history. No duplicate or tampering evidence was found, so a manual review by procurement is recommended before approval.',
    recommendations: [
      'Route to procurement for manual verification of quantities.',
      'Confirm vendor KYC documentation is complete.',
    ],
  },
  {
    id: 'DOC-2026-0415',
    fileName: 'sunrise_receipt.pdf',
    docType: 'Receipt',
    vendor: 'Sunrise Logistics',
    invoiceNumber: 'SUN/RCPT/1190',
    amount: 24800,
    gstin: '07SUNRI9012L1Z8',
    invoiceDate: '2026-07-24',
    uploadedAt: '2026-07-26 09:05',
    riskScore: 12,
    fraudProbability: 8,
    confidence: 97,
    riskLevel: 'low',
    decision: 'Approve',
    financialExposure: 0,
    reviewedBy: 'System (Auto)',
    status: 'Processed',
    entities: [
      { label: 'Vendor', value: 'Sunrise Logistics' },
      { label: 'Receipt No.', value: 'SUN/RCPT/1190' },
      { label: 'Amount', value: '₹ 24,800' },
      { label: 'GSTIN', value: '07SUNRI9012L1Z8' },
      { label: 'Date', value: '24 Jul 2026' },
      { label: 'Mode', value: 'NEFT' },
    ],
    detectedRisks: [
      { id: 'r1', title: 'No Significant Risk', severity: 'low', description: 'All validation checks passed. Vendor is well established with consistent filings.' },
    ],
    aiExplanation:
      'The receipt passed all fraud and validation checks. The vendor has a long, consistent transaction and filing history, and all figures reconcile with expected values. The document is cleared for automatic approval.',
    recommendations: ['Approve for payment. No further action required.'],
  },
  {
    id: 'DOC-2026-0414',
    fileName: 'apex_contract.pdf',
    docType: 'Contract',
    vendor: 'Apex Infratech',
    invoiceNumber: 'APX/CTR/2026-09',
    amount: 1875000,
    gstin: '33APEXI3456M1Z0',
    invoiceDate: '2026-07-15',
    uploadedAt: '2026-07-25 14:33',
    riskScore: 79,
    fraudProbability: 72,
    confidence: 91,
    riskLevel: 'high',
    decision: 'Escalate',
    financialExposure: 1875000,
    reviewedBy: 'R. Iyer',
    status: 'Under Investigation',
    entities: [
      { label: 'Vendor', value: 'Apex Infratech' },
      { label: 'Contract No.', value: 'APX/CTR/2026-09' },
      { label: 'Value', value: '₹ 18,75,000' },
      { label: 'GSTIN', value: '33APEXI3456M1Z0' },
      { label: 'Start Date', value: '15 Jul 2026' },
      { label: 'Term', value: '12 months' },
    ],
    detectedRisks: [
      { id: 'r1', title: 'Suspicious Payment Terms', severity: 'high', description: '90% advance payment clause is inconsistent with policy limits.' },
      { id: 'r2', title: 'Document Tampering', severity: 'high', description: 'Signature block metadata indicates edits after signing date.' },
      { id: 'r3', title: 'GSTIN Mismatch', severity: 'medium', description: 'Registered address does not match the contract letterhead.' },
    ],
    aiExplanation:
      'The contract contains a high advance-payment clause combined with evidence of post-signature document edits and a GSTIN address mismatch. These are strong indicators of contract manipulation and require escalation to the legal and investigation teams.',
    recommendations: [
      'Escalate to Legal and the Financial Investigation Unit.',
      'Withhold advance payment pending forensic document review.',
      'Verify vendor registered address with GSTN records.',
    ],
  },
  {
    id: 'DOC-2026-0413',
    fileName: 'nimbus_bankstmt.pdf',
    docType: 'Bank Statement',
    vendor: 'Nimbus Retail',
    invoiceNumber: 'NIM/STMT/Q2',
    amount: 342000,
    gstin: '19NIMBU7890N1Z4',
    invoiceDate: '2026-07-10',
    uploadedAt: '2026-07-24 11:52',
    riskScore: 33,
    fraudProbability: 27,
    confidence: 88,
    riskLevel: 'low',
    decision: 'Approve',
    financialExposure: 0,
    reviewedBy: 'System (Auto)',
    status: 'Processed',
    entities: [
      { label: 'Account Holder', value: 'Nimbus Retail' },
      { label: 'Statement', value: 'Q2 FY2026-27' },
      { label: 'Closing Balance', value: '₹ 3,42,000' },
      { label: 'GSTIN', value: '19NIMBU7890N1Z4' },
      { label: 'Period', value: 'Apr–Jun 2026' },
      { label: 'Bank', value: 'State Bank' },
    ],
    detectedRisks: [
      { id: 'r1', title: 'Minor Reconciliation Variance', severity: 'low', description: 'A 0.4% variance detected between statement and ledger, within tolerance.' },
    ],
    aiExplanation:
      'The bank statement reconciles closely with ledger records, with only a negligible variance well within tolerance. No signs of tampering or suspicious transfers were identified. The document is cleared.',
    recommendations: ['Approve. Retain for quarterly audit trail.'],
  },
]

export const auditEntries: AuditEntry[] = [
  { id: 'AUD-90218', documentId: 'DOC-2026-0417', documentName: 'orbit_invoice_apr2026.pdf', vendor: 'Orbit Traders Pvt. Ltd.', riskScore: 88, riskLevel: 'high', action: 'Rejected & Escalated', status: 'Under Investigation', reviewedBy: 'System (Auto)', timestamp: '2026-07-27 10:44' },
  { id: 'AUD-90217', documentId: 'DOC-2026-0416', documentName: 'meridian_po_2026.pdf', vendor: 'Meridian Supplies', riskScore: 54, riskLevel: 'medium', action: 'Sent to Manual Review', status: 'Pending Review', reviewedBy: 'A. Nair', timestamp: '2026-07-26 16:20' },
  { id: 'AUD-90216', documentId: 'DOC-2026-0415', documentName: 'sunrise_receipt.pdf', vendor: 'Sunrise Logistics', riskScore: 12, riskLevel: 'low', action: 'Auto Approved', status: 'Processed', reviewedBy: 'System (Auto)', timestamp: '2026-07-26 09:06' },
  { id: 'AUD-90215', documentId: 'DOC-2026-0414', documentName: 'apex_contract.pdf', vendor: 'Apex Infratech', riskScore: 79, riskLevel: 'high', action: 'Escalated to Legal', status: 'Under Investigation', reviewedBy: 'R. Iyer', timestamp: '2026-07-25 14:35' },
  { id: 'AUD-90214', documentId: 'DOC-2026-0413', documentName: 'nimbus_bankstmt.pdf', vendor: 'Nimbus Retail', riskScore: 33, riskLevel: 'low', action: 'Auto Approved', status: 'Processed', reviewedBy: 'System (Auto)', timestamp: '2026-07-24 11:54' },
  { id: 'AUD-90213', documentId: 'DOC-2026-0410', documentName: 'vega_invoice.pdf', vendor: 'Vega Enterprises', riskScore: 61, riskLevel: 'medium', action: 'Sent to Manual Review', status: 'Pending Review', reviewedBy: 'S. Kulkarni', timestamp: '2026-07-23 15:41' },
  { id: 'AUD-90212', documentId: 'DOC-2026-0409', documentName: 'orbit_po_mar.pdf', vendor: 'Orbit Traders Pvt. Ltd.', riskScore: 74, riskLevel: 'high', action: 'Rejected', status: 'Closed', reviewedBy: 'A. Nair', timestamp: '2026-07-22 12:09' },
  { id: 'AUD-90211', documentId: 'DOC-2026-0408', documentName: 'sunrise_invoice.pdf', vendor: 'Sunrise Logistics', riskScore: 9, riskLevel: 'low', action: 'Auto Approved', status: 'Processed', reviewedBy: 'System (Auto)', timestamp: '2026-07-22 08:20' },
]

export const recentActivities = [
  { id: 1, text: 'High-risk invoice from Orbit Traders rejected and escalated.', level: 'high' as const, time: '2 min ago' },
  { id: 2, text: 'Meridian Supplies purchase order routed to manual review.', level: 'medium' as const, time: '38 min ago' },
  { id: 3, text: 'Batch of 42 receipts auto-approved after clean scan.', level: 'low' as const, time: '1 hr ago' },
  { id: 4, text: 'Apex Infratech contract escalated to Legal for tampering.', level: 'high' as const, time: '3 hrs ago' },
  { id: 5, text: 'Quarterly bank statement from Nimbus Retail reconciled.', level: 'low' as const, time: '5 hrs ago' },
]

export function riskBadgeClass(level: 'high' | 'medium' | 'low') {
  switch (level) {
    case 'high':
      return 'bg-danger/10 text-danger border border-danger/30'
    case 'medium':
      return 'bg-warning/10 text-warning border border-warning/30'
    case 'low':
      return 'bg-success/10 text-success border border-success/30'
  }
}

export function decisionBadgeClass(decision: string) {
  switch (decision) {
    case 'Approve':
      return 'bg-success/10 text-success border border-success/30'
    case 'Reject':
      return 'bg-danger/10 text-danger border border-danger/30'
    case 'Escalate':
      return 'bg-danger/10 text-danger border border-danger/30'
    default:
      return 'bg-warning/10 text-warning border border-warning/30'
  }
}
