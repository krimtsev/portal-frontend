<script setup lang="ts">
import BSvg from "@c/common/b-svg/b-svg.vue"

const props = withDefaults(defineProps<{
    value?: string
}>(), {
    value: "",
})
</script>

<template>
    <b-svg
        name="pi-info-circle"
        v-tooltip.bottom="{
            value: props.value,
        }"
        class="b-hint-info"
    />
</template>

<style scoped lang="scss">
.b-hint-info {
    color: var(--p-tooltip-background);
}
</style>
