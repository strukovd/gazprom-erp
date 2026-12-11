<template>
	<WorkspacePage>
		<PageHeading title="Массовая замена БСГ" description="Планирование и контроль замены бытовых счётчиков газа">
			<BaseButton variant="outlined" prepend-icon="mdi:upload" @click="planOpen = true">Загрузить план</BaseButton>
		</PageHeading>
		<p v-if="planName" class="wp-message" role="status">
			План «{{ planName }}» прикреплён локально. Обработка файла будет доступна после подключения сервера.
		</p>
		<div class="mr-plans">
			<BaseIsland v-for="plan in replacementPlans" :key="plan.branch" class="mr-plan" :style="{ borderColor: plan.color + '40' }">
				<div class="mr-heading">
					<h2 class="mr-name">{{ plan.branch }}</h2>
					<span class="mr-percent">{{ Math.round((plan.replaced / plan.planned) * 100) }}%</span>
				</div>
				<progress
					class="mr-progress"
					:value="plan.replaced"
					:max="plan.planned"
					:style="{ accentColor: plan.color }"
					:aria-label="`Заменено БСГ: ${plan.branch}`"
				/>
				<div class="mr-metrics">
					<div class="mr-metric blue">
						<div class="mr-label">Планируется</div>
						<div class="mr-value">{{ plan.planned }}</div>
					</div>
					<div class="mr-metric green">
						<div class="mr-label">Заменено</div>
						<div class="mr-value">{{ plan.replaced }}</div>
					</div>
					<div class="mr-metric purple">
						<div class="mr-label">В работе</div>
						<div class="mr-value">{{ plan.working }}</div>
					</div>
					<div class="mr-metric yellow">
						<div class="mr-label">Ожидает</div>
						<div class="mr-value">{{ plan.waiting }}</div>
					</div>
				</div>
			</BaseIsland>
		</div>
		<BaseIsland title="Список абонентов с заменённым БСГ">
			<div class="wp-toolbar">
				<BaseTextBox
					v-model="search"
					placeholder="Поиск по ЛС, ФИО, адресу..."
					prepend-icon="mdi:magnify"
					aria-label="Поиск заменённого БСГ"
				/>
				<BaseSelect v-model="branch" placeholder="Все филиалы" :options="branches" aria-label="Филиал" />
				<BaseSelect
					v-model="sent"
					placeholder="Все акты"
					:options="[
						{ value: 'sent', label: 'Отправлен' },
						{ value: 'pending', label: 'Не отправлен' },
					]"
					aria-label="Статус акта"
				/>
			</div>
			<BaseTable
				v-model:page="page"
				:columns="columns"
				:rows="filtered.slice((page - 1) * 10, page * 10)"
				pageable
				:total="filtered.length"
			>
				<template #[`cell.id`]="{ row }">
					<button
						type="button"
						class="mr-account"
						@click="
							selected = row;
							actOpen = true;
						"
					>
						{{ row.id }}
					</button>
				</template>
				<template #[`cell.date`]="{ row }">{{ new Date(row.date).toLocaleDateString('ru-RU') }}</template>
				<template #[`cell.sent`]="{ row }">
					<button
						type="button"
						class="mr-act status"
						:class="row.sent ? 'green' : 'red'"
						@click="
							selected = row;
							actOpen = true;
						"
					>
						<BaseIcon name="mdi:message-outline" />
						{{ row.sent ? 'Отправлен' : 'Не отправлен' }}
					</button>
				</template>
			</BaseTable>
		</BaseIsland>
		<BaseModal v-model="planOpen" title="Загрузить план замены БСГ">
			<label class="mr-file">
				Выберите файл плана
				<input
					type="file"
					accept=".csv,.xlsx,.xls"
					@change="selectedPlan = ($event.target as HTMLInputElement).files?.[0]?.name ?? ''"
				>
			</label>
			<template #footer>
				<BaseButton variant="secondary" @click="planOpen = false">Отмена</BaseButton>
				<BaseButton
					:disabled="!selectedPlan"
					@click="
						planName = selectedPlan;
						planOpen = false;
					"
				>
					Прикрепить план
				</BaseButton>
			</template>
		</BaseModal>
		<BaseModal v-model="actOpen" :title="selected?.name ?? 'Акт замены БСГ'">
			<template v-if="selected">
				<DetailFields
					:fields="[
						{ label: 'Лицевой счёт', value: selected.id },
						{ label: 'Адрес', value: selected.address },
						{ label: 'Демонтированный БСГ', value: 'ВК-G4 · № 87-006511' },
						{ label: 'Установленный БСГ', value: 'СГБМ-4 · № 88-006512' },
						{ label: 'Дата замены', value: new Date(selected.date).toLocaleDateString('ru-RU') },
						{ label: 'Статус акта', value: selected.sent ? 'Отправлен' : 'Не отправлен' },
					]"
				/>
				<p class="mr-note">Фотографии и сканы акта в экспорт не включены.</p>
			</template>
			<template #footer>
				<BaseButton
					variant="outlined"
					prepend-icon="mdi:download"
					@click="selected && exportRows(`Акт-${selected.id}`, [selected])"
				>
					Скачать данные акта
				</BaseButton>
				<BaseButton v-if="selected && !selected.sent" @click="selected.sent = true">Отметить отправленным</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseIcon from '~/components/common/base/BaseIcon.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import { branches } from '~/data/subscribers';
