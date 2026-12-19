// Short messages at the bottom of the screen ("Seçilmişlərə əlavə edildi").
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { ToastStack } from "../components/ui/ToastStack";

export interface ToastItem {
  id: number;
  text: string;
  tone: "info" | "error";
}

const ToastContext = createContext<(text: string, tone?: ToastItem["tone"]) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);
  const show = useCallback((text: string, tone: ToastItem["tone"] = "info") => {
    const id = next.current++;
    setItems((old) => [...old.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setItems((old) => old.filter((item) => item.id !== id)), 3600);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <ToastStack items={items} />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
