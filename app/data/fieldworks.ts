export const fieldAreas = [
	{ id: '1', name: 'Участок №1', district: 'Свердловский р-н', routes: ['1100802', '1100803'] },
	{ id: '2', name: 'Участок №2', district: 'Октябрьский р-н', routes: ['1100804', '1100805'] },
	{ id: '3', name: 'Участок №3', district: 'Первомайский р-н', routes: ['1100806'] },
];
export const fieldRoutes = [
	{ id: '1100802', area: '1', name: 'Некрасова Наталия Михайловна', count: 21 },
	{ id: '1100803', area: '1', name: 'Асанов Тимур Бакытбекович', count: 12 },
	{ id: '1100804', area: '2', name: 'Джумабеков Азат Сейитович', count: 14 },
	{ id: '1100805', area: '2', name: 'Рысбекова Гульмира Абдукаримовна', count: 10 },
	{ id: '1100806', area: '3', name: 'Токтоматов Санжар Элчибекович', count: 10 },
];
export const fieldStreets = ['ул. ВИШНЕВАЯ', 'ул. ТОКТОГУЛА', 'мкр. Т. КУЛАТОВА', 'ул. АБАЯ'];
const names = [
	'Мусабеков Алмаз',
	'Пасаров Берик',
	'Сахизова Зульфия Турсуновна',
	'Салиева Нургуль',
	'Маванкуйр И И',
	'Булаева Любовь Сулумкуловна',
	'Нурчубаев Тилек',
	'Бугулова Ангара',
	'Токтосунов Марат',
	'Джумагалова Назгуль',
	'Мамытова Айгуль',
	'Байсалов Кубат',
	'Каримова Гульзат',
	'Алиев Рустам',
	'Рысбекова Айнур',
	'Осмоналиев Нурбек',
	'Пазлыов Чолпонбай',
	'Исаков Азамат',
	'Сулейманова Динара',
	'Омуров Талант',
	'Турдубекова Жазгуль',
];
export type FieldReading = {
	id: string;
	route: string;
	name: string;
	street: string;
	house: string;
	phone: string;
	meter: string;
	model: string;
	seal: string;
	previous: number;
	current: number | null;
	gas: number;
	penalty: number;
	lastPayment: string;
};
export const demoFieldReadings: FieldReading[] = fieldRoutes.flatMap((route, routeIndex) =>
	Array.from({ length: route.count }, (_, index) => ({
		id: String(110100134 + routeIndex * 10000000 + index * 81),
		route: route.id,
		name: names[index % names.length]!,
		street: fieldStreets[Math.floor(index / 6) % 4]!,
		house: String(index * 3 + 1),
		phone: `+996 555 ${String(334455 + index * 111)}`,
		meter: String(2504046729 + routeIndex * 1000 + index),
		model: index % 2 ? 'ВК-G4 Elster' : 'Чунцин G1.6',
		seal: String(22780598 + index),
		previous: index === 8 ? 1240 : 417 + index * 13,
		current: routeIndex === 4 || index % 3 === 0 ? null : (index === 8 ? 1240 : 417 + index * 13) + 12 + index,
		gas: 175.99 + index * 1450,
		penalty: index % 3 ? 0 : 23.67 + index * 13,
		lastPayment: '25.05.2026',
	}))
);
