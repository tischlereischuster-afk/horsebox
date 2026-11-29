import Link from "next/link";

/** Grüner Kopf mit Logo und weiße Karte darunter, für alle Anmelde-Seiten. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-wrap">
      <Link href="/" className="auth-logo" style={{ textDecoration: "none" }}>
        <span className="icon">🐴</span>
        <h1>Horsebox</h1>
        <p>Verkaufspferde einfach per Link teilen</p>
      </Link>
      <div className="auth-card">{children}</div>
    </main>
  );
}
