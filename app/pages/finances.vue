<template>
	<WorkspacePage>
		<PageHeading title="Финансы и оплаты" description="Учёт поступлений по газу и платным услугам">
			<BaseButton variant="outlined" prepend-icon="mdi:download" @click="exportRows('Оплаты', payments)">Экспорт отчёта</BaseButton>
		</PageHeading>
		<BaseTabs
			v-model="audience"
			:items="[
				{ key: 'residents', value: 'Физические лица', icon: 'mdi:account-outline', color: '#00a63e' },
				{ key: 'business', value: 'Юридические лица', icon: 'mdi:office-building-outline', color: '#00a63e' },
			]"
		/>
		<StatCards :items="totals" />
		<BaseIsland title="Реестр последних операций">
			<BaseTable :columns="columns" :rows="payments">
				<template #[`cell.account`]="{ row }">
					<NuxtLink class="wp-link" :to="`/subscribers/${row.account}`">{{ row.account }}</NuxtLink>
				</template>
				<template #[`cell.service`]="{ row }">
					<span class="status" :class="row.service === 'Газ' ? 'orange' : 'blue'">{{ row.service }}</span>
				</template>
				<template #[`cell.amount`]="{ row }">
					<span class="fp-amount">+{{ row.amount.toLocaleString('ru-RU') }} сом</span>
				</template>
			</BaseTable>
		</BaseIsland>
		<div class="wp-columns">
			<div class="wp-stack">
				<BaseIsland title="Контроль 90-дневного срока оплаты" prepend-icon="mdi:clock-outline">
					<p class="fp-description">Абоненты, которым нужно перевыставить счета по платным услугам</p>
					<BaseTable :columns="debtColumns" :rows="debts">
						<template #[`cell.days`]="{ row }">
							<span class="status" :class="row.days <= 4 ? 'red' : 'yellow'">{{ row.days }} дн.</span>
						</template>
						<template #[`cell.action`]="{ row }">
							<BaseButton :disabled="row.reissued" @click="row.reissued = true">
								{{ row.reissued ? 'Перевыставлен' : 'Перевыставить' }}
							</BaseButton>
						</template>
					</BaseTable>
					<p class="wp-message warning" role="status">
						{{ debts.filter((item) => !item.reissued).length }} абонента требуют внимания
					</p>
				</BaseIsland>
			</div>
			<aside class="wp-stack">
				<BaseIsland title="Прейскурант цен" prepend-icon="mdi:file-document-outline">
					<div class="fp-prices">
						<div v-for="price in priceList" :key="price.name" class="fp-price">
							<span>{{ price.name }}</span>
							<span class="fp-value">{{ price.price }}</span>
						</div>
					</div>
					<BaseButton
						class="fp-download"
						variant="light"
						prepend-icon="mdi:download"
						@click="exportRows('Прейскурант', priceList)"
					>
						Скачать CSV
					</BaseButton>
				</BaseIsland>
			</aside>
		</div>
		<BaseIsland class="fp-integration" title="Интеграция с АИС РНГ" prepend-icon="mdi:database-outline">
			<div class="wp-toolbar">
				<p class="fp-description">Автоматическая передача данных об оплатах</p>
				<span class="status green">Демонстрационные данные</span>
				<BaseButton color="#00a63e" prepend-icon="mdi:database-outline" @click="logOpen = true">Просмотр журнала</BaseButton>
			</div>
		</BaseIsland>
		<BaseIsland title="Динамика оплат по газу и платным услугам за неделю">
			<div class="fp-legend">
				<span class="status orange">Газ</span>
				<span class="status blue">Платные услуги</span>
			</div>
			<BarChart title="Оплаты за неделю: газ и платные услуги" :items="chart" />
			<div class="fp-summary">
				<span>
					Всего за неделю (Газ)
					<strong class="fp-gas">332 700 сом</strong>
				</span>
				<span>
					Всего за неделю (Платные услуги)
					<strong class="fp-services">96 000 сом</strong>
				</span>
			</div>
		</BaseIsland>
		<BaseModal v-model="logOpen" title="Журнал передачи в АИС РНГ">
			<p class="wp-message">Демонстрационный журнал. Подключение к АИС пока не выполнено.</p>
			<BaseTable
				:columns="[
					{ key: 'date', label: 'Дата' },
					{ key: 'subscriber', label: 'Абонент' },
					{ key: 'amount', label: 'Сумма' },
				]"
				:rows="payments"
			/>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import BarChart from '~/components/common/BarChart.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseTabs from '~/components/common/base/BaseTabs.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import { demoPayments, priceList } from '~/data/finances';
