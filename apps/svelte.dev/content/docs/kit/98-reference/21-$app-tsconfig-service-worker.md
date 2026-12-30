---
title: $app/tsconfig/service-worker
---

يحتوي هذا الـ module على إعدادات TypeScript المصمّمة للـ service worker الخاص بك:

```json
/// file: src/service-worker/tsconfig.json
{
	"extends": "$app/tsconfig/service-worker"
}
```

يمكنك توسيع هذه الإعدادات بـ `compilerOptions` الخاصة بك، مع الالتزام بالقيود نفسها المذكورة في [`$app/tsconfig`]($app-tsconfig).
