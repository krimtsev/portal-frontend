<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useI18n } from "vue-i18n"
import { useStaffStatisticsStore } from "@s/dashboard/statistics/staff-statistics"
import { useNotify } from "@/composables/notify/use-notify"
import { HttpError } from "@/api"
import * as partnersAPI from "@/api/modules/dashboard/partners/partners"
import * as statisticsAPI from "@/api/modules/dashboard/statistics/statistics"
import type { PartnerIncomeChartItem } from "@c/charts/partner-income-chart/definitions/partner-income-chart"
import PartnerIncomeChart from "@c/charts/partner-income-chart/partner-income-chart.vue"
import BDatePicker from "@c/common/b-date-picker/b-date-picker.vue"
import BEmptyResult from "@c/common/b-empty/b-empty-result.vue"
import ListLoadingState from "@c/common/b-loading-state/list-loading-state.vue"
import BSelect from "@c/common/b-select/b-select.vue"
import BToolbar from "@c/common/b-toolbar/b-toolbar.vue"
import BToolbarItem from "@c/common/b-toolbar/b-toolbar-item.vue"
import type { PartnerOptionItem } from "@v/dashboard/partners/company/list/definitions/partners"
import {
    formatJSDateToStartDate,
    formatStringDateToJSDate,
    getAnalyticsStartJSDate,
    getPreviousMonthJSDate,
} from "@/lib/date-helpers"


const notify = useNotify()
const { t } = useI18n()

const staffStatisticsStore = useStaffStatisticsStore()
const minDate = ref(getAnalyticsStartJSDate())
const maxDate = ref(getPreviousMonthJSDate())

const partnerStatistics = ref<PartnerIncomeChartItem[]>([])
const partners = ref<PartnerOptionItem[]>([])

const filterDate = computed({
    get: () => formatStringDateToJSDate(staffStatisticsStore.filter.filters.date),
    set: (value: Date | null) => {
        staffStatisticsStore.filter.filters.date = formatJSDateToStartDate(value)
    },
})

const filterPartner = computed({
    get: () => staffStatisticsStore.filter.filters.partner_id,
    set: (value: number) => {
        staffStatisticsStore.filter.filters.partner_id = value
    },
})

onMounted(async () => {
    staffStatisticsStore.setIsLoading(true)

    const isSelectedPartner = !!filterPartner.value

    const [
        partnerStatisticsData,
        partnersData,
    ] = await Promise.all([
        isSelectedPartner
            ? statisticsAPI.getPartnerIncome(staffStatisticsStore.filter)
            : null,
        partnersAPI.options(),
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

    partners.value = partnersData.list
    staffStatisticsStore.setIsLoading(false)
})

async function refreshStatisticsStaff() {
    const { partner_id, date } = staffStatisticsStore.filter.filters

    if (!partner_id || !date) return

    staffStatisticsStore.setIsLoading(true)

    const partnerStatisticsData = await statisticsAPI.getPartnerIncome(staffStatisticsStore.filter)

    if (partnerStatisticsData instanceof HttpError) {
        notify.error()
        staffStatisticsStore.setIsLoading(false)
        return
    }

    partnerStatistics.value = partnerStatisticsData.list
    staffStatisticsStore.setIsLoading(false)
}

function onChangeFilter() {
    if (!staffStatisticsStore.isChanged) return

    staffStatisticsStore.commitFilter()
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
                    :disabled="staffStatisticsStore.isLoading"
                    class="filter-date"
                    @date-select="onChangeFilter"
                />
            </b-toolbar-item>

            <b-toolbar-item header="Филиал">
                <b-select
                    v-model="filterPartner"
                    :options="partners"
                    :disabled="staffStatisticsStore.isLoading"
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
            <list-loading-state v-if="staffStatisticsStore.isLoading" />

            <b-empty-result
                v-else-if="!filterPartner"
                title="Необходимо выбрать филиал"
            />

            <b-empty-result
                v-else-if="!staffStatisticsStore.isLoading && !hasPartnerStatistics"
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
