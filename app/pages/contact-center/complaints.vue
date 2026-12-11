<template>
	<WorkspacePage>
		<PageHeading
			:title="admin ? 'Отработка жалоб — Администратор' : 'Отработка жалоб'"
			description="Управление обращениями и жалобами абонентов"
			back="/contact-center"
		>
			<BaseButton prepend-icon="mdi:message-outline" @click="createOpen = true">Создать жалобу</BaseButton>
		</PageHeading>
		<BaseTabs
			v-model="view"
			:items="[
				{ key: 'operator', value: 'Оператор' },
				{ key: 'admin', value: 'Администратор' },
			]"
		/>
		<StatCards :items="statistics" />
		<template v-if="admin">
			<BaseIsland title="Статистика по филиалам">
				<div class="cp-branches">
					<div v-for="branch in branches" :key="branch" class="cp-branch">
						<h3 class="cp-branch-name">{{ branch }}</h3>
						<div v-for="(itemStatus, key) in complaintStatuses" :key="key" class="cp-branch-stat">
							<span>{{ itemStatus.label }}</span>
							<span class="status" :class="itemStatus.color">
								{{ complaints.filter((item) => item.branch === branch && item.status === key).length }}
							</span>
						</div>
					</div>
				</div>
			</BaseIsland>
			<BaseIsland title="Распределение по темам">
				<BarChart title="Количество жалоб по темам" :items="topicCounts" :colors="['#3283ff']" horizontal />
			</BaseIsland>
		</template>
		<BaseIsland>
			<div class="wp-toolbar">
				<BaseTextBox
					v-model="search"
					placeholder="Поиск по абоненту, л/с, номеру телефона или номеру жалобы..."
					prepend-icon="mdi:magnify"
					aria-label="Поиск жалобы"
				/>
				<BaseSelect v-model="topic" placeholder="Все темы жалоб" :options="topics" aria-label="Тема жалобы" />
			</div>
			<div class="cp-tabs"><BaseTabs v-model="status" :items="statusTabs" /></div>
		</BaseIsland>
		<BaseIsland :title="`Реестр жалоб (${filtered.length})`">
			<BaseTable :columns="columns" :rows="filtered">
				<template #[`cell.id`]="{ row }">
					<button class="cp-number" type="button" @click="openComplaint(row)">#{{ row.id }}</button>
				</template>
				<template #[`cell.name`]="{ row }">
					<div class="cp-subscriber">
						<div class="cp-subscriber-name">{{ row.name }}</div>
						<div class="cp-account">Л/с {{ row.account }}</div>
						<div class="cp-phone">{{ row.phone }}</div>
					</div>
				</template>
				<template #[`cell.topic`]="{ row }">
					<div>{{ row.topic }}</div>
					<div class="cp-branch-label">{{ row.branch }}</div>
				</template>
				<template #[`cell.date`]="{ row }">{{ new Date(row.date).toLocaleDateString('ru-RU') }}</template>
				<template #[`cell.status`]="{ row }">
					<span class="status" :class="complaintStatuses[row.status].color">{{ complaintStatuses[row.status].label }}</span>
				</template>
				<template #[`cell.actions`]="{ row }">
					<BaseButton :variant="row.status === 'closed' ? 'light' : 'primary'" @click="openComplaint(row)">
						{{ row.status === 'closed' ? 'Просмотреть' : 'Отработать' }}
					</BaseButton>
				</template>
			</BaseTable>
		</BaseIsland>
		<BaseModal v-model="detailOpen" :title="`Жалоба #${selected?.id}`">
			<div v-if="selected" class="cp-detail">
				<DetailFields
					:fields="[
						{ label: 'Абонент', value: selected.name },
						{ label: 'Телефон', value: selected.phone },
						{ label: 'Адрес', value: selected.address },
						{ label: 'Ответственный', value: selected.assignee },
						{ label: 'Тема', value: selected.topic },
						{ label: 'Филиал', value: selected.branch },
					]"
				/>
				<p class="cp-description">{{ selected.description }}</p>
				<BaseTextBox
					v-model="answer"
					label="Ответ на жалобу"
					placeholder="Введите ответ абоненту..."
					:disabled="selected.status === 'closed'"
				/>
				<BaseSelect v-if="admin" v-model="selected.assignee" label="Ответственный" :options="assignees" />
				<p v-if="notice" class="cp-notice" role="status">{{ notice }}</p>
			</div>
			<template #footer>
				<BaseButton variant="secondary" @click="detailOpen = false">Отмена</BaseButton>
				<BaseButton v-if="selected?.status !== 'closed'" variant="outlined" :disabled="!answer.trim()" @click="saveAnswer">
					Сохранить ответ
				</BaseButton>
				<BaseButton v-if="selected?.status !== 'closed'" color="#00a63e" :disabled="!answer.trim()" @click="closeComplaint">
					Закрыть жалобу
				</BaseButton>
			</template>
		</BaseModal>
		<BaseModal v-model="createOpen" title="Создать жалобу">
			<form :id="formId" class="cp-create" @submit.prevent="createComplaint">
				<BaseTextBox v-model="newComplaint.name" label="ФИО абонента *" required />
				<BaseTextBox v-model="newComplaint.phone" label="Телефон *" type="tel" required />
				<BaseTextBox v-model="newComplaint.account" label="Лицевой счёт" />
				<BaseTextBox v-model="newComplaint.address" label="Адрес *" required />
				<BaseSelect v-model="newComplaint.topic" label="Тема" :options="topics" />
				<BaseSelect v-model="newComplaint.branch" label="Филиал" :options="branches" />
				<BaseSelect v-model="newComplaint.assignee" label="Ответственный" :options="assignees" />
				<BaseTextBox v-model="newComplaint.description" label="Описание жалобы *" required />
			</form>
			<template #footer>
				<BaseButton variant="secondary" @click="createOpen = false">Отмена</BaseButton>
				<BaseButton type="submit" :form="formId">Создать жалобу</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import StatCards from '~/components/common/StatCards.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import BarChart from '~/components/common/BarChart.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseTable from '~/components/common/base/BaseTable.vue';
