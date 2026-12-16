export interface PartnerPerformanceListItem {
    id:                      number
    row_number:              number
    name:                    string
    disabled:                boolean
    company_id:              number | null
    income_total:            number | null
    income_goods:            number | null
    income_services:         number | null
    income_average:          number | null
    income_average_services: number | null
    retention_percent:       number | null
}

export interface PartnerPerformanceExportItem {
    id:                      number
    name:                    string
    disabled:                boolean
    company_id:              number
    income_total:            number
    income_goods:            number
    income_services:         number
    income_average:          number
    income_average_services: number
    client_new:              number
    client_return:           number
    client_lost:             number
    retention_percent:       number
}
