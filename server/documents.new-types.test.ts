import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createCaller } from './_core/index';
import { getDb, upsertUser, createDocument, checkRateLimit, incrementRateLimit } from './db';

describe('New Document Types (NDA, SOW, Receipt)', () => {
  let caller: ReturnType<typeof createCaller>;
  let testUserId: number;

  beforeAll(async () => {
    // Create a test user
    await upsertUser({
      openId: 'test-new-docs-user',
      name: 'Test User',
      email: 'test@example.com',
      loginMethod: 'email',
    });

    const db = await getDb();
    if (!db) throw new Error('Database not available');
    
    const { users: usersTable } = await import('../drizzle/schema');
    const { eq } = await import('drizzle-orm');
    const users = await db.select().from(usersTable).where(eq(usersTable.openId, 'test-new-docs-user'));
    testUserId = users[0].id;

    // Create caller with test user context
    caller = createCaller({
      user: {
        id: testUserId,
        openId: 'test-new-docs-user',
        name: 'Test User',
        email: 'test@example.com',
        role: 'user',
      },
    });
  });

  afterAll(async () => {
    // Cleanup: delete test documents and user
    const db = await getDb();
    if (db) {
      const { documents: docsTable, users: usersTable } = await import('../drizzle/schema');
      const { eq } = await import('drizzle-orm');
      await db.delete(docsTable).where(eq(docsTable.userId, testUserId));
      await db.delete(usersTable).where(eq(usersTable.id, testUserId));
    }
  });

  it('should generate an NDA document', async () => {
    const result = await caller.documents.generate({
      type: 'nda',
      title: 'Test NDA',
      params: {
        disclosingParty: 'Acme Corp',
        receivingParty: 'Tech LLC',
        purpose: 'Software development partnership',
        duration: '2 years',
        confidentialInfo: 'Business plans, technical specs',
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toContain('NON-DISCLOSURE AGREEMENT');
    expect(result.content).toContain('Acme Corp');
    expect(result.content).toContain('Tech LLC');
    expect(result.type).toBe('nda');
  });

  it('should generate a Statement of Work document', async () => {
    const result = await caller.documents.generate({
      type: 'sow',
      title: 'Test SOW',
      params: {
        clientName: 'Client Company',
        freelancerName: 'Freelancer Name',
        projectName: 'Website Redesign',
        projectDescription: 'Complete website overhaul',
        deliverables: 'New homepage, 5 interior pages',
        milestones: 'Design approval, development, launch',
        timeline: '8 weeks',
        budget: '$15,000',
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toContain('STATEMENT OF WORK');
    expect(result.content).toContain('Website Redesign');
    expect(result.content).toContain('Client Company');
    expect(result.type).toBe('sow');
  });

  it('should generate a Receipt document', async () => {
    const result = await caller.documents.generate({
      type: 'receipt',
      title: 'Test Receipt',
      params: {
        receiptNumber: 'RCP-001',
        clientName: 'Test Client',
        freelancerName: 'Test Freelancer',
        items: [
          { description: 'Web Design', quantity: 1, rate: 5000 },
          { description: 'Development', quantity: 1, rate: 8000 },
        ],
        paymentMethod: 'Bank Transfer',
        paymentDate: '2024-01-15',
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toContain('RECEIPT');
    expect(result.content).toContain('RCP-001');
    expect(result.content).toContain('Test Client');
    expect(result.content).toContain('PAID');
    expect(result.type).toBe('receipt');
  });

  it('should validate required fields for NDA', async () => {
    await expect(
      caller.documents.generate({
        type: 'nda',
        title: 'Invalid NDA',
        params: {
          disclosingParty: '',
          receivingParty: '',
          purpose: '',
        },
      })
    ).rejects.toThrow();
  });

  it('should validate required fields for SOW', async () => {
    await expect(
      caller.documents.generate({
        type: 'sow',
        title: 'Invalid SOW',
        params: {
          clientName: '',
          projectName: '',
          projectDescription: '',
          deliverables: '',
        },
      })
    ).rejects.toThrow();
  });

  it('should validate required fields for Receipt', async () => {
    await expect(
      caller.documents.generate({
        type: 'receipt',
        title: 'Invalid Receipt',
        params: {
          receiptNumber: '',
          clientName: '',
          items: [],
          paymentMethod: '',
        },
      })
    ).rejects.toThrow();
  });
});

describe('Rate Limiting', () => {
  let testUserId: number;

  beforeAll(async () => {
    await upsertUser({
      openId: 'test-rate-limit-user',
      name: 'Rate Limit Test User',
      email: 'ratelimit@example.com',
      loginMethod: 'email',
    });

    const db = await getDb();
    if (!db) throw new Error('Database not available');
    
    const { users: usersTable } = await import('../drizzle/schema');
    const { eq } = await import('drizzle-orm');
    const users = await db.select().from(usersTable).where(eq(usersTable.openId, 'test-rate-limit-user'));
    testUserId = users[0].id;
  });

  afterAll(async () => {
    const db = await getDb();
    if (db) {
      const { rateLimits: rateLimitsTable, users: usersTable } = await import('../drizzle/schema');
      const { eq } = await import('drizzle-orm');
      await db.delete(rateLimitsTable).where(eq(rateLimitsTable.userId, testUserId));
      await db.delete(usersTable).where(eq(usersTable.id, testUserId));
    }
  });

  it('should allow requests within rate limit', async () => {
    const result = await checkRateLimit(testUserId, 'document_generate', 60);
    expect(result).toBeNull(); // No existing rate limit
  });

  it('should track rate limit after increment', async () => {
    await incrementRateLimit(testUserId, 'document_generate');
    
    const result = await checkRateLimit(testUserId, 'document_generate', 60);
    expect(result).toBeDefined();
    expect(result?.requestCount).toBe(1);
  });

  it('should increment rate limit counter', async () => {
    await incrementRateLimit(testUserId, 'document_generate');
    await incrementRateLimit(testUserId, 'document_generate');
    
    const result = await checkRateLimit(testUserId, 'document_generate', 60);
    expect(result).toBeDefined();
    expect(result?.requestCount).toBeGreaterThanOrEqual(3);
  });

  it('should enforce 10 documents per hour limit', async () => {
    // Increment to reach the limit
    for (let i = 0; i < 8; i++) {
      await incrementRateLimit(testUserId, 'document_generate');
    }

    const result = await checkRateLimit(testUserId, 'document_generate', 60);
    expect(result).toBeDefined();
    expect(result?.requestCount).toBeGreaterThanOrEqual(10);
  });
});
