/** The reader may leave out diacritics and hamza, and confuse ة/ه and ى/ي. Every letter stays one letter, so positions stay right after `letters` */
function letters(text: string) {
	return text
		.toLowerCase()
		.replace(/[أإآٱ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه');
}

const marks = /[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g;

/** A text without diacritics, as the words of the index are */
export function plain(text: string) {
	return text.replace(marks, '');
}

/** The words of a text as the index stores them: with and without the article («الـ», «والـ», «بالـ», «للـ») */
export function terms(text: string) {
	const result: string[] = [];

	for (const word of letters(plain(text)).split(/[^\p{L}\p{N}$]+/u)) {
		if (!word || /^[وف]?(?:ال|بال|كال|لل|ل|ب|و)$/.test(word)) continue;
		result.push(word.replace(/^[وف]?(?:ال|بال|كال|لل)(?=[\u0621-\u064a]{3})/, ''));
	}

	return result;
}

/** Where the query, or else the first of its words, stands in a `plain` text: [position, length] */
export function find(text: string, query: string): [number, number] {
	const haystack = letters(text);
	const words = terms(query).sort((a, b) => b.length - a.length);

	for (const needle of [letters(plain(query).trim()), ...words]) {
		const index = needle ? haystack.indexOf(needle) : -1;
		if (index !== -1) return [index, needle.length];
	}

	return [-1, 0];
}
