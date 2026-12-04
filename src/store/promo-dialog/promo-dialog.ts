import { defineStore } from "pinia"
import { computed, ref } from "vue"
import * as promoDialogAPI from "@/api/modules/promo-dialog/promo-dialog"
import { HttpError } from "@/api"
import type { PromoDialog } from "@/api/modules/promo-dialog/definitions/promo-dialog"

const COOLDOWN_MS = 10000

export const usePromoDialogStore = defineStore("promo-dialog", () => {
    const queue = ref<PromoDialog[]>([])
    const isInitialized = ref(false)
    const isCoolingDown = ref(false)

    let cooldownTimer: ReturnType<typeof setTimeout> | null = null

    const current = computed<PromoDialog | null>(() =>
        isCoolingDown.value ? null : (queue.value[0] ?? null),
    )
    const hasPending = computed(() => queue.value.length > 0)

    function setQueue(dialogs: PromoDialog[]) {
        if (isInitialized.value || !dialogs.length) return
        queue.value = [...dialogs]
        isInitialized.value = true
    }

    function startCooldown() {
        if (cooldownTimer) clearTimeout(cooldownTimer)
        isCoolingDown.value = true
        cooldownTimer = setTimeout(() => {
            isCoolingDown.value = false
            cooldownTimer = null
        }, COOLDOWN_MS)
    }

    async function acknowledge() {
        if (!queue.value.length || isCoolingDown.value) return

        const data = queue.value.shift()
        if (!data?.id) return

        // Запускаем паузу до следующего показа
        if (queue.value.length) startCooldown()

        const response = await promoDialogAPI.read(data.id)

        if (response instanceof HttpError) {
            return false
        }
    }

    function reset() {
        if (cooldownTimer) {
            clearTimeout(cooldownTimer)
            cooldownTimer = null
        }
        isCoolingDown.value = false
        queue.value = []
        isInitialized.value = false
    }

    return {
        queue,
        current,
        hasPending,
        isInitialized,
        isCoolingDown,
        setQueue,
        acknowledge,
        reset,
    }
})
