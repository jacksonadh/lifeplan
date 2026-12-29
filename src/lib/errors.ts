/**
 * Mapeia erros técnicos (Supabase/PostgreSQL/SDK/runtime) para mensagens
 * amigáveis ao usuário final, evitando exposição de detalhes internos,
 * nomes de variáveis de ambiente, tabelas, constraints ou segredos.
 */
export function getSafeErrorMessage(
  error: unknown,
  fallback = "Não foi possível concluir a operação. Tente novamente em instantes."
): string {
  if (!error) return fallback;

  const rawCode =
    typeof error === "object" && "code" in error && typeof error.code === "string"
      ? error.code
      : undefined;

  if (rawCode) {
    switch (rawCode) {
      case "23505":
        return "Já existe um registro com esses dados.";
      case "23503":
        return "Não foi possível concluir porque o item está vinculado a outro registro.";
      case "22P02":
        return "Os dados informados não estão em um formato válido.";
      case "42501":
        return "Você não tem permissão para realizar esta ação.";
      case "PGRST301":
      case "PGRST302":
        return "Sua sessão expirou. Faça login novamente para continuar.";
      default:
        break;
    }
  }

  return fallback;
}

export type ActionResult = {
  error?: string;
  ok?: boolean;
  id?: string;
};

/**
 * Registra o erro técnico apenas no servidor (nunca enviado ao cliente)
 * e retorna uma mensagem genérica segura para exibição na interface.
 */
export function logAndReturnSafeError(
  context: string,
  error: unknown,
  fallback?: string
): ActionResult {
  console.error(`[LifePlan][${context}]`, error);
  return { error: getSafeErrorMessage(error, fallback) };
}
