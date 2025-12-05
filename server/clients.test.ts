import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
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

  return { ctx };
}

describe("Client Management", () => {
  it("should create a new client", async () => {
    const { ctx } = createAuthContext(100);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.clients.create({
      name: "John Doe",
      email: "john@example.com",
      company: "Acme Corp",
      phone: "+1 555-0100",
      address: "123 Main St, City, State 12345",
      notes: "Important client",
    });

    expect(result.success).toBe(true);
  });

  it("should list all clients for a user", async () => {
    const { ctx } = createAuthContext(101);
    const caller = appRouter.createCaller(ctx);

    // Create a client first
    await caller.clients.create({
      name: "Jane Smith",
      email: "jane@example.com",
      company: "Tech Inc",
    });

    const clients = await caller.clients.list();

    expect(Array.isArray(clients)).toBe(true);
    expect(clients.length).toBeGreaterThan(0);
    expect(clients[0]).toHaveProperty("name");
    expect(clients[0]).toHaveProperty("email");
  });

  it("should update an existing client", async () => {
    const { ctx } = createAuthContext(102);
    const caller = appRouter.createCaller(ctx);

    // Create a client
    await caller.clients.create({
      name: "Bob Johnson",
      email: "bob@example.com",
    });

    // Get the client
    const clients = await caller.clients.list();
    const clientId = clients[0]!.id;

    // Update the client
    const result = await caller.clients.update({
      id: clientId,
      name: "Robert Johnson",
      company: "Updated Corp",
    });

    expect(result.success).toBe(true);

    // Verify the update
    const updatedClient = await caller.clients.get({ id: clientId });
    expect(updatedClient.name).toBe("Robert Johnson");
    expect(updatedClient.company).toBe("Updated Corp");
  });

  it("should delete a client", async () => {
    const { ctx } = createAuthContext(103);
    const caller = appRouter.createCaller(ctx);

    // Create a client
    await caller.clients.create({
      name: "Delete Me",
      email: "delete@example.com",
    });

    // Get the client
    const clientsBefore = await caller.clients.list();
    const clientId = clientsBefore[0]!.id;

    // Delete the client
    const result = await caller.clients.delete({ id: clientId });
    expect(result.success).toBe(true);

    // Verify deletion
    const clientsAfter = await caller.clients.list();
    expect(clientsAfter.length).toBe(clientsBefore.length - 1);
  });

  it("should not allow access to another user's client", async () => {
    const { ctx: ctx1 } = createAuthContext(104);
    const { ctx: ctx2 } = createAuthContext(105);
    const caller1 = appRouter.createCaller(ctx1);
    const caller2 = appRouter.createCaller(ctx2);

    // User 1 creates a client
    await caller1.clients.create({
      name: "User 1 Client",
      email: "user1client@example.com",
    });

    const user1Clients = await caller1.clients.list();
    const clientId = user1Clients[0]!.id;

    // User 2 tries to access User 1's client
    await expect(caller2.clients.get({ id: clientId })).rejects.toThrow();
  });

  it("should require client name when creating", async () => {
    const { ctx } = createAuthContext(106);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.clients.create({
        name: "",
        email: "test@example.com",
      })
    ).rejects.toThrow();
  });
});
