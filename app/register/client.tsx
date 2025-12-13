"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function RegisterClient() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      setError(
        typeof data?.error === "string" && data.error.length > 0
          ? data.error
          : "Unable to create account",
      );
      setLoading(false);
      return;
    }

    const signInResult = await signIn("credentials", {
      redirect: false,
      username,
      password,
      callbackUrl,
    });

    setLoading(false);

    if (signInResult?.error) {
      // Account exists now; fall back to sign-in page.
      router.push(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    router.push(signInResult?.url ?? callbackUrl);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-[var(--frost)] via-[rgba(207,231,212,0.55)] to-[var(--ivory)] px-6 py-16 text-[var(--foreground)]">
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(200,29,37,0.08),transparent_26%),radial-gradient(circle_at_80%_10%,rgba(15,47,36,0.12),transparent_28%),radial-gradient(circle_at_70%_80%,rgba(217,164,65,0.12),transparent_22%)]"
        aria-hidden
      />
      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-strong)]">
        <div className="relative aspect-[5/2] w-full overflow-hidden">
          <Image
            src="/banner.png"
            alt="Friends celebrando"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,47,36,0.35)] via-transparent to-transparent" />
        </div>
      </div>

      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-strong)]">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-4 bg-gradient-to-br from-[var(--surface-muted)] via-[var(--surface)] to-[rgba(15,47,36,0.05)] px-8 py-10 md:px-10">
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-[rgba(200,29,37,0.1)] px-3 py-1 text-xs font-semibold text-[var(--berry-600)]">
              Amigo Secreto
              <span className="text-[var(--gold-400)]">★</span>
            </div>
            <h1 className="text-3xl font-semibold leading-tight text-[var(--surface-contrast)]">
              Envía tus invitaciones en segundos.
            </h1>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              Crea una cuenta para organizar grupos, compartir códigos de acceso
              y dejar que hagamos el sorteo sin trampas. Recordatorios festivos
              mantienen a todos al día.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm text-[var(--foreground)]">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-soft)]">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Gift draws
                </p>
                <p className="text-lg font-semibold text-[var(--berry-600)]">
                  Auto & fair
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-soft)]">
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  Wishlists
                </p>
                <p className="text-lg font-semibold text-[var(--fir-700)]">
                  Fewer duplicates
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center bg-[var(--surface)] px-8 py-10 md:px-10">
            <div className="w-full">
              <h2 className="text-2xl font-semibold text-[var(--surface-contrast)]">
                Crear cuenta
              </h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Elige un usuario y contraseña para unirte o crear grupos de
                Amigo Secreto.
              </p>

              <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                <label className="block text-sm font-medium text-[var(--surface-contrast)]">
                  Usuario
                  <input
                    name="username"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] transition focus:border-[var(--berry-500)] focus:outline-none focus:ring-2 focus:ring-[var(--berry-500)]/35"
                    placeholder="snowflake123"
                    required
                  />
                </label>

                <label className="block text-sm font-medium text-[var(--surface-contrast)]">
                  Contraseña
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)] transition focus:border-[var(--berry-500)] focus:outline-none focus:ring-2 focus:ring-[var(--berry-500)]/35"
                    placeholder="••••••••"
                    required
                  />
                </label>

                {error ? (
                  <p className="rounded-xl bg-[rgba(200,29,37,0.1)] px-3 py-2 text-sm font-medium text-[var(--berry-600)] ring-1 ring-[rgba(200,29,37,0.2)]">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center rounded-xl bg-[var(--berry-500)] px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(200,29,37,0.65)] transition hover:bg-[var(--berry-600)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:bg-[rgba(200,29,37,0.45)]"
                >
                  {loading ? "Creando cuenta…" : "Crear cuenta"}
                </button>
              </form>

              <p className="mt-6 text-sm text-[var(--muted-foreground)]">
                ¿Ya tienes cuenta?{" "}
                <Link
                  href={`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                  className="font-semibold text-[var(--berry-600)] underline-offset-4 hover:underline"
                >
                  Inicia sesión
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
