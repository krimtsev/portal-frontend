import { http } from "@/api"
import type { ListQueryFilter, Pagination, PaginationFilter } from "@/definitions/pagination"
import type { StaffStatisticsFilters } from "@s/dashboard/statistics/staff-statistics"
import type { StaffStatisticsItem } from "@v/dashboard/statistics/staff-statistics/definitions/statistic-staff"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import type { PartnerPerformanceStatisticsFilters } from "@s/dashboard/statistics/partner-performance-statistics"
import type {
    PartnerPerformanceExportItem,
    PartnerPerformanceListItem,
} from "@v/dashboard/statistics/partner-performance-statistics/definitions/partner-performance-statistics"


export async function getStaffList(params: ListQueryFilter<StaffStatisticsFilters>) {
    return await http.get<{ list: StaffStatisticsItem[] }>("dashboard/statistics/staff/list", { params })
}

export async function getPartnerIncome(params: ListQueryFilter<StaffStatisticsFilters>) {
    return await http.get<{ list: PartnerIncomeChartItem[] }>("dashboard/statistics/partner/income", { params })
}

export async function getPartnerPerformanceList(paginationFilter: PaginationFilter<PartnerPerformanceStatisticsFilters>) {
    return await http.post<Pagination<PartnerPerformanceListItem[]>>("dashboard/statistics/partner-performance/list", paginationFilter)
}

export async function partnerPerformanceExportData(params: ListQueryFilter<PartnerPerformanceStatisticsFilters>) {
    return await http.get<PartnerPerformanceExportItem[]>("dashboard/statistics/partner-performance/export", { params })
}
