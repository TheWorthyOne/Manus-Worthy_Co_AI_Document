/**
 * AI prompts for generating professional freelance documents
 */

export function getProposalPrompt(params: {
  clientName: string;
  projectScope: string;
  deliverables: string;
  timeline?: string;
  budget?: string;
}) {
  return `You are an expert freelance proposal writer. Generate a professional, persuasive project proposal with the following details:

Client Name: ${params.clientName}
Project Scope: ${params.projectScope}
Deliverables: ${params.deliverables}
${params.timeline ? `Timeline: ${params.timeline}` : ''}
${params.budget ? `Budget: ${params.budget}` : ''}

Create a compelling proposal that includes:
1. A warm, professional greeting addressing the client
2. A clear understanding of their needs and project goals
3. Your approach and methodology
4. Detailed deliverables breakdown
5. Timeline and milestones (if provided, otherwise suggest a reasonable timeline)
6. Investment/pricing (if provided, otherwise focus on value)
7. Why you're the right fit for this project
8. A strong call-to-action

Use professional business language, be persuasive but genuine, and format the proposal in clear sections with markdown headers. Make it ready to send to the client.`;
}

export function getContractPrompt(params: {
  clientName: string;
  freelancerName: string;
  projectScope: string;
  deliverables: string;
  paymentTerms: string;
  timeline?: string;
  revisions?: string;
  ipRights?: string;
}) {
  return `You are an expert legal contract writer specializing in freelance service agreements. Generate a professional, legally sound service contract with the following details:

Client Name: ${params.clientName}
Freelancer/Service Provider Name: ${params.freelancerName}
Project Scope: ${params.projectScope}
Deliverables: ${params.deliverables}
Payment Terms: ${params.paymentTerms}
${params.timeline ? `Timeline: ${params.timeline}` : ''}
${params.revisions ? `Revision Policy: ${params.revisions}` : ''}
${params.ipRights ? `Intellectual Property Rights: ${params.ipRights}` : ''}

Create a comprehensive service agreement that includes these essential clauses:
1. Parties to the Agreement
2. Scope of Work (detailed description)
3. Deliverables and Specifications
4. Timeline and Milestones
5. Payment Terms and Schedule
6. Revision and Amendment Policy
7. Intellectual Property Rights (default: work-for-hire, all rights transfer to client upon full payment)
8. Confidentiality and Non-Disclosure
9. Termination Conditions (for both parties)
10. Limitation of Liability
11. Dispute Resolution
12. Governing Law
13. Signatures and Date

Use clear, professional legal language. Format with markdown headers. Include placeholders for signatures and dates. This should be a complete, ready-to-sign contract that protects both parties.`;
}

export function getInvoicePrompt(params: {
  invoiceNumber: string;
  clientName: string;
  clientAddress?: string;
  freelancerName: string;
  freelancerAddress?: string;
  freelancerEmail?: string;
  items: Array<{ description: string; quantity: number; rate: number }>;
  dueDate?: string;
  paymentInstructions?: string;
}) {
  const subtotal = params.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const itemsList = params.items.map(item => 
    `- ${item.description}: ${item.quantity} × $${item.rate.toFixed(2)} = $${(item.quantity * item.rate).toFixed(2)}`
  ).join('\n');

  return `You are an expert at creating professional invoices for freelancers. Generate a clean, professional invoice with the following details:

Invoice Number: ${params.invoiceNumber}
Invoice Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

FROM (Service Provider):
${params.freelancerName}
${params.freelancerAddress || '[Freelancer Address]'}
${params.freelancerEmail || '[Freelancer Email]'}

TO (Client):
${params.clientName}
${params.clientAddress || '[Client Address]'}

Line Items:
${itemsList}

Subtotal: $${subtotal.toFixed(2)}
${params.dueDate ? `Due Date: ${params.dueDate}` : 'Due Date: Upon Receipt'}

${params.paymentInstructions ? `Payment Instructions:\n${params.paymentInstructions}` : 'Payment Instructions: [To be provided]'}

Create a professional invoice formatted in markdown with:
1. Clear header with "INVOICE" title
2. Invoice number and date prominently displayed
3. Service provider details (FROM section)
4. Client details (TO section)
5. Itemized list of services/products in a clean table format
6. Subtotal, any applicable taxes, and total amount due
7. Due date
8. Payment instructions and accepted methods
9. Professional thank you note
10. Terms (e.g., "Payment is due within 30 days" or as specified)

Make it clean, professional, and ready to send to the client.`;
}

