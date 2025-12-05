import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("documents.generate", () => {
  it("should generate a proposal with valid inputs", { timeout: 30000 }, async () => {
    const ctx = createAuthContext(1001); // Unique user ID
    const caller = appRouter.createCaller(ctx);

    const result = await caller.documents.generate({
      type: "proposal",
      title: "Test Proposal",
      params: {
        clientName: "Acme Corp",
        projectScope: "Build a website",
        deliverables: "Responsive website with 5 pages",
        timeline: "4 weeks",
        budget: "$5000",
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
    expect(typeof result.content).toBe("string");
    expect(result.content.length).toBeGreaterThan(100);
    expect(result.usage).toBeDefined();
    expect(result.usage.current).toBeGreaterThan(0);
  });

  it("should generate a contract with valid inputs", { timeout: 30000 }, async () => {
    const ctx = createAuthContext(1002); // Unique user ID
    const caller = appRouter.createCaller(ctx);

    const result = await caller.documents.generate({
      type: "contract",
      title: "Test Contract",
      params: {
        clientName: "Acme Corp",
        freelancerName: "Test User",
        projectScope: "Website development",
        deliverables: "Fully functional website",
        paymentTerms: "50% upfront, 50% on completion",
        timeline: "6 weeks",
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
    expect(typeof result.content).toBe("string");
    expect(result.content.length).toBeGreaterThan(100);
  });

  it("should generate an invoice with valid inputs", { timeout: 30000 }, async () => {
    const ctx = createAuthContext(1003); // Unique user ID
    const caller = appRouter.createCaller(ctx);

    const result = await caller.documents.generate({
      type: "invoice",
      title: "Test Invoice",
      params: {
        invoiceNumber: "INV-001",
        clientName: "Acme Corp",
        freelancerName: "Test User",
        freelancerEmail: "test@example.com",
        items: [
          { description: "Website Development", quantity: 1, rate: 5000 },
          { description: "Logo Design", quantity: 1, rate: 500 },
        ],
        dueDate: "Net 30",
      },
    });

    expect(result).toBeDefined();
    expect(result.content).toBeTruthy();
    expect(typeof result.content).toBe("string");
    expect(result.content.length).toBeGreaterThan(100);
  });

  it("should track usage count after generation", { timeout: 60000 }, async () => {
    const ctx = createAuthContext(1004); // Use unique user ID
    const caller = appRouter.createCaller(ctx);

    const result1 = await caller.documents.generate({
      type: "proposal",
      title: "First Proposal",
      params: {
        clientName: "Client 1",
        projectScope: "Project 1",
        deliverables: "Deliverable 1",
      },
    });

    expect(result1.usage.current).toBe(1);

    const result2 = await caller.documents.generate({
      type: "proposal",
      title: "Second Proposal",
      params: {
        clientName: "Client 2",
        projectScope: "Project 2",
        deliverables: "Deliverable 2",
      },
    });

    expect(result2.usage.current).toBe(2);
  });
});

describe("subscription.getStatus", () => {
  it("should return free tier status for new user", async () => {
    const ctx = createAuthContext(1005); // Use unique user ID
    const caller = appRouter.createCaller(ctx);

    const status = await caller.subscription.getStatus();

    expect(status).toBeDefined();
    expect(status.tier).toBe("free");
    expect(status.status).toBe("active");
    expect(status.limit).toBe(3);
    expect(status.documentsThisMonth).toBeDefined();
  });
});
