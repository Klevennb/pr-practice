export const tutorialContent = {
  title: "Your first deliberate review",
  description: "A guided walkthrough of the same workflow used in Practice Reviews.",
  filePath: "src/PriceSummary.tsx",
  before: `export function PriceSummary({ prices }: { prices: number[] }) {
  const total = prices.reduce((sum, price) => sum + price, 0);
  return <strong>Total: $\{total.toFixed(2)}</strong>;
}`,
  after: `export function PriceSummary({ prices }: { prices: number[] }) {
  const total = prices.reduce((sum, price) => sum + price);
  return <strong>Total: $\{total.toFixed(2)}</strong>;
}`,
  changedLine: 2,
  hint: "The changed reduce call behaves differently when prices is empty.",
  diagnosis: "reduce without an initial value throws for an empty array.",
  correction: `const total = prices.reduce((sum, price) => sum + price, 0);`
};