export function getNDAPrompt(params: {
  disclosingParty: string;
  receivingParty: string;
  purpose: string;
  duration?: string;
  confidentialInfo?: string;
}) {
  return `You are an expert legal document writer specializing in non-disclosure agreements. Generate a professional, legally sound NDA with the following details:

Disclosing Party: ${params.disclosingParty}
Receiving Party: ${params.receivingParty}
Purpose of Disclosure: ${params.purpose}
${params.duration ? `Duration of Agreement: ${params.duration}` : 'Duration: 2 years from the date of signing'}
${params.confidentialInfo ? `Types of Confidential Information: ${params.confidentialInfo}` : ''}

Create a comprehensive Non-Disclosure Agreement that includes:
1. Parties to the Agreement (with clear identification)
2. Definition of Confidential Information (broad but specific)
3. Obligations of Receiving Party
4. Exclusions from Confidential Information (publicly known info, independently developed, etc.)
5. Term and Duration of the Agreement
6. Return or Destruction of Confidential Information
7. Remedies for Breach (including injunctive relief)
8. No License Granted
9. No Obligation to Proceed (the NDA doesn't obligate either party to enter into further agreements)
10. Governing Law and Jurisdiction
11. Entire Agreement clause
12. Signature blocks with date lines

Use clear, professional legal language. Format with markdown headers. This should be a mutual NDA that protects both parties. Include placeholders for signatures and dates.`;
}

export function getSOWPrompt(params: {
  clientName: string;
  freelancerName: string;
  projectName: string;
  projectDescription: string;
  deliverables: string;
  milestones: string;
  timeline: string;
  budget: string;
  assumptions?: string;
  outOfScope?: string;
}) {
  return `You are an expert at creating detailed Statements of Work for freelance projects. Generate a comprehensive SOW with the following details:

Client: ${params.clientName}
Service Provider: ${params.freelancerName}
Project Name: ${params.projectName}
Project Description: ${params.projectDescription}
Deliverables: ${params.deliverables}
Milestones: ${params.milestones}
Timeline: ${params.timeline}
Budget: ${params.budget}
${params.assumptions ? `Assumptions: ${params.assumptions}` : ''}
${params.outOfScope ? `Out of Scope: ${params.outOfScope}` : ''}

Create a detailed Statement of Work that includes:
1. Document Header (SOW number, date, version)
2. Executive Summary / Project Overview
3. Objectives and Goals
4. Scope of Work (detailed description of what will be done)
5. Deliverables (specific, measurable outputs with acceptance criteria)
6. Project Milestones and Timeline (with specific dates or durations)
7. Project Schedule (Gantt-chart style breakdown if appropriate)
8. Resource Requirements
9. Assumptions and Dependencies
10. Out of Scope Items (explicitly state what is NOT included)
11. Acceptance Criteria and Process
12. Budget and Payment Schedule (tied to milestones)
13. Change Control Process
14. Communication Plan (meetings, reports, points of contact)
15. Risk Management
16. Approval and Signatures

Use professional business language. Format with clear markdown headers and sections. This should be detailed enough to prevent scope creep and set clear expectations for both parties.`;
}

export function getReceiptPrompt(params: {
  receiptNumber: string;
  clientName: string;
  clientEmail?: string;
  freelancerName: string;
  freelancerEmail?: string;
  items: Array<{ description: string; quantity: number; rate: number }>;
  paymentMethod: string;
  paymentDate: string;
  invoiceReference?: string;
  notes?: string;
}) {
  const total = params.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const itemsList = params.items.map(item => 
    `- ${item.description}: ${item.quantity} × $${item.rate.toFixed(2)} = $${(item.quantity * item.rate).toFixed(2)}`
  ).join('\n');

  return `You are an expert at creating professional payment receipts for freelancers. Generate a clean, professional receipt with the following details:

Receipt Number: ${params.receiptNumber}
Date Issued: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

FROM (Service Provider):
${params.freelancerName}
${params.freelancerEmail || '[Freelancer Email]'}

TO (Client):
${params.clientName}
${params.clientEmail || '[Client Email]'}

Items/Services Paid For:
${itemsList}

Total Amount Paid: $${total.toFixed(2)}
Payment Method: ${params.paymentMethod}
Payment Date: ${params.paymentDate}
${params.invoiceReference ? `Invoice Reference: ${params.invoiceReference}` : ''}
${params.notes ? `Notes: ${params.notes}` : ''}

Create a professional receipt formatted in markdown with:
1. Clear header with "RECEIPT" or "PAYMENT RECEIPT" title
2. Receipt number and issue date prominently displayed
3. "PAID IN FULL" or similar confirmation stamp/badge
4. Service provider details
5. Client details
6. Itemized list of what was paid for
7. Total amount paid
8. Payment method and date
9. Reference to original invoice (if applicable)
10. Professional thank you message
11. Note that this serves as proof of payment for tax/record purposes

Make it clean, professional, and suitable for the client's records. This confirms that payment has been received in full.`;
}
