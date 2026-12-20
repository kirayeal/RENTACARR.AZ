// Turns every form control inside it into a Turbo.az form row: on a computer the label sits in a
// column on the left of the box; on a phone or tablet each field is a full-width 54px row with
// the label inside it and a thin line under it. Used by the new and edit listing form.
import { createContext, useContext, type ReactNode } from "react";

const RowsContext = createContext(false);

export function FieldRows({ children }: { children: ReactNode }) {
  return <RowsContext.Provider value={true}>{children}</RowsContext.Provider>;
}

/** True when the control sits inside a FieldRows form. */
export function useFieldRows() {
  return useContext(RowsContext);
}
