<template>
	<WorkspacePage>
		<PageHeading title="KPI и Просрочки" description="Оперативный контроль исполнения задач и соблюдения регламентных сроков">
			<BaseSelect v-model="period" aria-label="Период" :options="['Сегодня', 'Неделя', 'Месяц', 'Период']" />
			<BaseButton variant="outlined" prepend-icon="mdi:download" @click="exportRows('KPI', exportData)">Экспорт</BaseButton>
		</PageHeading>
		<div v-if="period === 'Период'" class="wp-toolbar">
			<BaseTextBox v-model="from" type="date" label="Начало периода" />
			<BaseTextBox v-model="to" type="date" label="Конец периода" :min="from" />
		</div>
		<BaseTabs
			v-model="level"
			:items="[
				{ key: 'company', value: 'Уровень 3 — Руководство Общества', icon: 'mdi:shield-outline', color: '#5935e8' },
				{ key: 'branch', value: 'Уровень 2 — Директор филиала', icon: 'mdi:office-building-outline' },
				{ key: 'department', value: 'Уровень 1 — Начальник отдела / ГЭС', icon: 'mdi:account-group-outline', color: '#0d9488' },
			]"
		/>
		<div v-if="level === 'department'" class="wp-toolbar">
			<BaseSelect v-model="branch" label="Филиал" :options="branches" />
			<BaseSelect
				v-if="level === 'department'"
				v-model="department"
				label="Подразделение"
				:options="['ГЭС-1', 'ГЭС-2', 'МРБ', 'Отдел СМР']"
			/>
		</div>
		<p class="wp-message warning">
			<BaseIcon name="mdi:alert-outline" />
			Обнаружено
			<strong>{{ summary.overdue }}</strong>
			просроченных задач. Требуется вмешательство.
		</p>
		<StatCards :items="statistics" />
		<BaseIsland v-if="level === 'company'" title="Сводный дашборд по Обществу — все бизнес-процессы" prepend-icon="mdi:shield-outline">
			<KpiTable :rows="currentRows" drilldown @select="level = 'branch'" />
		</BaseIsland>
		<template v-else-if="level === 'branch'">
			<BaseIsland v-for="item in branches" :key="item" :title="item" prepend-icon="mdi:office-building-outline">
				<KpiTable
					:rows="rowsForBranch(item)"
					drilldown
					@select="
						branch = item;
						level = 'department';
					"
				/>
			</BaseIsland>
		</template>
		<template v-else>
			<BaseIsland :title="`Бизнес-процессы подразделения — ${branch} / ${department}`"><KpiTable :rows="currentRows" /></BaseIsland>
			<BaseIsland title="Исполнители"><KpiTable :rows="employees" /></BaseIsland>
		</template>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import KpiTable from '~/components/common/KpiTable.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTabs from '~/components/common/base/BaseTabs.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseIcon from '~/components/common/base/BaseIcon.vue';
import { branches } from '~/data/subscribers';
import { serviceTypes } from '~/data/applications';
useHead({ title: 'KPI и Просрочки — ERP-Единое окно' });
const level = ref<string | number>('company');
const period = ref('Сегодня');
const branch = ref(branches[0]!);
const department = ref('ГЭС-1');
const from = ref('2026-05-01');
const to = ref('2026-05-31');
const counts = [
	[20, 14, 8],
	[16, 9, 6],
	[4, 1, 17],
	[0, 0, 27],
	[2, 0, 29],
	[10, 6, 23],
	[20, 13, 12],
	[18, 12, 6],
	[6, 2, 14],
	[0, 0, 25],
	[0, 0, 29],
	[8, 3, 25],
	[18, 12, 15],
];
// Локальные срезы показателей для демонстрации переключения периода и уровня.
const factor = computed(() =>
	period.value === 'Неделя'
		? 2
		: period.value === 'Месяц'
			? 4
			: period.value === 'Период'
				? Math.max(1, Math.min(12, (Date.parse(to.value) - Date.parse(from.value)) / 86400000 / 7 || 1))
				: 1
);
const companyRows = computed(() =>
	serviceTypes.map((name, index) => ({
		name,
		working: Math.round(counts[index]![0]! * factor.value),
		overdue: Math.round(counts[index]![1]! * factor.value),
		completed: Math.round(counts[index]![2]! * factor.value),
	}))
);
function rowsForBranch(name: string) {
	const share = [0.4, 0.25, 0.2, 0.15][branches.indexOf(name)] ?? 0.25;
	return companyRows.value.map((row) => ({
		name: row.name,
		working: Math.round(row.working * share),
		overdue: Math.round(row.overdue * share),
		completed: Math.round(row.completed * share),
	}));
}
const currentRows = computed(() =>
	level.value === 'company'
		? companyRows.value
		: rowsForBranch(branch.value).map((row) =>
				level.value === 'department'
					? {
							...row,
							working: Math.round(row.working / 2),
							overdue: Math.round(row.overdue / 2),
							completed: Math.round(row.completed / 2),
						}
					: row
			)
);
const summary = computed(() =>
	(level.value === 'branch' ? companyRows.value : currentRows.value).reduce(
		(sum, row) => ({
			working: sum.working + row.working,
			overdue: sum.overdue + row.overdue,
			completed: sum.completed + row.completed,
		}),
		{ working: 0, overdue: 0, completed: 0 }
	)
);
const statistics = computed(() => [
	{ label: 'Всего задач', value: summary.value.working + summary.value.overdue + summary.value.completed },
	{ label: 'В работе', value: summary.value.working, color: 'blue' },
	{ label: 'Просрочено', value: summary.value.overdue, color: 'red' },
	{ label: 'Исполнено', value: summary.value.completed, color: 'green' },
]);
const employees = computed(() =>
	['Петров А.М.', 'Иванов С.А.', 'Сидоров П.К.', 'Курилов И.В.', 'Смирнов Д.В.'].map((name, index) => ({
		name,
		working: Math.round(summary.value.working / 5) + index,
		overdue: Math.round(summary.value.overdue / 5),
		completed: Math.round(summary.value.completed / 5) + index,
	}))
);
const exportData = computed(() =>
	level.value === 'branch' ? branches.flatMap((name) => rowsForBranch(name).map((row) => ({ branch: name, ...row }))) : currentRows.value
);
const exportRows = useDemoExport();
</script>
