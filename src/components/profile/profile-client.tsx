"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Monitor,
  Smartphone,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { getInitials } from "@/lib/utils";
import { BRAND_NAME, BRAND_URL } from "@/lib/constants";
import {
  createPlanningYear,
  loadSampleStarterData,
  updateProfile,
} from "@/lib/actions/profile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PlanningYear, Profile } from "@/types/database";

interface ProfileClientProps {
  profile: Profile | null;
  userEmail: string;
  planningYears: PlanningYear[];
  goalsCount: number;
  habitsCount: number;
}

export function ProfileClient({
  profile,
  userEmail,
  planningYears,
  goalsCount,
  habitsCount,
}: ProfileClientProps) {
  const router = useRouter();
  const [name, setName] = React.useState(profile?.name ?? "");
  const [saving, setSaving] = React.useState(false);
  const [loadingSamples, setLoadingSamples] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const activeYear = planningYears.find((y) => y.is_active) ?? planningYears[0] ?? null;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({ name });
    setSaving(false);
    if (res.error) toast.error(res.error);
    else toast.success("Perfil atualizado.");
  }

  async function handleLoadSamples() {
    if (
      !window.confirm(
        "Isso adicionará 3 metas com etapas e 4 hábitos de exemplo na sua conta. Deseja continuar?"
      )
    ) {
      return;
    }

    setLoadingSamples(true);
    let yearId = activeYear?.id;
    const yearNum = activeYear?.year ?? new Date().getFullYear();

    if (!yearId) {
      const created = await createPlanningYear({
        year: yearNum,
        title: `Planejamento ${yearNum}`,
      });
      if (created.error || !created.id) {
        setLoadingSamples(false);
        toast.error(created.error ?? "Erro ao criar ano de planejamento.");
        return;
      }
      yearId = created.id;
    }

    const res = await loadSampleStarterData(yearId, yearNum);
    setLoadingSamples(false);

    if (res.error) toast.error(res.error);
    else toast.success("Exemplos carregados com sucesso!");
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Não foi possível encerrar a sessão.");
      setSigningOut(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Perfil e configurações</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie seus dados pessoais, instalação do aplicativo e sessão.
        </p>
      </div>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="h-4.5 w-4.5 text-primary" />
            <span>Sua conta</span>
          </CardTitle>
          <CardDescription>
            {goalsCount} meta{goalsCount === 1 ? "" : "s"} · {habitsCount} hábito
            {habitsCount === 1 ? "" : "s"} cadastrados.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.name ?? "Avatar"}
                className="h-14 w-14 rounded-full border object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
                {getInitials(profile?.name ?? userEmail)}
              </div>
            )}
            <div>
              <p className="font-semibold">{profile?.name ?? "Usuário"}</p>
              <p className="text-sm text-muted-foreground">{userEmail}</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="max-w-md space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Nome de exibição</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Salvando..." : "Salvar perfil"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Starter Samples */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-primary" />
            <span>Dados de exemplo</span>
          </CardTitle>
          <CardDescription>
            Adicione opcionalmente um conjunto de metas e hábitos iniciais para explorar o aplicativo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleLoadSamples}
            disabled={loadingSamples}
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {loadingSamples ? "Carregando..." : "Carregar metas e hábitos de exemplo"}
            </span>
          </Button>
        </CardContent>
      </Card>

      {/* PWA Install Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Instalar como aplicativo (PWA)</CardTitle>
          <CardDescription>
            Use o LifePlan diretamente na tela inicial do celular ou no desktop.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-muted/30 p-4 text-sm">
            <p className="mb-1.5 flex items-center gap-2 font-semibold">
              <Smartphone className="h-4 w-4 text-primary" />
              Android (Chrome)
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Toque no menu de três pontos no canto superior direito e selecione{" "}
              <strong>“Adicionar à tela inicial”</strong> ou{" "}
              <strong>“Instalar aplicativo”</strong>.
            </p>
          </div>
          <div className="rounded-xl border bg-muted/30 p-4 text-sm">
            <p className="mb-1.5 flex items-center gap-2 font-semibold">
              <Monitor className="h-4 w-4 text-primary" />
              Desktop (Chrome / Edge)
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Clique no ícone de instalação na barra de endereços do navegador e
              confirme para abrir o LifePlan em uma janela própria.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Logout & Brand Footer */}
      <div className="flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          LifePlan — ecossistema{" "}
          <a
            href={BRAND_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {BRAND_NAME}
          </a>
        </p>

        <Button
          variant="outline"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut className="h-4 w-4" />
          <span>{signingOut ? "Saindo..." : "Sair da conta"}</span>
        </Button>
      </div>
    </div>
  );
}
