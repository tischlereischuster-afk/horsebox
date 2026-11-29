"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/app/components/AuthShell";
import PasswordInput from "@/app/components/PasswordInput";

function translate(msg: string) {
  if (/different from the old/i.test(msg)) return "Das neue Passwort muss sich vom alten unterscheiden.";
  if (/at least|too short/i.test(msg)) return "Das Passwort muss mindestens 8 Zeichen haben.";
  if (/weak|pwned/i.test(msg)) return "Dieses Passwort ist zu unsicher. Bitte wähle ein anderes.";
  return msg;
}

/**
 * Hier landet man über den Link aus der „Passwort vergessen“-Mail.
 * Der Link meldet den Nutzer kurz an; danach kann er ein neues Passwort setzen.
 */
export default function PasswortNeuPage() {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const query = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.slice(1));
      if (query.get("error") || hash.get("error")) return setState("invalid");

      // Variante mit angepasster E-Mail-Vorlage (?token_hash=…&type=recovery): klappt auf jedem Gerät
      const tokenHash = query.get("token_hash");
      if (tokenHash) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
        window.history.replaceState(null, "", "/passwort-neu");
        return setState(error ? "invalid" : "ready");
      }

      // Standard-Link (?code=…): wird von Supabase beim Start automatisch eingelöst
      const { data } = await supabase.auth.getSession();
      if (query.get("code")) window.history.replaceState(null, "", "/passwort-neu");
      setState(data.session ? "ready" : "invalid");
    })();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (password !== password2) return setErr("Die beiden Passwörter stimmen nicht überein.");
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setErr(translate(error.message));
    setState("done");
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1500);
  }

  return (
    <AuthShell>
      <h2 style={{ fontSize: "1.25rem" }}>Neues Passwort festlegen</h2>

      {state === "checking" && <p className="muted">Link wird geprüft …</p>}

      {state === "invalid" && (
        <>
          <p className="auth-msg err">
            Dieser Link ist abgelaufen oder ungültig. Bitte fordere einen neuen Link an und öffne ihn auf demselben
            Gerät und im selben Browser.
          </p>
          <Link href="/passwort-vergessen" className="btn" style={{ marginTop: 14 }}>Neuen Link anfordern</Link>
        </>
      )}

      {state === "ready" && (
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <div>
            <label htmlFor="pw">Neues Passwort</label>
            <PasswordInput id="pw" value={password} onChange={setPassword} autoComplete="new-password" placeholder="mindestens 8 Zeichen" />
          </div>
          <div>
            <label htmlFor="pw2">Neues Passwort wiederholen</label>
            <PasswordInput id="pw2" value={password2} onChange={setPassword2} autoComplete="new-password" />
          </div>
          <button className="btn" disabled={busy}>{busy ? "Bitte warten …" : "Passwort speichern"}</button>
          {err && <p className="auth-msg err">{err}</p>}
        </form>
      )}

      {state === "done" && <p className="auth-msg">Gespeichert! Du wirst jetzt zu deinen Pferden weitergeleitet …</p>}

      <p className="small" style={{ textAlign: "center", margin: "16px 0 0" }}>
        <Link href="/login">Zurück zur Anmeldung</Link>
      </p>
    </AuthShell>
  );
}
