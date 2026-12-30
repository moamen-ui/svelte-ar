---
title: Pi
---

يدعم [Pi](https://pi.dev) الـ [packages](https://pi.dev/docs/packages) التي تجمع الإضافات والـ skills معًا. ولدى Svelte package خاص بـ Pi منشور باسم `@sveltejs/pi`.

## التثبيت [#Installation]

مع الإصدار 0.99.0 من Pi أو أحدث، ثبّت الـ package من سطر الأوامر:

```sh
pi install npm:@sveltejs/pi
```

أضف `-l` لتثبيته للمشروع الحالي فقط.

هذا كل شيء! أصبح [الـ MCP server](mcp) الخاص بـ Svelte و[الـ skills](skills) و[التعليمات](instructions) مضبوطة لك.

وإن كنت قد ضبطت الـ MCP server الخاص بـ Svelte في ملف `mcp.json`، فسيستخدمه الـ package بدلًا من تسجيل واحد جديد.

> [!NOTE] على خلاف الـ plugins الأخرى، لا يتضمن الـ package الخاص بـ Pi [الـ subagent](subagent) المسمّى `svelte-file-editor`، لأن Pi لا يأتي مع subagents عن قصد. وإن أردت تفويض عمل إلى سياق معزول، فيمكنك أن تطلب من Pi تشغيل نسخة أخرى من نفسه (مثلًا بالأمر `pi --print "<task>"`). وتحمّل النسخة المشغَّلة الـ packages المثبتة لديك أيضًا، فيبقى لديها وصول إلى الـ MCP server الخاص بـ Svelte والـ skills والتعليمات.

## الإعدادات [#Configuration]

يكون الـ MCP server والـ skills والتعليمات مفعّلة افتراضيًا. ويمكنك تخصيص الـ MCP server والتعليمات بإنشاء ملف `svelte.json`:

- محليًا، في `.pi/svelte.json` (يُقرأ في المشاريع الموثوقة فقط)
- عامًا، في `~/.pi/agent/svelte.json`

```json
{
	"$schema": "https://svelte.dev/pi/schema.json",
	"mcp": {
		"type": "local", // or "remote"; defaults to local
		"enabled": true,
		"exposure": "direct" // or "codemode", "deferred", "hidden"; defaults to direct
	},
	"instructions": {
		"enabled": true
	}
}
```

شغّل `/reload` بعد تغيير الإعدادات.

### الـ skills [#Skills]

يدير Pi الـ skills بنفسه: يمكنك تفعيل كل skill أو تعطيله بالأمر `pi config` (أو `pi config --local` للمشروع الحالي)، أو تصفيتها في ملف `settings.json` الخاص بـ Pi:

```json
{
	"packages": [
		{
			"source": "npm:@sveltejs/pi",
			"skills": ["skills/svelte-code-writer"] // or [] to disable all of them
		}
	]
}
```

انظر [Pi package filtering](https://pi.dev/docs/latest/packages#select-package-resources) لمزيد من التفاصيل.
