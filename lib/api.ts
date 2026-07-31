const rawBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/+$/, '')
export const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`

export async function uploadDocument(file: File | null, docType: string, presetKey?: string) {
  const formData = new FormData()
  if (file) {
    formData.append('file', file)
  } else {
    let filename = `sample_${docType.toLowerCase().replace(/\s+/g, '_')}.pdf`
    let content = `Tax Invoice - ${docType}\nVendor: Sunrise Logistics\nInvoice No: SUN/RCPT/1190\nAmount: INR 24800\nGSTIN: 07SUNRI9012L1Z8`

    if (presetKey === 'duplicate') {
      filename = 'orbit_invoice_duplicate.pdf'
      content = `Tax Invoice - Duplicate\nVendor: Orbit Traders Pvt. Ltd.\nInvoice No: ORB/2026/00417\nAmount: INR 485200\nGSTIN: 29ABCDE1234F1Z5\nNote: Duplicate invoice submission hash match.`
    } else if (presetKey === 'tampered') {
      filename = 'apex_contract_edited.pdf'
      content = `Contract Agreement - Edited\nVendor: Apex Infratech\nContract Ref: APX/CTR/2026-09\nAmount: INR 1875000\nGSTIN: 33APEXI3456M1Z0\nSignature Block: Edits detected after issue.`
    } else if (presetKey === 'fake_gst') {
      filename = 'fake_gstin_invoice.pdf'
      content = `Tax Invoice - Invalid GST\nVendor: Vanguard Security\nInvoice No: VAN/2026/9912\nAmount: INR 310000\nGSTIN: N/A - Missing registration`
    } else if (presetKey === 'bank_change') {
      filename = 'starlight_bank_change.pdf'
      content = `Tax Invoice - Bank Account Change\nVendor: Starlight Materials\nInvoice No: STR/2026/7781\nAmount: INR 640000\nGSTIN: 36STARL0123R1Z7\nBank A/C: Account modified 3 days ago.`
    } else if (presetKey === 'po_variance') {
      filename = 'meridian_po_variance.pdf'
      content = `Purchase Order - Line Item Variance\nVendor: Meridian Supplies\nPO No: MER/PO/8841\nAmount: INR 129400\nGSTIN: 27MERID5678K1Z2`
    }

    const blob = new Blob([content], { type: 'application/pdf' })
    const sampleFile = new File([blob], filename, { type: 'application/pdf' })
    formData.append('file', sampleFile)
  }
  formData.append('doc_type', docType)

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.statusText}`)
  }

  return res.json()
}

export async function startAnalysis(documentId: string) {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ document_id: documentId }),
  })

  if (!res.ok) {
    throw new Error(`Analysis request failed: ${res.statusText}`)
  }

  return res.json()
}

export async function getDocumentAnalysis(documentId: string) {
  const res = await fetch(`${API_BASE}/analysis/${documentId}`)
  if (!res.ok) {
    throw new Error(`Failed to fetch analysis: ${res.statusText}`)
  }
  return res.json()
}

export async function getDashboardData() {
  const res = await fetch(`${API_BASE}/dashboard`)
  if (!res.ok) {
    throw new Error(`Failed to fetch dashboard data: ${res.statusText}`)
  }
  return res.json()
}

export async function getReportsData() {
  const res = await fetch(`${API_BASE}/reports`)
  if (!res.ok) {
    throw new Error(`Failed to fetch reports data: ${res.statusText}`)
  }
  return res.json()
}
