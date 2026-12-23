import type { BudgetItem } from "@v/portal/budget-calculator/definitions/budget-calculator"

export function itemAmount(item: BudgetItem): number {
    return item.value * (1 + (item.vat || 0) / 100)
}

export function itemColor(id: number): string {
    return `hsl(${(id * 137.508) % 360} 55% 62%)`
}

export function sumItems(items: BudgetItem[], predicate?: (i: BudgetItem) => boolean): number {
    return items.reduce((sum, item) => (predicate && !predicate(item) ? sum : sum + itemAmount(item)), 0)
}

export function pctOfRevenue(amount: number, revenue: number): number {
    return revenue > 0 ? (amount / revenue) * 100 : 0
}
