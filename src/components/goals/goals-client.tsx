"use client";

import * as React from "react";
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Search,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { cn, formatShortDateBR } from "@/lib/utils";
import { GOAL_PRIORITY_META, GOAL_STATUS_META } from "@/lib/constants";
import { getEffectiveGoalProgress, isGoalOverdue } from "@/lib/domain/calculations";
import {
  archiveGoal,
  createMilestone,
  deleteGoal,
  deleteMilestone,
  toggleMilestone,
} from "@/lib/actions/goals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CategoryIcon } from "@/components/shared/category-icon";
import { GoalFormDialog } from "@/components/goals/goal-form-dialog";
import type { Category, Goal, GoalStatus, PlanningYear } from "@/types/database";

interface GoalsClientProps {
  initialGoals: Goal[];
  categories: Category[];
  planningYears: PlanningYear[];
}

export function GoalsClient({
  initialGoals,
  categories,
  planningYears,
}: GoalsClientProps) {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | GoalStatus>("all");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [showArchived, setShowArchived] = React.useState(false);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingGoal, setEditingGoal] = React.useState<Goal | null>(null);
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());
  const [newMilestoneText, setNewMilestoneText] = React.useState<Record<string, string>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filteredGoals = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialGoals.filter((goal) => {
      if (Boolean(goal.archived) !== showArchived) return false;
      if (statusFilter !== "all" && goal.status !== statusFilter) return false;
      if (categoryFilter !== "all" && goal.category_id !== categoryFilter) return false;
      if (
        q &&
        !goal.title.toLowerCase().includes(q) &&
        !(goal.description ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [initialGoals, search, statusFilter, categoryFilter, showArchived]);

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleArchive(goal: Goal) {
    setBusyId(goal.id);
    const res = await archiveGoal(goal.id, !goal.archived);
    setBusyId(null);
    if (res.error) toast.error(res.error);
    else toast.success(goal.archived ? "Meta restaurada." : "Meta arquivada.");
  }

  async function handleDelete(goal: Goal) {
    if (!window.confirm(`Excluir a meta "${goal.title}" e todas as suas etapas?`)) {
      return;
    }
    setBusyId(goal.id);
    const res = await deleteGoal(goal.id);
    setBusyId(null);
    if (res.error) toast.error(res.error);
    else toast.success("Meta excluída.");
  }

  async function handleAddMilestone(goalId: string, e: React.FormEvent) {
    e.preventDefault();
    const title = (newMilestoneText[goalId] ?? "").trim();
    if (title.length < 2) return;
    setBusyId(goalId);
    const res = await createMilestone(goalId, { title });
    setBusyId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setNewMilestoneText((prev) => ({ ...prev, [goalId]: "" }));
    toast.success("Etapa adicionada.");
  }

  async function handleToggleMilestone(
    milestoneId: string,
    goalId: string,
    completed: boolean
  ) {
    const res = await toggleMilestone(milestoneId, goalId, completed);
    if (res.error) toast.error(res.error);
  }

  async function handleDeleteMilestone(milestoneId: string, goalId: string) {
    const res = await deleteMilestone(milestoneId, goalId);
    if (res.error) toast.error(res.error);
    else toast.success("Etapa removida.");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Metas</h1>
          <p className="text-sm text-muted-foreground">
            Transforme seus objetivos em marcos concretos e acompanhe o progresso.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingGoal(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Nova meta</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar metas..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | GoalStatus)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="all">Todos os status</option>
            <option value="not_started">Não iniciada</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">Concluída</option>
            <option value="paused">Pausada</option>
            <option value="cancelled">Cancelada</option>
          </select>

          <select
            aria-label="Filtrar por categoria"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="all">Todas as categorias</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <Button
            variant={showArchived ? "secondary" : "outline"}
            size="default"
            onClick={() => setShowArchived((prev) => !prev)}
          >
            <Archive className="h-4 w-4" />
            <span>{showArchived ? "Arquivadas" : "Ativas"}</span>
          </Button>
        </div>
      </div>

      {/* Goals List */}
      {filteredGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title={
            showArchived
              ? "Nenhuma meta arquivada"
              : "Nenhuma meta encontrada"
          }
          description={
            showArchived
              ? "Metas arquivadas aparecerão aqui para consulta."
              : "Comece criando uma meta clara e divida em etapas menores."
          }
          action={
            !showArchived ? (
              <Button
                onClick={() => {
                  setEditingGoal(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Criar primeira meta</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredGoals.map((goal) => {
            const expanded = expandedIds.has(goal.id);
            const progress = getEffectiveGoalProgress(goal);
            const overdue = isGoalOverdue(goal);
            const milestones = goal.milestones ?? [];
            const completedMilestones = milestones.filter((m) => m.completed).length;

            return (
              <Card key={goal.id} className="overflow-hidden">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {goal.category ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                            style={{
                              backgroundColor: `${goal.category.color}1A`,
                              color: goal.category.color,
                            }}
                          >
                            <CategoryIcon name={goal.category.icon} className="h-3 w-3" />
                            {goal.category.name}
                          </span>
                        ) : null}
                        <Badge className={GOAL_STATUS_META[goal.status].badgeClass}>
                          {GOAL_STATUS_META[goal.status].label}
                        </Badge>
                        <Badge className={GOAL_PRIORITY_META[goal.priority].badgeClass}>
                          {GOAL_PRIORITY_META[goal.priority].label}
                        </Badge>
                        {overdue ? (
                          <Badge variant="destructive">Atrasada</Badge>
                        ) : null}
                      </div>

                      <h2 className="text-base font-semibold leading-snug sm:text-lg">
                        {goal.title}
                      </h2>
                      {goal.description ? (
                        <p className="text-sm text-muted-foreground">
                          {goal.description}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
                        {goal.due_date ? (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            Prazo: {formatShortDateBR(goal.due_date)}
                          </span>
                        ) : null}
                        <span>
                          Etapas: {completedMilestones}/{milestones.length}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-start">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingGoal(goal);
                          setDialogOpen(true);
                        }}
                        aria-label="Editar meta"
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleArchive(goal)}
                        disabled={busyId === goal.id}
                        aria-label={goal.archived ? "Restaurar meta" : "Arquivar meta"}
                        title={goal.archived ? "Restaurar" : "Arquivar"}
                      >
                        {goal.archived ? (
                          <ArchiveRestore className="h-4 w-4" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(goal)}
                        disabled={busyId === goal.id}
                        aria-label="Excluir meta"
                        title="Excluir"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 flex items-center gap-3">
                    <Progress value={progress} className="h-2 flex-1" />
                    <span className="w-10 text-right text-xs font-semibold">
                      {progress}%
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleExpanded(goal.id)}
                    >
                      <span>Etapas</span>
                      {expanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>

                  {/* Milestones Drawer */}
                  {expanded ? (
                    <div className="mt-4 space-y-3 border-t pt-4">
                      {milestones.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          Nenhuma etapa adicionada ainda. Quebre esta meta em passos menores.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {milestones.map((ms) => (
                            <li
                              key={ms.id}
                              className="flex items-center gap-2.5 rounded-lg border bg-background/70 px-3 py-2"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleMilestone(ms.id, goal.id, !ms.completed)
                                }
                                aria-label={
                                  ms.completed
                                    ? `Desmarcar etapa ${ms.title}`
                                    : `Concluir etapa ${ms.title}`
                                }
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                                  ms.completed
                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                    : "border-muted-foreground/40 bg-background"
                                )}
                              >
                                {ms.completed ? (
                                  <Check className="h-3 w-3 stroke-[3]" />
                                ) : null}
                              </button>
                              <span
                                className={cn(
                                  "flex-1 text-sm",
                                  ms.completed && "text-muted-foreground line-through"
                                )}
                              >
                                {ms.title}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => handleDeleteMilestone(ms.id, goal.id)}
                                aria-label={`Remover etapa ${ms.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}

                      <form
                        onSubmit={(e) => handleAddMilestone(goal.id, e)}
                        className="flex gap-2"
                      >
                        <Input
                          value={newMilestoneText[goal.id] ?? ""}
                          onChange={(e) =>
                            setNewMilestoneText((prev) => ({
                              ...prev,
                              [goal.id]: e.target.value,
                            }))
                          }
                          placeholder="Adicionar nova etapa..."
                          className="h-9"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={busyId === goal.id}
                          className="h-9"
                        >
                          <Plus className="h-4 w-4" />
                          <span className="hidden sm:inline">Adicionar</span>
                        </Button>
                      </form>

                      {goal.notes ? (
                        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            Observações:{" "}
                          </span>
                          {goal.notes}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <GoalFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        goal={editingGoal}
        categories={categories}
        planningYears={planningYears}
      />
    </div>
  );
}
