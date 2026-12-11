<template>
	<section class="section-page">
		<h1 class="sp-title">{{ title }}</h1>
		<p class="sp-description">Раздел пока в разработке.</p>
		<NuxtLink v-if="route.path === '/contact-center'" class="sp-link" to="/contact-center/complaints">Отработка жалоб →</NuxtLink>
	</section>
</template>

<script lang="ts" setup>
import { useNavigation } from '~/composables/useNavigation';

definePageMeta({
	validate: route => useNavigation().links.some(link => link.link === route.path),
});

const route = useRoute();
const { links } = useNavigation();
const section = computed(() => links.find(link => link.link === route.path));
const title = computed(() => section.value?.title);
useHead(() => ({ title: `${title.value} — ERP-Единое окно` }));
</script>

<style lang="scss">
.section-page {
	.sp-title {
		margin: 0;
		font-size: 1.75rem;
		font-weight: 600;
	}

	.sp-link { display: inline-block; margin-top: 1.5rem; color: #2455ff; text-decoration: none; &:hover { text-decoration: underline; } }

	.sp-description {
		margin: .75rem 0 0;
		color: #64748b;
	}
}
</style>
