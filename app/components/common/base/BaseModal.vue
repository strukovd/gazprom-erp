<template>
	<Teleport to="body">
		<dialog v-bind="$attrs" ref="dialog" class="base-modal" :aria-labelledby="titleId" @cancel.prevent="model = false" @click="onBackdrop">
			<header class="bm-header">
				<h2 :id="titleId" class="bm-title">{{ title }}</h2>
				<BaseButton variant="light" prepend-icon="mdi:close" aria-label="Закрыть" @click="model = false" />
			</header>
			<div class="bm-content"><slot /></div>
			<footer v-if="$slots.footer" class="bm-footer"><slot name="footer" /></footer>
		</dialog>
	</Teleport>
</template>
<script lang="ts" setup>
import BaseButton from './BaseButton.vue';
defineOptions({ inheritAttrs: false });
defineProps<{ title: string }>();
const model = defineModel<boolean>({ default: false });
const dialog = ref<HTMLDialogElement>();
const titleId = useId();
watch(
	[model, dialog],
	() => {
		if (!dialog.value) return;
		if (model.value && !dialog.value.open) dialog.value.showModal();
		else if (!model.value && dialog.value.open) dialog.value.close();
	},
	{ flush: 'post' }
);
function onBackdrop(event: MouseEvent) {
	if (event.target !== dialog.value || !dialog.value) return;
	const bounds = dialog.value.getBoundingClientRect();
	if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)
		model.value = false;
}
onBeforeUnmount(() => dialog.value?.close());
</script>
<style lang="scss">
.base-modal {
	width: min(54rem, calc(100vw - 2rem));
	max-height: calc(100dvh - 2rem);
	padding: 0;
	border: 0;
	border-radius: 1rem;
	color: #172b4d;
	background: #fff;
	box-shadow: 0 1.5rem 5rem #0f172a40;
	&::backdrop {
		background: #0f172a80;
	}
	.bm-header {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 1.25rem 1.5rem;
		background: linear-gradient(110deg, #2156ff, #153de9);
		color: #fff;
		.bm-title {
			margin: 0;
			font-size: 1.25rem;
		}
	}
	.bm-content {
		padding: 1.5rem;
	}
	.bm-footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 0.75rem;
		padding: 1rem 1.5rem;
		border-top: 1px solid #e2e8f0;
	}
}
</style>
