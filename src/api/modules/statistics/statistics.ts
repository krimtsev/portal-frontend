import type { ListQueryFilter } from "@/definitions/pagination"
import { http } from "@/api"
import type { StaffStatisticsFilters } from "@s/profile/statistics/staff-statistics"
import type {
    StaffDetails,
    StaffDetailsRequest,
    StaffServicesRequest,
    StaffServiceStatisticsItem,
    StaffStatisticsItem,
} from "@v/profile/statistics/staff-statistics/definitions/staff-statistics"
import type { TotalCompareStatistics } from "@/api/modules/statistics/definitions/statistics"
import type { PartnerStatisticsFilters } from "@s/profile/statistics/partner-statistics"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import type {
    PartnerKeyIndicators,
    PartnerRatingState,
} from "@v/profile/statistics/partner-statistics/definitions/partner-statistics"

export async function getStaffCompare(params: ListQueryFilter<StaffStatisticsFilters>) {
    return await http.get<{ list: StaffStatisticsItem[] }>("statistics/staff/compare", { params })
}

export async function getTotalCompareStats(params: StaffStatisticsFilters) {
    return await http.get<{ data: TotalCompareStatistics }>("statistics/staff/total-compare", { params })
}

export async function getStaffDetails(params: StaffDetailsRequest) {
    return await http.get<{ data: StaffDetails }>("statistics/staff/details", { params })
}

export async function getStaffServices(params: StaffServicesRequest) {
    return await http.get<{ data: StaffServiceStatisticsItem[] }>("statistics/staff/services", { params })
}

export async function getPartnerIncome(params: ListQueryFilter<PartnerStatisticsFilters>) {
    return await http.get<{ list: PartnerIncomeChartItem[] }>("statistics/partner/income", { params })
}

export async function getPartnerRating(params: ListQueryFilter<PartnerStatisticsFilters>) {
    return await http.get<{ data: PartnerRatingState }>("statistics/partner/rating", { params })
}

export async function getPartnerKeyIndicators(params: ListQueryFilter<PartnerStatisticsFilters>) {
    return await http.get<{ data: PartnerKeyIndicators }>("statistics/partner/key-indicators", { params })
}
