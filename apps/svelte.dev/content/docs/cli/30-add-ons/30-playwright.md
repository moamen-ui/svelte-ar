---
title: Playwright
---

اختبار المتصفح باستخدام [Playwright](https://playwright.dev).

## الاستخدام [#Usage]

```sh
npx sv add playwright
```

## ما الذي تحصل عليه [#What-you-get]

- الـ scripts المضافة إلى `package.json`
- ملف إعدادات Playwright
- تحديث ملف `.gitignore`
- مثال لاختبار end-to-end
- صفحة تجريبية اختيارية يعمل اختبار end-to-end عليها

## الخيارات [#Options]

### demo

هل تُنشأ صفحة تجريبية على المسار `/demo/playwright` (تظهر في الملاحظة اللاصقة `DemoLinks`) ليعمل عليها مثال اختبار end-to-end. وبدونها يستهدف الاختبار المسار `/`.

```sh
npx sv add playwright="demo:yes"
```
