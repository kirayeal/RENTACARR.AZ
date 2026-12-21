// /giris: Turbo.az's sign-in screen. A full-window grey page with a close button, one white box in the
// middle and the rules line at the bottom. The box first offers two ways in (e-mail sign-in, sign-up);
// then it holds that form, and the forgotten password and e-mail code steps.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { api } from "../lib/api";
import { Link, navigate, useSearchParams } from "../lib/router";
import type { OwnerKind, User } from "../lib/types";
import { useT } from "../i18n/i18n";
import { useSession } from "../state/session";
import { normalizePhone } from "../../shared/phone.js";
import { PHONE_PREFIX, PHONE_EXAMPLE } from "../../shared/site.js";
import { Logo } from "../components/layout/Logo";
import { GoogleButton } from "../components/account/GoogleButton";
import { Button } from "../components/ui/Button";
import { Segmented, TextField } from "../components/ui/Field";
import styles from "./AuthPage.module.css";
import { usePageMeta } from "../lib/meta";

type Mode = "choose" | "login" | "signup" | "forgot" | "reset" | "verify";

/** Only paths on this site, so a link cannot send people elsewhere after signing in. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/kabinet";
}

export function AuthPage() {
  const t = useT();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, ready, setSignedIn } = useSession();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "choose");
  const [config, setConfig] = useState<{ enabled: boolean; recoveryEnabled: boolean } | null>(null);
  const [kind, setKind] = useState<OwnerKind>("person");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState(PHONE_PREFIX);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  usePageMeta({ title: t("Giriş"), noindex: true });
  useEffect(() => {
    api.accountConfig().then(setConfig).catch(() => setConfig({ enabled: false, recoveryEnabled: false }));
  }, []);

  useEffect(() => {
    if (ready && user) navigate(next, { replace: true });
  }, [ready, user, next]);

  const done = useCallback(
    async (signedIn: User) => {
      await setSignedIn(signedIn);
      navigate(next, { replace: true });
    },
    [setSignedIn, next],
  );

  const switchTo = (target: Mode) => {
    setMode(target);
    setError("");
    setNote("");
    setCode("");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (mode === "choose") return;
    setError("");
    if (mode === "signup") {
      try {
        normalizePhone(phone);
      } catch {
        return setError(t("Mobil nömrəni düzgün daxil edin: {example}", { example: PHONE_EXAMPLE }));
      }
    }
    setBusy(true);
    try {
      if (mode === "login" || mode === "signup") {
        const input = mode === "login" ? { email, password } : { email, password, name, kind, company, phone };
        const result = await api.account(mode, input);
        if (result.verifyRequired) {
          setMode("verify");
          setNote(t("Təsdiq kodu {email} ünvanına göndərildi.", { email }));
        } else if (result.user) await done(result.user);
      } else if (mode === "forgot") {
        await api.account("forgot", { email });
        setMode("reset");
        setPassword("");
        setNote(t("Bu ünvanla hesab varsa, 6 rəqəmli kod göndərdik. Kod 10 dəqiqə etibarlıdır."));
      } else {
        const result = await api.account(mode, mode === "reset" ? { email, code, password } : { email, code });
        if (result.user) await done(result.user);
      }
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const heading: Record<Exclude<Mode, "choose">, string> = {
    login: t("Hesaba daxil olun"),
    signup: t("Qeydiyyat"),
    forgot: t("Şifrəni bərpa et"),
    reset: t("Yeni şifrə"),
    verify: t("E-poçtu təsdiqləyin"),
  };
  const action: Record<Exclude<Mode, "choose">, string> = {
    login: t("Daxil ol"),
    signup: t("Qeydiyyatdan keç"),
    forgot: t("Kod göndər"),
    reset: t("Şifrəni yenilə"),
    verify: t("Təsdiqlə"),
  };

  return (
    <div className={styles.screen}>
      <Link to="/" className={styles.close} aria-label={t("Bağla")}>
        <X className={styles.closeIcon} aria-hidden="true" />
      </Link>

      <div className={styles.card}>
        <div className={styles.brand}>
          <Logo />
          <p className={styles.promo}>{t("Rentakar şirkətləri və şəxsi sahiblərdən günlük və aylıq avtomobil kirayəsi.")}</p>
        </div>

        {mode === "choose" ? (
          <div className={styles.choices}>
            <Button variant="auth" wide onClick={() => switchTo("login")}>
              {t("E-poçt ilə giriş")}
            </Button>
            <Button variant="authAlt" wide onClick={() => switchTo("signup")}>
              {t("Qeydiyyat")}
            </Button>
          </div>
        ) : (
          <div className={styles.body}>
            <h1 className={styles.title}>{heading[mode]}</h1>
            {mode === "signup" && <p className={styles.lead}>{t("Elan yerləşdirmək üçün hesab yaradın. Qeydiyyat pulsuzdur.")}</p>}
            {note && <p className={styles.note}>{note}</p>}

            {config && !config.enabled ? (
              <p className={styles.error} role="alert">{t("Hesab xidməti hələ qoşulmayıb. Bir az sonra yenidən cəhd edin.")}</p>
            ) : (
              <form className={styles.form} onSubmit={submit} noValidate>
                {mode === "signup" && (
                  <>
                    <Segmented
                      name="kind"
                      label={t("Kim kimi qeydiyyatdan keçirsiniz?")}
                      value={kind}
                      onChange={setKind}
                      options={[{ value: "person", label: t("Şəxsi sahib") }, { value: "company", label: t("Rentakar şirkəti") }]}
                    />
                    <TextField label={t("Adınız")} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={100} required />
                    {kind === "company" && (
                      <TextField label={t("Şirkətin adı")} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" maxLength={100} required />
                    )}
                    <TextField label={t("Mobil nömrə")} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" required />
                  </>
                )}
                {mode !== "verify" && mode !== "reset" ? (
                  <TextField label={t("E-poçt")} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                ) : (
                  <p className={styles.lead}>{email}</p>
                )}
                {(mode === "verify" || mode === "reset") && (
                  <TextField
                    label={t("6 rəqəmli kod")}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                  />
                )}
                {(mode === "login" || mode === "signup" || mode === "reset") && (
                  <TextField
                    label={mode === "reset" ? t("Yeni şifrə") : t("Şifrə")}
                    hint={mode === "login" ? undefined : t("Ən azı 8 simvol")}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                  />
                )}
                {error && (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" variant="session" wide disabled={busy}>
                  {busy ? t("Gözləyin…") : action[mode]}
                </Button>
              </form>
            )}

            <div className={styles.links}>
              {mode === "login" && config?.recoveryEnabled && (
                <button type="button" className={styles.link} onClick={() => switchTo("forgot")}>
                  {t("Şifrəni unutmusunuz?")}
                </button>
              )}
              {(mode === "login" || mode === "signup") && (
                <button type="button" className={styles.link} onClick={() => switchTo("choose")}>
                  {t("Geri")}
                </button>
              )}
              {(mode === "forgot" || mode === "reset" || mode === "verify") && (
                <button type="button" className={styles.link} onClick={() => switchTo("login")}>
                  {t("Girişə qayıt")}
                </button>
              )}
            </div>

            {(mode === "login" || mode === "signup") && <GoogleButton onSignedIn={done} />}
          </div>
        )}
      </div>

      <p className={styles.terms}>
        {t("Daxil olmaqla saytın")}{" "}
        <Link to="/qaydalar" className={styles.termsLink}>{t("Kirayə qaydaları")}</Link>{" "}
        {t("və")}{" "}
        <Link to="/mexfilik" className={styles.termsLink}>{t("Məxfilik siyasəti")}</Link>{" "}
        {t("ilə razılaşırsınız.")}
      </p>
    </div>
  );
}
