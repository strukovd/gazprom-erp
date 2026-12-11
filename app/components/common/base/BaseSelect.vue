<template>
	<label class="base-select">
		<span v-if="label" class="bs-label">{{ label }}</span>
		<select v-model="model" class="bs-control" v-bind="$attrs">
			<option v-if="placeholder" value="">{{ placeholder }}</option>
			<option
				v-for="option in options"
				:key="typeof option === 'string' ? option : option.value"
				:value="typeof option === 'string' ? option : option.value"
			>
				{{ typeof option === 'string' ? option : option.label }}
			</option>
		</select>
	</label>
</template>
<script lang="ts" setup>
defineOptions({ inheritAttrs: false });
defineProps<{ label?: string; placeholder?: string; options: (string | { value: string; label: string })[] }>();
const model = defineModel<string>({ default: '' });
</script>
<style lang="scss">
.base-select {
	display: flex;
	flex-direction: column;
	gap: 0.625rem;
	min-width: 0;
	.bs-label {
		color: #475569;
		font-size: 0.875rem;
	}
	.bs-control {
		width: 100%;
		min-height: 3.125em;
		padding: 0.75em;
		border: 1px solid #cbd5e1;
		border-radius: 0.625rem;
		background: #fff;
		color: #334155;
		font: inherit;
		&:focus-visible {
			outline: 2px solid #2455ff;
			outline-offset: 2px;
		}
	}
}
</style>
