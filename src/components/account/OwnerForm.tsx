// Edits one owner profile (the name and number shown on its listings).
import { useState, type FormEvent } from "react";
import { normalizePhone } from "../../../shared/phone.js";
import { PHONE_EXAMPLE } from "../../../shared/site.js";
import { api } from "../../lib/api";
import type { Owner, OwnerKind } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { Button } from "../ui/Button";
import { Segmented, TextField } from "../ui/Field";
import styles from "./OwnerForm.module.css";

export function OwnerForm({ owner, isAdmin, onSaved }: { owner: Owner; isAdmin: boolean; onSaved: () => void }) {
  const t = useT();
  const [kind, setKind] = useState<OwnerKind>(owner.kind);
  const [name, setName] = useState(owner.name);
  const [phone, setPhone] = useState(owner.phone);
  const [email, setEmail] = useState(owner.expectedEmail ?? "");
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
      await api.updateOwner({ id: owner.id, owner: name.trim(), phone, ownerKind: kind, ...(isAdmin ? { ownerEmail: email.trim() } : {}) });
      onSaved();
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Segmented
        name={`kind-${owner.id}`}
        label={t("Elan sahibi")}
        value={kind}
        onChange={setKind}
        options={[{ value: "person", label: t("Şəxsi sahib") }, { value: "company", label: t("Rentakar şirkəti") }]}
      />
      <TextField label={kind === "company" ? t("Şirkətin adı") : t("Ad")} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
      <TextField label={t("Mobil nömrə")} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      {isAdmin && (
        <TextField
          label={t("Sahibin e-poçtu")}
          hint={owner.accountId ? t("Bu sahib artıq hesaba bağlıdır.") : t("Sahib bu ünvanla qeydiyyatdan keçəndə elanı öz kabinetində görəcək.")}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="primary" disabled={busy || !name.trim()}>
        {busy ? t("Saxlanılır…") : t("Yadda saxla")}
      </Button>
    </form>
  );
}
