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
