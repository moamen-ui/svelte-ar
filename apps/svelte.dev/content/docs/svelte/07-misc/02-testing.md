---
title: "الاختبار"
---

يساعدك الاختبار على كتابة شيفرتك وصيانتها، ويحميك من الـ regressions. وتتيح لك أطر الاختبار (testing frameworks) وصف التوقعات (assertions) عن الطريقة التي ينبغي أن تعمل بها شيفرتك. لا يفرض Svelte عليك إطار اختبار بعينه، فيمكنك كتابة unit tests وintegration tests واختبارات end-to-end باستخدام حلول مثل [Vitest](https://vitest.dev/) و[Jasmine](https://jasmine.github.io/) و[Cypress](https://www.cypress.io/) و[Playwright](https://playwright.dev/).

## الـ unit tests والـ component tests مع Vitest [#Unit-and-component-tests-with-Vitest]

تتيح لك الـ unit tests اختبار أجزاء صغيرة معزولة من شيفرتك، بينما تتيح لك الـ integration tests اختبار أجزاء من تطبيقك لترى هل تعمل معًا. إذا كنت تستخدم Vite (بما في ذلك عبر SvelteKit) فنوصي باستخدام [Vitest](https://vitest.dev/). ويمكنك استخدام الـ CLI الخاص بـ Svelte لـ[إعداد Vitest](/docs/cli/vitest) عند إنشاء المشروع أو في أي وقت لاحق.

لإعداد Vitest يدويًا، ثبّته أولًا:

```sh
npm install -D vitest
```

ثم عدّل الملف `vite.config.js`:

<!-- prettier-ignore -->
```js
/// file: vite.config.js
import { defineConfig } from +++'vitest/config'+++;

export default defineConfig({
	// ...
	// Tell Vitest to use the `browser` entry points in `package.json` files, even though it's running in Node
	resolve: process.env.VITEST
		? {
				conditions: ['browser']
			}
		: undefined
});
```

> [!NOTE] إذا كان تحميل نسخة المتصفح من جميع الـ packages غير مناسب لك، لأنك تختبر مثلًا مكتبات backend أيضًا، [فقد تحتاج إلى اللجوء إلى إعداد اسم بديل (alias)](https://github.com/testing-library/svelte-testing-library/issues/222#issuecomment-1909993331)

يمكنك الآن كتابة unit tests للشيفرة الموجودة في ملفات `.js/.ts`:

```js
/// file: multiplier.svelte.test.js
// @filename: multiplier.svelte.ts
export function multiplier(initial: number, k: number) {
	let count = $state(initial);

	return {
		get value() {
			return count * k;
		},
		set: (c: number) => {
			count = c;
		}
	};
}
// @filename: multiplier.svelte.test.js
// ---cut---
import { flushSync } from 'svelte';
import { expect, test } from 'vitest';
import { multiplier } from './multiplier.svelte.js';

test('Multiplier', () => {
	let double = multiplier(0, 2);

	expect(double.value).toEqual(0);

	double.set(5);

	expect(double.value).toEqual(10);
});
```

```js
/// file: multiplier.svelte.js
/**
 * @param {number} initial
 * @param {number} k
 */
export function multiplier(initial, k) {
	let count = $state(initial);

	return {
		get value() {
			return count * k;
		},
		/** @param {number} c */
		set: (c) => {
			count = c;
		}
	};
}
```

### استخدام الـ runes داخل ملفات الاختبار [#Using-runes-inside-your-test-files]

بما أن Vitest يعالج ملفات الاختبار بالطريقة نفسها التي يعالج بها ملفات الشيفرة المصدرية، فيمكنك استخدام الـ runes داخل اختباراتك ما دام اسم الملف يتضمن `.svelte`:

```js
/// file: multiplier.svelte.test.js
// @filename: multiplier.svelte.ts
export function multiplier(getCount: () => number, k: number) {
	return {
		get value() {
			return getCount() * k;
		}
	};
}
// @filename: multiplier.svelte.test.js
// ---cut---
import { flushSync } from 'svelte';
import { expect, test } from 'vitest';
import { multiplier } from './multiplier.svelte.js';

test('Multiplier', () => {
	let count = $state(0);
	let double = multiplier(() => count, 2);

	expect(double.value).toEqual(0);

	count = 5;

	expect(double.value).toEqual(10);
});
```

```js
/// file: multiplier.svelte.js
/**
 * @param {() => number} getCount
 * @param {number} k
 */
export function multiplier(getCount, k) {
	return {
		get value() {
			return getCount() * k;
		}
	};
}
```

وإذا كانت الشيفرة قيد الاختبار تستخدم الـ effects، فعليك لفّ الاختبار داخل `$effect.root`:

```js
/// file: logger.svelte.test.js
// @filename: logger.svelte.ts
export function logger(fn: () => void) {}
// @filename: logger.svelte.test.js
// ---cut---
import { flushSync } from 'svelte';
import { expect, test } from 'vitest';
import { logger } from './logger.svelte.js';

test('Effect', () => {
	const cleanup = $effect.root(() => {
		let count = $state(0);

		// logger uses an $effect to log updates of its input
		let log = logger(() => count);

		// effects normally run after a microtask,
		// use flushSync to execute all pending effects synchronously
		flushSync();
		expect(log).toEqual([0]);

		count = 1;
		flushSync();

		expect(log).toEqual([0, 1]);
	});

	cleanup();
});
```

```js
/// file: logger.svelte.js
/**
 * @param {() => any} getValue
 */
export function logger(getValue) {
	/** @type {any[]} */
	let log = [];

	$effect(() => {
		log.push(getValue());
	});

	return log;
}
```

### اختبار الـ components [#Component-testing]

يمكنك اختبار الـ components بمعزل عن غيرها، فتعرضها في متصفح (حقيقي أو محاكى)، وتحاكي سلوكها، وتكتب توقعات عن النتائج، دون الحاجة إلى تشغيل تطبيقك كاملًا.

> [!NOTE] قبل كتابة اختبارات للـ components، فكّر هل تحتاج فعلًا إلى اختبار الـ component نفسه، أم أن ما يهمك هو المنطق الموجود _داخله_. إن كان الأمر كذلك، ففكّر في استخراج ذلك المنطق لاختباره بمعزل عن غيره، دون العبء الإضافي (overhead) للـ component.

للبدء، ثبّت jsdom (وهي مكتبة تحاكي الـ APIs الخاصة بالـ DOM):

```sh
npm install -D jsdom
```

ثم عدّل الملف `vite.config.js`:

```js
/// file: vite.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		/* ... */
	],
	test: {
		// If you are testing components client-side, you need to set up a DOM environment.
		// If not all your files should have this environment, you can use a
		// `// @vitest-environment jsdom` comment at the top of the test files instead.
		environment: 'jsdom'
	},
	// Tell Vitest to use the `browser` entry points in `package.json` files, even though it's running in Node
	resolve: process.env.VITEST
		? {
				conditions: ['browser']
			}
		: undefined
});
```

بعد ذلك يمكنك إنشاء ملف اختبار تستورد فيه الـ component المراد اختباره، وتتفاعل معه برمجيًا، وتكتب توقعات عن النتائج:

```js
/// file: component.test.js
import { flushSync, mount, unmount } from 'svelte';
import { expect, test } from 'vitest';
import Component from './Component.svelte';

