import { beforeEach, describe, expect, it, vi } from "vitest";

class RedirectError extends Error {
  location: string;

  constructor(location: string) {
    super("Redirect");
    this.location = location;
  }
}

const { redirectMock, getServerSessionMock, loadDashboardGroupsMock } = vi.hoisted(
  () => {
    return {
      redirectMock: vi.fn(),
      getServerSessionMock: vi.fn(),
      loadDashboardGroupsMock: vi.fn(),
    };
  },
);

vi.mock("next/navigation", () => ({
  redirect: (...args: unknown[]) => redirectMock(...args),
}));

vi.mock("next-auth", () => ({
  getServerSession: (...args: unknown[]) => getServerSessionMock(...args),
}));

vi.mock("@/lib/dashboard", () => ({
  loadDashboardGroups: (...args: unknown[]) => loadDashboardGroupsMock(...args),
}));

import Home from "./page";
import SignInPage from "./signin/page";
import RegisterPage from "./register/page";
import DashboardPage from "./dashboard/page";

beforeEach(() => {
  redirectMock.mockImplementation((location: string) => {
    throw new RedirectError(location);
  });
  redirectMock.mockClear();
  getServerSessionMock.mockReset();
  loadDashboardGroupsMock.mockResolvedValue([]);
});

describe("routing guards", () => {
  it("root redirects to dashboard when authenticated", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "u1" } });

    await expect(Home()).rejects.toMatchObject({
      location: "/dashboard",
    });
    expect(redirectMock).toHaveBeenCalledTimes(1);
  });

  it("root redirects to signin when unauthenticated", async () => {
    getServerSessionMock.mockResolvedValue(null);

    await expect(Home()).rejects.toMatchObject({
      location: "/signin",
    });
    expect(redirectMock).toHaveBeenCalledWith("/signin");
  });

  it("signin redirects away when already authenticated", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "u1" } });

    await expect(SignInPage()).rejects.toMatchObject({
      location: "/dashboard",
    });
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });

  it("register redirects away when already authenticated", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "u1" } });

    await expect(RegisterPage()).rejects.toMatchObject({
      location: "/dashboard",
    });
  });

  it("dashboard redirects to signin when unauthenticated", async () => {
    getServerSessionMock.mockResolvedValue(null);

    await expect(DashboardPage()).rejects.toMatchObject({
      location: "/signin?callbackUrl=/dashboard",
    });
  });

  it("dashboard loads groups when authenticated", async () => {
    getServerSessionMock.mockResolvedValue({ user: { id: "u1", name: "User" } });
    loadDashboardGroupsMock.mockResolvedValue([{ id: "g1" }]);

    const result = await DashboardPage();

    expect(loadDashboardGroupsMock).toHaveBeenCalledWith("u1");
    expect(result).toBeTruthy();
  });
});
