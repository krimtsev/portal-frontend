<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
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
import {
    formatJSDateToStartDate,
    formatStringDateToJSDate,
    getAnalyticsStartJSDate,
    getPreviousMonthJSDate,
} from "@/lib/date-helpers"


const notify = useNotify()
const { t } = useI18n()

const partnerStatisticsStore = usePartnerStatisticsStore()
const minDate = ref(getAnalyticsStartJSDate())
const maxDate = ref(getPreviousMonthJSDate())

const partnerStatistics = ref<PartnerIncomeChartItem[]>([])
const partners = ref<UserPartnerItem[]>([])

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

    const isSelectedPartner = !!filterPartner.value

    const [
        partnerStatisticsData,
        partnersData,
    ] = await Promise.all([
        isSelectedPartner
            ? statisticsAPI.getPartnerIncome(partnerStatisticsStore.filter)
            : null,
        partnerAPI.userPartners(),
    ])

    if (
        partnerStatisticsData instanceof HttpError ||
        partnersData instanceof HttpError
    ) {
        notify.error()
        return
    }

    if (partnerStatisticsData) {
        partnerStatistics.value = partnerStatisticsData.list
    }

    partners.value = partnersData.partners
    partnerStatisticsStore.setIsLoading(false)
})

async function refreshStatisticsStaff() {
    const { partner_id, date } = partnerStatisticsStore.filter.filters

    if (!partner_id || !date) return

    partnerStatisticsStore.setIsLoading(true)

    const partnerStatisticsData = await statisticsAPI.getPartnerIncome(partnerStatisticsStore.filter)

    if (partnerStatisticsData instanceof HttpError) {
        notify.error()
        partnerStatisticsStore.setIsLoading(false)
        return
    }

    partnerStatistics.value = partnerStatisticsData.list
    partnerStatisticsStore.setIsLoading(false)
}

function onChangeFilter() {
    if (!partnerStatisticsStore.isChanged) return

    partnerStatisticsStore.commitFilter()
    refreshStatisticsStaff()
}

const hasPartnerStatistics = computed(() => Object.keys(partnerStatistics.value).length)
</script>

<template>
    <div class="partner-statistics-view">
        <b-toolbar no-paddings>
            <b-toolbar-item header="Период">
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
            </b-toolbar-item>

            <b-toolbar-item header="Филиал">
                <b-select
                    v-model="filterPartner"
                    :options="partners"
                    :disabled="partnerStatisticsStore.isLoading"
                    option-label="name"
                    option-value="id"
                    filter
                    :placeholder="t('mc.common.placeholder.partner')"
                    class="filter-partner"
                    @change="onChangeFilter"
                />
            </b-toolbar-item>
        </b-toolbar>

        <div class="chart-wrapper">
            <list-loading-state v-if="partnerStatisticsStore.isLoading" />

            <b-empty-result
                v-else-if="!filterPartner"
                title="Необходимо выбрать филиал"
            />

            <b-empty-result
                v-else-if="!partnerStatisticsStore.isLoading && !hasPartnerStatistics"
                title="Нет данных"
            />

            <partner-income-chart
                v-else
                :data="partnerStatistics"
                :is-loading="false"
                :limit="6"
                class="partner-income-chart"
            />
        </div>
    </div>
</template>

<style scoped lang="scss">
.partner-statistics-view {
    @include list-view;

    padding-top: $indent-x2;

    .chart-wrapper {
        margin-top: $indent-x2;

        .partner-income-chart {
            min-height: 400px;
        }
    }

    .filter {
        &-date,
        &-partner {
            @include col-width(250px);
        }
    }
}
</style>
