<script setup lang="ts">
import { computed } from "vue"
import PrimeColumn from "primevue/column"
import PrimeTreeTable from "primevue/treetable"
import BButtonIcon from "@c/common/b-button-icon/b-button-icon.vue"
import BCheckbox from "@c/common/b-checkbox/b-checkbox.vue"
import BInputNumber from "@c/common/b-input/b-input-number.vue"
import type { BudgetGroup, BudgetItem } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { itemAmount, itemColor } from "@v/portal/budget-calculator/utils/budget-calculator"
import { REST_GROUP_ID, useBudget } from "@v/portal/budget-calculator/utils/use-budget"
import { formatCurrency, formatPercent } from "@/lib/utils"

const {
    state,
    totalExpenses,
    itemsByGroup,
    groupTotal,
    groupPct,
} = useBudget()

function isExpanded(group: BudgetGroup): boolean {
    return !state.collapsed[group.id]
}

function toggleGroup(group: BudgetGroup): void {
    state.collapsed[group.id] = !state.collapsed[group.id]
}

function pctOf(amount: number): number {
    return state.revenue > 0 ? (amount / state.revenue) * 100 : 0
}

type GroupNode = {
    key:  string
    data: {
        kind:  "group"
        group: BudgetGroup
        total: number
        pct:   number
    }
    children: ItemNode[]
}

type ItemNode = {
    key:  string
    data: {
        kind:   "item"
        item:   BudgetItem
        amount: number
        pct:    number
    }
}

type Node = GroupNode | ItemNode

function makeItemNode(item: BudgetItem): ItemNode {
    const amount = itemAmount(item)
    return {
        key:  `item-${item.id}`,
        data: {
            kind: "item",
            item,
            amount,
            pct:  pctOf(amount),
        },
    }
}

function makeGroupNode(group: BudgetGroup, children: BudgetItem[]): GroupNode {
    return {
        key:  `group-${group.id}`,
        data: {
            kind:  "group",
            group,
            total: groupTotal(group.id),
            pct:   groupPct(group.id),
        },
        children: children.map(makeItemNode),
    }
}

const nodes = computed<Node[]>(() => {
    const list: Node[] = []

    for (const g of state.groups) {
        list.push(makeGroupNode(g, itemsByGroup(g.id)))
    }

    const rest = itemsByGroup(REST_GROUP_ID)
    if (rest.length) {
        list.push(makeGroupNode(
            { id: REST_GROUP_ID, name: "Остальные статьи" } as BudgetGroup,
            rest,
        ))
    }

    return list
})

const expandedKeys = computed<Record<string, boolean>>({
    get() {
        const keys: Record<string, boolean> = {}

        for (const n of nodes.value) {
            if (n.data.kind !== "group") continue
            if (isExpanded(n.data.group)) {
                keys[n.key] = true
            }
        }

        return keys
    },
    set(keys) {
        for (const n of nodes.value) {
            if (n.data.kind !== "group") continue
            state.collapsed[n.data.group.id] = !keys[n.key]
        }
    },
})

const totalPct = computed(() => pctOf(totalExpenses.value))
</script>

