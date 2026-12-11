<template>
	<WorkspacePage v-if="subscriber">
		<PageHeading :title="subscriber.name" :description="`Лицевой счёт: ${subscriber.id}`" back="/subscribers">
			<span class="status" :class="subscriber.business ? 'blue' : 'green'">
				{{ subscriber.business ? 'Юридическое лицо' : 'Физическое лицо' }}
			</span>
		</PageHeading>
		<p v-if="notice" class="wp-message" role="status">{{ notice }}</p>
		<div class="wp-columns">
			<div class="wp-stack">
				<BaseIsland
					:class="subscriber.business ? 'sd-business' : 'sd-person'"
					:title="subscriber.business ? 'Данные организации' : 'Персональные данные'"
					prepend-icon="mdi:account-outline"
				>
					<DetailFields :fields="personalFields" />
				</BaseIsland>
				<BaseIsland title="Данные об объекте" prepend-icon="mdi:map-marker-outline">
					<DetailFields
						:fields="[
							{ label: 'Адрес', value: subscriber.address },
							{ label: 'Филиал', value: subscriber.branch },
							{ label: 'Статус', value: 'Подключён' },
						]"
					/>
				</BaseIsland>
				<BaseIsland title="Подключённые газовые приборы" prepend-icon="flame">
					<div class="sd-devices">
						<div v-for="device in devices" :key="device.name" class="sd-device">
							<div class="sd-info">
								<div class="sd-name">{{ device.name }}</div>
								<div class="sd-model">Модель: {{ device.model }}</div>
							</div>
							<span class="status green">Активен</span>
						</div>
					</div>
					<div class="sd-meter">
						<DetailFields
							:fields="[
								{ label: 'Телеметрия', value: subscriber.business ? 'Коммерческий' : 'Бытовой мембранный' },
								{ label: 'Модель', value: 'СГБМ-4' },
								{ label: 'Дата установки', value: '12.05.2023' },
								{ label: 'Поверка до', value: '12.05.2031' },
							]"
						/>
					</div>
				</BaseIsland>
				<BaseIsland title="История заявок" prepend-icon="mdi:file-document-outline">
					<div class="sd-applications">
						<NuxtLink
							v-for="(id, index) in ['REQ-2338', 'REQ-2340']"
							:key="id"
							:to="`/applications/${id}`"
							class="sd-application"
						>
							<div class="sd-info">
								<div class="sd-number">{{ id }}</div>
								<div class="sd-service">{{ index ? 'Перемонтаж' : 'Новая газификация' }}</div>
							</div>
							<span class="status green">Выполнено</span>
						</NuxtLink>
					</div>
				</BaseIsland>
				<BaseIsland title="История оплат" prepend-icon="mdi:credit-card-outline">
					<BaseTable :columns="paymentColumns" :rows="payments">
						<template #[`cell.status`]><span class="status green">Оплачено</span></template>
					</BaseTable>
				</BaseIsland>
				<BaseIsland title="История показаний" prepend-icon="mdi:pulse">
					<BaseTable :columns="readingColumns" :rows="readings" />
				</BaseIsland>
				<HistoryChat :key="subscriber.id" />
			</div>
			<aside class="wp-stack">
				<BaseIsland :title="subscriber.business ? 'Финансовая информация' : 'Баланс'">
					<div class="sd-balance">{{ subscriber.business ? '−15 240' : '−2 450' }} сом</div>
					<p class="sd-caption">Задолженность за газ</p>
					<DetailFields
						v-if="subscriber.business"
						:fields="[
							{ label: 'Предоплата за газ', value: '5 000 сом' },
							{ label: 'Пеня', value: '1 200 сом' },
						]"
					/>
				</BaseIsland>
				<BaseIsland
					:title="subscriber.business ? 'Счёт к оплате / ЭСФ' : 'Квитанция за Май 2026'"
					prepend-icon="mdi:file-document-outline"
				>
					<DetailFields :fields="[{ label: 'Газоснабжение', value: subscriber.business ? '15 240 сом' : '2 450 сом' }]" />
					<BaseButton
						class="sd-download"
						prepend-icon="mdi:download"
						@click="
							exportRows(`Квитанция-${subscriber.id}`, [
								{
									Абонент: subscriber.name,
									Счёт: subscriber.id,
									Услуга: 'Газоснабжение',
									Сумма: subscriber.business ? 15240 : 2450,
								},
							])
						"
					>
						Скачать {{ subscriber.business ? 'счёт' : 'квитанцию' }}
					</BaseButton>
				</BaseIsland>
				<BaseIsland title="Действия">
					<div class="sd-actions">
						<BaseButton
							color="#00a63e"
							@click="navigateTo({ path: '/applications', query: { create: 'true', subscriber: subscriber.id } })"
						>
							Создать заявку
						</BaseButton>
						<BaseButton variant="outlined" @click="notificationOpen = true">Отправить уведомление</BaseButton>
						<BaseButton variant="outlined" @click="printPage">Печать документов</BaseButton>
					</div>
				</BaseIsland>
			</aside>
		</div>
		<BaseModal v-model="notificationOpen" title="Уведомление абоненту">
			<BaseTextBox v-model="notification" label="Текст уведомления" placeholder="Введите сообщение" />
			<p class="sd-caption">Сообщение будет добавлено в прототип без отправки абоненту.</p>
			<template #footer>
				<BaseButton variant="secondary" @click="notificationOpen = false">Отмена</BaseButton>
				<BaseButton
					:disabled="!notification.trim()"
					@click="
						notice = 'Уведомление сохранено локально';
						notificationOpen = false;
					"
				>
					Сохранить
				</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import HistoryChat from '~/components/common/HistoryChat.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import { subscribers } from '~/data/subscribers';
