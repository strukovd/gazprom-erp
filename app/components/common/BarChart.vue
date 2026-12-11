<template>
	<div class="bar-chart" :class="{ horizontal }" role="img" :aria-label="title">
		<div v-for="item in items" :key="item.label" class="bc-item">
			<div class="bc-bars">
				<div
					v-for="(value, index) in item.values"
					:key="index"
					class="bc-bar"
					:style="{ [horizontal ? 'width' : 'height']: `${(value / maximum) * 100}%`, background: colors[index % colors.length] }"
					:title="`${item.label}: ${value.toLocaleString('ru-RU')}`"
				>
					<span class="bc-value">{{ value.toLocaleString('ru-RU') }}</span>
				</div>
			</div>
			<div class="bc-label">{{ item.label }}</div>
		</div>
	</div>
</template>
<script lang="ts" setup>
const props = withDefaults(
	defineProps<{ title: string; items: { label: string; values: number[] }[]; colors?: string[]; horizontal?: boolean }>(),
	{ colors: () => ['#ff6a00', '#3283ff'] }
);
const maximum = computed(() => Math.max(1, ...props.items.flatMap((item) => item.values)));
</script>
<style lang="scss">
.bar-chart {
	display: flex;
	gap: 1rem;
	min-height: 16rem;
	padding-top: 1rem;
	.bc-item {
		display: flex;
		flex: 1;
		min-width: 0;
		flex-direction: column;
		gap: 0.75rem;
		.bc-bars {
			display: flex;
			align-items: end;
			justify-content: center;
			gap: 0.4rem;
			height: 15rem;
			border-bottom: 1px solid #e2e8f0;
			.bc-bar {
				min-height: 0.25rem;
				width: min(45%, 3rem);
				border-radius: 0.3rem 0.3rem 0 0;
				position: relative;
				.bc-value {
					position: absolute;
					width: max-content;
					top: -0.9rem;
					left: 50%;
					transform: translateX(-50%);
					font-size: 0.6rem;
					color: #64748b;
				}
			}
		}
		.bc-label {
			text-align: center;
			font-size: 0.8rem;
			color: #64748b;
		}
	}
	&.horizontal {
		flex-direction: column;
		min-height: 0;
		gap: 0.75rem;
		.bc-item {
			flex-direction: row-reverse;
			align-items: center;
			.bc-bars {
				flex: 1;
				height: 1rem;
				border: 0;
				justify-content: start;
				align-items: stretch;
				background: #f1f5f9;
				border-radius: 0.25rem;
				.bc-bar {
					height: 100%;
					border-radius: 0.25rem;
					.bc-value {
						display: none;
					}
				}
			}
			.bc-label {
				width: 12rem;
				text-align: right;
				font-size: 0.75rem;
			}
		}
	}
}
</style>
