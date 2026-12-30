"use client";

import * as React from "react";
import { CheckCircle2, Download, Monitor, Share, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { promptInstall, useInstallState } from "@/lib/pwa-install";

const MANUAL_STEPS = [
  {
    icon: Smartphone,
    title: "Android (Chrome)",
    text: "Toque no menu de três pontos e em “Instalar aplicativo” ou “Adicionar à tela inicial”.",
  },
  {
    icon: Share,
    title: "iPhone / iPad (Safari)",
    text: "Toque em Compartilhar e em “Adicionar à Tela de Início”.",
  },
  {
    icon: Monitor,
    title: "Desktop (Chrome / Edge)",
    text: "Clique no ícone de instalação na barra de endereços e confirme.",
  },
];

export function InstallAppCard() {
  const installState = useInstallState();

  async function handleInstall() {
    try {
      const result = await promptInstall();
      if (result === "unavailable") {
        toast.info("Seu navegador não permite instalar por este botão agora.", {
          description:
            "Siga o passo a passo do seu dispositivo abaixo. Se o LifePlan já estiver instalado, abra-o pela lista de aplicativos.",
        });
      }
    } catch {
      toast.error("Não foi possível abrir a instalação. Siga o passo a passo abaixo.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Instalar como aplicativo</CardTitle>
        <CardDescription>
          Use o LifePlan diretamente na tela inicial do celular ou no desktop.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {installState === "installed" ? (
          <p role="status" className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            O LifePlan está instalado neste dispositivo.
          </p>
        ) : (
          <>
            <Button onClick={handleInstall}>
              <Download className="h-4 w-4" />
              <span>Instalar aplicativo</span>
            </Button>
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Se preferir, instale pelo navegador:
              </p>
              <ul className="space-y-2.5">
                {MANUAL_STEPS.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-2.5 text-xs leading-relaxed">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">
                      <strong className="text-foreground">{title}:</strong> {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
