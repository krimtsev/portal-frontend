<script setup lang="ts">
import PrimeInputNumber from "primevue/inputnumber"
import BInputError from "@c/common/b-input-error/b-input-error.vue"

const model = defineModel<number | null>()

const props = withDefaults(defineProps<{
    name?:              string
    placeholder?:       string
    disabled?:          boolean
    error?:             string
    grouping?:          boolean
    locale?:            string | undefined
    step?:              number | undefined
    min?:               number | undefined
    max?:               number | undefined
    suffix?:            string | undefined
    showButtons?:       boolean
    minFractionDigits?: number | undefined
    maxFractionDigits?: number | undefined
}>(), {
    name:              undefined,
    placeholder:       "",
    disabled:          false,
    error:             "",
    grouping:          false,
    locale:            undefined,
    step:              undefined,
    min:               undefined,
    max:               undefined,
    suffix:            undefined,
    showButtons:       false,
    minFractionDigits: undefined,
    maxFractionDigits: undefined,
})

</script>

<template>
    <div class="b-input-number">
        <prime-input-number
            v-model="model"
            :name="props.name"
            :placeholder="props.placeholder"
            :disabled="props.disabled"
            :use-grouping="props.grouping"
            :invalid="!!props.error"
            :locale="props.locale"
            :step="props.step"
            :min="props.min"
            :max="props.max"
            :show-buttons="props.showButtons"
            :suffix="props.suffix"
            :min-fraction-digits="minFractionDigits"
            :max-fraction-digits="maxFractionDigits"
            button-layout="horizontal"
            class="input"
        />

        <b-input-error :error="props.error" />
    </div>
</template>

<style scoped lang="scss">
.b-input-number {
    display: flex;
    flex-direction: column;
    width: $input-width;

    &.full-width {
        width: 100%;

        :deep(.p-inputtext) {
            width: 100%;
            min-width: 0;
            flex: 1 1 0;
        }
    }

    :deep(.p-inputtext)  {
        &.p-invalid {
            border-color: var(--p-form-field-invalid-border-color);
        }
    }

    .b-input-error {
        margin-top: calc($indent-x1 / 2);
    }
}
</style>
