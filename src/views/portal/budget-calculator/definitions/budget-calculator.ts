export interface BudgetItem {
    id:      number
    group:   number
    name:    string
    value:   number
    locked:  boolean
    vat?:    number
    hint?:   string
    custom?: boolean
}

export interface BudgetGroup {
    id:          number
    name:        string
    collapsible: boolean
}

export interface BudgetLimits {
    salary:    number
    rent:      number
    purchases: number
    marketing: number
    services:  number
}

export interface BudgetState {
    branchTitle: string
    revenue:     number
    target:      number
    items:       BudgetItem[]
    limits:      BudgetLimits
    collapsed:   Record<number, boolean>
}

export type AdviceStatus = "within" | "review" | "exceeded"

export interface AdviceCheck {
    key:         string
    name:        string
    current:     number
    limit:       number
    limitKind:   string
    composition: string
}

export enum Tabs {
    Budget = "budget",
    Settings = "settings",
}
