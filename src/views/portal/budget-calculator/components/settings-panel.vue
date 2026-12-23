<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from "vue"
import BButton from "@c/common/b-button/b-button.vue"
import BDialogConfirm from "@c/common/b-dialog/b-dialog-confirm.vue"
import BInputText from "@c/common/b-input/b-input-text.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import type { BudgetGroup } from "@v/portal/budget-calculator/definitions/budget-calculator"
import { REST_GROUP_ID, useBudget } from "@v/portal/budget-calculator/utils/use-budget"

const {
    state,
    groups,
    addGroup,
    removeGroup,
    renameGroup,
    addCustomItem,
    removeCustomItem,
    renameItem,
    moveItemToGroup,
    exportState,
    importState,
    reset,
} = useBudget()

const newGroupName = ref("")
const errorCategory = ref("")

watch(newGroupName, () => {
    errorCategory.value = ""
})

function submitCategory(): void {
    if (!addGroup(newGroupName.value)) {
        errorCategory.value = "Название пустое или уже существует"
        return
    }
    newGroupName.value = ""
}

function onRemoveCategory(id: number): void {
    removeGroup(id)
}

function onRenameCategory(id: number, name: string): void {
    renameGroup(id, name)
}

const newItemName = ref("")
const newItemGroup = ref<number>(groups.value[0]?.id ?? REST_GROUP_ID)
const errorItem = ref("")

watch(newItemName, () => {
    errorItem.value = ""
})

const groupOptions = computed<BudgetGroup[]>(() => [
    ...groups.value,
    {
        id:          REST_GROUP_ID,
        name:        "Остальные статьи",
        collapsible: true,
    },
])

function submitItem(): void {
    if (!newItemName.value.trim()) {
        errorItem.value = "Введите название статьи"
        return
    }
    addCustomItem({
        name:  newItemName.value.trim(),
        group: newItemGroup.value,
        value: 0,
    })
    newItemName.value = ""
}

function onRemoveItem(id: number): void {
    removeCustomItem(id)
}

function onRenameItem(id: number, name: string): void {
    renameItem(id, name)
}

function onMoveItem(id: number, groupId: number): void {
    moveItemToGroup(id, groupId)
}

const fileInput = useTemplateRef<HTMLInputElement>("fileInput")

