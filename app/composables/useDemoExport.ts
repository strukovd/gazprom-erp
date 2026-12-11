// Экспорт локальных данных прототипа в CSV, совместимый с Excel.
export function useDemoExport() {
	return (name: string, rows: Record<string, unknown>[]) => {
		if (!import.meta.client || !rows.length) return;
		const columns = Object.keys(rows[0]!);
		const content = [columns, ...rows.map((row) => columns.map((key) => row[key]))]
			.map((row) =>
				row
					.map((value) => {
						const text = value !== null && typeof value === 'object' ? JSON.stringify(value) : String(value ?? '');
						return `"${(/^[=+@\-\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
					})
					.join(';')
			)
			.join('\r\n');
		const url = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8;' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = `${name}.csv`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	};
}
