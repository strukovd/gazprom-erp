<template>
	<WorkspacePage>
		<PageHeading title="Отчёты" description="Генерация и управление отчётами">
			<BaseButton prepend-icon="mdi:file-document-outline" @click="openReport(types[0]!)">Создать отчёт</BaseButton>
		</PageHeading>
		<BaseIsland title="Типы отчётов">
			<div class="rp-types">
				<div v-for="item in types" :key="item.name" class="rp-type" :style="{ background: item.background }">
					<div class="rp-info">
						<BaseIcon :name="item.icon" size="1.75em" :style="{ color: item.color }" />
						<div class="rp-text">
							<h3 class="rp-name">{{ item.name }}</h3>
							<p class="rp-description">{{ item.description }}</p>
						</div>
					</div>
					<BaseButton variant="outlined" @click="openReport(item)">Сформировать</BaseButton>
				</div>
			</div>
		</BaseIsland>
		<BaseIsland title="Недавние отчёты">
			<div class="wp-toolbar">
				<BaseTextBox v-model="dateFrom" type="date" label="Дата создания с" />
				<BaseTextBox v-model="dateTo" type="date" label="Дата создания по" />
				<BaseButton
					v-if="dateFrom || dateTo"
					variant="light"
					@click="
						dateFrom = '';
						dateTo = '';
					"
				>
					Сбросить
				</BaseButton>
			</div>
			<BaseTable :columns="columns" :rows="filtered">
				<template #[`cell.date`]="{ row }">{{ new Date(row.date).toLocaleDateString('ru-RU') }}</template>
				<template #[`cell.actions`]="{ row }">
					<BaseButton
						variant="light"
						prepend-icon="mdi:download"
						:aria-label="`Скачать ${row.name}`"
						@click="downloadReport(row)"
					/>
				</template>
			</BaseTable>
		</BaseIsland>
		<BaseIsland title="Автоматические отчёты">
			<div class="rp-schedules">
				<div v-for="schedule in schedules" :key="schedule.name" class="rp-schedule">
					<BaseIcon name="mdi:clock-outline" size="1.4em" />
					<div class="rp-schedule-info">
						<div class="rp-schedule-name">{{ schedule.name }}</div>
						<p class="rp-schedule-description">{{ schedule.description }}</p>
					</div>
					<button
						class="rp-toggle status"
						:class="schedule.enabled ? 'green' : 'grey'"
						type="button"
						:aria-pressed="schedule.enabled"
						@click="schedule.enabled = !schedule.enabled"
					>
						{{ schedule.enabled ? 'Активен' : 'Отключён' }}
					</button>
				</div>
			</div>
			<p class="rp-note">Настройки прототипа. Автоматическая отправка будет доступна после подключения сервера.</p>
		</BaseIsland>
		<BaseModal v-model="reportOpen" :title="selected?.name ?? 'Создать отчёт'">
			<form :id="formId" class="rp-form" @submit.prevent="generate">
				<BaseSelect v-model="reportType" label="Тип отчёта" :options="types.map((item) => item.name)" />
				<BaseTextBox v-model="from" type="date" label="Начало периода" required />
				<BaseTextBox v-model="to" type="date" label="Конец периода" :min="from" required />
				<BaseSelect v-model="branch" label="Филиал" placeholder="Все филиалы" :options="branches" />
				<p class="rp-note">Будет сформирован CSV из локальных данных выбранного раздела.</p>
			</form>
			<template #footer>
				<BaseButton variant="secondary" @click="reportOpen = false">Отмена</BaseButton>
				<BaseButton type="submit" :form="formId" prepend-icon="mdi:download">Сформировать и скачать</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseIcon from '~/components/common/base/BaseIcon.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import { branches, subscribers } from '~/data/subscribers';
