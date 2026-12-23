<script setup lang="ts">
import { computed, ref } from "vue"
import PrimeFloatLabel from "primevue/floatlabel"
import BButton from "@c/common/b-button/b-button.vue"
import BButtonGroups from "@c/common/b-button-groups/b-button-groups.vue"
import BInputText from "@c/common/b-input/b-input-text.vue"
import PortalPage from "@c/portal/portal-page/portal-page.vue"
import BudgetPanel from "@v/portal/budget-calculator/components/budget-panel.vue"
import SettingsPanel from "@v/portal/budget-calculator/components/settings-panel.vue"
import { Tabs } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { downloadBudgetPDF } from "@v/portal/budget-calculator/utils/budget-export"
import { useBudget } from "@v/portal/budget-calculator/utils/use-budget"

const { state, groups } = useBudget()
const activeTab = ref<Tabs>(Tabs.Budget)

const tabItems: { label: string, value: Tabs }[] = [
    {
        label: "Бюджет",
        value: Tabs.Budget,
    },
    {
        label: "Настроить под свой филиал",
        value: Tabs.Settings,
    },
]

const activeTabModel = computed({
    get: () => activeTab.value,
    set: (value: string) => {
        activeTab.value = value as Tabs
    },
})

async function handleDownloadPDF(): Promise<void> {
    await downloadBudgetPDF({
        branchTitle: state.branchTitle,
        revenue:     state.revenue,
        target:      state.target,
        items:       state.items,
        groups:      groups.value,
    })
}
</script>

<template>
    <portal-page
        class="budget-calculator-view"
        title="Конструктор бюджетов"
    >
        <div class="bcv-branch">
            <prime-float-label variant="on">
                <b-input-text
                    v-model="state.branchTitle"
                    id="partner"
                />
                <label for="partner">Филиал</label>
            </prime-float-label>
        </div>

        <div class="bcv-header">
            <b-button-groups
                v-model="activeTabModel"
                :items="tabItems"
            />

            <b-button
                label="Скачать PDF"
                @click="handleDownloadPDF"
            />
        </div>

        <budget-panel v-if="activeTab === Tabs.Budget" />

        <settings-panel v-else />
    </portal-page>
</template>

<style scoped lang="scss">
.budget-calculator-view {
    .bcv-branch {
        margin: $indent-x2 0 $indent-x1 0;

        :deep(.b-input-text) {
            width: 332px;
        }
    }

    .bcv-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: $indent-x2;
        margin: $indent-x2 0;
        padding-bottom: $indent-x3;
        flex-wrap: wrap;
        border-bottom: 1px solid var(--p-divider-border-color);
    }
}
</style>
