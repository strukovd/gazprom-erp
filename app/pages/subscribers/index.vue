<template>
	<WorkspacePage>
		<PageHeading title="Реестр абонентов" description="База данных абонентов Газпром Кыргызстан">
			<BaseTextBox
				v-model="search"
				prepend-icon="mdi:magnify"
				placeholder="Поиск по ФИО, лицевому счёту или адресу"
				aria-label="Поиск абонента"
			/>
			<BaseButton prepend-icon="mdi:download" @click="exportRows('Абоненты', filtered)">Экспорт</BaseButton>
		</PageHeading>
		<StatCards :items="statistics" />
		<BaseIsland>
			<BaseTable
				v-model:page="page"
				label="Абоненты"
				:columns="columns"
				:rows="filtered.slice((page - 1) * 15, page * 15)"
				pageable
				:limit="15"
				:total="filtered.length"
			>
				<template #[`cell.name`]="{ row }">
					<NuxtLink class="wp-link" :to="`/subscribers/${row.id}`">{{ row.name }}</NuxtLink>
				</template>
				<template #[`cell.id`]="{ row }">
					<NuxtLink class="wp-link" :to="`/subscribers/${row.id}`">{{ row.id }}</NuxtLink>
				</template>
				<template #[`cell.branch`]="{ row }">
					<BaseIcon name="mdi:office-building-outline" />
					{{ row.branch }}
				</template>
				<template #[`cell.actions`]="{ row }">
					<BaseButton
						variant="light"
						prepend-icon="mdi:eye-outline"
						:aria-label="`Открыть ${row.name}`"
						@click="navigateTo(`/subscribers/${row.id}`)"
					/>
				</template>
			</BaseTable>
		</BaseIsland>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseIcon from '~/components/common/base/BaseIcon.vue';
import { subscribers } from '~/data/subscribers';
useHead({ title: 'Реестр абонентов — ERP-Единое окно' });
const route = useRoute();
const search = ref(String(route.query.search ?? ''));
const page = ref(1);
const filtered = computed(() =>
	subscribers.filter((row) => `${row.name} ${row.id} ${row.address} ${row.phone}`.toLowerCase().includes(search.value.toLowerCase()))
);
watch(search, () => (page.value = 1));
watch(
	() => route.query.search,
	(value) => (search.value = String(value ?? ''))
);
const exportRows = useDemoExport();
const statistics = [
	{ label: 'Всего абонентов', value: '455 296' },
	{ label: 'Бишкекгаз', value: '283 166', color: 'blue' },
	{ label: 'Чуйгаз', value: '47 700', color: 'green' },
	{ label: 'Ошгаз', value: '98 533', color: 'purple' },
	{ label: 'Жалалабатгаз', value: '25 897', color: 'orange' },
];
const columns = [
	{ key: 'number', label: '№' },
	{ key: 'name', label: 'ФИО абонента' },
	{ key: 'id', label: 'Лицевой счёт' },
	{ key: 'address', label: 'Адрес абонента', cellClass: 'si-address' },
	{ key: 'phone', label: 'Телефон' },
	{ key: 'branch', label: 'Филиал' },
	{ key: 'actions', label: '' },
];
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.base-table-wrapper {
			.bt-content {
				.base-table {
					.bt-tbody {
						.bt-row {
							.si-address {
								min-width: 15rem;
								max-width: 28rem;
								white-space: normal;
								line-height: 1.5;
							}
						}
					}
				}
			}
		}
	}
}
</style>
