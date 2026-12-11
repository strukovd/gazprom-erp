<template>
	<div class="stat-cards">
		<BaseIsland v-for="item in items" :key="item.label" class="sc-card" :class="item.color">
			<div class="sc-label">{{ item.label }}</div>
			<div class="sc-value">{{ item.value }}</div>
			<div v-if="item.note" class="sc-note">{{ item.note }}</div>
		</BaseIsland>
	</div>
</template>
<script lang="ts" setup>
import BaseIsland from './base/BaseIsland.vue';
defineProps<{ items: { label: string; value: number | string; note?: string; color?: string }[] }>();
</script>
<style lang="scss">
.stat-cards {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
	gap: 1rem;
	.sc-card {
		padding: 1.25rem;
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
		&.orange {
			background: #fff7ed;
			color: #f65a00;
		}
		&.red {
			background: #fff1f2;
			color: #e11d48;
		}
		.sc-label {
			font-size: 0.875rem;
		}
		.sc-value {
			font-size: 1.75rem;
			margin-top: 0.4rem;
			font-weight: 600;
		}
		.sc-note {
			font-size: 0.8rem;
			margin-top: 0.5rem;
			opacity: 0.8;
		}
	}
}
</style>
