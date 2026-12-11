<template>
	<WorkspacePage>
		<PageHeading title="Реестр заявок" description="Управление всеми заявками и обращениями">
			<BaseButton variant="outlined" prepend-icon="mdi:checkbox-marked-outline" @click="bulkOpen = true">
				Массовые действия
			</BaseButton>
			<BaseButton variant="outlined" prepend-icon="mdi:download" @click="exportRows('Заявки', filtered)">Экспорт</BaseButton>
		</PageHeading>
		<StatCards :items="statistics" />
		<BaseIsland>
			<div class="wp-toolbar">
				<BaseTextBox
					v-model="search"
					placeholder="Поиск по номеру заявки, абоненту, адресу..."
					prepend-icon="mdi:magnify"
					aria-label="Поиск заявки"
				/>
				<BaseButton variant="outlined" prepend-icon="mdi:filter-outline" :aria-expanded="advanced" @click="advanced = !advanced">
					Расширенные фильтры
				</BaseButton>
			</div>
			<div class="ar-filters">
				<BaseSelect
					v-model="status"
					label="Статус"
					placeholder="Все статусы"
					:options="Object.entries(applicationStatuses).map(([value, item]) => ({ value, label: item.label }))"
				/>
				<BaseSelect v-model="service" label="Тип услуги" placeholder="Все услуги" :options="serviceTypes" />
				<BaseSelect
					v-model="assignee"
					label="Ответственный"
					placeholder="Все ответственные"
					:options="['Иванов И.', 'Петров П.', 'Сидоров С.', 'Не назначен']"
				/>
				<template v-if="advanced">
					<BaseTextBox v-model="from" label="Дата создания с" type="date" />
					<BaseTextBox v-model="to" label="Дата создания по" type="date" />
					<BaseSelect
						v-model="audience"
						label="Тип абонента"
						placeholder="Все абоненты"
						:options="[
							{ value: 'residents', label: 'Население' },
							{ value: 'business', label: 'Юридические лица' },
						]"
					/>
				</template>
			</div>
			<BaseButton
				v-if="search || status || service || assignee || from || to || audience"
				class="ar-reset"
				variant="light"
				@click="resetFilters"
			>
				Сбросить фильтры
			</BaseButton>
		</BaseIsland>
		<BaseIsland>
			<BaseTable
				v-model:page="page"
				label="Реестр заявок"
				:columns="columns"
				:rows="filtered.slice((page - 1) * 10, page * 10)"
				pageable
				:total="filtered.length"
			>
				<template #[`cell.id`]="{ row }">
					<NuxtLink class="wp-link" :to="`/applications/${row.id}`">{{ row.id }}</NuxtLink>
				</template>
				<template #[`cell.subscriber`]="{ row }">
					<NuxtLink v-if="row.subscriberId" class="wp-link" :to="`/subscribers/${row.subscriberId}`">
						{{ row.subscriber }}
					</NuxtLink>
					<template v-else>{{ row.subscriber }}</template>
				</template>
				<template #[`cell.status`]="{ row }">
					<span class="status" :class="applicationStatuses[row.status].color">{{ applicationStatuses[row.status].label }}</span>
				</template>
				<template #[`cell.date`]="{ row }">{{ new Date(row.date).toLocaleDateString('ru-RU') }}</template>
			</BaseTable>
		</BaseIsland>
		<ApplicationCreate
			v-model="createOpen"
			:initial-subscriber="String(route.query.subscriber ?? '')"
			@created="(id) => navigateTo(`/applications/${id}`)"
		/>
		<BaseModal v-model="bulkOpen" title="Массовое назначение ответственного">
			<p>Назначить ответственного для всех заявок текущего фильтра: {{ filtered.length }}.</p>
			<BaseSelect v-model="bulkAssignee" label="Ответственный" :options="['Иванов И.', 'Петров П.', 'Сидоров С.']" />
			<template #footer>
				<BaseButton variant="secondary" @click="bulkOpen = false">Отмена</BaseButton>
				<BaseButton
					:disabled="!filtered.length"
					@click="
						filtered.forEach((item) => (item.assignee = bulkAssignee));
						bulkOpen = false;
					"
				>
					Назначить
				</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import ApplicationCreate from '~/components/applications/ApplicationCreate.vue';
import { applicationStatuses, serviceTypes } from '~/data/applications';
useHead({ title: 'Реестр заявок — ERP-Единое окно' });
const route = useRoute();
const applications = useApplications();
const search = ref(String(route.query.search ?? ''));
const status = ref('');
const assignee = ref('');
const from = ref('');
const to = ref('');
const audience = ref(String(route.query.audience ?? ''));
const serviceKeys: Record<string, string> = {
	gasification: serviceTypes[0]!,
	reinstallation: serviceTypes[1]!,
	'drawing-restoration': serviceTypes[2]!,
	'gas-connection': serviceTypes[3]!,
};
const service = ref(serviceKeys[String(route.query.service)] ?? '');
const advanced = ref(false);
const page = ref(1);
const bulkOpen = ref(false);
const bulkAssignee = ref('Иванов И.');
const createOpen = computed({
	get: () => route.query.create === 'true',
	set: (value) => {
		if (!value) {
			const query = { ...route.query };
			delete query.create;
			navigateTo({ path: route.path, query }, { replace: true });
		}
	},
});
onMounted(() => {
	if (typeof route.query.application === 'string') navigateTo(`/applications/${route.query.application}`);
});
const filtered = computed(() =>
	applications.value.filter(
		(row) =>
			`${row.id} ${row.subscriber} ${row.address}`.toLowerCase().includes(search.value.toLowerCase()) &&
			(!status.value || row.status === status.value) &&
			(!service.value || row.service === service.value) &&
			(!assignee.value || row.assignee === assignee.value) &&
			(!audience.value || row.audience === audience.value) &&
			(!from.value || row.date >= from.value) &&
			(!to.value || row.date <= to.value)
	)
);
watch([search, status, service, assignee, audience, from, to], () => (page.value = 1));
const statistics = computed(() => [
	{ label: 'Всего заявок', value: applications.value.length },
	...(['new', 'inProgress', 'completed', 'overdue'] as const).map((key) => ({
		label: { new: 'Новые', inProgress: 'В работе', completed: 'Завершено', overdue: 'Просрочено' }[key],
		color: applicationStatuses[key].color,
		value: applications.value.filter((item) => item.status === key).length,
	})),
]);
const columns = [
	{ key: 'id', label: '№ заявки' },
	{ key: 'service', label: 'Тип услуги' },
	{ key: 'subscriber', label: 'Абонент' },
	{ key: 'address', label: 'Адрес' },
	{ key: 'status', label: 'Статус' },
	{ key: 'assignee', label: 'Ответственный' },
	{ key: 'date', label: 'Дата создания' },
	{ key: 'sla', label: 'SLA / Срок' },
];
const exportRows = useDemoExport();
function resetFilters() {
	search.value = '';
	status.value = '';
	service.value = '';
	assignee.value = '';
	from.value = '';
	to.value = '';
	audience.value = '';
}
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.ar-filters {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
			gap: 1rem;
			margin-top: 1rem;
		}
		.ar-reset {
			margin-top: 1rem;
		}
	}
}
</style>
