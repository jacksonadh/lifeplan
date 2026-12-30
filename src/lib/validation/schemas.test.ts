import { describe, expect, it } from "vitest";
import { habitSchema, onboardingSchema } from "./schemas";

describe("onboardingSchema", () => {
  const valid = { name: " Ana ", year: 2027, firstGoalTitle: "", firstHabitTitle: "" };

  it("aceita os dados do formulário, com campos opcionais vazios", () => {
    expect(onboardingSchema.parse(valid).name).toBe("Ana");
  });

  it("rejeita ano inválido e textos longos demais", () => {
    expect(onboardingSchema.safeParse({ ...valid, year: 1999 }).success).toBe(false);
    expect(onboardingSchema.safeParse({ ...valid, year: "2027" }).success).toBe(false);
    expect(
      onboardingSchema.safeParse({ ...valid, firstGoalTitle: "x".repeat(121) }).success
    ).toBe(false);
  });
});

describe("habitSchema", () => {
  it("limita days_of_week a 7 itens", () => {
    expect(habitSchema.safeParse({ title: "Ler", days_of_week: [1, 3] }).success).toBe(true);
    expect(habitSchema.safeParse({ title: "Ler", days_of_week: Array(8).fill(1) }).success).toBe(false);
  });
});
