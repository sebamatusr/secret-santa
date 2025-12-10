import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[var(--frost)] via-[rgba(207,231,212,0.48)] to-[var(--ivory)] px-6 py-16 text-[var(--foreground)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(200,29,37,0.08),transparent_26%),radial-gradient(circle_at_80%_10%,rgba(47,107,82,0.12),transparent_28%),radial-gradient(circle_at_70%_80%,rgba(217,164,65,0.12),transparent_24%)]"
        aria-hidden
      />
      <main className="relative mx-auto flex w-full max-w-5xl flex-col gap-12">
        <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col gap-5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[rgba(200,29,37,0.12)] px-3 py-1 text-xs font-semibold text-[var(--berry-600)]">
              Amigo secreto sin hojas de cálculo
              <span className="text-[var(--gold-400)]">★</span>
            </div>
            <h1 className="text-4xl font-semibold leading-tight text-[var(--surface-contrast)] sm:text-5xl">
              Crea tu grupo, comparte el código y nosotros hacemos el sorteo.
            </h1>
            <p className="text-lg text-[var(--muted-foreground)]">
              Invita amigos o equipo con un código único, confirma participantes y ejecuta el matching en un clic. Todos verán a quién les toca desde su cuenta.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-[var(--berry-500)] px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_36px_-18px_rgba(200,29,37,0.65)] transition hover:bg-[var(--berry-600)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--frost)]"
              >
                Crear cuenta
              </Link>
              <Link
                href="/signin"
                className="rounded-xl border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--surface-contrast)] shadow-[var(--shadow-soft)] transition hover:bg-[var(--surface-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold-400)] focus:ring-offset-2 focus:ring-offset-[var(--frost)]"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-[var(--fir-700)] underline-offset-6 hover:underline"
              >
                Ir al panel
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-4 -top-4 h-16 w-16 rounded-full bg-[rgba(47,107,82,0.12)] blur-xl" aria-hidden />
            <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-[rgba(217,164,65,0.16)] blur-xl" aria-hidden />
            <div className="relative grid gap-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-strong)]">
              <StepCard
                title="Crear o unirte"
                description="Registra un grupo y comparte el código, o únete con uno que te compartan."
              />
              <StepCard
                title="Confirmar participantes"
                description="El anfitrión ve quién está dentro y el sistema valida que haya quorum."
              />
              <StepCard
                title="Ejecutar sorteo"
                description="Un clic y todos reciben a quién les toca. Nadie se asigna a sí mismo."
              />
              <StepCard
                title="Ver asignación"
                description="Cada miembro entra al panel y ve su destinatario sin spoilers para otros."
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-[var(--shadow-strong)] sm:grid-cols-3 sm:p-8">
          <FeaturePill
            label="Credenciales seguras"
            body="Inicios de sesión con usuario y contraseña cifrada. Mantén la experiencia en español para tu equipo."
          />
          <FeaturePill
            label="Drizzle + Vercel Postgres"
            body="Datos consistentes, con migraciones y relaciones listas para grupos, miembros y asignaciones."
          />
          <FeaturePill
            label="Panel festivo"
            body="Tema navideño listo: gradientes, sombras suaves y badges para compartir el código de acceso."
          />
        </section>
      </main>
    </div>
  );
}

function StepCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 shadow-[var(--shadow-soft)]">
      <p className="text-sm font-semibold text-[var(--surface-contrast)]">{title}</p>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{description}</p>
    </div>
  );
}

function FeaturePill({ label, body }: { label: string; body: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 shadow-[var(--shadow-soft)]">
      <p className="text-sm font-semibold text-[var(--surface-contrast)]">{label}</p>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">{body}</p>
    </div>
  );
}
