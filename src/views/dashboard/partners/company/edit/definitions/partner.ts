import { PartnerTariff } from "@v/dashboard/partners/company/list/definitions/partners"

export interface PartnerData {
    group_id:        number | null
    organization:    string
    inn:             string
    ogrnip:          string
    name:            string
    contract_number: string
    email:           string
    yclients_id:     string
    mango_telnum:    string
    address:         string
    tariff:          PartnerTariff | null
    start_at:        string | null
    opened_at:       string | null
    disabled:        boolean
    telnums:         PartnerTelnumItem[]
}

export interface PartnerResponse {
    data: PartnerData
}

export interface PartnerTelnumItem {
    id?:    number
    name:   string
    number: string
}