<template>
    <div class="budget-table">
        <div class="table-wrapper">
            <prime-tree-table
                :value="nodes"
                v-model:expanded-keys="expandedKeys"
                class="table"
            >
                <prime-column
                    field="name"
                    header="Статья платежа"
                    class="table-name"
                >
                    <template #body="{ node }">
                        <template v-if="node.data.kind === 'group'">
                            <span class="bgt-group-head">
                                <b-button-icon
                                    :icon="isExpanded(node.data.group)
                                        ? 'pi pi-chevron-down'
                                        : 'pi pi-chevron-right'
                                    "
                                    severity="secondary"
                                    size="small"
                                    @click.stop="toggleGroup(node.data.group)"
                                />

                                <span class="bgt-group-title">{{ node.data.group.name }}</span>
                            </span>
                        </template>

                        <template v-else>
                            <span
                                class="bgt-swatch"
                                :style="{ background: itemColor(node.data.item.id) }"
                            />

                            <div>
                                <span class="bgt-item-name">{{ node.data.item.name }}</span>

                                <small
                                    v-if="node.data.item.hint"
                                    class="bgt-hint"
                                >
                                    {{ node.data.item.hint }}
                                </small>
                            </div>
                        </template>
                    </template>

                    <template #footer>
                        <div class="bgt-footer">
                            Итого расходов
                        </div>
                    </template>
                </prime-column>

                <prime-column
                    field="budget"
                    header="Бюджет, ₽"
                    class="table-budget"
                >
                    <template #body="{ node }">
                        <template v-if="node.data.kind === 'group'">
                            <strong>{{ formatCurrency(node.data.total) }}</strong>
                        </template>

                        <template v-else>
                            <div class="bgt-input-wrapper">
                                <b-input-number
                                    :model-value="node.data.item.value"
                                    class="full-width"
                                    @update:model-value="(v) => { node.data.item.value = Number(v) || 0 }"
                                />

                                <small
                                    v-if="node.data.item.vat"
                                    class="bgt-vat"
                                >
                                    Без НДС · с НДС {{ node.data.item.vat }}%: {{ formatCurrency(node.data.amount) }}
                                </small>
                            </div>
                        </template>
                    </template>

                    <template #footer>
                        <div class="bgt-footer">
                            {{ formatCurrency(totalExpenses) }}
                        </div>
                    </template>
                </prime-column>

                <prime-column
                    field="pct"
                    header="% оборота"
                    class="table-num"
                >
                    <template #body="{ node }">
                        {{ formatPercent(node.data.pct) }}
                    </template>

                    <template #footer>
                        <div class="bgt-footer">
                            {{ formatPercent(totalPct) }}
                        </div>
                    </template>
                </prime-column>

                <prime-column />

                <prime-column
                    field="lock"
                    header="Замок"
                    class="table-lock"
                >
                    <template #body="{ node }">
                        <b-checkbox
                            v-if="node.data.kind === 'item'"
                            v-model="node.data.item.locked"
                        />
                    </template>
                </prime-column>
            </prime-tree-table>
        </div>
    </div>
</template>

<style scoped lang="scss">
.budget-table {
    overflow: auto;
    max-width: 100%;

    :deep(.p-treetable) {
        .p-treetable-thead > tr > th {
            background: var(--p-budget-calculator-table-header-background);
        }

        .p-treetable-tbody > tr {
            background: var(--p-budget-calculator-table-body-background);
        }

        .p-treetable-tbody > tr:has(.bgt-group-head) {
            background: var(--p-budget-calculator-table-group-background);
        }

        .p-treetable-tfoot > tr > td {
            background: var(--p-budget-calculator-table-footer-background);
            border-width: 1px 0 0 0;
            color: var(--p-treetable-row-color);
        }

        .table {
            &-budget {
                @include col-fixed(250px);
            }
            &-lock {
                @include col-fixed(100px);
            }
        }
    }
}

.bgt-group-head {
    display: inline-flex;
    align-items: center;
    gap: $indent-x1;
}

.bgt-group-title {
    color: var(--p-primary-color);
}

.bgt-swatch {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 2px;
    margin-right: $indent-x1;
    vertical-align: middle;
}

.bgt-input-wrapper {
    display: flex;
    flex-direction: column;
    width: 100%;

    .bgt-vat {
        @include hint;

        text-align: right;
        color: var(--p-budget-calculator-table-hint);
        padding: $indent-x1 $indent-x1 0;
    }
}

.bgt-hint {
    @include hint;

    padding-top: 4px;
    display: block;
    color: var(--p-budget-calculator-table-hint);
}

.bgt-footer {
    display: flex;
    align-items: center;
    height: 28px;
}
</style>
