export interface PartnerPerformanceListItem {
    id:                      number
    name:                    string
    disabled:                boolean
    company_id:              number | null
    income_total:            number | null
    income_goods:            number | null
    income_services:         number | null
    income_average:          number | null
    income_average_services: number | null
    fullness_percent:        number | null
}
