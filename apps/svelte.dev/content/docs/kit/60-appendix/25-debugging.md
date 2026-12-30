---
title: "تصحيح الأخطاء بنقاط التوقف"
---

إضافةً إلى الوسم [`@debug`](../svelte/@debug)، يمكنك أيضًا تصحيح الأخطاء في مشاريع Svelte وSvelteKit باستخدام نقاط التوقف (breakpoint) داخل أدوات وبيئات تطوير متنوعة. ويشمل ذلك الشيفرة الخاصة بالـ frontend والـ backend معًا.

تفترض الأدلة التالية أن بيئة التشغيل (runtime) الخاصة بـ JavaScript لديك هي Node.js.

## Visual Studio Code

باستخدام الطرفية المدمجة لتصحيح الأخطاء، يمكنك وضع نقاط توقف في ملفات الشيفرة المصدرية داخل VSCode.

1. افتح لوحة الأوامر: `CMD/Ctrl` + `Shift` + `P`.
2. ابحث عن "Debug: JavaScript Debug Terminal" وشغّله.
3. شغّل مشروعك من طرفية تصحيح الأخطاء. مثلًا: `npm run dev`.
4. ضع بعض نقاط التوقف في الشيفرة المصدرية الخاصة بالعميل أو بالخادم.
5. اجعل التنفيذ يصل إلى نقطة التوقف.

### التشغيل من لوحة التصحيح [#Launch-via-debug-pane]

يمكنك بدلًا من ذلك إنشاء ملف `.vscode/launch.json` في مشروعك. ولإنشائه تلقائيًا:

1. افتح لوحة "Run and Debug".
2. من القائمة المنسدلة "Run"، اختر "Node.js...".
3. اختر "run script" المناسب لمشروعك، مثل "Run script: dev".
4. اضغط زر التشغيل "Start debugging"، أو اضغط `F5` لبدء تصحيح الأخطاء بنقاط التوقف.

وهذا مثال على ملف `launch.json`:

```json
{
	"version": "0.2.0",
	"configurations": [
		{
			"command": "npm run dev",
			"name": "Run development server",
			"request": "launch",
			"type": "node-terminal"
		}
	]
}
```

قراءة إضافية: <https://code.visualstudio.com/docs/editor/debugging>.

## محررات أخرى [#Other-Editors]

إذا كنت تستخدم محررًا آخر، فقد تفيدك هذه الأدلة التي أعدّها المجتمع:

- [WebStorm Svelte: Debug Your Application](https://www.jetbrains.com/help/webstorm/svelte.html#ws_svelte_debug)
- [Debugging JavaScript Frameworks in Neovim](https://theosteiner.de/debugging-javascript-frameworks-in-neovim)

## أدوات المطوّر في Google Chrome وMicrosoft Edge [#Google-Chrome-and-Microsoft-Edge-Developer-Tools]

يمكنك تصحيح أخطاء تطبيقات Node.js باستخدام مصحّح أخطاء يعمل داخل المتصفح.

> [!NOTE] لاحظ أن هذا لا يعمل إلا مع تصحيح أخطاء source maps الخاصة بالعميل في SvelteKit.

1. شغّل خادم Vite عبر Node.js مع الخيار `--inspect`. مثلًا: `NODE_OPTIONS="--inspect" npm run dev`
2. افتح موقعك في تبويب جديد. وعادةً يكون على `localhost:5173`.
3. افتح أدوات المطوّر في متصفحك، ثم اضغط أيقونة "Open dedicated DevTools for Node.js" قرب أعلى الجهة اليسرى. ينبغي أن تعرض شعار Node.js.
4. ضع نقاط التوقف وصحّح أخطاء تطبيقك.

ويمكنك بدلًا من ذلك فتح أدوات المطوّر الخاصة بالمصحّح بالانتقال إلى `chrome://inspect` في Google Chrome، أو `edge://inspect` في Microsoft Edge.

## المراجع [#References]

- [Debugging Node.js](https://nodejs.org/en/learn/getting-started/debugging)
