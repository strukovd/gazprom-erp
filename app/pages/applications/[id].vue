<template>
	<WorkspacePage v-if="application">
		<PageHeading
			:title="`Заявка ${application.id}`"
			:description="`Создано ${new Date(application.date).toLocaleDateString('ru-RU')} · ${application.subscriber}`"
			back="/applications"
		>
			<span class="status" :class="applicationStatuses[application.status].color">
				{{ applicationStatuses[application.status].label }}
			</span>
			<BaseButton variant="outlined" prepend-icon="mdi:printer-outline" @click="printPage">Печать</BaseButton>
			<BaseButton :disabled="stage >= 6 || cancelled" @click="stageOpen = true">Перевести этап</BaseButton>
		</PageHeading>
		<p v-if="notice" class="wp-message" role="status">{{ notice }}</p>
		<BaseIsland title="Этапы газификации">
			<div class="ad-stages">
				<div
					v-for="(name, index) in gasificationStages"
					:key="name"
					class="ad-stage"
					:class="{ done: index < stage, active: index === stage }"
				>
					<div class="ad-circle"><BaseIcon :name="index < stage ? 'mdi:check' : stageIcons[index]!" size="1.5em" /></div>
					<div class="ad-stage-name">{{ name }}</div>
				</div>
			</div>
			<div class="ad-current">
				<DetailFields
					:fields="[
						{ label: 'Текущий этап', value: gasificationStages[stage] },
						{ label: 'Ответственный', value: application.assignee },
						{ label: 'Прогресс', value: `${Math.round((stage / 6) * 100)}%` },
					]"
				/>
			</div>
		</BaseIsland>
		<div class="wp-columns">
			<div class="wp-stack">
				<BaseIsland title="Персональные данные заявителя">
					<DetailFields
						:fields="[
							{ label: 'ФИО / Организация', value: application.subscriber },
							{ label: 'ИНН', value: application.details?.inn || '11504199800025' },
							{ label: 'Телефон', value: application.details?.phone || '+996 700 455 812' },
							{ label: 'Email', value: 'subscriber@example.com' },
							{
								label: 'Серия и номер паспорта',
								value: application.details
									? `${application.details.passportSeries} ${application.details.passportNumber}`
									: 'ID AN 2345678',
							},
							{
								label: 'Дата выдачи паспорта',
								value: application.details
									? `${application.details.issueDate} · ${application.details.authority}`
									: '12.03.2018 · МВД КР',
							},
						]"
					/>
				</BaseIsland>
				<BaseIsland title="Данные об объекте">
					<DetailFields
						:fields="[
							{ label: 'Адрес объекта', value: application.address },
							{ label: 'Кадастровый номер', value: application.details?.cadastre || '03:07:110002:1245' },
							{
								label: 'Тип объекта',
								value: application.audience === 'business' ? 'Коммерческий объект' : 'Жилой дом (частный)',
							},
							{ label: 'Площадь объекта', value: '124 м²' },
						]"
					/>
				</BaseIsland>
				<BaseIsland title="Планируемые к подключению газовые приборы">
					<div class="ad-devices">
						<div v-for="device in devices" :key="device.name" class="ad-device">
							<BaseIcon name="flame" size="1.5em" />
							<div class="ad-device-info">
								<div class="ad-device-name">{{ device.name }}</div>
								<div class="ad-device-model">{{ device.model }}</div>
							</div>
							<span class="ad-device-power">{{ device.power }}</span>
						</div>
					</div>
				</BaseIsland>
				<BaseIsland title="Сгенерированное заявление">
					<div class="ad-statement">
						<h3 class="ad-statement-title">ЗАЯВЛЕНИЕ</h3>
						<p>на подключение к газовой сети ({{ application.service.toLowerCase() }})</p>
						<p>
							Я, {{ application.subscriber }}, прошу осуществить подключение объекта по адресу: {{ application.address }}, к
							газовой сети ОсОО «Газпром Кыргызстан».
						</p>
						<p>Планируемые приборы: котёл, газовая плита, водонагреватель. Расчётная нагрузка: 37 кВт.</p>
						<p>Дата: {{ new Date(application.date).toLocaleDateString('ru-RU') }} &nbsp; Подпись: __________________</p>
					</div>
				</BaseIsland>
				<BaseIsland title="Приложенные сканы документов">
					<div class="ad-files">
						<div v-for="file in files" :key="file" class="ad-file">
							<BaseIcon name="mdi:file-document-outline" size="1.5em" />
							<span>{{ file }}</span>
						</div>
					</div>
					<label class="ad-upload">
						<BaseIcon name="mdi:paperclip" />
						Прикрепить документы
						<input class="ad-file-input" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.dwg" @change="attachFiles" >
					</label>
					<p class="ad-hint">Вложения хранятся только в текущей сессии прототипа.</p>
				</BaseIsland>
			</div>
			<aside class="wp-stack">
				<BaseIsland title="Выставленные счета">
					<div class="ad-invoices">
						<div v-for="(invoice, index) in invoices" :key="invoice.name" class="ad-invoice">
							<div class="ad-invoice-header" :class="{ paid: invoice.paid }">
								<span>{{ invoice.name }}</span>
								<span class="status" :class="invoice.paid ? 'green' : 'yellow'">
									{{ invoice.paid ? 'Оплачен' : 'Не оплачен' }}
								</span>
							</div>
							<DetailFields
								:fields="[
									{ label: 'Итого', value: `${invoice.amount} сом` },
									{ label: 'Счёт', value: `№ ${335922 + index}` },
								]"
							/>
							<BaseButton
								variant="light"
								prepend-icon="mdi:download"
								@click="
									exportRows(`Счёт-${application.id}-${index + 1}`, [
										{
											Заявка: application.id,
											Услуга: invoice.name,
											Сумма: invoice.amount,
											Статус: invoice.paid ? 'Оплачен' : 'Не оплачен',
										},
									])
								"
							>
								Скачать CSV
							</BaseButton>
						</div>
					</div>
				</BaseIsland>
				<BaseIsland title="Ответственные по этапам">
					<div class="ad-responsible">
						<div
							v-for="(name, index) in gasificationStages.slice(0, 4)"
							:key="name"
							class="ad-person"
							:class="{ current: index === stage }"
						>
							<BaseIcon :name="stageIcons[index]!" size="1.4em" />
							<div class="ad-person-info">
								<div class="ad-person-stage">{{ name }}</div>
								<div class="ad-person-name">{{ index === stage ? application.assignee : 'Асанов Эрлан Бекович' }}</div>
							</div>
						</div>
					</div>
				</BaseIsland>
				<BaseIsland title="Действия">
					<div class="ad-actions">
						<BaseSelect
							v-model="application.assignee"
							label="Ответственный"
							:options="['Не назначен', 'Иванов И.', 'Петров П.', 'Сидоров С.']"
						/>
						<BaseButton
							variant="outlined"
							prepend-icon="mdi:message-outline"
							@click="notice = 'Для сообщения используйте локальный чат ниже'"
						>
							Добавить сообщение
						</BaseButton>
						<BaseButton variant="outlined" color="#dc2626" :disabled="cancelled" @click="cancelOpen = true">
							Отменить заявку
						</BaseButton>
					</div>
				</BaseIsland>
				<HistoryChat :key="application.id" />
			</aside>
		</div>
		<BaseIsland title="История изменений" prepend-icon="mdi:history">
			<div class="ad-history">
				<div v-for="(event, index) in history" :key="index" class="ad-event">
					<span class="ad-event-dot" />
					<div class="ad-event-text">{{ event }}</div>
				</div>
			</div>
		</BaseIsland>
		<BaseModal v-model="stageOpen" title="Перевести заявку на следующий этап">
			<p>{{ gasificationStages[stage] }} → {{ gasificationStages[stage + 1] }}</p>
			<BaseSelect
				v-model="nextAssignee"
				label="Ответственный на следующем этапе"
				:options="['Иванов И.', 'Петров П.', 'Сидоров С.']"
			/>
			<template #footer>
				<BaseButton variant="secondary" @click="stageOpen = false">Отмена</BaseButton>
				<BaseButton @click="advanceStage">Перевести этап</BaseButton>
			</template>
		</BaseModal>
		<BaseModal v-model="cancelOpen" title="Отмена заявки">
			<p>Отменить заявку {{ application.id }}?</p>
			<template #footer>
				<BaseButton variant="secondary" @click="cancelOpen = false">Вернуться</BaseButton>
				<BaseButton
					color="#dc2626"
					@click="
						cancelled = true;
						application.status = 'cancelled';
						cancelOpen = false;
						history.unshift('Заявка отменена');
						notice = 'Заявка отменена локально';
					"
				>
					Отменить заявку
				</BaseButton>
			</template>
		</BaseModal>
	</WorkspacePage>
