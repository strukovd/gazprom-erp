<template>
	<BaseModal v-model="open" title="Создание новой заявки">
		<form :id="formId" class="application-create" @submit.prevent="createApplication">
			<div class="ac-section project">
				<BaseTextBox v-model="form.project" label="Наименование проекта" placeholder="Название проекта" required />
			</div>
			<BaseTabs
				v-model="mode"
				:items="[
					{ key: 'new', value: 'Новый абонент' },
					{ key: 'existing', value: 'Существующий абонент' },
				]"
			/>
			<div class="ac-section subscriber">
				<h3 class="ac-title">Данные абонента</h3>
				<BaseSelect
					v-if="mode === 'existing'"
					v-model="subscriberId"
					label="Абонент"
					placeholder="Выберите абонента"
					:options="subscribers.map((item) => ({ value: item.id, label: `${item.name} · ${item.id}` }))"
					required
				/>
				<div v-else class="ac-fields">
					<BaseTextBox v-model="form.lastName" label="Фамилия *" required />
					<BaseTextBox v-model="form.firstName" label="Имя *" required />
					<BaseTextBox v-model="form.patronymic" label="Отчество" />
				</div>
				<div class="ac-fields">
					<BaseTextBox v-model="form.phone" label="Контактный номер в WhatsApp *" type="tel" required />
					<BaseTextBox v-model="form.extraPhone" label="Дополнительный номер" type="tel" />
				</div>
			</div>
			<div v-if="mode === 'new'" class="ac-section passport">
				<h3 class="ac-title">Паспортные данные</h3>
				<div class="ac-fields">
					<BaseTextBox v-model="form.birthDate" label="Дата рождения *" type="date" required />
					<BaseTextBox v-model="form.passportSeries" label="Серия паспорта *" required />
					<BaseTextBox v-model="form.passportNumber" label="Номер паспорта *" required />
					<BaseTextBox v-model="form.inn" label="ИНН *" required />
					<BaseTextBox v-model="form.authority" label="Орган, выдавший документ *" required />
					<BaseTextBox v-model="form.issueDate" label="Дата выдачи *" type="date" required />
				</div>
			</div>
			<div class="ac-section object">
				<h3 class="ac-title">Данные об объекте газификации</h3>
				<div class="ac-fields">
					<BaseTextBox v-model="form.region" label="Регион *" required />
					<BaseTextBox v-model="form.district" label="Район *" required />
					<BaseTextBox v-model="form.city" label="Город *" required />
					<BaseTextBox v-model="form.street" label="Населённый пункт / улица *" required />
					<BaseTextBox v-model="form.house" label="Номер дома *" required />
					<BaseTextBox v-model="form.apartment" label="Номер квартиры" />
					<BaseSelect
						v-model="form.property"
						label="Тип жилья *"
						:options="['Частный дом', 'Квартира', 'Коммерческий объект']"
						required
					/>
					<BaseTextBox v-model="form.cadastre" label="Кадастр потребления газа *" required />
				</div>
				<BaseTextBox
					v-model="form.equipment"
					label="Планируемое газоиспользующее оборудование"
					placeholder="Плита, котёл и т. д."
				/>
			</div>
			<div class="ac-section organization">
				<h3 class="ac-title">Организационные данные</h3>
				<div class="ac-fields">
					<BaseSelect v-model="form.branch" label="Организация" :options="branches" />
					<BaseSelect v-model="form.service" label="Вид услуги" :options="serviceTypes" />
					<BaseSelect
						v-model="form.assignee"
						label="Ответственный"
						:options="['Не назначен', 'Иванов И.', 'Петров П.', 'Сидоров С.']"
					/>
				</div>
			</div>
			<p class="ac-note">Поля со знаком * обязательны. Заявка сохраняется в текущей сессии прототипа.</p>
		</form>
		<template #footer>
			<BaseButton variant="secondary" @click="open = false">Отменить</BaseButton>
			<BaseButton type="submit" :form="formId" prepend-icon="mdi:content-save-outline">Создать заявку</BaseButton>
		</template>
	</BaseModal>
</template>
<script lang="ts" setup>
import BaseModal from '~/components/common/base/BaseModal.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseTabs from '~/components/common/base/BaseTabs.vue';
import { subscribers, branches } from '~/data/subscribers';
import { serviceTypes } from '~/data/applications';
const props = defineProps<{ initialSubscriber?: string }>();
const open = defineModel<boolean>({ default: false });
const emit = defineEmits<{ created: [id: string] }>();
const formId = useId();
const mode = ref<string | number>(props.initialSubscriber ? 'existing' : 'new');
const subscriberId = ref(props.initialSubscriber ?? '');
const form = reactive({
	project: '',
	lastName: '',
	firstName: '',
	patronymic: '',
	phone: '',
	extraPhone: '',
	birthDate: '',
	passportSeries: '',
	passportNumber: '',
	inn: '',
	authority: '',
	issueDate: '',
	region: '',
	district: '',
	city: '',
	street: '',
	house: '',
	apartment: '',
	property: 'Частный дом',
	cadastre: '',
	equipment: '',
	branch: branches[0]!,
	service: serviceTypes[0]!,
	assignee: 'Не назначен',
});
const applications = useApplications();
watch(
	subscriberId,
	(id) => {
		const subscriber = subscribers.find((item) => item.id === id);
		if (subscriber) {
			form.phone = subscriber.phone;
			form.branch = subscriber.branch;
		}
	},
	{ immediate: true }
);
function createApplication() {
	const subscriber = mode.value === 'existing' ? subscribers.find((item) => item.id === subscriberId.value) : undefined;
	if (mode.value === 'existing' && !subscriber) return;
	const id = `REQ-${Math.max(2345, ...applications.value.map((item) => Number(item.id.split('-')[1]) || 0)) + 1}`;
	applications.value.unshift({
		id,
		service: form.service,
		subscriber: subscriber?.name ?? `${form.lastName} ${form.firstName} ${form.patronymic}`.trim(),
		subscriberId: subscriber?.id ?? '',
		address: `${form.city}, ${form.street} ${form.house}`,
		status: 'new',
		assignee: form.assignee,
		date: new Date().toISOString().slice(0, 10),
		sla: '5 дней',
		audience: subscriber?.business ? 'business' : 'residents',
		details: { ...form },
	});
	open.value = false;
	emit('created', id);
}
</script>
<style lang="scss">
.application-create {
	display: flex;
	flex-direction: column;
	gap: 1.25rem;
	.ac-section {
		padding: 1.25rem;
		border: 1px solid #e2e8f0;
		border-radius: 0.75rem;
		&.project {
			background: #fff7ed;
		}
		&.subscriber {
			background: #eff6ff;
		}
		&.passport {
			background: #faf5ff;
		}
		&.object {
			background: #f0fdf4;
		}
		&.organization {
			background: #eef2ff;
		}
		.ac-title {
			font-size: 1rem;
			margin: 0 0 1rem;
			font-weight: 600;
		}
		.ac-fields {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
			gap: 1rem;
			margin-block: 0.75rem;
		}
	}
	.ac-note {
		font-size: 0.8rem;
		color: #94a3b8;
		margin: 0;
	}
}
</style>