test('Component', () => {
	// Instantiate the component using Svelte's `mount` API
	const component = mount(Component, {
		target: document.body, // `document` exists because of jsdom
		props: { initial: 0 }
	});

	expect(document.body.innerHTML).toBe('<button>0</button>');

	// Click the button, then flush the changes so you can synchronously write expectations
	document.body.querySelector('button')?.click();
	flushSync();

	expect(document.body.innerHTML).toBe('<button>1</button>');

	// Remove the component from the DOM
	unmount(component);
});
```

هذه العملية بسيطة جدًا، لكنها منخفضة المستوى وهشّة نوعًا ما، لأن البنية الدقيقة للـ component قد تتغير كثيرًا. وتساعدك أدوات مثل [@testing-library/svelte](https://testing-library.com/docs/svelte-testing-library/intro/) على تبسيط اختباراتك. يمكن إعادة كتابة الاختبار أعلاه على النحو التالي:

```js
// @errors: 2339
/// file: component.test.js
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Component from './Component.svelte';

test('Component', async () => {
	const user = userEvent.setup();
	render(Component);

	const button = screen.getByRole('button');
	expect(button).toHaveTextContent(0);

	await user.click(button);
	expect(button).toHaveTextContent(1);
});
```

وعند كتابة اختبارات لـ components تتضمن two-way bindings أو الـ context أو الـ snippets التي تُمرَّر كـ props، فالأفضل أن تنشئ wrapper component خاصًا بهذا الاختبار وتتفاعل معه. وفي `@testing-library/svelte` [أمثلة](https://testing-library.com/docs/svelte-testing-library/example) على ذلك.

## اختبار الـ components مع Storybook [#Component-tests-with-Storybook]

يُعدّ [Storybook](https://storybook.js.org) أداة لتطوير الـ components الخاصة بواجهة المستخدم وتوثيقها، ويمكن استخدامها أيضًا لاختبار الـ components. تعمل هذه الاختبارات بالوضع المتصفحي (browser mode) في Vitest، الذي يعرض الـ components في متصفح حقيقي لتحصل على أكثر بيئات الاختبار واقعية.

للبدء، ثبّت Storybook في مشروعك أولًا ([باستخدام الـ CLI الخاص بـ Svelte](/docs/cli/storybook)) بتنفيذ `npx sv add storybook`، واختر الإعدادات الموصى بها التي تشمل ميزات الاختبار. وإذا كنت تستخدم Storybook أصلًا، أو أردت معرفة المزيد عن إمكانات الاختبار فيه، فاتبع [توثيق الاختبار في Storybook](https://storybook.js.org/docs/writing-tests?renderer=svelte) للبدء.

يمكنك إنشاء stories لحالات مختلفة من الـ component، واختبار التفاعلات باستخدام [الـ play function](https://storybook.js.org/docs/writing-tests/interaction-testing?renderer=svelte#writing-interaction-tests)، التي تتيح لك محاكاة السلوك وكتابة التوقعات بالـ APIs الخاصة بـ Testing Library وVitest. هذا مثال على اثنتين من الـ stories القابلة للاختبار: الأولى تعرض component مسمّى LoginForm فارغًا، والثانية تحاكي مستخدمًا يملأ النموذج (form):

```svelte
/// file: LoginForm.stories.svelte
<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';

	import LoginForm from './LoginForm.svelte';

	const { Story } = defineMeta({
		component: LoginForm,
		args: {
			// Pass a mock function to the `onSubmit` prop
			onSubmit: fn(),
		}
	});
