// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import DashboardClient from "./client";

const signOutMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next-auth/react", () => ({
  signOut: (...args: unknown[]) => signOutMock(...args),
}));

vi.mock("next/navigation", async () => {
  const actual = await vi.importActual("next/navigation");
  return {
    ...actual,
    useRouter: () => ({
      refresh: refreshMock,
      push: vi.fn(),
    }),
  };
});

describe("DashboardClient UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  const groups = [
    {
      id: "g1",
      name: "Grupo 1",
      description: "Desc",
      joinCode: "CODE123",
      drawnAt: "2024-01-01T00:00:00.000Z",
      isOwner: false,
      memberCount: 3,
      receiverName: "Frost",
      members: ["Frost", "Pine", "Oak"],
    },
  ];

  it("renders receiver info", () => {
    render(<DashboardClient groups={groups} userName="Tester" />);

    expect(screen.getByText("Hola, Tester")).toBeInTheDocument();
    expect(screen.getByText("Te tocó:")).toBeInTheDocument();
    expect(screen.getByText("Frost")).toBeInTheDocument();
  });

  it("signs out from header button", async () => {
    render(<DashboardClient groups={groups} userName="Tester" />);

    const button = screen.getByRole("button", { name: /cerrar sesión/i });
    await userEvent.click(button);

    expect(signOutMock).toHaveBeenCalledWith({ callbackUrl: "/signin" });
  });

  it("shows success alert on join", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ group: { name: "Grupo 2" } }),
    });

    render(<DashboardClient groups={groups} userName="Tester" />);

    const input = screen.getByPlaceholderText("EJEMPLO123");
    await userEvent.type(input, "abc");
    await userEvent.click(screen.getByRole("button", { name: /unirme al grupo/i }));

    await waitFor(() =>
      expect(screen.getByText(/te uniste a grupo 2/i)).toBeInTheDocument(),
    );
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows error on failed draw", async () => {
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "boom" }),
    });

    render(
      <DashboardClient
        groups={[
          {
            ...groups[0],
            isOwner: true,
            drawnAt: null,
          },
        ]}
        userName="Tester"
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: /ejecutar sorteo/i }));

    await waitFor(() =>
      expect(screen.getByText(/boom/)).toBeInTheDocument(),
    );
  });

  it("displays pending state before draw", () => {
    render(
      <DashboardClient
        groups={[
          {
            ...groups[0],
            drawnAt: null,
            receiverName: null,
          },
        ]}
        userName="Tester"
      />,
    );

    expect(
      screen.getByText(/esperando sorteo/i),
    ).toBeInTheDocument();
  });

  it("shows participant list for owners", () => {
    render(
      <DashboardClient
        groups={[
          {
            ...groups[0],
            isOwner: true,
            members: ["Sage", "Snow"],
          },
        ]}
        userName="Tester"
      />,
    );

    expect(screen.getByText("Participantes")).toBeInTheDocument();
    expect(screen.getByText("Sage")).toBeInTheDocument();
    expect(screen.getByText("Snow")).toBeInTheDocument();
  });
});
