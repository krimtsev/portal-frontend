<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
import PrimeFloatLabel from "primevue/floatlabel"
import { useAuthStore } from "@s/auth/auth"
import { usePartnerStatisticsStore } from "@s/profile/statistics/partner-statistics"
import { useNotify } from "@/composables/notify/use-notify"
import { HttpError } from "@/api"
import type { UserPartnerItem } from "@/api/modules/partner/partner"
import * as partnerAPI from "@/api/modules/partner/partner"
import * as statisticsAPI from "@/api/modules/statistics/statistics"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import PartnerIncomeChart from "@c/charts/partner-income-chart/partner-income-chart.vue"
import BDatePicker from "@c/common/b-date-picker/b-date-picker.vue"
import BEmptyResult from "@c/common/b-empty/b-empty-result.vue"
import ListLoadingState from "@c/common/b-loading-state/list-loading-state.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import BToolbar from "@c/common/b-toolbar/b-toolbar.vue"
import BToolbarItem from "@c/common/b-toolbar/b-toolbar-item.vue"
import PortalPage from "@c/portal/portal-page/portal-page.vue"
import KeyIndicatorsCard from "@v/profile/statistics/partner-statistics/components/key-indicators-card.vue"
import RatingCard from "@v/profile/statistics/partner-statistics/components/rating-card.vue"
import type {
    PartnerKeyIndicators,
    PartnerRatingState,
} from "@v/profile/statistics/partner-statistics/definitions/partner-statistics"
import {
    formatJSDateToStartDate,
    formatStringDateToJSDate,
    getAnalyticsStartJSDate,
    getPreviousMonthJSDate,
} from "@/lib/date-helpers"


const notify = useNotify()
const { t } = useI18n()

const authStore = useAuthStore()
const partnerStatisticsStore = usePartnerStatisticsStore()
const minDate = ref(getAnalyticsStartJSDate())
const maxDate = ref(getPreviousMonthJSDate())

const partnerStatistics = ref<PartnerIncomeChartItem[]>([])
const userPartners = ref<UserPartnerItem[]>([])
const partnerKeyIndicators = ref<PartnerKeyIndicators | null>(null)

const partnerRating = ref<PartnerRatingState>({
    place:       null,
    total:       null,
    competitors: [],
})

const filterDate = computed({
    get: () => formatStringDateToJSDate(partnerStatisticsStore.filter.filters.date),
    set: (value: Date | null) => {
        partnerStatisticsStore.filter.filters.date = formatJSDateToStartDate(value)
    },
})

const filterPartner = computed({
    get: () => partnerStatisticsStore.filter.filters.partner_id,
    set: (value: number) => {
        partnerStatisticsStore.filter.filters.partner_id = value
    },
})

onMounted(async () => {
    partnerStatisticsStore.setIsLoading(true)

    const userPartner = authStore.partner
    if (userPartner?.id) {
        filterPartner.value = userPartner.id
        userPartners.value = [{
            id:   userPartner.id,
            name: userPartner.name,
        }]
    }

    const isSelectedPartner = !!filterPartner.value

    const [
        partnerStatisticsData,
        partnerRatingData,
        partnerKeyIndicatorsData,
        partnersData,
    ] = await Promise.all([
        isSelectedPartner
            ? statisticsAPI.getPartnerIncome(partnerStatisticsStore.filter)
            : null,
        isSelectedPartner
            ? statisticsAPI.getPartnerRating(partnerStatisticsStore.filter)
            : null,
        isSelectedPartner
            ? statisticsAPI.getPartnerKeyIndicators(partnerStatisticsStore.filter)
            : null,
        partnerAPI.userPartners(),
    ])

    if (
        partnerStatisticsData instanceof HttpError ||
        partnerRatingData instanceof HttpError ||
        partnerKeyIndicatorsData instanceof HttpError ||
        partnersData instanceof HttpError
    ) {
        notify.error()
        return
    }

    if (partnerStatisticsData) {
        partnerStatistics.value = partnerStatisticsData.list
    }

    if (partnerRatingData) {
        partnerRating.value = partnerRatingData.data
    }

    if (partnerKeyIndicatorsData) {
        partnerKeyIndicators.value = partnerKeyIndicatorsData.data
    }

    userPartners.value = partnersData.partners
    partnerStatisticsStore.setIsLoading(false)
})

