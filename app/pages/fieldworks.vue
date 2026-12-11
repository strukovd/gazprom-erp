<template>
	<WorkspacePage>
		<PageHeading title="Полевые работы" description="Управление задачами и сбор показаний приборов учёта" />
		<BaseTabs
			v-model="tab"
			:items="[
				{ key: 'tasks', value: 'Задачи на сегодня' },
				{ key: 'readings', value: 'Отправка показаний', icon: 'mdi:gauge', badge: pendingCount },
			]"
		/>
		<div class="fw-breadcrumbs">
			<NuxtLink class="wp-link" to="/fieldworks">Участки</NuxtLink>
			<template v-if="area">
				<span>/</span>
				<NuxtLink class="wp-link" :to="{ path: '/fieldworks', query: { area: area.id } }">{{ area.name }}</NuxtLink>
			</template>
			<template v-if="selectedRoute">
				<span>/</span>
				<NuxtLink class="wp-link" :to="{ path: '/fieldworks', query: { area: selectedRoute.area, route: selectedRoute.id } }">
					Маршрут {{ selectedRoute.id }}
				</NuxtLink>
			</template>
			<template v-if="subscriber">
				<span>/</span>
				{{ subscriber.name }}
			</template>
		</div>
		<template v-if="tab === 'tasks'">
			<BaseIsland v-for="item in fieldRoutes" :key="item.id" :title="`Маршрут ${item.id}`" prepend-icon="mdi:routes">
				<div class="wp-toolbar">
					<DetailFields
						:fields="[
							{ label: 'Исполнитель', value: item.name },
							{ label: 'Участок', value: fieldAreas.find((area) => area.id === item.area)?.name },
							{
								label: 'Собрано',
								value: `${readings.filter((row) => row.route === item.id && row.current !== null).length} / ${item.count}`,
							},
						]"
					/>
					<BaseButton
						@click="
							tab = 'readings';
							navigateTo({ path: '/fieldworks', query: { area: item.area, route: item.id } });
						"
					>
						Открыть маршрут
					</BaseButton>
				</div>
			</BaseIsland>
		</template>
		<template v-else-if="subscriber">
			<PageHeading :title="subscriber.name" :description="`Л/с ${subscriber.id} · ${subscriber.street}, д. ${subscriber.house}`">
				<span class="status" :class="subscriber.current === null ? 'orange' : 'green'">
					{{ subscriber.current === null ? 'Не принято' : 'Принято' }}
				</span>
				<BaseButton
					variant="light"
					@click="navigateTo({ path: '/fieldworks', query: { area: selectedRoute?.area, route: selectedRoute?.id } })"
				>
					Назад к реестру
				</BaseButton>
			</PageHeading>
			<div class="wp-grid">
				<BaseIsland title="Данные счётчика" prepend-icon="mdi:gauge">
					<DetailFields
						:fields="[
							{ label: 'Номер счётчика', value: subscriber.meter },
							{ label: 'Модель', value: subscriber.model },
							{ label: '№ пломбы', value: subscriber.seal },
							{ label: 'Знак', value: '5' },
						]"
					/>
				</BaseIsland>
				<BaseIsland title="Финансы" prepend-icon="mdi:credit-card-outline">
					<DetailFields
						:fields="[
							{ label: 'Последняя оплата', value: subscriber.lastPayment },
							{ label: 'Сальдо — Газ', value: `${subscriber.gas.toLocaleString('ru-RU')} сом` },
							{ label: 'Сальдо — Пеня', value: `${subscriber.penalty.toLocaleString('ru-RU')} сом` },
							{ label: 'Предыдущее показание', value: `${subscriber.previous} м³` },
						]"
					/>
				</BaseIsland>
			</div>
			<BaseIsland title="Ввод текущего показания" prepend-icon="mdi:gauge">
				<form class="fw-reading-form" @submit.prevent="acceptReading(subscriber)">
					<p class="fw-previous">
						Предыдущее показание
						<strong>{{ subscriber.previous }} м³</strong>
					</p>
					<BaseTextBox
						v-model="readingValue"
						type="number"
						label="Текущее показание, м³"
						:placeholder="`Введите значение > ${subscriber.previous}`"
						:min="subscriber.previous + 1"
						step="1"
						required
					/>
					<p v-if="readingValue > subscriber.previous" class="fw-consumption">
						Расход: {{ readingValue - subscriber.previous }} м³
					</p>
					<BaseButton
						type="submit"
						color="#00a63e"
						prepend-icon="mdi:check-circle-outline"
						:disabled="!Number.isFinite(readingValue) || readingValue <= subscriber.previous"
					>
						Принять показание
					</BaseButton>
					<p v-if="notice" class="wp-message success" role="status">{{ notice }}</p>
				</form>
			</BaseIsland>
		</template>
		<template v-else-if="selectedRoute || registry">
			<BaseIsland v-if="selectedRoute" :title="`Маршрут ${selectedRoute.id}`" prepend-icon="mdi:routes">
				<DetailFields
					:fields="[
						{ label: 'Дата', value: '25.05.2026' },
						{ label: 'Исполнитель', value: selectedRoute.name },
						{ label: 'Абонентов', value: selectedRoute.count },
					]"
				/>
			</BaseIsland>
			<StatCards :items="routeStatistics" />
			<BaseIsland>
				<div class="wp-toolbar">
					<BaseTextBox
						v-model="search"
						placeholder="Поиск по абоненту, л/с, адресу, модели, № счётчика..."
						prepend-icon="mdi:magnify"
						aria-label="Поиск по маршруту"
					/>
					<BaseSelect v-model="street" placeholder="Все улицы" :options="fieldStreets" aria-label="Улица" />
				</div>
				<div class="fw-tabs">
					<BaseTabs
						v-model="filter"
						:items="[
							{ key: 'all', value: 'Все', badge: scopeRows.length },
							{ key: 'accepted', value: 'Собрано', badge: scopeRows.filter((item) => item.current !== null).length },
							{ key: 'pending', value: 'Не собрано', badge: scopeRows.filter((item) => item.current === null).length },
						]"
					/>
				</div>
			</BaseIsland>
			<template v-if="registry">
				<MobileReadingCards
					:rows="filtered"
					@save="
						(id, value) => {
							const row = readings.find((item) => item.id === id);
							if (row) row.current = value;
						}
					"
				/>
				<BaseIsland v-for="row in filtered" :key="row.id" class="fw-accordion">
					<details>
						<summary class="fw-summary">
							<div class="fw-person">
								<span class="fw-account">{{ row.id }}</span>
								{{ row.name }}
								<div class="fw-address">{{ row.street }}, д. {{ row.house }}</div>
							</div>
							<span class="status" :class="row.current === null ? 'yellow' : 'green'">
								{{ row.current === null ? 'Не приняты' : 'Показания газа приняты' }}
							</span>
						</summary>
						<div class="fw-expanded">
							<DetailFields
								:fields="[
									{ label: 'Телефон', value: row.phone },
									{ label: 'Модель оборудования', value: row.model },
									{ label: 'Номер счётчика', value: row.meter },
									{ label: 'Последнее показание', value: `${row.previous} м³` },
									{ label: 'Сальдо — Газ', value: `${row.gas.toLocaleString('ru-RU')} сом` },
									{ label: 'Сальдо — Пеня', value: `${row.penalty.toLocaleString('ru-RU')} сом` },
								]"
							/>
							<BaseButton variant="light" @click="openReading(row)">
								{{ row.current === null ? 'Внести показание' : `Изменить: ${row.current} м³` }}
							</BaseButton>
						</div>
					</details>
				</BaseIsland>
			</template>
			<template v-else>
				<BaseIsland v-for="name in visibleStreets" :key="name" :title="name" prepend-icon="mdi:map-marker-outline">
					<BaseTable :columns="readingColumns" :rows="filtered.filter((item) => item.street === name)">
						<template #[`cell.id`]="{ row }">
							<NuxtLink
								class="wp-link"
								:to="{
									path: '/fieldworks',
									query: { area: selectedRoute?.area, route: selectedRoute?.id, subscriber: row.id },
								}"
							>
								{{ row.id }}
							</NuxtLink>
						</template>
						<template #[`cell.current`]="{ row }">
							<BaseButton :variant="row.current === null ? 'light' : 'outlined'" @click="openReading(row)">
								{{ row.current === null ? 'Внести' : `${row.current} м³` }}
							</BaseButton>
						</template>
						<template #[`cell.usage`]="{ row }">
							<span :class="row.current === null ? '' : 'status green'">
								{{ row.current === null ? '—' : `${row.current - row.previous} м³` }}
							</span>
						</template>
					</BaseTable>
				</BaseIsland>
			</template>
			<p v-if="!filtered.length" class="wp-message">По заданным фильтрам абоненты не найдены.</p>
		</template>
		<template v-else-if="area">
			<BaseIsland :title="area.name" prepend-icon="mdi:layers-outline">
				<DetailFields
					:fields="[
						{ label: 'Район', value: area.district },
						{ label: 'Маршрутов', value: area.routes.length },
					]"
				/>
			</BaseIsland>
			<div class="wp-grid">
				<BaseIsland
					v-for="item in fieldRoutes.filter((item) => item.area === area?.id)"
					:key="item.id"
					:title="item.id"
					prepend-icon="mdi:routes"
				>
					<div class="fw-route-info">
						<p>{{ item.name }}</p>
						<p class="fw-muted">{{ item.count }} абонентов · {{ fieldStreets.length }} улицы</p>
						<p v-for="name in fieldStreets" :key="name" class="fw-street">{{ name }}</p>
						<progress
							class="fw-progress"
							:value="readings.filter((row) => row.route === item.id && row.current !== null).length"
							:max="item.count"
							aria-label="Прогресс маршрута"
						/>
						<BaseButton @click="navigateTo({ path: '/fieldworks', query: { area: area.id, route: item.id } })">
							Открыть маршрут
						</BaseButton>
					</div>
				</BaseIsland>
			</div>
		</template>
		<template v-else>
			<StatCards :items="areaStatistics" />
			<div class="wp-grid">
				<BaseIsland v-for="item in fieldAreas" :key="item.id" :title="item.name" prepend-icon="mdi:layers-outline">
					<div class="fw-area">
						<p class="fw-muted">{{ item.district }}</p>
						<div class="fw-staff">
							<p v-for="person in fieldRoutes.filter((route) => route.area === item.id)" :key="person.id">
								{{ person.name }}
							</p>
						</div>
						<div class="fw-progress-label">
							Общий прогресс: {{ readings.filter((row) => item.routes.includes(row.route) && row.current !== null).length }} /
							{{ readings.filter((row) => item.routes.includes(row.route)).length }}
						</div>
						<progress
							class="fw-progress"
							:value="readings.filter((row) => item.routes.includes(row.route) && row.current !== null).length"
							:max="readings.filter((row) => item.routes.includes(row.route)).length"
							aria-label="Прогресс участка"
						/>
						<div class="fw-route-badges">
							<span v-for="id in item.routes" :key="id" class="status blue">{{ id }}</span>
						</div>
						<BaseButton prepend-icon="mdi:routes" @click="navigateTo({ path: '/fieldworks', query: { area: item.id } })">
							Маршруты участка
						</BaseButton>
					</div>
				</BaseIsland>
			</div>
			<div class="wp-toolbar">
				<BaseButton variant="outlined" @click="navigateTo({ path: '/fieldworks', query: { view: 'registry' } })">
					Реестр всех показаний
				</BaseButton>
			</div>
		</template>
		<BaseModal v-model="quickOpen" :title="`Показания: ${quickRow?.name ?? ''}`">
			<form
				v-if="quickRow"
				:id="formId"
				class="fw-quick"
				@submit.prevent="
					acceptReading(quickRow);
					quickOpen = false;
				"
			>
				<p>
					Предыдущее показание:
					<strong>{{ quickRow.previous }} м³</strong>
				</p>
				<BaseTextBox
					v-model="readingValue"
					type="number"
					label="Текущее показание, м³"
					:min="quickRow.previous + 1"
					step="1"
					required
				/>
				<p v-if="readingValue > quickRow.previous">Расход: {{ readingValue - quickRow.previous }} м³</p>
			</form>
			<template #footer>
				<BaseButton variant="secondary" @click="quickOpen = false">Отмена</BaseButton>
				<BaseButton
					type="submit"
					:form="formId"
					:disabled="!quickRow || !Number.isFinite(readingValue) || readingValue <= quickRow.previous"
				>
					Принять показание
				</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import MobileReadingCards from '~/components/fieldworks/MobileReadingCards.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseTabs from '~/components/common/base/BaseTabs.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import { fieldAreas, fieldRoutes, fieldStreets, demoFieldReadings, type FieldReading } from '~/data/fieldworks';