import BaseTextBox from '~/components/common/base/BaseTextBox.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseTabs from '~/components/common/base/BaseTabs.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import { branches } from '~/data/subscribers';
import { demoComplaints, complaintStatuses, type Complaint } from '~/data/complaints';
useHead({ title: 'Отработка жалоб — ERP-Единое окно' });
const complaints = useState<Complaint[]>('demo-complaints', () => demoComplaints.map((item) => ({ ...item })));
const view = ref<string | number>('operator');
const admin = computed(() => view.value === 'admin');
const status = ref<string | number>('all');
const topic = ref('');
const search = ref('');
const topics = [...new Set(demoComplaints.map((item) => item.topic))];
const assignees = [...new Set(demoComplaints.map((item) => item.assignee))];
const filtered = computed(() =>
	complaints.value.filter(
		(row) =>
			`${row.id} ${row.name} ${row.account} ${row.phone}`.toLowerCase().includes(search.value.toLowerCase()) &&
			(!topic.value || row.topic === topic.value) &&
			(status.value === 'all' || row.status === status.value)
	)
);
const statusTabs = computed(() => [
	{ key: 'all', value: 'Все', badge: complaints.value.length },
	...Object.entries(complaintStatuses).map(([key, value]) => ({
		key,
		value: value.label,
		badge: complaints.value.filter((item) => item.status === key).length,
	})),
]);
const statistics = computed(() =>
	admin.value
		? [
				{ label: 'Всего жалоб', value: complaints.value.length },
				...Object.entries(complaintStatuses).map(([key, value]) => ({
					label: value.label,
					value: complaints.value.filter((item) => item.status === key).length,
					color: value.color,
				})),
			]
		: [
				{ label: 'Открытых жалоб', value: complaints.value.filter((item) => item.status !== 'closed').length, color: 'orange' },
				{ label: 'Среднее время обработки', value: '3,2 дн.', color: 'blue' },
				{ label: 'Новых (не отработанных)', value: complaints.value.filter((item) => item.status === 'new').length, color: 'red' },
			]
);
const topicCounts = computed(() =>
	topics.map((label) => ({ label, values: [complaints.value.filter((item) => item.topic === label).length] }))
);
const columns = [
	{ key: 'id', label: '№ жалобы' },
	{ key: 'name', label: 'Абонент' },
	{ key: 'topic', label: 'Тема' },
	{ key: 'date', label: 'Дата' },
	{ key: 'status', label: 'Статус' },
	{ key: 'assignee', label: 'Ответственный' },
	{ key: 'actions', label: '' },
];
const selected = ref<Complaint>();
const detailOpen = ref(false);
const answer = ref('');
const notice = ref('');
const createOpen = ref(false);
const formId = useId();
const newComplaint = reactive({
	name: '',
	phone: '',
	account: '',
	address: '',
	topic: topics[0]!,
	branch: branches[0]!,
	assignee: assignees[0]!,
	description: '',
});
function openComplaint(item: Complaint) {
	selected.value = item;
	answer.value = item.answer;
	notice.value = '';
	detailOpen.value = true;
}
function saveAnswer() {
	if (!selected.value || !answer.value.trim()) return;
	selected.value.answer = answer.value.trim();
	selected.value.status = 'working';
	notice.value = 'Ответ сохранён локально. Сообщение абоненту не отправлялось.';
}
function closeComplaint() {
	if (!selected.value || !answer.value.trim()) return;
	selected.value.answer = answer.value.trim();
	selected.value.status = 'closed';
	detailOpen.value = false;
}
function createComplaint() {
	complaints.value.unshift({
		...newComplaint,
		id: String(Math.max(...complaints.value.map((item) => Number(item.id))) + 1),
		date: new Date().toISOString().slice(0, 10),
		status: 'new',
		answer: '',
	});
	createOpen.value = false;
}
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.cp-branches {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
			gap: 1rem;
			.cp-branch {
				padding: 1rem;
				border: 1px solid #e2e8f0;
				border-radius: 0.75rem;
				.cp-branch-name {
					font-size: 0.95rem;
					margin: 0 0 1rem;
				}
				.cp-branch-stat {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 0.5rem;
					margin-top: 0.5rem;
					font-size: 0.8rem;
				}
			}
		}
		.cp-tabs {
			margin-top: 1rem;
		}
		.cp-number {
			font: inherit;
			font-weight: 600;
			color: #2455ff;
			border: 0;
			padding: 0;
			background: transparent;
			cursor: pointer;
		}
		.cp-subscriber {
			.cp-subscriber-name {
				color: #334155;
			}
			.cp-account {
				color: #2455ff;
				font-size: 0.75rem;
				margin-top: 0.35rem;
			}
			.cp-phone {
				color: #94a3b8;
				font-size: 0.75rem;
				margin-top: 0.2rem;
			}
		}
		.cp-branch-label {
			color: #94a3b8;
			font-size: 0.75rem;
			margin-top: 0.35rem;
		}
	}
}
.cp-detail {
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
	.cp-description {
		background: #fffbeb;
		padding: 1.25rem;
		border: 1px solid #fef3c7;
		border-radius: 0.75rem;
		line-height: 1.6;
		font-size: 0.9rem;
	}
	.cp-notice {
		color: #166534;
		font-size: 0.85rem;
	}
}
.cp-create {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
	gap: 1rem;
}
</style>