async function refreshStatisticsStaff() {
    const { partner_id, date } = partnerStatisticsStore.filter.filters

    if (!partner_id || !date) return

    partnerStatisticsStore.setIsLoading(true)

    const [
        partnerStatisticsData,
        partnerRatingData,
        partnerKeyIndicatorsData,
    ] = await Promise.all([
        statisticsAPI.getPartnerIncome(partnerStatisticsStore.filter),
        statisticsAPI.getPartnerRating(partnerStatisticsStore.filter),
        statisticsAPI.getPartnerKeyIndicators(partnerStatisticsStore.filter),
    ])

    if (
        partnerStatisticsData instanceof HttpError ||
        partnerRatingData instanceof HttpError ||
        partnerKeyIndicatorsData instanceof HttpError
    ) {
        notify.error()
        partnerStatisticsStore.setIsLoading(false)
        return
    }

    partnerStatistics.value = partnerStatisticsData.list
    partnerRating.value = partnerRatingData.data
    partnerKeyIndicators.value = partnerKeyIndicatorsData.data
    partnerStatisticsStore.setIsLoading(false)
}

function onChangeFilter() {
    if (!partnerStatisticsStore.isChanged) return

    partnerStatisticsStore.commitFilter()
    refreshStatisticsStaff()
}

</script>

<template>
    <portal-page
        title="Аналитика по филиалу"
        class="partner-statistics-view"
        without-right-side
    >
        <b-toolbar
            no-paddings
            class="bg-transparent"
        >
            <b-toolbar-item>
                <prime-float-label variant="on">
                    <b-date-picker
                        v-model="filterDate"
                        :placeholder="t('mc.common.placeholder.period')"
                        date-format="MM yy"
                        :min-date="minDate"
                        :max-date="maxDate"
                        view="month"
                        :disabled="partnerStatisticsStore.isLoading"
                        class="filter-date"
                        @date-select="onChangeFilter"
                    />
                    <label for="filter-date">Период</label>
                </prime-float-label>
            </b-toolbar-item>

            <b-toolbar-item>
                <prime-float-label variant="on">
                    <b-select
                        v-model="filterPartner"
                        :options="userPartners"
                        :disabled="partnerStatisticsStore.isLoading"
                        option-label="name"
                        option-value="id"
                        filter
                        :placeholder="t('mc.common.placeholder.partner')"
                        class="filter-partner"
                        @change="onChangeFilter"
                    />
                    <label for="filter-partner">Филиал</label>
                </prime-float-label>
            </b-toolbar-item>
        </b-toolbar>

        <div class="table-wrapper">
            <list-loading-state
                v-if="partnerStatisticsStore.isLoading"
                width-border
                class="bg-transparent pa-x2"
            />

            <b-empty-result
                v-else-if="!filterPartner"
                title="Необходимо выбрать филиал"
                width-border
            />

            <b-empty-result
                v-else-if="!partnerStatisticsStore.isLoading && !partnerStatistics.length"
                title="Нет данных"
                width-border
            />

            <div v-else class="statistics-content">
                <div class="statistics-left">
                    <partner-income-chart
                        :data="partnerStatistics"
                        :is-loading="false"
                        :limit="6"
                        class="partner-income-chart"
                    />
                </div>

                <div class="statistics-right">
                    <rating-card
                        :place="partnerRating.place"
                        :total="partnerRating.total"
                        :competitors="partnerRating.competitors"
                        class="branch-rating-card"
                    />

                    <key-indicators-card
                        v-if="partnerKeyIndicators"
                        :data="partnerKeyIndicators"
                        class="key-indicators"
                    />
                </div>
            </div>
        </div>
    </portal-page>
</template>

<style scoped lang="scss">
.partner-statistics-view {
    .table-wrapper {
        margin-top: $indent-x2;
    }

    .filter {
        &-date,
        &-partner {
            @include col-width(250px);
        }
    }

    .statistics-content {
        display: grid;
        grid-template-columns: minmax(500px, 1fr) 450px;
        gap: $indent-x2;
        align-items: stretch;

        .statistics-left {
            display: flex;
            flex-direction: column;
            min-width: 0;

            .partner-income-chart {
                flex: 1 1 auto;
                min-height: 400px;
            }
        }

        .statistics-right {
            display: flex;
            flex-direction: column;
            gap: $indent-x2;
        }
    }

    @media (max-width: $breakpoints-md) {
        .statistics-content {
            grid-template-columns: 1fr;
        }
    }
}


</style>
