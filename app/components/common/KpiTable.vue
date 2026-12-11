<template>
	<BaseTable :columns="columns" :rows="rows">
		<template #[`cell.name`]="{ row }">
			<button v-if="drilldown" class="kt-name" type="button" @click="emit('select', row.name)">{{ row.name }}</button>
			<template v-else>{{ row.name }}</template>
		</template>
		<template #[`cell.working`]="{ row }">
			<span class="status blue">{{ row.working }}</span>
		</template>
		<template #[`cell.overdue`]="{ row }">
			<span class="status" :class="row.overdue ? 'red' : 'grey'">{{ row.overdue || '—' }}</span>
		</template>
		<template #[`cell.completed`]="{ row }">
			<span class="status green">{{ row.completed }}</span>
		</template>
		<template #[`cell.progress`]="{ row }">
			<div class="kt-progress">
				<div class="kt-track">
					<div
						class="kt-completed"
						:style="{ width: `${(row.completed / Math.max(1, row.working + row.overdue + row.completed)) * 100}%` }"
					/>
					<div
						class="kt-overdue"
						:style="{ width: `${(row.overdue / Math.max(1, row.working + row.overdue + row.completed)) * 100}%` }"
					/>
				</div>
				<span>{{ Math.round((row.completed / Math.max(1, row.working + row.overdue + row.completed)) * 100) }}%</span>
			</div>
		</template>
	</BaseTable>
</template>
<script lang="ts" setup>
import BaseTable from './base/BaseTable.vue';
defineProps<{ rows: { name: string; working: number; overdue: number; completed: number }[]; drilldown?: boolean }>();
const emit = defineEmits<{ select: [name: string] }>();
const columns = [
	{ key: 'name', label: 'Бизнес-процесс / сотрудник' },
	{ key: 'working', label: 'В работе' },
	{ key: 'overdue', label: 'Просрочено' },
	{ key: 'completed', label: 'Исполнено' },
	{ key: 'progress', label: 'Прогресс' },
];
</script>
<style lang="scss">
.base-table-wrapper {
	.bt-content {
		.base-table {
			.bt-tbody {
				.bt-row {
					.bt-cell {
						.kt-name {
							color: #334155;
							font: inherit;
							border: 0;
							background: none;
							padding: 0;
							text-align: left;
							cursor: pointer;
							&:hover {
								color: #2455ff;
							}
						}
						.kt-progress {
							display: flex;
							align-items: center;
							gap: 0.75rem;
							font-size: 0.75rem;
							color: #94a3b8;
							.kt-track {
								display: flex;
								width: 9rem;
								height: 0.4rem;
								background: #f1f5f9;
								border-radius: 1rem;
								overflow: hidden;
								.kt-completed {
									background: #00c950;
								}
								.kt-overdue {
									background: #fb7185;
								}
							}
						}
					}
				}
			}
		}
	}
}
</style>