import { demoPayments } from '~/data/finances';
import { replacedMeters } from '~/data/meters';
import { demoFieldReadings, type FieldReading } from '~/data/fieldworks';
import { demoComplaints, type Complaint } from '~/data/complaints';
const types = [
	{
		name: 'Отчёт по заявкам',
		description: 'Статистика по всем заявкам за период',
		icon: 'mdi:file-document-outline',
		background: '#eff6ff',
		color: '#2455ff',
		kind: 'Заявки',
	},
	{
		name: 'Отчёт по оплатам',
		description: 'Оплаты, задолженности, начисления',
		icon: 'mdi:currency-usd',
		background: '#f0fdf4',
		color: '#00a63e',
		kind: 'Оплаты',
	},
	{
		name: 'Отчёт по отложенным задачам',
		description: 'Задачи, отложенные или приостановленные',
		icon: 'mdi:alert-circle-outline',
		background: '#faf5ff',
		color: '#9333ea',
		kind: 'Задачи',
	},
	{
		name: 'Отчёт по SLA',
		description: 'Выполнение сроков обслуживания',
		icon: 'mdi:clock-outline',
		background: '#fff7ed',
		color: '#ff6a00',
		kind: 'SLA',
	},
	{
		name: 'Отчёт по эффективности',
		description: 'KPI сотрудников и подразделений',
		icon: 'mdi:trending-up',
		background: '#eef2ff',
		color: '#6366f1',
		kind: 'KPI',
	},
	{
		name: 'Отчёт по замене БСГ',
		description: 'Статистика массовых замен счётчиков',
		icon: 'mdi:clipboard-text-outline',
		background: '#f0fdfa',
		color: '#0d9488',
		kind: 'БСГ',
	},
	{
		name: 'Отчёт по переданным показаниям',
		description: 'Показания счётчиков, переданные абонентами',
		icon: 'mdi:gauge',
		background: '#f0f9ff',
		color: '#0284c7',
		kind: 'Показания',
	},
	{
		name: 'Отчёт по жалобам',
		description: 'Обращения и жалобы абонентов за период',
		icon: 'mdi:message-alert-outline',
		background: '#fff1f2',
		color: '#e11d48',
		kind: 'Жалобы',
	},
];
useHead({ title: 'Отчёты — ERP-Единое окно' });
const applications = useApplications();
const meters = useState('demo-replaced-meters', () => replacedMeters.map((item) => ({ ...item })));
const readings = useState<FieldReading[]>('demo-field-readings', () => demoFieldReadings.map((item) => ({ ...item })));
const complaints = useState<Complaint[]>('demo-complaints', () => demoComplaints.map((item) => ({ ...item })));
const formId = useId();
const reportOpen = ref(false);
const selected = ref<(typeof types)[number]>();
const reportType = ref(types[0]!.name);
const from = ref('2026-04-01');
const to = ref('2026-05-31');
const branch = ref('');
const dateFrom = ref('');
const dateTo = ref('');
type Report = { id: number; name: string; type: string; date: string; size: string; author: string; rows?: Record<string, unknown>[] };
const reports = useState<Report[]>('demo-reports', () => [
	{ id: 1, name: 'Отчёт по заявкам за март 2026', type: 'Заявки', date: '2026-04-01', size: '2,4 МБ', author: 'Иванов С.А.' },
	{ id: 2, name: 'Отчёт по QR оплатам', type: 'Оплаты', date: '2026-03-31', size: '5,1 МБ', author: 'Петров А.М.' },
	{ id: 3, name: 'SLA отчёт — апрель 2026', type: 'SLA', date: '2026-04-23', size: '1,8 МБ', author: 'Система' },
	{ id: 4, name: 'Отчёт по абонентам — Чуйская область', type: 'Абоненты', date: '2026-04-20', size: '3,2 МБ', author: 'Сидоров П.К.' },
]);
const filtered = computed(() =>
	reports.value.filter((item) => (!dateFrom.value || item.date >= dateFrom.value) && (!dateTo.value || item.date <= dateTo.value))
);
const columns = [
	{ key: 'name', label: 'Название отчёта' },
	{ key: 'type', label: 'Тип' },
	{ key: 'date', label: 'Дата создания' },
	{ key: 'size', label: 'Размер' },
	{ key: 'author', label: 'Автор' },
	{ key: 'actions', label: '' },
];
const schedules = ref([
	{ name: 'Ежемесячный отчёт по заявкам', description: 'Отправляется 1-го числа каждого месяца', enabled: true },
	{ name: 'Еженедельный отчёт по просрочкам', description: 'Отправляется каждый понедельник', enabled: true },
	{ name: 'Ежедневный отчёт', description: 'Отправляется каждый день в 08:00', enabled: true },
]);
const exportRows = useDemoExport();
function openReport(item: (typeof types)[number]) {
	selected.value = item;
	reportType.value = item.name;
	reportOpen.value = true;
}
function downloadReport(report: Report) {
	exportRows(
		report.name,
		report.rows ?? [
			{
				Название: report.name,
				Тип: report.type,
				Дата: report.date,
				Автор: report.author,
				Примечание: 'Демонстрационная запись отчёта',
			},
		]
	);
}
function generate() {
	const kind = types.find((item) => item.name === reportType.value)?.kind ?? 'Заявки';
	let rows: Record<string, unknown>[];
	if (kind === 'Оплаты')
		rows = demoPayments.filter((item) => {
			const date = item.date.slice(0, 10).split('.').reverse().join('-');
			return (
				date >= from.value &&
				date <= to.value &&
				(!branch.value || subscribers.find((sub) => sub.id === item.account)?.branch === branch.value)
			);
		});
	else if (['Заявки', 'SLA', 'Задачи', 'KPI'].includes(kind))
		rows = applications.value.filter(
			(item) =>
				item.date >= from.value &&
				item.date <= to.value &&
				(!branch.value || subscribers.find((sub) => sub.id === item.subscriberId)?.branch === branch.value)
		);
	else if (kind === 'БСГ')
		rows = meters.value.filter(
			(item) => item.date >= from.value && item.date <= to.value && (!branch.value || item.branch === branch.value)
		);
	else if (kind === 'Жалобы')
		rows = complaints.value.filter(
			(item) => item.date >= from.value && item.date <= to.value && (!branch.value || item.branch === branch.value)
		);
	else
		rows = readings.value
			.filter((item) => item.current !== null && (!branch.value || branch.value === 'Бишкекгаз'))
			.map((item) => ({
				Лицевой_счёт: item.id,
				ФИО: item.name,
				Маршрут: item.route,
				Предыдущее_показание: item.previous,
				Текущее_показание: item.current,
				Расход: item.current! - item.previous,
			}));

	if (!rows.length) rows = [{ Примечание: 'За выбранный период данных нет', Период: `${from.value} — ${to.value}` }];
	const report = {
		id: Date.now(),
		name: `${reportType.value} · ${from.value} — ${to.value}`,
		type: kind,
		date: new Date().toISOString().slice(0, 10),
		size: 'CSV',
		author: 'Иванов И.И.',
		rows,
	};
	reports.value.unshift(report);
	downloadReport(report);
	reportOpen.value = false;
}
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.rp-types {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
			gap: 1rem;
			.rp-type {
				display: flex;
				flex-direction: column;
				gap: 1rem;
				padding: 1.25rem;
				border: 1px solid #e2e8f0;
				border-radius: 0.75rem;
				.rp-info {
					display: flex;
					align-items: start;
					gap: 1rem;
					flex: 1;
					.rp-text {
						.rp-name {
							margin: 0;
							font-size: 0.95rem;
							font-weight: 500;
						}
						.rp-description {
							margin: 0.5rem 0 0;
							font-size: 0.8rem;
							color: #64748b;
							line-height: 1.5;
						}
					}
				}
				.base-button {
					font-size: 0.875rem;
				}
			}
		}
		.rp-schedules {
			display: flex;
			flex-direction: column;
			gap: 0.75rem;
			.rp-schedule {
				display: flex;
				align-items: center;
				gap: 0.75rem;
				padding: 1rem;
				border: 1px solid #e2e8f0;
				border-radius: 0.5rem;
				.rp-schedule-info {
					flex: 1;
					.rp-schedule-name {
						font-size: 0.9rem;
					}
					.rp-schedule-description {
						color: #94a3b8;
						font-size: 0.8rem;
						margin: 0.25rem 0 0;
					}
				}
				.rp-toggle {
					border: 0;
					cursor: pointer;
				}
			}
		}
		.rp-note {
			color: #94a3b8;
			font-size: 0.8rem;
		}
	}
}
.rp-form {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	.rp-note {
		color: #94a3b8;
		font-size: 0.8rem;
	}
}
</style>
