import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockFindFirst, compareMock } = vi.hoisted(() => {
  return {
    mockFindFirst: vi.fn(),
    compareMock: vi.fn(),
  };
});

vi.mock("@/db", () => ({
  db: {
    query: {
      users: {
        findFirst: mockFindFirst,
      },
    },
  },
}));

vi.mock("bcryptjs", () => ({
  compare: (...args: unknown[]) => compareMock(...args),
}));

import { authOptions, authorizeCredentials } from "./auth";

describe("authOptions.credentials.authorize", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns user when credentials are valid", async () => {
    mockFindFirst.mockResolvedValue({
      id: "user-1",
      username: "snow",
      passwordHash: "hashed",
    });
    compareMock.mockResolvedValue(true);

    const result = await authorizeCredentials({
      username: "snow",
      password: "pw",
    });

    expect(result).toEqual({ id: "user-1", name: "snow" });
    expect(mockFindFirst).toHaveBeenCalledTimes(1);
    expect(compareMock).toHaveBeenCalledWith("pw", "hashed");
  });

  it("returns null when user does not exist", async () => {
    mockFindFirst.mockResolvedValue(undefined);
    compareMock.mockResolvedValue(false);

    const result = await authorizeCredentials({
      username: "ghost",
      password: "pw",
    });

    expect(result).toBeNull();
    expect(mockFindFirst).toHaveBeenCalledTimes(1);
    expect(compareMock).not.toHaveBeenCalled();
  });

  it("returns null when password is invalid", async () => {
    mockFindFirst.mockResolvedValue({
      id: "user-2",
      username: "snow",
      passwordHash: "hashed",
    });
    compareMock.mockResolvedValue(false);

    const result = await authorizeCredentials({
      username: "snow",
      password: "bad",
    });

    expect(result).toBeNull();
    expect(compareMock).toHaveBeenCalledWith("bad", "hashed");
  });

  it("returns null when credentials are missing", async () => {
    const result = await authorizeCredentials({});

    expect(result).toBeNull();
    expect(mockFindFirst).not.toHaveBeenCalled();
  });
});

describe("authOptions callbacks", () => {
  it("adds user fields to jwt token", async () => {
    const token = await authOptions.callbacks?.jwt?.({
      token: {},
      user: { id: "user-3", name: "Frost" } as any,
    });

    expect(token?.sub).toBe("user-3");
    expect(token?.name).toBe("Frost");
  });

  it("adds id and name to session user", async () => {
    const session = await authOptions.callbacks?.session?.({
      session: { user: {} } as any,
      token: { sub: "user-3", name: "Frost" },
    });

    expect(session?.user?.id).toBe("user-3");
    expect(session?.user?.name).toBe("Frost");
  });
});