useHead({ title: 'Финансы и оплаты — ERP-Единое окно' });
const audience = ref<string | number>('residents');
const logOpen = ref(false);
const payments = computed(() => demoPayments.filter((item) => item.audience === audience.value));
const totals = computed(() =>
	['Газ', 'Платные услуги'].map((service, index) => ({
		label: index ? 'Поступления по платным услугам' : 'Оплачено за газ',
		value: `${payments.value
			.filter((item) => item.service === service)
			.reduce((sum, item) => sum + item.amount, 0)
			.toLocaleString('ru-RU')} сом`,
		color: index ? 'blue' : 'orange',
		note: `${payments.value.filter((item) => item.service === service).length} оплат(ы)`,
	}))
);
const columns = [
	{ key: 'subscriber', label: 'Абонент' },
	{ key: 'account', label: 'Лицевой счёт' },
	{ key: 'service', label: 'Услуга' },
	{ key: 'amount', label: 'Сумма' },
	{ key: 'date', label: 'Дата и время' },
	{ key: 'source', label: 'Источник оплаты' },
];
const debts = ref([
	{ id: 1, subscriber: 'Исаков Азамат', service: 'Замена счётчика', date: '12.02.2026', days: 4, amount: '3 500 сом', reissued: false },
	{
		id: 2,
		subscriber: 'Токтомушев Нурбек',
		service: 'Техническое обслуживание',
		date: '25.02.2026',
		days: 15,
		amount: '2 500 сом',
		reissued: false,
	},
	{
		id: 3,
		subscriber: 'Омурзаков Доолотбек',
		service: 'Проверка оборудования',
		date: '08.02.2026',
		days: 1,
		amount: '1 500 сом',
		reissued: false,
	},
]);
const debtColumns = [
	{ key: 'subscriber', label: 'Абонент' },
	{ key: 'service', label: 'Услуга' },
	{ key: 'date', label: 'Дата заявки' },
	{ key: 'days', label: 'Осталось дней' },
	{ key: 'amount', label: 'Сумма' },
	{ key: 'action', label: '' },
];
const chart = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((label, index) => ({
	label,
	values: [[45000, 52000, 48000, 58000, 62000, 38000, 29700][index]!, [12000, 15000, 13500, 18000, 20000, 9000, 8500][index]!],
}));
const exportRows = useDemoExport();
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.fp-description {
			color: #64748b;
			font-size: 0.9rem;
		}
		.fp-amount {
			color: #00a63e;
		}
		.fp-prices {
			.fp-price {
				display: flex;
				justify-content: space-between;
				gap: 1rem;
				padding: 0.85rem 0;
				border-bottom: 1px solid #f1f5f9;
				font-size: 0.85rem;
				.fp-value {
					color: #2455ff;
					white-space: nowrap;
				}
			}
		}
		.fp-download {
			width: 100%;
			margin-top: 1rem;
		}
		.fp-legend {
			display: flex;
			justify-content: flex-end;
			gap: 0.75rem;
		}
		.fp-summary {
			display: flex;
			justify-content: space-around;
			gap: 1rem;
			flex-wrap: wrap;
			margin-top: 2rem;
			padding-top: 1.5rem;
			border-top: 1px solid #e2e8f0;
			text-align: center;
			color: #64748b;
			.fp-gas,
			.fp-services {
				display: block;
				margin-top: 0.5rem;
				font-size: 1.5rem;
				font-weight: 500;
			}
			.fp-gas {
				color: #ff6a00;
			}
			.fp-services {
				color: #2455ff;
			}
		}
	}
	.fp-integration {
		background: linear-gradient(120deg, #f0fdf4, #dcfce7);
	}
}
</style>
