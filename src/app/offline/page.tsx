import Link from "next/link";
import { WifiOff } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <BrandLogo className="mb-8" />
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
        <WifiOff className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Sem conexão com a internet</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Não foi possível carregar dados atualizados agora. Quando a conexão voltar, seus dados sincronizados estarão disponíveis normalmente.
      </p>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        Nota: nesta versão, o salvamento de novas alterações requer conexão com a internet.
      </p>
      <div className="mt-6">
        <Button asChild>
          <Link href="/">Tentar novamente</Link>
        </Button>
      </div>
    </div>
  );
}