</template>
<script lang="ts" setup>
import WorkspacePage from '~/components/common/WorkspacePage.vue';
import PageHeading from '~/components/common/PageHeading.vue';
import DetailFields from '~/components/common/DetailFields.vue';
import HistoryChat from '~/components/common/HistoryChat.vue';
import BaseIsland from '~/components/common/base/BaseIsland.vue';
import BaseButton from '~/components/common/base/BaseButton.vue';
import BaseIcon from '~/components/common/base/BaseIcon.vue';
import BaseSelect from '~/components/common/base/BaseSelect.vue';
import BaseModal from '~/components/common/base/BaseModal.vue';
import { gasificationStages, applicationStatuses } from '~/data/applications';
const route = useRoute();
const applications = useApplications();
const application = computed(() => applications.value.find((item) => item.id === route.params.id));
if (!application.value) throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' });
useHead(() => ({ title: `Заявка ${application.value?.id} — ERP-Единое окно` }));
const stage = useState(`application-stage-${route.params.id}`, () =>
	application.value?.status === 'completed' ? 6 : application.value?.status === 'new' ? 0 : 2
);
const cancelled = useState(`application-cancelled-${route.params.id}`, () => false);
const files = useState<string[]>(`application-files-${route.params.id}`, () => [
	'Заявление на газификацию.pdf',
	'Паспорт (скан).jpg',
	'Тех. паспорт объекта.pdf',
	'Кадастровая справка.pdf',
	'Тех. условия Бишкекгаз.pdf',
	'Схема участка.dwg',
]);
const history = useState<string[]>(`application-history-${route.params.id}`, () => [
	'Прикреплён файл «Схема участка.dwg»',
	'Открыта карточка заявки',
	'Выставлены счета на оплату',
	'Создана заявка и загружены документы',
]);
const stageOpen = ref(false);
const cancelOpen = ref(false);
const nextAssignee = ref('Петров П.');
const notice = ref('');
const stageIcons = [
	'mdi:file-document-outline',
	'mdi:credit-card-outline',
	'mdi:pencil-ruler',
	'mdi:clipboard-check-outline',
	'mdi:cash',
	'mdi:calendar-check-outline',
	'flame',
];
const devices = [
	{ name: 'Котёл отопительный', model: 'Baxi Luna-3 Comfort 1.240i', power: '24 кВт' },
	{ name: 'Плита газовая', model: 'Gefest 5100-02', power: '1 шт.' },
	{ name: 'Водонагреватель проточный', model: 'Bosch WR 13-2P', power: '13 кВт' },
];
const invoices = [
	{ name: 'Счёт за разработку и согласование', amount: '1 853,64', paid: true },
	{ name: 'Счёт за СМР, врезку', amount: '29 715,78', paid: false },
];
const exportRows = useDemoExport();
function printPage() {
	window.print();
}
function advanceStage() {
	if (!application.value || stage.value >= 6) return;
	stage.value++;
	application.value.assignee = nextAssignee.value;
	application.value.status = stage.value === 6 ? 'completed' : 'inProgress';
	history.value.unshift(`Переход на этап «${gasificationStages[stage.value]}». Ответственный: ${nextAssignee.value}`);
	stageOpen.value = false;
}
function attachFiles(event: Event) {
	const input = event.target as HTMLInputElement;
	files.value.push(...Array.from(input.files ?? []).map((file) => file.name));
	input.value = '';
}
</script>
<style lang="scss">
.workspace-page {
	.base-island {
		.ad-stages {
			display: flex;
			gap: 0.75rem;
			overflow-x: auto;
			padding: 1rem 0 1.5rem;
			.ad-stage {
				flex: 1;
				min-width: 7rem;
				text-align: center;
				color: #cbd5e1;
				.ad-circle {
					display: grid;
					place-items: center;
					margin: 0 auto 1rem;
					width: 3rem;
					aspect-ratio: 1;
					border: 2px solid currentColor;
					border-radius: 50%;
				}
				.ad-stage-name {
					font-size: 0.8rem;
				}
				&.done {
					color: #2455ff;
				}
				&.active {
					color: #ff8000;
				}
			}
		}
		.ad-current {
			padding: 1rem;
			border-radius: 0.75rem;
			background: #fffbeb;
		}
		.ad-history {
			display: flex;
			flex-direction: column;
			gap: 1rem;
			.ad-event {
				display: flex;
				align-items: center;
				gap: 1rem;
				.ad-event-dot {
					width: 0.75rem;
					aspect-ratio: 1;
					background: #dbeafe;
					border-radius: 50%;
				}
				.ad-event-text {
					font-size: 0.875rem;
					color: #64748b;
				}
			}
		}
	}
	.wp-columns {
		.wp-stack {
			.base-island {
				.ad-devices {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;
					.ad-device {
						display: flex;
						align-items: center;
						gap: 1rem;
						padding: 1rem;
						background: #f8fafc;
						border-radius: 0.5rem;
						color: #f97316;
						.ad-device-info {
							flex: 1;
							.ad-device-name {
								color: #334155;
							}
							.ad-device-model {
								margin-top: 0.25rem;
								font-size: 0.8rem;
								color: #94a3b8;
							}
						}
						.ad-device-power {
							font-size: 0.8rem;
							color: #64748b;
						}
					}
				}
				.ad-statement {
					background: #f8fafc;
					padding: 1.5rem;
					font-size: 0.875rem;
					line-height: 1.7;
					border-radius: 0.5rem;
					.ad-statement-title {
						text-align: center;
						font-size: 1rem;
					}
				}
				.ad-files {
					display: flex;
					flex-direction: column;
					gap: 1.25rem;
					.ad-file {
						display: flex;
						align-items: center;
						gap: 0.75rem;
						font-size: 0.875rem;
						overflow-wrap: anywhere;
					}
				}
				.ad-upload {
					display: inline-flex;
					align-items: center;
					flex-wrap: wrap;
					gap: 0.5rem;
					margin-top: 1.5rem;
					font-size: 0.9rem;
					color: #2455ff;
					.ad-file-input {
						max-width: 100%;
					}
				}
				.ad-hint {
					color: #94a3b8;
					font-size: 0.75rem;
				}
				.ad-invoices {
					display: flex;
					flex-direction: column;
					gap: 1.25rem;
					.ad-invoice {
						padding: 1rem;
						border: 1px solid #e2e8f0;
						border-radius: 0.5rem;
						.ad-invoice-header {
							display: flex;
							flex-wrap: wrap;
							align-items: center;
							justify-content: space-between;
							gap: 0.5rem;
							padding: 0.75rem;
							margin: -1rem -1rem 1rem;
							background: #334155;
							color: #fff;
							border-radius: 0.5rem 0.5rem 0 0;
							font-size: 0.8rem;
							&.paid {
								background: #008b47;
							}
						}
						.base-button {
							margin-top: 1rem;
						}
					}
				}
				.ad-responsible {
					display: flex;
					flex-direction: column;
					gap: 0.5rem;
					.ad-person {
						display: flex;
						align-items: center;
						gap: 0.75rem;
						padding: 0.75rem;
						background: #f8fafc;
						border-radius: 0.5rem;
						&.current {
							background: #fff7ed;
							color: #ea580c;
						}
						.ad-person-info {
							.ad-person-stage {
								font-size: 0.8rem;
							}
							.ad-person-name {
								margin-top: 0.25rem;
								font-size: 0.75rem;
								color: #94a3b8;
							}
						}
					}
				}
				.ad-actions {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;
				}
			}
		}
	}
}
</style>