import { replacementPlans, replacedMeters } from '~/data/meters';
useHead({ title: 'Массовая замена БСГ — ERP-Единое окно' });
const meters = useState('demo-replaced-meters', () => replacedMeters.map((item) => ({ ...item })));
const search = ref('');
const branch = ref('');
const sent = ref('');
const page = ref(1);
const filtered = computed(() =>
	meters.value.filter(
		(row) =>
			`${row.id} ${row.name} ${row.address}`.toLowerCase().includes(search.value.toLowerCase()) &&
			(!branch.value || row.branch === branch.value) &&
			(!sent.value || row.sent === (sent.value === 'sent'))
	)
);
watch([search, branch, sent], () => (page.value = 1));
const columns = [
	{ key: 'id', label: 'Лиц. счёт' },
	{ key: 'name', label: 'ФИО' },
	{ key: 'address', label: 'Адрес' },
	{ key: 'branch', label: 'Филиал' },
	{ key: 'date', label: 'Дата замены' },
	{ key: 'sent', label: 'Акт (WhatsApp)' },
];
const planOpen = ref(false);
const planName = ref('');
const selectedPlan = ref('');
const selected = ref<(typeof replacedMeters)[number]>();
const actOpen = ref(false);
const exportRows = useDemoExport();
</script>
<style lang="scss">
.workspace-page {
	.mr-plans {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 1rem;
		.mr-plan {
			.mr-heading {
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: 1rem;
				.mr-name {
					margin: 0;
					font-size: 1rem;
				}
				.mr-percent {
					color: #94a3b8;
					font-size: 0.8rem;
				}
			}
			.mr-progress {
				width: 100%;
				height: 0.5rem;
				margin: 1rem 0;
			}
			.mr-metrics {
				display: grid;
				grid-template-columns: 1fr 1fr;
				gap: 0.5rem;
				.mr-metric {
					padding: 0.75rem;
					border-radius: 0.5rem;
					&.blue {
						background: #eff6ff;
						color: #2455ff;
					}
					&.green {
						background: #f0fdf4;
						color: #00a63e;
					}
					&.purple {
						background: #faf5ff;
						color: #9333ea;
					}
					&.yellow {
						background: #fffbeb;
						color: #b45309;
					}
					.mr-label {
						text-transform: uppercase;
						font-size: 0.65rem;
					}
					.mr-value {
						font-size: 1.25rem;
						font-weight: 600;
						margin-top: 0.3rem;
					}
				}
			}
		}
	}
	.base-island {
		.mr-account {
			padding: 0;
			border: 0;
			background: none;
			color: #2455ff;
			cursor: pointer;
			font: inherit;
		}
		.mr-act {
			border: 0;
			cursor: pointer;
		}
	}
}
.mr-file {
	display: flex;
	flex-direction: column;
	gap: 1rem;
}
.mr-note {
	color: #94a3b8;
	font-size: 0.8rem;
	margin-top: 1.5rem;
}
</style>
