<template>
	<div class="mobile-readings">
		<BaseIsland v-for="row in rows" :key="row.id" class="mc-card" :class="{ accepted: row.current !== null }">
			<div class="mc-heading">
				<div class="mc-person">
					<div class="mc-meta">
						<span class="mc-account">{{ row.id }}</span>
						<span class="status" :class="row.current === null ? 'yellow' : 'green'">
							{{ row.current === null ? 'Не принято' : 'Принято' }}
						</span>
					</div>
					<h2 class="mc-name">{{ row.name }}</h2>
					<p class="mc-address">{{ row.street }}, д. {{ row.house }}</p>
				</div>
				<BaseButton
					variant="light"
					prepend-icon="mdi:clipboard-text-outline"
					:aria-label="`Данные счётчика: ${row.name}`"
					@click="
						selected = row;
						detailOpen = true;
					"
				/>
			</div>
			<div class="mc-values">
				<div class="mc-previous">
					<span class="mc-caption">Пред. показание</span>
					<strong class="mc-number">{{ row.previous }} м³</strong>
				</div>
				<div v-if="row.current !== null" class="mc-usage">
					<span class="mc-caption">Расход</span>
					<strong class="mc-number">{{ row.current - row.previous }} м³</strong>
				</div>
			</div>
			<form class="mc-form" @submit.prevent="save(row)">
				<BaseTextBox
					:model-value="drafts[row.id] ?? row.current ?? ''"
					type="number"
					label="Текущее показание (м³)"
					:placeholder="`Введите показание > ${row.previous}`"
					:min="row.previous + 1"
					step="1"
					required
					@update:model-value="(value) => (drafts[row.id] = value)"
				/>
				<BaseButton
					v-if="drafts[row.id] !== undefined && Number(drafts[row.id]) !== row.current"
					type="submit"
					color="#00a63e"
					:disabled="!Number.isFinite(Number(drafts[row.id])) || Number(drafts[row.id]) <= row.previous"
				>
					Принять показание
				</BaseButton>
			</form>
		</BaseIsland>
		<BaseModal v-model="detailOpen" class="mc-sheet" :title="selected?.name ?? 'Данные счётчика'">
			<div v-if="selected" class="mc-detail">
				<DetailFields
					:fields="[
						{ label: 'Телефон', value: selected.phone },
						{ label: 'Адрес', value: `${selected.street}, д. ${selected.house}` },
					]"
				/>
				<BaseIsland title="Данные счётчика">
					<DetailFields
						:fields="[
							{ label: 'Номер счётчика', value: selected.meter },
							{ label: 'Модель', value: selected.model },
							{ label: '№ пломбы', value: selected.seal },
							{ label: 'Последняя оплата', value: selected.lastPayment },
						]"
					/>
				</BaseIsland>
				<StatCards
					:items="[
						{ label: 'Предыдущее', value: `${selected.previous} м³`, color: 'blue' },
						{ label: 'Текущее', value: selected.current === null ? '—' : `${selected.current} м³`, color: 'green' },
						{ label: 'Сальдо — Газ', value: `${selected.gas.toLocaleString('ru-RU')} сом`, color: 'orange' },
						{ label: 'Сальдо — Пеня', value: `${selected.penalty.toLocaleString('ru-RU')} сом`, color: 'red' },
					]"
				/>
			</div>
		</BaseModal>
	</div>
</template>
<script lang="ts" setup>
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import StatCards from '~/components/common/StatCards.vue';
import type { FieldReading } from '~/data/fieldworks';
defineProps<{ rows: FieldReading[] }>();
const emit = defineEmits<{ save: [id: string, value: number] }>();
const drafts = reactive<Record<string, string | number | undefined>>({});
const selected = ref<FieldReading>();
const detailOpen = ref(false);
function save(row: FieldReading) {
	const value = Number(drafts[row.id]);
	if (!Number.isFinite(value) || value <= row.previous) return;
	emit('save', row.id, value);
	drafts[row.id] = undefined;
}
</script>
<style lang="scss">
.mobile-readings {
	display: none;
	@media (max-width: 48rem) {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.mc-card {
		padding: 1rem;
		border-top: 0.25rem solid #facc15;
		&.accepted {
			border-top-color: #00c950;
		}
		.mc-heading {
			display: flex;
			align-items: start;
			gap: 0.5rem;
			.mc-person {
				flex: 1;
				min-width: 0;
				.mc-meta {
					display: flex;
					flex-wrap: wrap;
					align-items: center;
					gap: 0.35rem;
					.mc-account {
						font-size: 0.7rem;
						color: #2455ff;
					}
					.status {
						font-size: 0.65rem;
					}
				}
				.mc-name {
					font-size: 0.9rem;
					text-transform: uppercase;
					line-height: 1.4;
					margin: 0.5rem 0;
				}
				.mc-address {
					font-size: 0.75rem;
					color: #94a3b8;
					margin: 0;
				}
			}
			.base-button {
				flex-shrink: 0;
				font-size: 0.7rem;
				padding: 0.5em;
			}
		}
		.mc-values {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 6rem), 1fr));
			gap: 0.5rem;
			margin-top: 1rem;
			.mc-previous,
			.mc-usage {
				padding: 0.75rem;
				border-radius: 0.5rem;
				background: #f8fafc;
				.mc-caption {
					display: block;
					font-size: 0.65rem;
					color: #94a3b8;
				}
				.mc-number {
					display: block;
					margin-top: 0.35rem;
					font-size: 0.9rem;
				}
			}
			.mc-usage {
				background: #eff6ff;
				color: #2455ff;
			}
		}
		.mc-form {
			display: flex;
			flex-direction: column;
			gap: 0.75rem;
			margin-top: 1rem;
			.base-text-box {
				.tb-label {
					.text-box-wrapper {
						.text-box-area {
							font-size: 1.2rem;
							background: #eff6ff;
							border-color: #93c5fd;
						}
					}
				}
			}
		}
	}
}
.base-modal.mc-sheet {
	@media (max-width: 48rem) {
		width: 100%;
		max-height: 90dvh;
		margin: auto 0 0;
		border-radius: 1.25rem 1.25rem 0 0;
	}
	.mc-detail {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		.stat-cards {
			grid-template-columns: 1fr 1fr;
			.sc-card {
				padding: 0.75rem;
				.sc-value {
					font-size: 1.2rem;
				}
			}
		}
	}
}
</style>
