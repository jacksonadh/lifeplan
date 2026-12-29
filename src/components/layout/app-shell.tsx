"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Home,
  LogOut,
  Moon,
  Sun,
  Target,
  User,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useTheme } from "@/components/shared/theme-provider";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { toast } from "sonner";

const SIDEBAR_ITEMS = [
  { href: "/", label: "Início", icon: Home },
  { href: "/goals", label: "Metas", icon: Target },
  { href: "/habits", label: "Hábitos", icon: CheckCircle2 },
  { href: "/planning", label: "Planejamento", icon: CalendarRange },
  { href: "/journal", label: "Diário", icon: BookOpen },
  { href: "/reports", label: "Relatórios", icon: BarChart3 },
  { href: "/profile", label: "Perfil", icon: User },
] as const;

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "Início", icon: Home },
  { href: "/goals", label: "Metas", icon: Target },
  { href: "/habits", label: "Hábitos", icon: CheckCircle2 },
  { href: "/planning", label: "Plano", icon: CalendarRange },
  { href: "/profile", label: "Perfil", icon: User },
] as const;

interface AppShellProps {
  profile: Profile | null;
  children: React.ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [signingOut, setSigningOut] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Não foi possível encerrar a sessão agora.");
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-card md:flex">
        <div className="flex h-16 items-center justify-between border-b px-5">
          <Link href="/" className="focus-visible:rounded-lg">
            <BrandLogo />
          </Link>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-3">
          <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.name ?? "Avatar"}
                className="h-9 w-9 rounded-full border object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {getInitials(profile?.name ?? profile?.email)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {profile?.name ?? "Usuário"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile?.email ?? ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 justify-start"
              onClick={toggleTheme}
              aria-label="Alternar tema claro ou escuro"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Escuro</span>
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sair da conta"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-card/90 px-4 backdrop-blur md:hidden">
        <Link href="/">
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            asChild
            aria-label="Abrir Diário"
          >
            <Link href="/journal">
              <BookOpen className="h-4.5 w-4.5" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            asChild
            aria-label="Abrir Relatórios"
          >
            <Link href="/reports">
              <BarChart3 className="h-4.5 w-4.5" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Alternar tema"
          >
            {theme === "dark" ? (
              <Sun className="h-4.5 w-4.5" />
            ) : (
              <Moon className="h-4.5 w-4.5" />
            )}
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="md:pl-64">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-5 md:px-8 md:pb-12 md:pt-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegação inferior"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5">
          {MOBILE_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.3]")} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
