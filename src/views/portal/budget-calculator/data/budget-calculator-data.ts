import type { BudgetGroup, BudgetItem, BudgetLimits } from "@v/portal/budget-calculator/definitions/budget-calculator"

export const BUDGET_GROUPS: BudgetGroup[] = [
    { id: 0, name: "Офис расход", collapsible: true },
    { id: 1, name: "Зарплаты", collapsible: true },
    { id: 2, name: "Закупки", collapsible: true },
    { id: -1, name: "Остальные статьи", collapsible: false },
]

export const DEFAULT_ITEMS: BudgetItem[] = [
    { id: 8, group: 0, name: "Роялти", value: 50000, locked: true, vat: 5 },
    { id: 9, group: 0, name: "Маркетсбор", value: 10500, locked: true, vat: 5 },
    { id: 10, group: 0, name: "Манго телефония", value: 1500, locked: true },
    { id: 11, group: 0, name: "Бот пропущенных звонков", value: 1600, locked: true },

    { id: 0, group: 1, name: "Мастера + администраторы", value: 900000, locked: true },
    { id: 7, group: 1, name: "Клининг", value: 21000, locked: true },
    { id: 13, group: 1, name: "Бухгалтер", value: 15000, locked: true },
    { id: 15, group: 1, name: "ЗП управляющего", value: 50000, locked: true },
    { id: 22, group: 1, name: "Премии", value: 0, locked: false },

    { id: 16, group: 2, name: "Закупка косметики", value: 40000, locked: false },
    {
        id:     23,
        group:  2,
        name:   "Сервисные расходники",
        value:  0,
        locked: false,
        hint:   "Чай, кофе, конфеты, молоко, сиропы для кофе" },
    { id: 24, group: 2, name: "Заказ газировки в холодильник", value: 0, locked: false },
    { id: 25, group: 2, name: "Хозяйственные расходники", value: 0, locked: false },
    { id: 26, group: 2, name: "Расходники Асад", value: 0, locked: false },

    { id: 1, group: -1, name: "Аренда", value: 210000, locked: true },
    { id: 2, group: -1, name: "ЖКХ", value: 40000, locked: true },
    { id: 3, group: -1, name: "Интернет", value: 2500, locked: true },
    { id: 4, group: -1, name: "РАО и ВОИС", value: 3200, locked: true },
    { id: 5, group: -1, name: "Мосводоканал", value: 3500, locked: true },
    { id: 6, group: -1, name: "ЭКОтехПРОМ", value: 750, locked: true },
    { id: 12, group: -1, name: "Wahelp бот", value: 4200, locked: true },
    { id: 14, group: -1, name: "Обслуживание расчётного счёта", value: 3000, locked: true },
    { id: 17, group: -1, name: "Патент", value: 10000, locked: true },
    { id: 18, group: -1, name: "Налоги мастеров", value: 12000, locked: true },
    { id: 19, group: -1, name: "Эквайринг / комиссия", value: 31450, locked: true },
    { id: 20, group: -1, name: "Дополнительная реклама", value: 40000, locked: false },
    { id: 21, group: -1, name: "Ремонт и инструмент", value: 10000, locked: false },
]

export const DEFAULT_LIMITS: BudgetLimits = {
    salary:    50,
    rent:      12,
    purchases: 4,
    marketing: 5,
    services:  1.5,
}

export const CATEGORY_NAMES = {
    salary:    ["Мастера + администраторы", "Клининг", "Бухгалтер", "ЗП управляющего", "Премии"],
    rent:      ["Аренда"],
    purchases: ["Закупка косметики", "Сервисные расходники", "Заказ газировки в холодильник",
        "Хозяйственные расходники", "Расходники Асад"],
    marketing: ["Маркетсбор", "Дополнительная реклама"],
    services:  ["Интернет", "Манго телефония", "Бот пропущенных звонков", "Wahelp бот"],
} as const
