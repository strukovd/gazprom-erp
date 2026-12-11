<template>
	<header class="page-heading">
		<div class="ph-heading">
			<NuxtLink v-if="back" class="ph-back" :to="back" aria-label="Назад"><BaseIcon name="mdi:arrow-left" size="1.4em" /></NuxtLink>
			<div class="ph-text">
				<h1 class="ph-title">{{ title }}</h1>
				<p v-if="description" class="ph-description">{{ description }}</p>
			</div>
		</div>
		<div v-if="$slots.default" class="ph-actions"><slot /></div>
	</header>
</template>
<script lang="ts" setup>
import BaseIcon from './base/BaseIcon.vue';
defineProps<{ title: string; description?: string; back?: string }>();
</script>
<style lang="scss">
.page-heading {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 1.5rem;
	.ph-heading {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-width: 0;
		.ph-back {
			display: inline-flex;
			color: #475569;
			padding: 0.5rem;
			border-radius: 0.5rem;
			&:hover {
				background: #e0e7ff;
			}
		}
		.ph-text {
			.ph-title {
				margin: 0;
				font-size: clamp(1.4rem, 2vw, 2rem);
				color: #111827;
				font-weight: 600;
			}
			.ph-description {
				margin: 0.5rem 0 0;
				color: #64748b;
				line-height: 1.5;
			}
		}
	}
	.ph-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}
}
</style>
