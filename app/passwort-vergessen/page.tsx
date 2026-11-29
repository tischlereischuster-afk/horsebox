"use client";
import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/app/components/AuthShell";

export default function PasswortVergessenPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/passwort-neu`,
    });
    setBusy(false);
    if (error) {
      if (/rate limit|seconds/i.test(error.message)) {
        return setErr("Bitte warte kurz (etwa eine Minute) und versuche es dann noch einmal.");
      }
      return setErr(error.message);
    }
    setSent(true);
  }

  return (
    <AuthShell>
      <h2 style={{ fontSize: "1.25rem" }}>Passwort vergessen?</h2>
      {sent ? (
        <>
          <p className="auth-msg">
            Wenn ein Konto mit <strong>{email.trim()}</strong> existiert, haben wir dir eine E-Mail mit einem Link
            geschickt. Öffne den Link und lege dort ein neues Passwort fest.
          </p>
          <p className="muted small">
            Keine E-Mail da? Schau im Spam-Ordner nach. Am besten öffnest du den Link auf demselben Gerät, auf dem du
            ihn angefordert hast.
          </p>
        </>
      ) : (
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <p className="muted small" style={{ margin: 0 }}>
            Gib deine E-Mail-Adresse ein. Wir schicken dir einen Link, mit dem du ein neues Passwort festlegen kannst.
          </p>
          <div>
            <label htmlFor="email">E-Mail</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@beispiel.de" />
          </div>
          <button className="btn" disabled={busy}>{busy ? "Bitte warten …" : "Link zuschicken"}</button>
          {err && <p className="auth-msg err">{err}</p>}
        </form>
      )}
      <p className="small" style={{ textAlign: "center", margin: "16px 0 0" }}>
        <Link href="/login">Zurück zur Anmeldung</Link>
      </p>
    </AuthShell>
  );
}
