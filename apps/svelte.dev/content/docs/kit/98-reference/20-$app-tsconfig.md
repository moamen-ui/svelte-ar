---
title: $app/tsconfig
---

يحتوي هذا الـ module على إعدادات TypeScript المصمّمة لتطبيقك. يجب أن يمتد (extend) ملف إعداداتك منها؛ ويبدو ملف `tsconfig.json` النموذجي هكذا:

```json
/// file: tsconfig.json
{
	"extends": "$app/tsconfig",
	"include": ["src", "test"],
	"exclude": ["src/service-worker"]
}
```

يمكنك توسيع هذه الإعدادات بـ `compilerOptions` الخاصة بك. وقد يؤدي تجاوز (override) الخصائص (property) التالية إلى تعطّل أمور في مشروعك، وسيحذّرك SvelteKit إن حدث ذلك:

- `paths`: تُشتق من خيار الإعدادات [`alias`](@sveltejs-kit-vite#alias) المهمل (deprecated)، مع أي [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) محددة في ملف `package.json`، لتوحيد السلوك بين Vite وTypeScript. والأفضل أن تضبط الـ subpath imports بدلًا من استخدام `paths` مباشرةً
- `types`: يحتاج تطبيقك إلى «رؤية» تصريحات (declaration) الـ modules المولَّدة لأمور مثل [متغيرات البيئة](environment-variables)، ولذلك يجب أن تتضمن هذه المصفوفة (array) القيمة `"$app/types"`
- `isolatedModules`: يجب أن تكون `true`، لأن Vite يصرّف الـ modules واحدًا تلو الآخر
- `verbatimModuleSyntax`: يجب أن تكون `true`، حتى تتمكن من استخدام استيراد الأنواع (type import) بأمان في ملفات `.svelte`

لاحظ أن مثال الإعدادات أعلاه يستثني `src/service-worker`، لأن الـ service workers يجب أن تكون في مشروع TypeScript مستقل. وإذا كنت تستخدم service worker، فأنشئ الملف `src/service-worker/tsconfig.json` ليمتد من [`$app/tsconfig/service-worker`]($app-tsconfig-service-worker).
