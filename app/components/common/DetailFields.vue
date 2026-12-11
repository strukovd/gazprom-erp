<template>
	<dl class="detail-fields">
		<div v-for="field in fields" :key="field.label" class="df-field">
			<dt class="df-label">{{ field.label }}</dt>
			<dd class="df-value">{{ field.value || '—' }}</dd>
		</div>
	</dl>
</template>
<script lang="ts" setup>
defineProps<{ fields: { label: string; value: string | number | undefined }[] }>();
</script>
<style lang="scss">
.detail-fields {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
	gap: 1.5rem;
	margin: 0;
	.df-field {
		min-width: 0;
		.df-label {
			font-size: 0.8rem;
			color: #94a3b8;
			margin-bottom: 0.35rem;
		}
		.df-value {
			margin: 0;
			font-size: 0.9rem;
			line-height: 1.5;
			overflow-wrap: anywhere;
		}
	}
}
</style>
