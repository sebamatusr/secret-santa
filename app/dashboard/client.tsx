"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

type GroupSummary = {
  id: string;
  name: string;
  description: string | null;
  joinCode: string;
  drawnAt: string | null;
  isOwner: boolean;
  memberCount: number;
  receiverName: string | null;
  members?: string[];
};

type AlertState = { type: "success" | "error"; message: string } | null;

export default function DashboardClient({
  groups,
  userName,
}: {
  groups: GroupSummary[];
  userName?: string | null;
}) {
  const [alert, setAlert] = useState<AlertState>(null);
  const [drawLoading, setDrawLoading] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  const handleDraw = async (groupId: string) => {
    setDrawLoading(groupId);
    setAlert(null);

    const response = await fetch(`/api/groups/${groupId}/draw`, {
      method: "POST",
    });

    const data = await response.json().catch(() => null);
    setDrawLoading(null);

    if (!response.ok) {
      setAlert({
        type: "error",
        message:
          typeof data?.error === "string"
            ? data.error
            : "No se pudo ejecutar el sorteo",
      });
      return;
    }

    setAlert({
      type: "success",
      message: "Sorteo listo. Cada miembro verá a quién le toca.",
    });
    router.refresh();
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut({ callbackUrl: "/signin" });
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[var(--frost)] via-[rgba(207,231,212,0.52)] to-[var(--ivory)] px-6 py-12 text-[var(--foreground)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(200,29,37,0.1),transparent_26%),radial-gradient(circle_at_85%_25%,rgba(47,107,82,0.12),transparent_30%),radial-gradient(circle_at_60%_80%,rgba(217,164,65,0.1),transparent_24%)]"
        aria-hidden
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-5 shadow-[var(--shadow-soft)] sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                Panel de grupos
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-[var(--surface-contrast)]">
                Hola, {userName ?? "Amigo secreto"}
              </h1>
              <p className="text-sm text-[var(--muted-foreground)]">
                Crea un grupo, comparte el código y ejecuta el sorteo cuando
                todos estén dentro.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--surface-contrast)] shadow-[var(--shadow-soft)]">
                {groups.length} {groups.length === 1 ? "grupo" : "grupos"}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-semibold text-[var(--surface-contrast)] shadow-[var(--shadow-soft)] transition hover:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {signingOut ? "Saliendo…" : "Cerrar sesión"}
              </button>
            </div>
          </div>
          {alert ? (
            <div
              className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium ${
                alert.type === "success"
                  ? "bg-[rgba(47,107,82,0.12)] text-[var(--fir-700)] ring-1 ring-[rgba(47,107,82,0.18)]"
                  : "bg-[rgba(200,29,37,0.1)] text-[var(--berry-600)] ring-1 ring-[rgba(200,29,37,0.2)]"
              }`}
            >
              {alert.message}
            </div>
          ) : null}
        </header>

        <div className="flex justify-center sm:hidden">
          <Image
            src="/pitosambo-min.png"
            alt="Tres amigos celebrando con gorros de Navidad"
            width={414}
            height={451}
            className="w-full rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-[var(--shadow-soft)]"
            priority
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <CreateGroupCard onSuccess={setAlert} />
          <JoinGroupCard onSuccess={setAlert} />
        </div>

        <section className="flex flex-col gap-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-strong)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[var(--surface-contrast)]">
                Tus grupos
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Revisa el estado, comparte el código y ejecuta el sorteo cuando
                haya quorum.
              </p>
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] px-5 py-8 text-sm text-[var(--muted-foreground)]">
              Aún no tienes grupos. Crea uno nuevo o únete con un código.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {groups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onRunDraw={handleDraw}
                  busy={drawLoading === group.id}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function CreateGroupCard({
  onSuccess,
}: {
  onSuccess: (alert: AlertState) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    onSuccess(null);

    const response = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });

    const data = await response.json().catch(() => null);
    setLoading(false);

    if (!response.ok) {
      onSuccess({
        type: "error",
        message:
          typeof data?.error === "string"
            ? data.error
            : "No se pudo crear el grupo",
      });
      return;
    }

    setName("");
    setDescription("");
    onSuccess({
      type: "success",
      message: `Grupo creado. Código: ${data?.group?.joinCode ?? "—"}`,
    });
    router.refresh();
  };

  return (
    <div className="h-full rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-[var(--surface-contrast)]">
          Crear grupo
        </h3>
        <span className="rounded-full bg-[rgba(47,107,82,0.12)] px-3 py-1 text-xs font-semibold text-[var(--fir-700)]">
          Admin
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Ponle nombre y compártelo. Te agregaremos automáticamente como
        anfitrión.
      </p>
      <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="text-sm font-medium text-[var(--surface-contrast)]">
            Nombre
            <input
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] transition focus:border-[var(--berry-500)] focus:outline-none focus:ring-2 focus:ring-[var(--berry-500)]/35"
              placeholder="Amigos Oficina 2024"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label className="text-sm font-medium text-[var(--surface-contrast)]">
            Descripción (opcional)
            <textarea
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] transition focus:border-[var(--berry-500)] focus:outline-none focus:ring-2 focus:ring-[var(--berry-500)]/35"
              rows={3}
              placeholder="Regalo máximo $25. Fecha límite 15 de diciembre."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-xl bg-[var(--berry-500)] px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(200,29,37,0.65)] transition hover:bg-[var(--berry-600)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:bg-[rgba(200,29,37,0.45)]"
        >
          {loading ? "Creando…" : "Crear grupo"}
        </button>
      </form>
    </div>
  );
}

function JoinGroupCard({
  onSuccess,
}: {
  onSuccess: (alert: AlertState) => void;
}) {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const normalizedJoinCode = useMemo(
    () => joinCode.trim().toUpperCase(),
    [joinCode],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    onSuccess(null);

    const response = await fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ joinCode: normalizedJoinCode }),
    });

    const data = await response.json().catch(() => null);
    setLoading(false);

    if (!response.ok) {
      onSuccess({
        type: "error",
        message:
          typeof data?.error === "string"
            ? data.error
            : "No pudimos unirte a ese grupo",
      });
      return;
    }

    setJoinCode("");
    onSuccess({
      type: "success",
      message: `Te uniste a ${data?.group?.name ?? "el grupo"}`,
    });
    router.refresh();
  };

  return (
    <div className="h-full rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-[var(--surface-contrast)]">
          Unirme con código
        </h3>
        <span className="rounded-full bg-[rgba(200,29,37,0.12)] px-3 py-1 text-xs font-semibold text-[var(--berry-600)]">
          Invitado
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Pide el código al anfitrión y pégalo tal cual para entrar al grupo.
      </p>
      <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="relative block text-sm font-medium text-[var(--surface-contrast)]">
            Código de ingreso
            <input
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 pr-28 text-sm uppercase tracking-[0.08em] text-[var(--foreground)] shadow-[var(--shadow-soft)] transition focus:border-[var(--berry-500)] focus:outline-none focus:ring-2 focus:ring-[var(--berry-500)]/35"
              placeholder="EJEMPLO123"
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value)}
              required
            />
            <span className="pointer-events-none absolute right-[-50] top-[-70] w-35 sm:hidden sm:w-28">
              <Image
                src="/solar-sm-min.png"
                alt="Skater navideño con patineta"
                width={297}
                height={500}
                className="h-auto w-full drop-shadow-[0_12px_28px_-12px_rgba(0,0,0,0.35)]"
                priority
              />
            </span>
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-xl bg-[var(--fir-500)] px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_26px_-16px_rgba(31,75,56,0.6)] transition hover:bg-[var(--fir-700)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:bg-[rgba(31,75,56,0.45)]"
        >
          {loading ? "Uniendo…" : "Unirme al grupo"}
        </button>
      </form>
    </div>
  );
}

function GroupCard({
  group,
  onRunDraw,
  busy,
}: {
  group: GroupSummary;
  onRunDraw: (id: string) => void;
  busy: boolean;
}) {
  const canDraw = group.isOwner && !group.drawnAt && group.memberCount >= 2;
  const isPending = !group.receiverName && !group.drawnAt;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
              {group.isOwner ? "Anfitrión" : "Miembro"}
            </p>
            <h3 className="text-lg font-semibold text-[var(--surface-contrast)]">
              {group.name}
            </h3>
          </div>
          <div
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              group.drawnAt
                ? "bg-[rgba(47,107,82,0.12)] text-[var(--fir-700)]"
                : "bg-[rgba(217,164,65,0.12)] text-[var(--cocoa-700)]"
            }`}
          >
            {group.drawnAt ? "Sorteado" : "Pendiente"}
          </div>
        </div>
        {group.description ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            {group.description}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3 text-sm">
          <Badge label={`${group.memberCount} participantes`} />
          {group.isOwner ? (
            <Badge label={`Código: ${group.joinCode}`} tone="primary" />
          ) : null}
        </div>

        {group.isOwner ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[var(--surface-contrast)]">
              <span>Participantes</span>
              <span className="text-[var(--muted-foreground)]">
                {group.members?.length ?? 0}
              </span>
            </div>
            {group.members && group.members.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {group.members.map((member) => (
                  <span
                    key={member}
                    className="rounded-full bg-[rgba(63,81,69,0.1)] px-3 py-1 text-xs font-semibold text-[var(--surface-contrast)]"
                  >
                    {member}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Aún no hay participantes.
              </p>
            )}
          </div>
        ) : null}

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm shadow-[var(--shadow-soft)]">
          {group.receiverName ? (
            <p>
              Te tocó:{" "}
              <span className="font-semibold text-[var(--surface-contrast)]">
                {group.receiverName}
              </span>
            </p>
          ) : group.drawnAt ? (
            <p className="text-[var(--muted-foreground)]">
              Sorteo ejecutado. Revisa con el anfitrión si no ves tu asignación.
            </p>
          ) : (
            <p className="text-[var(--muted-foreground)]">
              Esperando sorteo. Comparte el código y agrega más personas.
            </p>
          )}
        </div>

        {group.isOwner && isPending ? (
          <div className="flex justify-center sm:hidden">
            <Image
              src="/samcamjppp-min.png"
              alt="Amigos abrazados celebrando"
              width={414}
              height={451}
              className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--shadow-soft)]"
              priority
            />
          </div>
        ) : null}
      </div>

      {group.isOwner ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-xs text-[var(--muted-foreground)]">
            Necesitas al menos 2 personas para sortear.
          </div>
          <button
            type="button"
            onClick={() => onRunDraw(group.id)}
            disabled={!canDraw || busy}
            className="rounded-xl bg-[var(--berry-500)] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_22px_-14px_rgba(200,29,37,0.6)] transition hover:bg-[var(--berry-600)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--surface-muted)] disabled:cursor-not-allowed disabled:bg-[rgba(200,29,37,0.45)]"
          >
            {busy ? "Sorteando…" : "Ejecutar sorteo"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Badge({
  label,
  tone = "muted",
}: {
  label: string;
  tone?: "muted" | "primary";
}) {
  const toneClass =
    tone === "primary"
      ? "bg-[rgba(200,29,37,0.12)] text-[var(--berry-600)]"
      : "bg-[rgba(63,81,69,0.1)] text-[var(--muted-foreground)]";
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 font-semibold ${toneClass}`}
    >
      {label}
    </span>
  );
}
