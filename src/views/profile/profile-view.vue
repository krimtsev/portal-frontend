<script setup lang="ts">
import { useRouter } from "vue-router"
import { useAppStore } from "@s/app/app"
import { ProfileRouteName } from "@r/profile/route-names"
import PortalSectionCard from "@c/portal/portal-section-card/portal-section-card.vue"

const router = useRouter()

const goTo = (name: ProfileRouteName) => router.push({ name })

const appStore = useAppStore()
</script>

<template>
    <div class="profile-view">
        <div class="grid grid-stretch-rows gap-3">
            <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    title="Информация о пользователе"
                    description="Персональные данных и параметры учетной записи пользователя."
                    icon="pi-id-card"
                    @click="goTo(ProfileRouteName.ProfileUserProfile)"
                />
            </div>

            <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    icon="pi-book"
                    title="Заявки"
                    description="Единый центр для создания и отслеживания служебных заявок. Оформляйте запросы на разработку дизайн-материалов, запросы на повышение квалификации сотрудников."
                    @click="goTo(ProfileRouteName.ProfileTickets)"
                />
            </div>

            <div
                v-if="!appStore.isLapki"
                class="col-3 tablet-col-4 mobile-col-12"
            >
                <portal-section-card
                    icon="pi-users"
                    title="Аналитика по сотрудникам"
                    description="Получите ключевые отчеты и метрики для оценки работы сотрудников. Анализируйте производительность, финансовые показатели и другие ключевые данные."
                    @click="goTo(ProfileRouteName.ProfileStatisticsStaff)"
                />
            </div>

            <div
                v-if="!appStore.isLapki"
                class="col-3 tablet-col-4 mobile-col-12"
            >
                <portal-section-card
                    icon="pi-briefcase"
                    title="Аналитика по филиалу"
                    description="Получите ключевые отчеты и метрики для оценки работы филиала. Анализируйте производительность, финансовые показатели и другие ключевые данные."
                    @click="goTo(ProfileRouteName.ProfileStatisticsPartner)"
                />
            </div>

            <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    icon="pi-phone"
                    title="Входящие звонки"
                    description="Отслеживайте общую динамику и не теряйте клиентов. Здесь отображается точное количество входящих и пропущенных вызовов."
                    @click="goTo(ProfileRouteName.ProfileTelnumsIncoming)"
                />
            </div>

            <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    icon="pi-credit-card"
                    title="Реквизиты банка"
                    description="Сохраняйте банковские реквизиты для быстрого использования на портале и при оформлении заявок на сертификаты."
                    @click="goTo(ProfileRouteName.ProfileBankDetails)"
                />
            </div>

            <!--  <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    icon="pi-users"
                    title="Команда"
                    description="Полный контроль над данными сотрудников: добавляйте новых специалистов, редактируйте информацию о должности, контактах и статусе."
                    @click="goTo(ProfileRouteName.ProfileTeam)"
                />
            </div> -->

            <div class="col-3 tablet-col-4 mobile-col-12">
                <portal-section-card
                    icon="pi-key"
                    title="Смена пароля"
                    description="Обновите пароль для обеспечения безопасности вашей учетной записи."
                    @click="goTo(ProfileRouteName.ProfileChangePassword)"
                />
            </div>
        </div>
    </div>
</template>
