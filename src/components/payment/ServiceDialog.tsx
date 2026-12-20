// Buying a paid service (İrəli çək, VIP, Premium) for one's own listing, laid out like Turbo.az's window:
// the listing, what the service gives, the term with its price, the payment method and the blue pay button.
// No payment provider is connected, so the attempt always ends with "Ödəniş alınmadı" and nothing is charged.
import { useState } from "react";
import { SERVICES, serviceById, type PaymentMethod, type ServiceId } from "../../../shared/services.js";
import { api } from "../../lib/api";
import type { Listing } from "../../lib/types";
import { useT } from "../../i18n/i18n";
import { useSession } from "../../state/session";
import { recordPayment } from "../../state/payments";
import { useListingText } from "../listing/useListingText";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import { Segmented } from "../ui/Field";
import { CardMarks } from "./CardMarks";
import { PayChoice, PayGroup } from "./PayChoice";
import { PayFailed, toFailure, type Failure } from "./PayFailed";
import { PayRules } from "./PayRules";
import { useServiceText } from "./serviceText";
import styles from "./ServiceDialog.module.css";

interface Props {
  listing: Listing;
  service: ServiceId;
  onClose: () => void;
}

export function ServiceDialog({ listing, service: first, onClose }: Props) {
  const t = useT();
  const text = useServiceText();
  const { price } = useListingText();
  const { user } = useSession();
  const [serviceId, setServiceId] = useState<ServiceId>(first);
  const [option, setOption] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);
  const service = serviceById(serviceId) ?? SERVICES[0];
  const chosen = service.options[option] ?? service.options[0];
  const shown = price(listing);

  const pay = async () => {
    setBusy(true);
    try {
      await api.pay({ kind: "service", serviceId, option, listingId: listing.id, method });
    } catch (error) {
      const failure = toFailure(error);
      // Only a real attempt (no provider) goes into the history; a form mistake does not.
      if (user && failure.unavailable) recordPayment(user.id, { kind: "service", serviceId, listingName: listing.name, amount: chosen.price, method });
      setFailed(failure);
    } finally {
      setBusy(false);
    }
  };

  const footer = failed ? (
    <Button variant="pay" wide onClick={onClose}>
      {t("Bağla")}
    </Button>
  ) : (
    <div className={styles.foot}>
      <Button variant="pay" wide disabled={busy} onClick={pay}>
        {busy ? t("Gözləyin…") : t("Ödə: {amount}", { amount: text.price(chosen.price) })}
      </Button>
      <PayRules />
    </div>
  );

  return (
    <Dialog variant="payment" title={text.title(serviceId)} onClose={onClose} closeLabel={t("Bağla")} footer={footer}>
      {failed ? (
        <PayFailed failure={failed} />
      ) : (
        <div className={styles.body}>
          <Segmented
            name="service"
            value={serviceId}
            onChange={(value) => {
              setServiceId(value);
              setOption(0);
            }}
            options={SERVICES.map((item) => ({ value: item.id, label: text.name(item.id) }))}
          />
          <div className={styles.listing}>
            <img className={styles.photo} src={listing.image} alt="" width={70} height={70} loading="lazy" />
            <div className={styles.listingText}>
              <p className={styles.name}>{listing.name}</p>
              <p className={styles.price}>
                {shown.amount} ₼ / {shown.per}
              </p>
            </div>
          </div>
          <div className={styles.bonus}>
            {serviceId !== "bump" && <span className={[styles.tag, styles[serviceId]].join(" ")}>{text.name(serviceId)}</span>}
            <p className={styles.about}>{text.about(serviceId)}</p>
          </div>
          <PayGroup caption={t("Müddət")}>
            {service.options.map((item, index) => (
              <PayChoice key={index} name="term" checked={index === option} onChange={() => setOption(index)} aside={text.price(item.price)}>
                {text.term(item)}
              </PayChoice>
            ))}
          </PayGroup>
          <PayGroup caption={t("Ödəniş üsulu")}>
            <PayChoice name="method" checked={method === "card"} onChange={() => setMethod("card")} aside={<CardMarks />}>
              {t("Bank kartı")}
            </PayChoice>
            <PayChoice name="method" checked={method === "balance"} onChange={() => setMethod("balance")} aside="0 AZN">
              {t("Balans")}
            </PayChoice>
          </PayGroup>
        </div>
      )}
    </Dialog>
  );
}
