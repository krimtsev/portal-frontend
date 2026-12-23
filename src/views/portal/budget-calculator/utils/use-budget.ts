import { reactive, computed } from "vue"
import type { AdviceCheck, BudgetItem, BudgetState } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { CATEGORY_NAMES, DEFAULT_ITEMS, DEFAULT_LIMITS } from "@v/portal/budget-calculator/data/budget-calculator-data"
import { itemAmount, pctOfRevenue, sumItems } from "@v/portal/budget-calculator/utils/budget-calculator"

export const REST_GROUP_ID = -1

const state = reactive<BudgetState & { groups: BudgetItem["group"] extends number ? { id: number, name: string, collapsible: boolean }[] : never }>({
    branchTitle: "Ваш филиал",
    revenue:     2000000,
    target:      25,
    items:       DEFAULT_ITEMS.map(i => ({ ...i })),
    limits:      { ...DEFAULT_LIMITS },
    collapsed:   {},
    groups:      [
        { id: 0, name: "Офис расход", collapsible: true },
        { id: 1, name: "Зарплаты", collapsible: true },
        { id: 2, name: "Закупки", collapsible: true },
    ],
} as any)

let nextGroupId = 3
let nextCustomId = 1000

// --- derived totals ---
const totalExpenses = computed(() => sumItems(state.items))
const profit = computed(() => state.revenue - totalExpenses.value)
const profitPct = computed(() => pctOfRevenue(profit.value, state.revenue))
const goalProfit = computed(() => state.revenue * state.target / 100)
const headroom = computed(() => profit.value - goalProfit.value)
const availableToCut = computed(() => sumItems(state.items, i => !i.locked))

// --- category percentages ---
function pctByNames(names: readonly string[]): number {
    const total = sumItems(state.items, i => names.includes(i.name))
    return pctOfRevenue(total, state.revenue)
}

const salaryPct = computed(() => pctByNames(CATEGORY_NAMES.salary))
const rentPct = computed(() => pctByNames(CATEGORY_NAMES.rent))
const purchasesPct = computed(() => pctByNames(CATEGORY_NAMES.purchases))
const marketingPct = computed(() => pctByNames(CATEGORY_NAMES.marketing))
const servicesPct = computed(() => pctByNames(CATEGORY_NAMES.services))

const adviceChecks = computed<AdviceCheck[]>(() => [
    { key: "salary", name: "Зарплаты", current: salaryPct.value, limit: state.limits.salary, limitKind: "лимит", composition: CATEGORY_NAMES.salary.join(", ") },
    { key: "rent", name: "Аренда", current: rentPct.value, limit: state.limits.rent, limitKind: "ориентир", composition: CATEGORY_NAMES.rent.join(", ") },
    { key: "purchases", name: "Закупки", current: purchasesPct.value, limit: state.limits.purchases, limitKind: "ориентир", composition: CATEGORY_NAMES.purchases.join(", ") },
    { key: "marketing", name: "Реклама и маркетсбор", current: marketingPct.value, limit: state.limits.marketing, limitKind: "ориентир", composition: CATEGORY_NAMES.marketing.join(", ") },
    { key: "services", name: "Связь и цифровые сервисы", current: servicesPct.value, limit: state.limits.services, limitKind: "ориентир", composition: CATEGORY_NAMES.services.join(", ") },
])

const zeroItemsCount = computed(() => state.items.filter(i => i.value === 0).length)

// --- actions ---
function fitToTarget(): void {
    const allowed = state.revenue - goalProfit.value
    if (totalExpenses.value <= allowed) return
    const excess = totalExpenses.value - allowed
    const unlocked = state.items.filter(i => !i.locked && itemAmount(i) > 0)
    const totalUnlocked = unlocked.reduce((s, i) => s + itemAmount(i), 0)
    if (totalUnlocked <= 0) return
    if (totalUnlocked <= excess) {
        unlocked.forEach(i => {
            i.value = 0
        })
    } else {
        const factor = (totalUnlocked - excess) / totalUnlocked
        unlocked.forEach(i => {
            i.value = Math.max(0, Math.round(i.value * factor * 100) / 100)
        })
    }
}

function reset(): void {
    state.branchTitle = "Ваш филиал"
    state.revenue = 2000000
    state.target = 25
    state.items.splice(0, state.items.length, ...DEFAULT_ITEMS.map(i => ({ ...i })))
    Object.assign(state.limits, DEFAULT_LIMITS)
    state.collapsed = {}
    state.groups.splice(0, state.groups.length,
        { id: 0, name: "Офис расход", collapsible: true },
        { id: 1, name: "Зарплаты", collapsible: true },
        { id: 2, name: "Закупки", collapsible: true },
    )
    nextGroupId = 3
}