useHead({ title: 'Полевые работы — ERP-Единое окно' });
const route = useRoute();
const tab = ref<string | number>('readings');
const readings = useState<FieldReading[]>('demo-field-readings', () => demoFieldReadings.map((item) => ({ ...item })));
const selectedRoute = computed(() => fieldRoutes.find((item) => item.id === route.query.route));
const area = computed(() => fieldAreas.find((item) => item.id === (selectedRoute.value?.area ?? route.query.area)));
const subscriber = computed(() =>
	readings.value.find((item) => item.id === route.query.subscriber && item.route === selectedRoute.value?.id)
);
const registry = computed(() => route.query.view === 'registry');
const pendingCount = computed(() => readings.value.filter((item) => item.current === null).length);
const areaStatistics = computed(() => [
	{ label: 'Участков', value: fieldAreas.length, color: 'purple' },
	{ label: 'Маршрутов', value: fieldRoutes.length, color: 'blue' },
	{ label: 'Собрано', value: readings.value.length - pendingCount.value, color: 'green' },
	{ label: 'Не собрано', value: pendingCount.value, color: 'orange' },
]);
const scopeRows = computed(() => readings.value.filter((item) => !selectedRoute.value || item.route === selectedRoute.value.id));
const routeStatistics = computed(() => [
	{ label: 'Абонентов', value: scopeRows.value.length },
	{ label: 'Собрано', value: scopeRows.value.filter((item) => item.current !== null).length, color: 'green' },
	{
		label: 'Расход газа',
		value: `${scopeRows.value.reduce((sum, item) => sum + (item.current === null ? 0 : item.current - item.previous), 0)} м³`,
		color: 'blue',
	},
	{ label: 'Не собрано', value: scopeRows.value.filter((item) => item.current === null).length, color: 'orange' },
]);
const search = ref('');
const street = ref('');
const filter = ref<string | number>('all');
const filtered = computed(() =>
	scopeRows.value.filter(
		(item) =>
			`${item.name} ${item.id} ${item.street} ${item.model} ${item.meter}`.toLowerCase().includes(search.value.toLowerCase()) &&
			(!street.value || item.street === street.value) &&
			(filter.value === 'all' || (filter.value === 'accepted' ? item.current !== null : item.current === null))
	)
);
const visibleStreets = computed(() => fieldStreets.filter((name) => filtered.value.some((item) => item.street === name)));
const readingColumns = [
	{ key: 'id', label: 'Лицевой счёт' },
	{ key: 'house', label: 'Дом' },
	{ key: 'meter', label: 'Номер счётчика' },
	{ key: 'model', label: 'Модель' },
	{ key: 'seal', label: '№ пломбы' },
	{ key: 'previous', label: 'Пред. пок.' },
	{ key: 'current', label: 'Показания' },
	{ key: 'usage', label: 'Расход' },
	{ key: 'name', label: 'ФИО' },
	{ key: 'lastPayment', label: 'Последняя оплата' },
	{ key: 'gas', label: 'Деб. Газ' },
	{ key: 'penalty', label: 'Деб. Пеня' },
];
const readingValue = ref(0);
const notice = ref('');
const quickRow = ref<FieldReading>();
const quickOpen = ref(false);
const formId = useId();
watch(
	subscriber,
	(value) => {
		readingValue.value = value?.current ?? 0;
		notice.value = '';
	},
	{ immediate: true }
);
watch(
	() => route.query.route,
	() => {
		search.value = '';
		street.value = '';
		filter.value = 'all';
	}
);
function openReading(row: FieldReading) {
	quickRow.value = row;
	readingValue.value = row.current ?? 0;
	quickOpen.value = true;
}
function acceptReading(row: FieldReading) {
	if (!Number.isFinite(readingValue.value) || readingValue.value <= row.previous) return;
	row.current = readingValue.value;
	notice.value = `Показание ${readingValue.value} м³ принято локально`;
}
</script>
<style lang="scss">
.workspace-page {
	.fw-breadcrumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.875rem;
		color: #64748b;
	}
	.fw-tabs {
		margin-top: 1rem;
	}
	.fw-progress {
		width: 100%;
		height: 0.65rem;
		accent-color: #3283ff;
		margin: 0.75rem 0 1.5rem;
	}
	.fw-muted {
		color: #94a3b8;
		font-size: 0.85rem;
	}
	.wp-grid {
		.base-island {
			.fw-area {
				.fw-staff {
					background: #f8fafc;
					border-radius: 0.5rem;
					padding: 0.75rem;
					margin-block: 1.5rem;
					font-size: 0.8rem;
				}
				.fw-progress-label {
					color: #64748b;
					font-size: 0.8rem;
				}
				.fw-route-badges {
					display: flex;
					gap: 0.5rem;
					margin-bottom: 1.5rem;
				}
				.base-button {
					width: 100%;
				}
			}
			.fw-route-info {
				font-size: 0.9rem;
				.fw-street {
					color: #94a3b8;
					font-size: 0.8rem;
				}
				.base-button {
					width: 100%;
				}
			}
		}
	}
	.base-island {
		.fw-reading-form {
			display: flex;
			flex-direction: column;
			gap: 1rem;
			max-width: 48rem;
			margin: auto;
			.fw-previous {
				display: flex;
				justify-content: space-between;
				gap: 1rem;
				padding: 1rem;
				border-radius: 0.5rem;
				background: #f8fafc;
				color: #64748b;
			}
			.fw-consumption {
				color: #00a63e;
				margin: 0;
			}
		}
	}
	.fw-accordion {
		@media (max-width: 48rem) {
			display: none;
		}
		padding: 1rem 1.5rem;
		.fw-summary {
			display: flex;
			align-items: center;
			flex-wrap: wrap;
			justify-content: space-between;
			gap: 1rem;
			cursor: pointer;
			.fw-person {
				font-size: 0.9rem;
				.fw-account {
					color: #2455ff;
					margin-right: 0.5rem;
				}
				.fw-address {
					color: #94a3b8;
					font-size: 0.75rem;
					margin-top: 0.4rem;
				}
			}
		}
		.fw-expanded {
			display: flex;
			flex-direction: column;
			gap: 1.5rem;
			padding-top: 1.5rem;
			margin-top: 1rem;
			border-top: 1px solid #f1f5f9;
		}
	}
}
.fw-quick {
	display: flex;
	flex-direction: column;
	gap: 1rem;
}
</style>
