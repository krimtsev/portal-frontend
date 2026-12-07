<script setup lang="ts">
import { computed, ref } from "vue"
import { useStaffStatisticsStore } from "@s/profile/statistics/staff-statistics"
import { useNotify } from "@/composables/notify/use-notify"
import { HttpError } from "@/api"
import * as statisticsAPI from "@/api/modules/statistics/statistics"
import MonthsBarChart from "@c/charts/months-bar-chart/months-bar-chart.vue"
import BButtonIcon from "@c/common/b-button-icon/b-button-icon.vue"
import BImage from "@c/common/b-image/b-image.vue"
import BSvg from "@c/common/b-svg/b-svg.vue"
import type { StaffDetails } from "@v/profile/statistics/staff-statistics/definitions/staff-statistics"
import { exportXLS } from "@v/profile/statistics/staff-statistics/utils/staff-statistics"
import {
    clearName,
    clearSpecialization,
    formatPrice,
} from "@/lib/utils"


const props = defineProps<{
    details: StaffDetails
}>()

const notify = useNotify()

const staffStatisticsStore = useStaffStatisticsStore()

const isLoading = ref(false)

const additional_services = computed(() => {
    return props.details.history.additional_services[props.details.date].value
})

const average_sum = computed(() => {
    return props.details.history.average_sum[props.details.date].value
})

const income_goods = computed(() => {
    return props.details.history.income_goods[props.details.date].value
})

const additional_services_percent = computed(() => {
    return props.details.history.additional_services[props.details.date].percent ?? 0
})

const average_sum_percent = computed(() => {
    return props.details.history.average_sum[props.details.date].percent ?? 0
})

const income_goods_percent = computed(() => {
    return props.details.history.income_goods[props.details.date].percent ?? 0
})

async function onDownload() {
    isLoading.value = true

    const staff_id = props.details.id
    const { partner_id, date } = staffStatisticsStore.filter.filters

    if (!partner_id || !date) return

    const services = await statisticsAPI.getStaffServices({
        staff_id,
        partner_id,
        date,
    })

    if (services instanceof HttpError) {
        notify.error()
        return
    }

    await exportXLS(services.data, props.details)

    isLoading.value = false
}
</script>

<template>
    <div class="staff-statistics-details">
        <div class="staff grid-item">
            <div class="staff-avatar">
                <b-image
                    :src="details.avatar_big"
                    :alt="details.name"
                    width="170px"
                    height="170px"
                    border="circle"
                />
            </div>

            <div class="staff-name">
                {{ clearName(details.name) }}
            </div>

            <div class="staff-specialization">
                {{ clearSpecialization(details.specialization) }}
            </div>
        </div>

        <div
            class="grid-item"
            :class="additional_services_percent < 0 ? 'trend-negative' : 'trend-positive'"
        >
            <div class="header-wrapper">
                <div class="title"> Дополнительные услуги</div>

                <b-button-icon
                    icon="pi pi-download"
                    severity="contrast"
                    :disabled="isLoading"
                    :is-loading="isLoading"
                    @click="onDownload"
                />
            </div>

            <div class="sum">
                <span class="currency">₽</span>
                {{ formatPrice(additional_services, 0) }}
                <b-svg
                    :name="additional_services_percent < 0 ? 'pi-arrow-down' : 'pi-arrow-up'"
                    size="1.2rem"
                    class="arrow"
                />
            </div>

            <months-bar-chart
                :data="details.history.additional_services"
                :has-partner="true"
                highlight-last
            />
        </div>

        <div
            class="grid-item"
            :class="average_sum_percent < 0 ? 'trend-negative' : 'trend-positive'"
        >
            <div class="title"> Средний чек </div>

            <div class="sum">
                <span class="currency">₽</span>
                {{ formatPrice(average_sum, 0) }}
                <b-svg
                    :name="average_sum_percent < 0 ? 'pi-arrow-down' : 'pi-arrow-up'"
                    size="1.2rem"
                    class="arrow"
                />
            </div>

            <months-bar-chart
                :data="details.history.average_sum"
                :has-partner="true"
                highlight-last
            />
        </div>

        <div
            class="grid-item"
            :class="income_goods_percent < 0 ? 'trend-negative' : 'trend-positive'"
        >
            <div class="title"> Продаж за месяц </div>

            <div class="sum">
                <span class="currency">₽</span>
                {{ formatPrice(income_goods, 0) }}
                <b-svg
                    :name="income_goods_percent < 0 ? 'pi-arrow-down' : 'pi-arrow-up'"
                    size="1.2rem"
                    class="arrow"
                />
            </div>

            <months-bar-chart
                :data="details.history.income_goods"
                :has-partner="true"
                highlight-last
            />
        </div>

        <div class="grid-item">
            <div class="title"> Заполняемость </div>
            <div class="total"> {{ details.fullness_percent }}% </div>
        </div>

        <div class="grid-item">
            <div class="title"> Всего клиентов </div>
            <div class="total"> {{ details.client_active }} </div>
        </div>

        <div class="grid-item">
            <div class="title"> Постоянные клиенты </div>
            <div class="total"> {{ details.client_return }} </div>
        </div>

        <div class="grid-item">
            <div class="title"> Новые клиенты </div>
            <div class="total"> {{ details.client_new }} </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.staff-statistics-details {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    gap: $indent-x1;
    padding: $indent-x1;

    .grid-item {
        background: var(--p-statistics-details-item-background);
        border: 1px solid var(--p-statistics-details-item-border-color);
        border-radius: $indent-x2;
        padding: $indent-x3 $indent-x4;

        &.trend-negative {
            background-image: linear-gradient(
                180deg,
                var(--p-statistics-details-trend-negative-background) 0%,
                transparent 21%
            );

            .sum .arrow {
                color: var(--p-statistics-details-trend-negative-arrow-color);
            }
        }

        &.trend-positive {
            background-image: linear-gradient(
                180deg,
                var(--p-statistics-details-trend-positive-background) 0%,
                transparent 21%
            );

            .sum .arrow {
                color: var(--p-statistics-details-trend-positive-arrow-color);
            }
        }

        .header-wrapper {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .title {
            font-size: 1.2857rem;
            color: var(--p-statistics-details-title-color);
        }

        .sum {
            font-size: 3rem;
            padding-top: $indent-x1;
            display: flex;
            align-items: baseline;
            gap: 0.5rem;

            .currency {
                font-size: 2rem;
            }
        }

        .total {
            font-size: 3rem;
            text-align: right;
        }
    }

    .staff {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: $indent-x1;

        &-name {
            @include h2();

            color: var(--p-statistics-details-staff-name-color);
        }

        &-specialization {
            @include small-text;

            text-align: center;
        }
    }
}
</style>
