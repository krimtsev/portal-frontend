import { defineStore } from "pinia"
import { usePagination } from "@/composables/store/use-pagination"
import { formatJSDateToStartDateString, getPreviousMonthJSDate } from "@/lib/date-helpers"

export interface PartnerPerformanceStatisticsFilters {
    date:     string | null
    disabled: boolean | null
}

export const usePartnerPerformanceStatisticsStore = defineStore("dashboard-partner-performance-statistics", () => {
    return usePagination<PartnerPerformanceStatisticsFilters>({
        search:  "",
        filters: {
            date:     formatJSDateToStartDateString(getPreviousMonthJSDate()),
            disabled: null,
        },
        sortBy:    "income_total",
        sortOrder: "desc",
    })
})