</script>

<Story name="Empty Form" />

<Story
	name="Filled Form"
	play={async ({ args, canvas, userEvent }) => {
		// Simulate a user filling out the form
		await userEvent.type(canvas.getByTestId('email'), 'email@provider.com');
		await userEvent.type(canvas.getByTestId('password'), 'a-random-password');
		await userEvent.click(canvas.getByRole('button'));

		// Run assertions
		await expect(args.onSubmit).toHaveBeenCalledTimes(1);
		await expect(canvas.getByText('You’re in!')).toBeInTheDocument();
	}}
/>
```

## اختبارات end-to-end مع Playwright [#End-to-end-tests-with-Playwright]

تتيح لك اختبارات E2E (اختصار «end to end») اختبار تطبيقك كاملًا كما يراه المستخدم. يستخدم هذا القسم [Playwright](https://playwright.dev/) مثالًا، لكن يمكنك استخدام حلول أخرى مثل [Cypress](https://www.cypress.io/) أو [NightwatchJS](https://nightwatchjs.org/).

يمكنك استخدام الـ CLI الخاص بـ Svelte لـ[إعداد Playwright](/docs/cli/playwright) عند إنشاء المشروع أو في أي وقت لاحق. ويمكنك أيضًا [إعداده بتنفيذ `npm init playwright`](https://playwright.dev/docs/intro). وقد ترغب كذلك في تثبيت plugin للـ IDE مثل [إضافة VS Code](https://playwright.dev/docs/getting-started-vscode) لتتمكن من تشغيل الاختبارات من داخل الـ IDE.

إذا نفّذت `npm init playwright` أو كنت لا تستخدم Vite، فقد تحتاج إلى تعديل إعدادات Playwright لتخبره بما يفعله قبل تشغيل الاختبارات، وأهم ذلك تشغيل تطبيقك على منفذ محدد. مثال:

```js
/// file: playwright.config.js
const config = {
	webServer: {
		command: 'npm run build && npm run preview',
		port: 4173
	},
	testDir: 'tests',
	testMatch: /(.+\.)?(test|spec)\.[jt]s/
};

export default config;
```

يمكنك الآن البدء في كتابة الاختبارات. هذه الاختبارات لا تعرف شيئًا عن Svelte بوصفه إطار عمل (framework)، لذا فأنت تتعامل أساسًا مع الـ DOM وتكتب التوقعات.

```js
// @errors: 2307 7031
/// file: tests/hello-world.spec.js
import { expect, test } from '@playwright/test';

test('home page has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toBeVisible();
});
```
