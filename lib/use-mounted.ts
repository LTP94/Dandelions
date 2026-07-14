"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** false during SSR and the first client render, true afterwards. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
