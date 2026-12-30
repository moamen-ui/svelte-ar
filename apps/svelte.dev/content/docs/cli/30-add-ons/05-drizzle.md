---
title: Drizzle
---

تُعدّ [Drizzle ORM](https://orm.drizzle.team/) أداة ORM لـ TypeScript توفّر نوعين من الـ APIs للاستعلام: علائقي وآخر شبيه بـ SQL، وهي مصمّمة عن قصد لتعمل في بيئات serverless.

## الاستخدام [#Usage]

```sh
npx sv add drizzle
```

## ما الذي تحصل عليه [#What-you-get]

- إعداد يُبقي الوصول إلى قاعدة البيانات داخل ملفات الخادم في SvelteKit
- ملف `.env` لحفظ بيانات الاعتماد
- التوافق مع الـ add-on الخاص بـ Better Auth
- إعدادات Docker اختيارية تساعد على تشغيل قاعدة بيانات محلية

## الخيارات [#Options]

### database

نوع قاعدة البيانات المستخدمة:

- `postgresql` — أشهر قاعدة بيانات مفتوحة المصدر
- `mysql` — قاعدة بيانات أخرى شائعة مفتوحة المصدر
- `sqlite` — قاعدة بيانات قائمة على ملف لا تحتاج إلى خادم

```sh
npx sv add drizzle="database:postgresql"
```

### client

عميل SQL المستخدم، ويعتمد على `database`:

- مع `postgresql`: `postgres.js` أو `neon`،
- مع `mysql`: `mysql2` أو `planetscale`
- مع `sqlite`: `better-sqlite3` أو `libsql` أو `turso`

```sh
npx sv add drizzle="database:postgresql+client:postgres.js"
```

يتوافق Drizzle مع أكثر من اثني عشر driver لقواعد البيانات. نعرض هنا بعضًا من أكثرها شيوعًا فقط للتبسيط، وإن أردت استخدام driver آخر فاختر أحدها عنصرًا نائبًا (placeholder) ثم بدّله بعد الإعداد، بالاختيار من [القائمة الكاملة للـ drivers المتوافقة مع Drizzle](https://orm.drizzle.team/docs/connect-overview#next-steps).

### docker

هل تُضاف إعدادات Docker Compose. متاح فقط مع [`database`](#Options-database) بالقيمة `postgresql` أو `mysql`

```sh
npx sv add drizzle="database:postgresql+client:postgres.js+docker:yes"
```
