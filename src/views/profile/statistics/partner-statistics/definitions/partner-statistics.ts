export interface PartnerRatingCompetitor {
    place:      number
    name:       string
    is_current: boolean
    /** Сумма — только у текущего филиала. У конкурентов всегда null. */
    income:     number | null
}

export interface PartnerRatingState {
    place:       number | null
    total:       number | null
    competitors: PartnerRatingCompetitor[]
}

export interface KeyIndicatorData {
    current: number
    average: number
    max:     number
}

export interface PartnerRatingStats {
    rating:         number | null
    comments_count: number
}

export interface PartnerRatingIndicator {
    company: PartnerRatingStats
    staff:   PartnerRatingStats
}

export interface PartnerKeyIndicators {
    revenue:       KeyIndicatorData
    average_check: KeyIndicatorData
    retention:     KeyIndicatorData
    rating:        PartnerRatingIndicator
}

export type RatingView = {
    value: string
    count: number
}
