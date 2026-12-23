export const PAYMENT_METHODS = ["bank_transfer", "pay_on_pickup"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: "Direct bank transfer",
  pay_on_pickup: "Pay on pickup",
};
