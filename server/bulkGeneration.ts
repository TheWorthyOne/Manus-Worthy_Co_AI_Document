import { getDb } from './db';
import { bulkGenerations, documents, type DocumentType } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * CSV format specifications for each document type
 */
export const CSV_FORMATS = {
  proposal: ['clientName', 'projectTitle', 'projectDescription', 'deliverables', 'timeline', 'budget', 'terms'],
  contract: ['clientName', 'freelancerName', 'projectDescription', 'deliverables', 'paymentTerms', 'startDate', 'endDate'],
  invoice: ['invoiceNumber', 'clientName', 'clientAddress', 'items', 'dueDate', 'notes'],
  nda: ['disclosingParty', 'receivingParty', 'purpose', 'duration', 'confidentialInfo'],
  sow: ['clientName', 'freelancerName', 'projectName', 'projectDescription', 'deliverables', 'milestones', 'timeline', 'budget'],
  receipt: ['receiptNumber', 'clientName', 'freelancerName', 'items', 'paymentMethod', 'paymentDate'],
} as const;

/**
 * Parse CSV content into an array of objects
 */
export function parseCSV(csvContent: string): Record<string, string>[] {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }

  const headers = lines[0].split(',').map(h => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length !== headers.length) {
      throw new Error(`Row ${i} has ${values.length} columns, expected ${headers.length}`);
    }

    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    rows.push(row);
  }

  return rows;
}

/**
 * Parse a single CSV line, handling quoted values with commas
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

/**
 * Validate CSV data for a specific document type
 */
export function validateCSVData(
  data: Record<string, string>[],
  documentType: DocumentType
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const requiredFields = CSV_FORMATS[documentType];

  if (!requiredFields) {
    errors.push(`Unknown document type: ${documentType}`);
    return { valid: false, errors };
  }

  // Check if all required fields are present in the CSV
  const headers = Object.keys(data[0] || {});
  const missingFields = requiredFields.filter(field => !headers.includes(field));

  if (missingFields.length > 0) {
    errors.push(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Validate each row
  data.forEach((row, index) => {
    requiredFields.forEach(field => {
      if (!row[field] || row[field].trim() === '') {
        errors.push(`Row ${index + 1}: Missing value for ${field}`);
      }
    });
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create a bulk generation job
 */
export async function createBulkGenerationJob(
  userId: number,
  documentType: DocumentType,
  csvFileName: string,
  totalCount: number
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.insert(bulkGenerations).values({
    userId,
    documentType,
    csvFileName,
    totalCount,
    status: 'pending',
  });

  return Number((result as any).insertId);
}

/**
 * Update bulk generation job status
 */
export async function updateBulkGenerationJob(
  jobId: number,
  updates: {
    status?: 'pending' | 'processing' | 'completed' | 'failed';
    successCount?: number;
    failureCount?: number;
    errorLog?: string;
    completedAt?: Date;
  }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  await db.update(bulkGenerations).set(updates).where(eq(bulkGenerations.id, jobId));
}

/**
 * Get bulk generation job by ID
 */
export async function getBulkGenerationJob(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const jobs = await db.select().from(bulkGenerations).where(eq(bulkGenerations.id, jobId));
  return jobs[0] || null;
}

/**
 * Get all bulk generation jobs for a user
 */
export async function getUserBulkGenerationJobs(userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  return await db
    .select()
    .from(bulkGenerations)
    .where(eq(bulkGenerations.userId, userId))
    .orderBy(bulkGenerations.createdAt);
}

/**
 * Parse items field for invoice and receipt documents
 * Format: "Item 1:qty:rate|Item 2:qty:rate"
 */
export function parseItems(itemsStr: string): Array<{ description: string; quantity: number; rate: number }> {
  if (!itemsStr || itemsStr.trim() === '') return [];

  return itemsStr.split('|').map(item => {
    const [description, qty, rate] = item.split(':');
    return {
      description: description?.trim() || '',
      quantity: parseInt(qty?.trim() || '1', 10),
      rate: parseFloat(rate?.trim() || '0'),
    };
  });
}

/**
 * Convert CSV row to document params based on document type
 */
export function csvRowToDocumentParams(row: Record<string, string>, documentType: DocumentType): any {
  switch (documentType) {
    case 'proposal':
      return {
        clientName: row.clientName,
        projectTitle: row.projectTitle,
        projectDescription: row.projectDescription,
        deliverables: row.deliverables,
        timeline: row.timeline,
        budget: row.budget,
        terms: row.terms,
      };

    case 'contract':
      return {
        clientName: row.clientName,
        freelancerName: row.freelancerName,
        projectDescription: row.projectDescription,
        deliverables: row.deliverables,
        paymentTerms: row.paymentTerms,
        startDate: row.startDate,
        endDate: row.endDate,
      };

    case 'invoice':
      return {
        invoiceNumber: row.invoiceNumber,
        clientName: row.clientName,
        clientAddress: row.clientAddress,
        items: parseItems(row.items),
        dueDate: row.dueDate,
        notes: row.notes || '',
      };

    case 'nda':
      return {
        disclosingParty: row.disclosingParty,
        receivingParty: row.receivingParty,
        purpose: row.purpose,
        duration: row.duration || '',
        confidentialInfo: row.confidentialInfo || '',
      };

    case 'sow':
      return {
        clientName: row.clientName,
        freelancerName: row.freelancerName,
        projectName: row.projectName,
        projectDescription: row.projectDescription,
        deliverables: row.deliverables,
        milestones: row.milestones,
        timeline: row.timeline,
        budget: row.budget,
        assumptions: row.assumptions || '',
        outOfScope: row.outOfScope || '',
      };

    case 'receipt':
      return {
        receiptNumber: row.receiptNumber,
        clientName: row.clientName,
        clientEmail: row.clientEmail || '',
        freelancerName: row.freelancerName,
        freelancerEmail: row.freelancerEmail || '',
        items: parseItems(row.items),
        paymentMethod: row.paymentMethod,
        paymentDate: row.paymentDate,
        invoiceReference: row.invoiceReference || '',
        notes: row.notes || '',
      };

    default:
      throw new Error(`Unsupported document type: ${documentType}`);
  }
}
