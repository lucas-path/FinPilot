"use client";

import { useMemo, useState } from "react";

type CalculatorType = "compoundInterest" | "retirement" | "savingsGoal";

type CalculatorProps = {
  calculatorType: CalculatorType;
  variant?: "default" | "minimal" | "emphasis";
};

export default function Calculator({ calculatorType, variant = "default" }: CalculatorProps) {
  const [principal, setPrincipal] = useState(5000);
  const [monthly, setMonthly] = useState(300);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(10);

  const result = useMemo(() => {
    const r = rate / 100 / 12;
    const n = years * 12;

    if (calculatorType === "compoundInterest") {
      const fv = principal * (1 + r) ** n + monthly * (((1 + r) ** n - 1) / r);
      return `Projected value: $${Math.max(fv, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }

    if (calculatorType === "retirement") {
      const fv = principal * (1 + r) ** n + monthly * (((1 + r) ** n - 1) / r);
      const yearlyIncome = fv * 0.04;
      return `Estimated annual retirement draw: $${Math.max(yearlyIncome, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }

    const target = principal;
    const denominator = ((1 + r) ** n - 1) / r;
    const requiredMonthly = denominator > 0 ? target / denominator : 0;
    return `Required monthly contribution: $${Math.max(requiredMonthly, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }, [calculatorType, monthly, principal, rate, years]);

  const sectionClass =
    variant === "minimal"
      ? "border-accent/10 bg-paper/70"
      : variant === "emphasis"
        ? "border-accent/35 bg-white/90"
        : "border-accent/20 bg-white/75";

  const resultClass =
    variant === "minimal"
      ? "bg-white/80"
      : variant === "emphasis"
        ? "bg-signal/35"
        : "bg-signal/25";

  return (
    <section className={`space-y-3 rounded-2xl border p-5 ${sectionClass}`}>
      <h3 className="text-2xl">Calculator: {calculatorType}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-sm">
          Base Amount
          <input
            type="number"
            value={principal}
            onChange={(event) => setPrincipal(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-accent/20 bg-paper px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Monthly Contribution
          <input
            type="number"
            value={monthly}
            onChange={(event) => setMonthly(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-accent/20 bg-paper px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Annual Return (%)
          <input
            type="number"
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-accent/20 bg-paper px-3 py-2"
          />
        </label>
        <label className="text-sm">
          Years
          <input
            type="number"
            value={years}
            onChange={(event) => setYears(Number(event.target.value))}
            className="mt-1 w-full rounded-lg border border-accent/20 bg-paper px-3 py-2"
          />
        </label>
      </div>
      <p className={`rounded-lg px-4 py-2 text-sm font-semibold ${resultClass}`}>{result}</p>
    </section>
  );
}
