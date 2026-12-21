import { defineStore } from "pinia"
import { usePagination } from "@/composables/store/use-pagination"
import { formatJSDateToStartDateString, getPreviousMonthJSDate } from "@/lib/date-helpers"
import { PartnerTariff } from "@v/dashboard/partners/company/list/definitions/partners"

export interface PartnerPerformanceStatisticsFilters {
    date:     string | null
    disabled: boolean | null
    tariff:   PartnerTariff | null
}

export const usePartnerPerformanceStatisticsStore = defineStore("dashboard-partner-performance-statistics", () => {
    return usePagination<PartnerPerformanceStatisticsFilters>({
        search:  "",
        filters: {
            date:     formatJSDateToStartDateString(getPreviousMonthJSDate()),
            disabled: null,
            tariff:   null,
        },
        sortBy:    "income_total",
        sortOrder: "desc",
    })
})
