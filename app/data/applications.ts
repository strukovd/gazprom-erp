export const applicationStatuses = {
	new: { label: 'Новый', color: 'blue' },
	inProgress: { label: 'В работе', color: 'purple' },
	overdue: { label: 'Просрочен', color: 'red' },
	completed: { label: 'Завершен', color: 'green' },
	processing: { label: 'В обработке', color: 'yellow' },
	cancelled: { label: 'Отменена', color: 'grey' },
};
export const serviceTypes = [
	'Новая газификация',
	'Перемонтаж',
	'Восстановление эскизного чертежа',
	'Подключение к газоснабжению (врезка)',
	'Отключение от газоснабжения (обрезка)',
	'Снятие и установка БСГ',
	'Конфликтная (согласительная) комиссия',
	'Не взимать оплату',
	'Перекидка суммы оплат',
	'Разное / Жалоба',
	'Отказ от заявления',
	'Переход из категории комбыта в население',
	'Перенос разводящего газопровода',
];
export type Application = {
	id: string;
	service: string;
	subscriber: string;
	subscriberId: string;
	address: string;
	status: keyof typeof applicationStatuses;
	assignee: string;
	date: string;
	sla: string;
	audience: string;
	details?: Record<string, string>;
};
export const demoApplications: Application[] = [
	{
		id: 'REQ-2345',
		service: serviceTypes[0]!,
		subscriber: 'ООО «Промснаб»',
		subscriberId: '010025999',
		address: 'г. Бишкек, ул. Токтогула 125',
		status: 'new',
		assignee: 'Иванов И.',
		date: '2026-04-23',
		sla: '2 дня',
		audience: 'business',
	},
	{
		id: 'REQ-2344',
		service: serviceTypes[1]!,
		subscriber: 'Исаков Азамат',
		subscriberId: '010025222',
		address: 'г. Ош, ул. Ленина 45',
		status: 'inProgress',
		assignee: 'Петров П.',
		date: '2026-04-23',
		sla: '1 день',
		audience: 'residents',
	},
	{
		id: 'REQ-2343',
		service: serviceTypes[2]!,
		subscriber: 'Султанова Гульнара',
		subscriberId: '010025333',
		address: 'г. Бишкек, мкр Джал 12–23',
		status: 'overdue',
		assignee: 'Сидоров С.',
		date: '2026-04-21',
		sla: 'Просрочено 2 дня',
		audience: 'residents',
	},
	{
		id: 'REQ-2342',
		service: serviceTypes[9]!,
		subscriber: 'ТЦ «Восток-5»',
		subscriberId: '010026110',
		address: 'г. Бишкек, пр. Чуй 265',
		status: 'processing',
		assignee: 'Иванов И.',
		date: '2026-04-21',
		sla: '4 часа',
		audience: 'business',
	},
	{
		id: 'REQ-2341',
		service: serviceTypes[0]!,
		subscriber: 'Кафе «Алатоо»',
		subscriberId: '010026221',
		address: 'г. Бишкек, ул. Абая 102',
		status: 'inProgress',
		assignee: 'Петров П.',
		date: '2026-04-20',
		sla: '3 дня',
		audience: 'business',
	},
	{
		id: 'REQ-2340',
		service: serviceTypes[1]!,
		subscriber: 'Токтомушев Нурбек',
		subscriberId: '010025444',
		address: 'г. Каракол, ул. Гагарина 78',
		status: 'completed',
		assignee: 'Сидоров С.',
		date: '2026-04-19',
		sla: 'Выполнено',
		audience: 'residents',
	},
	{
		id: 'REQ-2339',
		service: serviceTypes[2]!,
		subscriber: 'Магазин «Продукты 24»',
		subscriberId: '010026332',
		address: 'г. Бишкек, ул. Киевская 89',
		status: 'new',
		assignee: 'Не назначен',
		date: '2026-04-23',
		sla: '1 день',
		audience: 'business',
	},
	{
		id: 'REQ-2338',
		service: serviceTypes[0]!,
		subscriber: 'Омурзаков Доолотбек',
		subscriberId: '010025111',
		address: 'Чуйская область, ул. Ленина 235',
		status: 'processing',
		assignee: 'Иванов И.',
		date: '2026-04-22',
		sla: '5 дней',
		audience: 'residents',
	},
];
export const gasificationStages = [
	'Обработка заявления',
	'Оплата за проект',
	'Разработка проекта',
	'Согласование проекта',
	'Оплата за СМР',
	'Согласование даты СМР',
	'Подключение к газу',
];
