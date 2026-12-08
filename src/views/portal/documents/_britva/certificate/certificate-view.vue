<script setup lang="ts">
import { ref } from "vue"
import { useI18n } from "vue-i18n"
import { useNotify } from "@/composables/notify/use-notify.ts"
import { HttpError } from "@/api"
import * as filesAPI from "@/api/modules/files/files.ts"
import BButtonDownload from "@c/common/b-button/b-button-download.vue"
import BLink from "@c/common/b-link/b-link.vue"
import BTitle from "@c/common/b-title/b-title.vue"
import PortalCard from "@c/portal/portal-card/portal-card.vue"
import PortalPage from "@c/portal/portal-page/portal-page.vue"
import { downloadExternalFile } from "@/lib/files"

const notify = useNotify()
const { t } = useI18n()

const isLoading = ref<boolean>(false)

async function handleDownload() {
    if (isLoading.value) return

    isLoading.value = true

    try {
        const fileBlob = await filesAPI.downloadPartnerFile("docs", "Регламент_сертификаты.docx")

        if (fileBlob instanceof HttpError) {
            notify.error(t("mc.common.files.notFound"))
            return
        }

        if (fileBlob instanceof Blob) {
            downloadExternalFile(fileBlob, "Регламент сертификаты.docx")
        }
    } finally {
        isLoading.value = false
    }
}
</script>

<template>
    <portal-page
        class="certificate-view"
        title="Система работы сертификатов"
        right-image="template/gift.png"
    >
        <b-title
            title="Что такое подарочный сертификат BRITVA"
            class="mt-x2 mb-x3"
        />

        <div class="grid">
            <div class="col-6">
                <portal-card title="Физический сертификат">
                    <div class="content">
                        <ul>
                            <li>Физическая карта, выданная центральным офисом</li>
                            <li>Идентифицируется по номеру на обратной стороне</li>
                            <li>Активируется при продаже в системе Yclients</li>
                        </ul>

                        <p>Каждый физический сертификат состоит из:</p>

                        <ul>
                            <li>Карточки с номиналом и правилами использования</li>
                            <li>Открытки с пожеланиями</li>
                            <li>Фирменного конверта с логотипом BRITVA</li>
                        </ul>

                        <p>Используется в любом филиале сети BRITVA.</p>
                    </div>
                </portal-card>
            </div>

            <div class="col-6">
                <portal-card title="Электронный сертификат">
                    <div class="content">
                        <ul>
                            <li>Заказан и оплачен онлайн через сайт britvabarber.ru</li>
                            <li>Отправляется по SMS</li>
                            <li>Автоматически активируется в Yclients при оплате через сайт</li>
                        </ul>

                        <p>Каждый электронный сертификат:</p>

                        <ul>
                            <li>Отправляется клиенту в виде SMS с ссылкой</li>
                            <li>По ссылке открывается страница сертификата на сайте</li>
                            <li>На странице указан номинал, срок действия и код</li>
                        </ul>

                        <p>Используется в любом филиале сети BRITVA.</p>
                    </div>
                </portal-card>
            </div>

            <div class="col-12">
                <portal-card title="Как продаются и активируются бумажные сертификаты">
                    <div class="content">
                        <ul>
                            <li>Физический сертификат активируется только после продажи в Yclients</li>
                            <li>
                                У каждого филиала — своя нумерация, которая записана в таблице
                                <b-link
                                    label="Поиск по сертификатам"
                                    href="https://mybritva.ru/certificates"
                                />
                            </li>
                            <li>Подробная инструкция по пробитию — в видео-уроке по Yclients</li>
                        </ul>
                    </div>
                </portal-card>
            </div>
        </div>

        <b-title
            title="Если заказывают сертификаты через сайт"
            class="mt-x2 mb-x3"
        />

        <div class="grid">
            <div class="col-6">
                <portal-card title="Заказ физических сертификатов">
                    <div class="content">
                        <ul>
                            <li>Клиент оформляет заказ на сайте</li>
                            <li>Выбирает оплату наличными в филиале при получении</li>
                            <li>Заказ автоматически направляется в нужный филиал по e-mail</li>
                            <li>Контроль заказов — на вашей почте</li>
                        </ul>
                    </div>
                </portal-card>
            </div>

            <div class="col-6">
                <portal-card title="Заказ электронных сертификатов">
                    <div class="content">
                        <ul>
                            <li>Клиент оплачивает на сайте</li>
                            <li>Центральный офис отправляет физический сертификат доставкой</li>
                            <li>Сертификат действует по всей сети</li>
                        </ul>
                    </div>
                </portal-card>
            </div>

            <div class="col-12">
                <portal-card title="Как работать с таблицей сертификатов">
                    <div class="content">
                        <ol>
                            <li>
                                Откройте вкладку
                                <b-link
                                    label="Поиск по сертификатам"
                                    href="https://mybritva.ru/certificates"
                                />
                            </li>
                            <li>Начните набирать необходимый код и нажмите Enter</li>
                            <li>
                                Система отобразит:
                                <ul>
                                    <li>номинал или услугу</li>
                                    <li>соответствующий филиал</li>
                                </ul>
                            </li>
                        </ol>

                        <p>
                            Если возникают ошибки при пробитии в Yclients, таблица поможет
                            проверить корректность и выявить расхождения.
                        </p>
                    </div>
                </portal-card>

                <portal-card title="Взаиморасчеты по сертификатам">
                    <div class="content">
                        <p>
                            Если клиент использует сертификат в другом филиале (не в том, где он был куплен),
                            принимающий филиал получает 50% от суммы визита от филиала-продавца.
                        </p>
                    </div>
                </portal-card>

                <portal-card title="Что будет если игнорировать и не выплачивать компенсацию партнеру?">
                    <div class="content">
                        <p>
                            В случае игнорирования требования о компенсации денежных средств в течении 45 дней со дня
                            первичного обращения, франчайзи в праве обратить к правообладателю за содействием с
                            подтверждением игнорирования сообщений о компенсации со стороны другого партнера.
                        </p>

                        <p>
                            Игнорированием требования считается количество сообщений с требованием более 3 раз,
                            но не чаще, чем 1 уведомление в течении 3 дней.
                        </p>

                        <b-button-download
                            label="Регламент сертификаты.docx"
                            :loading="isLoading"
                            @click="handleDownload"
                        />
                    </div>
                </portal-card>

                <portal-card title="Как правильно пробивать сертификат">
                    <div class="content">
                        <ul>
                            <li>Новые сертификаты имеют уникальные номера</li>
                            <li>Для активации вводится только номер с обратной стороны карточки</li>
                            <li>Без лишних символов или пробелов</li>
                        </ul>

                        <p>
                            Если есть проблемы по физическим сертификатам, можете писать Диме +7 (999) 48-45-317
                            <b-link
                                label="@krimtsev"
                                href="https://t.me/krimtsev"
                            />
                        </p>
                        <p>
                            Если есть проблемы по электронными сертификатам, можете писать Артему +7 (965) 291-49-02
                            <b-link
                                label="@performus"
                                href="https://t.me/performus"
                            />
                        </p>
                    </div>
                </portal-card>
            </div>
        </div>
    </portal-page>
</template>

<style lang="scss" scoped>
.certificate-view {
    .content {
        @include text-content;
    }
}
</style>