function downloadBackup(): void {
    const json = exportState()
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `britva-${state.branchTitle || "budget"}-backup.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}

function onFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
        importState(String(reader.result))
        input.value = ""
    }
    reader.readAsText(file)
}

const resetDialogVisible = ref(false)

function onResetClick(): void {
    resetDialogVisible.value = true
}

function onResetConfirm(): void {
    reset()
    resetDialogVisible.value = false
}
</script>

<template>
    <div class="settings-panel">
        <section class="sp-section">
            <h2 class="sp-h2">Категории</h2>

            <div class="sp-add-row">
                <b-input-text
                    v-model="newGroupName"
                    placeholder="Например: Обслуживание"
                    :error="errorCategory"
                    @keydown.enter="submitCategory"
                />

                <b-button
                    label="Добавить категорию"
                    @click="submitCategory"
                />
            </div>

            <ul
                v-if="groups.length"
                class="sp-list"
            >
                <li
                    v-for="g in groups"
                    :key="g.id"
                    class="sp-list-item sp-list-item-group"
                >
                    <div class="sp-list-item-main">
                        <b-input-text
                            :model-value="g.name"
                            @update:model-value="(v) => onRenameCategory(g.id, v as string)"
                            class="sp-list-item-input"
                        />
                    </div>

                    <b-button
                        label="Удалить"
                        variant="danger"
                        @click="onRemoveCategory(g.id)"
                    />
                </li>
            </ul>

            <p
                v-else
                class="sp-empty"
            >
                Категорий пока нет
            </p>
        </section>

        <section class="sp-section">
            <h2 class="sp-h2">Статьи</h2>

            <div class="sp-add-row">
                <b-input-text
                    v-model="newItemName"
                    placeholder="Например: Ремонт кресел"
                    :error="errorItem"
                    @keydown.enter="submitItem"
                />

                <b-select
                    v-model="newItemGroup"
                    :options="groupOptions"
                    option-label="name"
                    option-value="id"
                    placeholder="Категория"
                    class="sp-list-item-select"
                />

                <b-button
                    label="Добавить статью"
                    @click="submitItem"
                />
            </div>

            <ul v-if="state.items.length" class="sp-list">
                <li
                    v-for="it in state.items"
                    :key="it.id"
                    class="sp-list-item"
                >
                    <div class="sp-list-item-main">
                        <b-input-text
                            :model-value="it.name"
                            @update:model-value="(v) => onRenameItem(it.id, v as string)"
                            class="sp-list-item-input"
                        />
                        <b-select
                            :model-value="it.group"
                            :options="groupOptions"
                            option-label="name"
                            option-value="id"
                            @update:model-value="(v) => onMoveItem(it.id, v as number)"
                            class="sp-list-item-select"
                        />
                    </div>

                    <b-button
                        label="Удалить"
                        variant="danger"
                        @click="onRemoveItem(it.id)"
                    />
                </li>
            </ul>

            <p
                v-else
                class="sp-empty"
            >
                Статей пока нет
            </p>
        </section>

        <section class="sp-section">
            <h2 class="sp-h2">Резервная копия</h2>
            <div class="sp-actions sp-actions-backup">
                <div class="sp-actions-group">
                    <b-button
                        label="Скачать JSON"
                        @click="downloadBackup"
                    />

                    <b-button
                        label="Загрузить JSON"
                        variant="secondary"
                        @click="fileInput?.click()"
                    />
                </div>

                <b-button
                    label="Сбросить к значениям по умолчанию"
                    variant="danger"
                    @click="onResetClick"
                />

                <input
                    ref="fileInput"
                    type="file"
                    accept="application/json,.json"
                    class="sp-file-input"
                    @change="onFileSelected"
                >
            </div>
        </section>

        <b-dialog-confirm
            v-model="resetDialogVisible"
            title="Сброс бюджета"
            @confirm="onResetConfirm"
            @cancel="resetDialogVisible = false"
        >
            <p>
                Вы уверены, что хотите сбросить бюджет к значениям по умолчанию?
                Все внесённые изменения будут потеряны.
            </p>
        </b-dialog-confirm>
    </div>
</template>

<style scoped lang="scss">
.settings-panel {
    display: flex;
    flex-direction: column;
    gap: $indent-x3;
}

.sp-section {
    padding: $indent-x2;
    background: var(--p-budget-calculator-content-background);
    border: 1px solid var(--p-divider-border-color);
    border-radius: var(--p-form-field-border-radius);
}

.sp-h2 {
    @include title;

    margin: 0 0 $indent-x2;
    color: var(--p-budget-calculator-settings-title-color);
}

.sp-add-row {
    display: flex;
    gap: $indent-x2;
    flex-wrap: wrap;
    align-items: flex-start;
    margin-bottom: $indent-x2;
}

.sp-empty {
    color: var(--p-text-muted-color);
    margin: $indent-x1 0;
}

.sp-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: $indent-x2;
}

.sp-list-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: $indent-x2;
}

.sp-list-item-main {
    display: flex;
    flex: 1;
    gap: $indent-x2;
    min-width: 0;
    align-items: center;
}

.sp-list-item-input {
    flex: 1;
    min-width: 0;
}

.sp-list-item-select {
    width: $input-width;
    flex-shrink: 0;
}

.sp-actions {
    display: flex;
    gap: $indent-x1;
    flex-wrap: wrap;
    margin-bottom: $indent-x1;
}

.sp-actions-backup {
    justify-content: space-between;
    align-items: center;
}

.sp-actions-group {
    display: flex;
    gap: $indent-x1;
    flex-wrap: wrap;
}

.sp-file-input {
    display: none;
    pointer-events: none;
}
</style>