function lockAll(): void {
    state.items.forEach(i => {
        i.locked = true
    })
}
function unlockAll(): void {
    state.items.forEach(i => {
        i.locked = false
    })
}

function toggleGroup(gid: number): void {
    state.collapsed[gid] = !state.collapsed[gid]
}
function isCollapsed(gid: number): boolean {
    return !!state.collapsed[gid]
}

// ✅ Исправлено: учитывает "Остальные статьи" для items с неизвестным group
function itemsByGroup(gid: number): BudgetItem[] {
    if (gid === REST_GROUP_ID) {
        const known = new Set(state.groups.map(g => g.id))
        return state.items.filter(i => !known.has(i.group))
    }
    return state.items.filter(i => i.group === gid)
}

function groupTotal(gid: number): number {
    return sumItems(itemsByGroup(gid))
}
function groupPct(gid: number): number {
    return pctOfRevenue(groupTotal(gid), state.revenue)
}

function renameItem(id: number, name: string): boolean {
    const item = state.items.find(i => i.id === id)
    if (!item || !name.trim()) return false
    item.name = name.trim()
    return true
}

function moveItemToGroup(id: number, groupId: number): boolean {
    const item = state.items.find(i => i.id === id)
    if (!item) return false
    item.group = groupId
    return true
}

function addCustomItem(payload: { name: string, group: number, value: number, vat?: number }): void {
    state.items.push({
        id:     nextCustomId++,
        group:  payload.group,
        name:   payload.name,
        value:  payload.value,
        vat:    payload.vat || 0,
        locked: false,
        custom: true,
    })
}

function removeCustomItem(id: number): void {
    const idx = state.items.findIndex(i => i.id === id && i.custom)
    if (idx >= 0) state.items.splice(idx, 1)
}

function exportState(): string {
    return JSON.stringify({
        branchTitle: state.branchTitle,
        revenue:     state.revenue,
        target:      state.target,
        items:       state.items,
        groups:      state.groups,
        limits:      state.limits,
    }, null, 2)
}

function importState(json: string): boolean {
    try {
        const data = JSON.parse(json)
        if (typeof data.branchTitle === "string") state.branchTitle = data.branchTitle
        if (typeof data.revenue === "number") state.revenue = data.revenue
        if (typeof data.target === "number") state.target = data.target
        if (Array.isArray(data.items)) state.items.splice(0, state.items.length, ...data.items)
        if (Array.isArray(data.groups)) {
            state.groups.splice(0, state.groups.length, ...data.groups)
            nextGroupId = Math.max(0, ...state.groups.map(g => g.id)) + 1
        }
        if (data.limits) Object.assign(state.limits, data.limits)
        return true
    } catch {
        return false
    }
}

function addGroup(name: string): boolean {
    const n = name.trim()
    if (!n) return false
    if (state.groups.some(g => g.name.toLowerCase() === n.toLowerCase())) return false
    state.groups.push({
        id:          nextGroupId++,
        name:        n,
        collapsible: true,
    })
    return true
}

function renameGroup(id: number, name: string): boolean {
    const g = state.groups.find(x => x.id === id)
    if (!g || !name.trim()) return false
    g.name = name.trim()
    return true
}

function removeGroup(id: number): void {
    if (id === REST_GROUP_ID) return
    const idx = state.groups.findIndex(g => g.id === id)
    if (idx < 0) return
    state.groups.splice(idx, 1)
    state.items.forEach(i => {
        if (i.group === id) i.group = REST_GROUP_ID
    })
}

export function useBudget() {
    return {
        state,
        groups: computed(() => state.groups),
        totalExpenses,
        profit,
        profitPct,
        goalProfit,
        headroom,
        availableToCut,
        salaryPct,
        rentPct,
        purchasesPct,
        marketingPct,
        servicesPct,
        adviceChecks,
        zeroItemsCount,
        renameItem,
        moveItemToGroup,
        addGroup,
        renameGroup,
        removeGroup,
        fitToTarget,
        reset,
        lockAll,
        unlockAll,
        toggleGroup,
        isCollapsed,
        groupTotal,
        groupPct,
        itemsByGroup,
        addCustomItem,
        removeCustomItem,
        exportState,
        importState,
    }
}
