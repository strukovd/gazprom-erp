<template>
	<section class="workspace-page"><slot /></section>
</template>
<style lang="scss">
.workspace-page {
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
	min-width: 0;
	.wp-toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem;
		.base-text-box {
			flex: 1;
			min-width: min(100%, 15rem);
		}
		.base-select {
			flex: 1;
			min-width: min(100%, 10rem);
		}
	}
	.wp-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 1rem;
	}
	.wp-columns {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(17rem, 1fr);
		align-items: start;
		gap: 1.5rem;
		.wp-stack {
			display: flex;
			flex-direction: column;
			gap: 1.5rem;
			min-width: 0;
		}
	}
	.wp-message {
		margin: 0;
		padding: 1rem;
		border-radius: 0.625rem;
		background: #eff6ff;
		color: #2455ff;
		font-size: 0.875rem;
		&.success {
			background: #dcfce7;
			color: #166534;
		}
		&.warning {
			background: #fff7ed;
			color: #c2410c;
		}
	}
	.wp-link {
		color: #2455ff;
		text-decoration: none;
		&:hover {
			text-decoration: underline;
		}
	}
	@media (max-width: 65rem) {
		.wp-columns {
			grid-template-columns: minmax(0, 1fr);
		}
	}
}
@media print {
	.sidebar,
	.app-header,
	.ph-actions,
	.bm-footer {
		display: none !important;
	}
	.default-layout {
		height: auto !important;
	}
	.dl-content {
		overflow: visible !important;
	}
}
</style>
