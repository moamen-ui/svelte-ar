---
title: Better Auth
---

تُعدّ [Better Auth](https://www.better-auth.com/) مكتبة مصادقة (authentication) لـ TypeScript لا ترتبط بإطار عمل (framework) معيّن.

## الاستخدام [#Usage]

```sh
npx sv add better-auth
```

## ما الذي تحصل عليه [#What-you-get]

- إعداد كامل للمصادقة في SvelteKit مع Drizzle بوصفه الـ adapter لقاعدة البيانات
- تفعيل المصادقة بالبريد الإلكتروني وكلمة المرور افتراضيًا
- صفحتا إنشاء حساب وتسجيل دخول تجريبيتان اختياريتان

## الخيارات [#Options]

### demo

الصفحات التجريبية التي تريد تضمينها. القيم المتاحة: `password` (البريد الإلكتروني وكلمة المرور)، و`github` (GitHub OAuth).

```sh
# Email & Password only (default)
npx sv add better-auth="demo:password"

# GitHub OAuth only
npx sv add better-auth="demo:github"

# Both Email & Password and GitHub OAuth
npx sv add better-auth="demo:password,github"
```
