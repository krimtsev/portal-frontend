import { defineStore } from "pinia"
import { useListQuery } from "@/composables/store/use-list-query"
import {
    formatJSDateToStartDateString,
    getPreviousMonthJSDate,
} from "@/lib/date-helpers"

export interface StaffStatisticsFilters {
    partner_id: number | null
    date:       string | null
}

export const useStaffStatisticsStore = defineStore("dashboard-staff-statistics", () => {
    return useListQuery<StaffStatisticsFilters>({
        search:  "",
        filters: {
            partner_id: null,
            date:       formatJSDateToStartDateString(getPreviousMonthJSDate()),
        },
        sortBy: "name",
    })
})
