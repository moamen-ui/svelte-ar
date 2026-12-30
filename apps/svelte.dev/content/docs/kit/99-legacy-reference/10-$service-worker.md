---
title: $service-worker
---

كان الـ module المسمّى `service-worker` موجودًا في SvelteKit 2، وكان يتيح الوصول إلى الـ exports التالية:

## base

مسار نسبي إلى الجذر يمثّل المسار الأساسي للتطبيق. استخدم بدلًا منه [`resolve(...)`]($app-paths#resolve) من `$app/paths`.

## build

مصفوفة `string[]` بالملفات التي يولّدها Vite، وتكون فارغة أثناء التطوير. استخدم بدلًا منها [`immutable`]($app-manifest#immutable) من `$app/manifest`.

## files

مصفوفة `string[]` بالملفات الموجودة في مجلد `static`. استخدم بدلًا منها [`assets`]($app-manifest#assets) من `$app/manifest`.


## prerendered

مصفوفة `string[]` بالصفحات التي عُمل لها prerender، وتكون فارغة أثناء التطوير. استخدم بدلًا منها [`prerendered`]($app-manifest#prerendered) من `$app/manifest`.

## version

قيمة [`config.version.name`](@sveltejs-kit-vite#version)، وتُستخدم لملء الـ caches. استخدم بدلًا منها [`version`]($app-env#version) من `$app/env`.
