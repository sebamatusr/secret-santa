"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignInClient() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      redirect: false,
      username,
      password,
      callbackUrl,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid username or password");
      return;
    }

    router.push(result?.url ?? callbackUrl);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-[var(--frost)] via-[rgba(207,231,212,0.55)] to-[var(--ivory)] px-6 py-16 text-[var(--foreground)]">
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(200,29,37,0.08),transparent_26%),radial-gradient(circle_at_80%_10%,rgba(47,107,82,0.12),transparent_28%),radial-gradient(circle_at_70%_80%,rgba(217,164,65,0.12),transparent_22%)]"
        aria-hidden
      />
      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-strong)]">
        <div className="relative aspect-[5/2] w-full overflow-hidden">
          <Image
            src="/banner.png"
            alt="Secret Santa friends celebrando"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(15,47,36,0.35)] via-transparent to-transparent" />
        </div>
      </div>

      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-strong)]">
        <div className="grid gap-10 md:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col gap-4 bg-gradient-to-br from-[var(--surface-muted)] via-[var(--surface)] to-[rgba(15,47,36,0.05)] px-8 py-10 md:px-10">
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-[rgba(47,107,82,0.12)] px-3 py-1 text-xs font-semibold text-[var(--fir-700)]">
              Bienvenido de nuevo
              <span className="text-[var(--gold-400)]">★</span>
            </div>
            <h1 className="text-3xl font-semibold leading-tight text-[var(--surface-contrast)]">
              Amigo secreto HacelaBuena
            </h1>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              Inicia sesión para gestionar tus grupos, compartir listas de
              deseos y revelar asignaciones solo cuando toque. Tus accesos están
              protegidos con contraseñas cifradas.
            </p>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] shadow-[var(--shadow-soft)]">
              <p className="text-xs font-medium text-[var(--muted-foreground)]">
                Tip
              </p>
              <p className="mt-1 font-semibold text-[var(--berry-600)]">
                Invita a tus amigos con un código de acceso después de iniciar
                sesión.
              </p>
            </div>
          </div>

          <div className="flex items-center bg-[var(--surface)] px-8 py-10 md:px-10">
            <div className="w-full">
              <h2 className="text-2xl font-semibold text-[var(--surface-contrast)]">
                Iniciar sesión
              </h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Usa tu usuario y contraseña para entrar a tus grupos de Secret
                Santa.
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
                    autoComplete="current-password"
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
                  {loading ? "Iniciando sesión…" : "Iniciar sesión"}
                </button>
              </form>

              <p className="mt-6 text-sm text-[var(--muted-foreground)]">
                ¿Necesitas una cuenta?{" "}
                <Link
                  href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                  className="font-semibold text-[var(--berry-600)] underline-offset-4 hover:underline"
                >
                  Crear cuenta
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
