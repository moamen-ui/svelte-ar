const months = 'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(
	' '
);

/** '2026-12-28' → '28 ديسمبر 2026'. Not Intl: browsers write it differently from the build, which breaks hydration */
export function arabic_date(date: string) {
	const [y, m, d] = date.split('-').map(Number);
	return `${d} ${months[m - 1]} ${y}`;
}
