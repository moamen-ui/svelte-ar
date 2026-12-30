---
title: "سطر الأوامر (CLI)"
---

يشغّل الـ package المسمّى `@sveltejs/mcp` على npm في الحالة العادية الـ MCP server المحلي من نوع `stdio`:

```bash
npx -y @sveltejs/mcp
```

أما إن استدعيته مع أمر فرعي، فيعمل مثل CLI عادي ويطبع النتيجة مباشرةً في الطرفية بدلًا من ذلك. وهذا مفيد للـ agents وللسكربتات وللفحوص اليدوية السريعة.

## الاستخدام [#Usage]

```bash
npx -y @sveltejs/mcp <command> [options]
```

الأوامر المتاحة:

- `list-sections`
- `get-documentation <sections>`
- `svelte-autofixer <code_or_path>`

يمكنك معرفة المزيد عن الأوامر بتشغيل

```bash
npx -y @sveltejs/mcp --help
npx -y @sveltejs/mcp <command> --help
npx -y @sveltejs/mcp --version
```

## `list-sections`

يعرض جميع أقسام توثيق Svelte وSvelteKit المتاحة.

```bash
npx -y @sveltejs/mcp list-sections
```

المُخرَج قائمة نصية منظّمة بالأقسام، تتضمن عنوان كل قسم وحقل `use_cases` ومسار توثيقه. وهذا هو الفهرس نفسه الذي تستخدمه أداة الـ MCP قبل استدعاء `get-documentation`.

## `get-documentation`

يجلب التوثيق الكامل لقسم واحد أو أكثر.

```bash
npx -y @sveltejs/mcp get-documentation 'svelte/$state'
# or
npx -y @sveltejs/mcp get-documentation 'svelte/$state,svelte/await-expressions'
```

يمكن مطابقة كل قسم بعنوانه أو بمسار توثيقه. وإن تعذّر العثور على قسم، يُرجع الـ CLI خطأً مع نتائج مشابهة إن وُجدت.

## `svelte-autofixer`

يشغّل الـ autofixer الخاص بـ Svelte على شيفرة مضمّنة أو على مسار ملف:

```bash
npx -y @sveltejs/mcp svelte-autofixer 'src/routes/+page.svelte'
```

إن كان الوسيط (argument) مسارًا موجودًا، يقرأ الـ CLI الملف تلقائيًا. وإلا فيعامل الوسيط على أنه شيفرة Svelte خام.

ولأن معظم الـ shells تعمل expand للرمز `$`، ينبغي وضع الشيفرة المضمّنة بين علامتي اقتباس أو تهريبها بشكل صحيح. وعمليًا، يكون تمرير مسار ملف أسهل في الغالب من تمرير الشيفرة مباشرةً.

الخيارات المتاحة:

- `--svelte-version <version>` - اختر إصدار Svelte الذي يُتحقَّق منه، ويُفضَّل الإصدار الكامل من ملف `package.json` (مثل `5.16.0`) لتتفعّل الاقتراحات الخاصة بالإصدار. يجب أن يكون الـ major هو `4` أو `5` (والافتراضي `5`)
- `--async` - يفعّل تحليل الـ async في Svelte لمشاريع Svelte 5

يطبع الأمر كائنًا (object) يحوي:

- `issues`
- `suggestions`
- `require_another_tool_call_after_fixing`

وهذا يجعل استخدامه في حلقة agentic سهلًا: شغّل الـ autofixer، ثم طبّق الإصلاحات، ثم شغّله من جديد إلى أن يعلن عدم بقاء مشكلات أو اقتراحات.