const route = useRoute();
const subscriber = computed(() => subscribers.find((item) => item.id === route.params.id));
if (!subscriber.value) throw createError({ statusCode: 404, statusMessage: 'Абонент не найден' });
useHead(() => ({ title: `${subscriber.value?.name} — ERP-Единое окно` }));
const personalFields = computed(() =>
	subscriber.value?.business
		? [
				{ label: 'Наименование организации', value: subscriber.value.name },
				{ label: 'Директор', value: 'Асанов Марат Токтогулович' },
				{ label: 'ИНН', value: '12345678901234' },
				{ label: 'Характер потребления газа', value: 'Отопление, пищеприготовление, производственные цели' },
				{ label: 'Вид деятельности', value: 'Гостиничный комплекс' },
				{ label: 'Номер договора', value: 'Договор реализации газа №ПГ_256 от 12.05.2026' },
				{ label: 'Телефон', value: subscriber.value.phone },
			]
		: [
				{ label: 'ФИО', value: subscriber.value?.name },
				{ label: 'Дата рождения', value: '15.03.1985' },
				{ label: 'Пол', value: 'Мужской' },
				{ label: 'ИНН', value: '12345678901234' },
				{ label: 'Серия и номер паспорта', value: 'AN 1234567' },
				{ label: 'Дата выдачи', value: '12.08.2015' },
				{ label: 'Орган, выдавший документ', value: 'МВД КР' },
				{ label: 'Телефон', value: subscriber.value?.phone },
			]
);
const devices = [
	{ name: 'Газовая плита', model: 'Gorenje GS111XF' },
	{ name: 'Газовый счётчик', model: 'СГБМ-4, серийный номер БС-8756234' },
	{ name: 'Казан', model: 'Стандартный' },
];
const paymentColumns = [
	{ key: 'date', label: 'Дата оплаты' },
	{ key: 'service', label: 'Наименование услуги' },
	{ key: 'source', label: 'Источник оплаты' },
	{ key: 'amount', label: 'Сумма' },
	{ key: 'status', label: 'Статус' },
];
const payments = ['05.05.2026', '05.04.2026', '12.03.2026', '05.03.2026'].map((date, index) => ({
	date,
	service: index === 2 ? 'Платные услуги' : 'Газоснабжение',
	source: index % 2 ? 'Бакай24' : 'Мбанк',
	amount: `${[1250, 1180, 500, 1350][index]} сом`,
}));
const readingColumns = [
	{ key: 'date', label: 'Дата отправки' },
	{ key: 'source', label: 'Источник' },
	{ key: 'value', label: 'Показания счётчика' },
	{ key: 'usage', label: 'Расход газа' },
	{ key: 'rate', label: 'Тариф' },
];
const readings = ['10.05.2026', '15.04.2026', '12.03.2026', '18.02.2026'].map((date, index) => ({
	date,
	source: index % 2 ? 'SMS' : 'WhatsApp',
	value: 4686 - index * 45,
	usage: `${45 + index} м³`,
	rate: '24.10289',
}));
const notice = ref('');
const notificationOpen = ref(false);
const notification = ref('');
const exportRows = useDemoExport();
function printPage() {
	window.print();
}
</script>
<style lang="scss">
.workspace-page {
	.wp-columns {
		.wp-stack {
			.sd-person {
				background: linear-gradient(120deg, #f0fdf4, #dcfce7);
			}
			.sd-business {
				background: #e8f2ff;
			}
			.base-island {
				.sd-devices {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;
					.sd-device {
						display: flex;
						justify-content: space-between;
						align-items: center;
						gap: 1rem;
						padding: 1rem;
						border-radius: 0.5rem;
						background: #f8fafc;
						.sd-info {
							.sd-name {
								font-size: 0.9rem;
							}
							.sd-model {
								color: #94a3b8;
								font-size: 0.8rem;
								margin-top: 0.4rem;
							}
						}
					}
				}
				.sd-meter {
					margin-top: 1rem;
					padding: 1rem;
					border-radius: 0.5rem;
					background: #eff6ff;
				}
				.sd-applications {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;
					.sd-application {
						display: flex;
						justify-content: space-between;
						align-items: center;
						padding: 1rem;
						gap: 1rem;
						border: 1px solid #f1f5f9;
						border-radius: 0.5rem;
						text-decoration: none;
						.sd-info {
							.sd-number {
								color: #2455ff;
							}
							.sd-service {
								margin-top: 0.4rem;
								color: #64748b;
								font-size: 0.8rem;
							}
						}
					}
				}
				.sd-balance {
					color: #e11d48;
					font-size: 1.75rem;
				}
				.sd-caption {
					color: #94a3b8;
					font-size: 0.8rem;
				}
				.sd-download {
					width: 100%;
					margin-top: 1rem;
				}
				.sd-actions {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;
				}
			}
		}
	}
}
</style>
