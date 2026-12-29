"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { BRAND_NAME, BRAND_URL } from "@/lib/constants";

interface LoginClientProps {
  configured: boolean;
  errorCode: string | null;
  nextPath: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  missing_code: "Não foi possível concluir a autenticação. Tente entrar novamente.",
  not_configured: "O acesso está temporariamente indisponível. Tente novamente mais tarde.",
  auth_failed: "Não foi possível validar seu login com o Google. Tente novamente.",
};

export function LoginClient({ configured, errorCode, nextPath }: LoginClientProps) {
  const [loading, setLoading] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const errorMessage = localError || (errorCode ? ERROR_MESSAGES[errorCode] ?? "Ocorreu um erro ao entrar." : null);

  async function handleGoogleLogin() {
    setLocalError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const baseUrl = window.location.origin;
      const redirectTo = `${baseUrl}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setLocalError("Não foi possível iniciar o login com o Google. Tente novamente.");
        setLoading(false);
      }
    } catch {
      setLocalError("Não foi possível iniciar o login com o Google. Tente novamente.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted/40 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="mb-4" />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Clareza para o seu ano.
          </h1>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Transforme objetivos em planos de ação, construa hábitos consistentes e acompanhe sua evolução real em um só lugar.
          </p>
        </div>

        <Card className="border-border/80 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle>Acessar sua conta</CardTitle>
            <CardDescription>
              Entre de forma rápida e segura usando sua conta Google.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!configured ? (
              <div
                role="alert"
                className="flex gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1">
                  <p className="font-semibold">Acesso temporariamente indisponível</p>
                  <p>
                    O serviço de login ainda está sendo preparado neste ambiente. Tente novamente mais tarde.
                  </p>
                </div>
              </div>
            ) : null}

            {errorMessage && configured ? (
              <div
                role="alert"
                className="flex gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Button
              size="lg"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={loading || !configured}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M21.35 11.1H12v2.9h5.35c-.23 1.5-1.74 4.4-5.35 4.4-3.22 0-5.85-2.66-5.85-5.95S8.78 6.5 12 6.5c1.83 0 3.06.78 3.76 1.45l2.56-2.46C16.68 3.96 14.55 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.8 0-.59-.06-1.04-.29-1.1Z"
                />
              </svg>
              <span>{loading ? "Conectando..." : "Entrar com Google"}</span>
            </Button>

            <div className="grid grid-cols-3 gap-2 border-t pt-4 text-center text-[11px] text-muted-foreground">
              <div className="flex flex-col items-center gap-1">
                <Target className="h-4 w-4 text-primary" />
                <span>Metas & etapas</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span>Hábitos diários</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Evolução real</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Seus dados são privados e protegidos.</span>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Um produto do ecossistema{" "}
          <a
            href={BRAND_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {BRAND_NAME}
          </a>
        </p>
      </div>
    </div>
  );
}
