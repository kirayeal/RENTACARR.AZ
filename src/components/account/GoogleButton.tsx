// Google's own sign-in button. Shown only when the server has Google sign-in switched on.
import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { User } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import styles from "./GoogleButton.module.css";

interface GoogleId {
  initialize: (options: { client_id: string; nonce: string; callback: (answer: { credential: string }) => void }) => void;
  renderButton: (node: HTMLElement, options: Record<string, unknown>) => void;
}
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

let script: Promise<void> | null = null;
function loadGoogle(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  script ||= new Promise<void>((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.async = true;
    tag.onload = () => resolve();
    tag.onerror = () => {
      script = null;
      reject(new Error("Google giriş xidməti açılmadı. Yenidən cəhd edin."));
    };
    document.head.appendChild(tag);
  });
  return script;
}

export function GoogleButton({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const t = useT();
  const node = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .googleConfig()
      .then(async (config) => {
        if (!alive || !config.enabled || !config.clientId || !config.nonce) return;
        setEnabled(true);
        await loadGoogle();
        const google = window.google?.accounts?.id;
        if (!alive || !google || !node.current) return;
        google.initialize({
          client_id: config.clientId,
          nonce: config.nonce,
          callback: async ({ credential }) => {
            setError("");
            try {
              const { user } = await api.googleLogin(credential);
              if (alive) onSignedIn(user);
            } catch (failure) {
              if (alive) setError((failure as Error).message);
            }
          },
        });
        google.renderButton(node.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: Math.min(node.current.parentElement?.clientWidth ?? 320, 400),
        });
      })
      .catch((failure) => alive && setError((failure as Error).message));
    return () => {
      alive = false;
    };
  }, [onSignedIn]);

  if (!enabled && !error) return null;
  return (
    <div className={styles.google}>
      <p className={styles.or}>{t("və ya")}</p>
      <div ref={node} className={styles.button} />
      {error && (
        <p className={styles.error} role="alert">
          {t(error)}
        </p>
      )}
    </div>
  );
}
