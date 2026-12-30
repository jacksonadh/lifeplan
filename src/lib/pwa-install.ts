"use client";

import * as React from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type InstallState = "unavailable" | "available" | "installed";

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let state: InstallState = "unavailable";
const listeners = new Set<() => void>();

function setState(next: InstallState) {
  state = next;
  listeners.forEach((listener) => listener());
}

// O evento dispara uma única vez, em qualquer página. Por isso é capturado assim
// que o módulo carrega (via PwaRegister, no layout raiz), e não só no perfil.
if (typeof window !== "undefined") {
  if (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  ) {
    state = "installed";
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    setState("available");
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    setState("installed");
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstallState(): InstallState {
  return React.useSyncExternalStore(
    subscribe,
    () => state,
    () => "unavailable"
  );
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const event = deferredPrompt;
  if (!event) return "unavailable";

  // Cada evento só pode ser usado uma vez; o navegador envia outro se for recusado.
  deferredPrompt = null;
  setState("unavailable");
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome;
}
