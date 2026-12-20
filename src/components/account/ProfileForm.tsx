// Contact details every listing needs: a name (or company name), a mobile number and the kind of owner.
import { useState, type FormEvent } from "react";
import { normalizePhone } from "../../../shared/phone.js";
import { PHONE_PREFIX, PHONE_EXAMPLE } from "../../../shared/site.js";
import { api } from "../../lib/api";
import type { OwnerKind, Profile } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { Button } from "../ui/Button";
import { Segmented, TextField } from "../ui/Field";
import styles from "./ProfileForm.module.css";

export function ProfileForm({ onSaved, submitLabel }: { onSaved?: (profile: Profile) => void; submitLabel?: string }) {
  const t = useT();
  const { profile, setProfile } = useSession();
  const [kind, setKind] = useState<OwnerKind>(profile?.kind ?? "person");
  const [name, setName] = useState(profile?.name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? PHONE_PREFIX);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      normalizePhone(phone);
    } catch {
      return setError(t("Mobil nömrəni düzgün daxil edin: {example}", { example: PHONE_EXAMPLE }));
    }
    setBusy(true);
    try {
      const saved = (await api.saveProfile({ name: name.trim(), phone, kind })).profile;
      setProfile(saved);
      onSaved?.(saved);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Segmented
        name="kind"
        label={t("Kim kimi elan verirsiniz?")}
        value={kind}
        onChange={setKind}
        options={[
          { value: "person", label: t("Şəxsi sahib") },
          { value: "company", label: t("Rentakar şirkəti") },
        ]}
      />
      <TextField
        label={kind === "company" ? t("Şirkətin adı") : t("Adınız")}
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={100}
        required
        autoComplete={kind === "company" ? "organization" : "name"}
      />
      <TextField
        label={t("Mobil nömrə")}
        hint={t("Elanda alıcılar üçün göstərilir.")}
        type="tel"
        inputMode="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        autoComplete="tel"
      />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={busy || !name.trim()}>
        {busy ? t("Saxlanılır…") : submitLabel ?? t("Yadda saxla")}
      </Button>
    </form>
  );
}
