"use client";

import { useScreenState } from "@/components/dev/StateSwitcher";
import { Billing } from "./Billing";

export function BillingScreen() {
  const state = useScreenState<"active" | "cancel" | "cancelled">("active");
  return <Billing key={state} initialCancelOpen={state === "cancel"} initialCancelled={state === "cancelled"} />;
}
