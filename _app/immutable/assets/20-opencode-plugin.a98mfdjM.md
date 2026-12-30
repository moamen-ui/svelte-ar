---
title: OpenCode
---

يملك OpenCode [نظام plugins](https://opencode.ai/docs/plugins/) يتيح للمطورين إضافة MCP servers وagents وأوامر برمجيًا. ولدى Svelte OpenCode plugin منشور باسم `@sveltejs/opencode`.

## التثبيت [#Installation]

مع OpenCode 2 أو أحدث، ثبّت الـ plugin من سطر الأوامر:

```sh
opencode plugin add @sveltejs/opencode
```

> [!LEGACY] مع OpenCode من 1.3.4 إلى 1.x، شغّل `opencode plugin @sveltejs/opencode` بدلًا من ذلك.

أو عدّل [ملف إعدادات OpenCode](https://opencode.ai/docs/config/) (العام أو المحلي) وأضف `@sveltejs/opencode` إلى قائمة الـ plugins:

```json
{
	"$schema": "https://opencode.ai/config.json",
	"plugin": ["@sveltejs/opencode"]
}
```

هذا كل شيء! أصبح لديك الآن [الـ MCP server](mcp) الخاص بـ Svelte و[الـ skills](skills) و[الـ subagent](subagent) المسمّى `svelte-file-editor`، وكلها مضبوطة لك.

### إعداد الـ TUI [#TUI-configuration]

يتضمن الـ package أيضًا TUI plugin لضبط هذه الميزات بشكل تفاعلي. أضف `@sveltejs/opencode` إلى ملف `tui.json` العام أو المحلي للمشروع:

```json
{
	"$schema": "https://opencode.ai/tui.json",
	"plugin": ["@sveltejs/opencode"]
}
```

أعد تشغيل OpenCode، ثم شغّل `/svelte-plugin` أو اختر 'Configure Svelte plugin' من command palette. اختر هل تريد تعديل إعدادات المشروع أم الإعدادات العامة، ثم استخدم مربعات الاختيار وخيارات الاختيار الأحادي لضبط الـ plugin. تُحفظ التغييرات تلقائيًا، ويعيد 'Revert changes' القيم إلى ما كانت عليه عند فتح النافذة.

## الإعدادات [#Configuration]

افتراضيًا، تكون الميزات التالية مفعّلة: الـ MCP server والـ subagent والـ skills والتعليمات والتحديثات التلقائية. يكتب الـ TUI plugin ملفات الإعدادات نفسها التي يمكنك إنشاؤها أو تعديلها يدويًا:

- محليًا، في `.opencode/svelte.json`
- على مستوى المستخدم، في `~/.config/opencode/svelte.json` أو في `$OPENCODE_CONFIG_DIR/svelte.json` إن كنت قد حدّدت متغير البيئة (environment variable) هذا

```json
{
	"$schema": "https://svelte.dev/opencode/schema.json",
	"mcp": {
		"type": "local", // or "remote"; defaults to local
		"enabled": true
	},
	"subagent": {
		"enabled": true,
		"agents": {
			"svelte-file-editor": {
				"model": "<other-model>", // defaults to the same as main agent
				"temperature": 1, // defaults to unset
				"top_p": 0.7, // defaults to unset
				"maxSteps": 20 // defaults to unlimited
			}
		}
	},
	"skills": {
		// this can be `true`, or an array of skills to enable
		// e.g. ["svelte-core-bestpractices"]
		"enabled": true
	},
	"instructions": {
		"enabled": true
	},
	"autoupdate": true
}
```

### التحديثات التلقائية [#Automatic-updates]

يفحص الـ plugin وجود إصدارات أحدث في npm وينبّهك حين يتوفر أحدها. يعمل OpenCode cache للـ plugins، فيواصل استخدام الإصدار المخزَّن إلى أن يُزال هذا الـ cache.

التحديثات التلقائية مفعّلة افتراضيًا. وبعد اكتشاف إصدار أحدث، يزيل الـ plugin نفسه من الـ cache عند إغلاق OpenCode. ثم يثبّت OpenCode أحدث إصدار عند تشغيله في المرة التالية. لا تنطبق التحديثات التلقائية إلا إذا لم يكن الـ plugin مثبّتًا على إصدار محدد أو كان يستخدم الوسم `latest` صراحةً. أما الإصدارات الدقيقة ونطاقات الإصدارات والـ dist-tags الأخرى فتُترك دون مساس، لأن إعادة تثبيتها قد تنتهي إلى الإصدار نفسه مرة أخرى. اضبط `"autoupdate": false` إن أردت تلقي التنبيه فقط.
