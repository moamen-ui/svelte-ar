---
title: <svelte:options>
---

```svelte
<svelte:options option={value} />
```

يوفّر العنصر (element) `<svelte:options>` مكانًا لتحديد خيارات المصرّف (compiler) الخاصة بكل component، وهي مفصّلة في [قسم المصرّف](svelte-compiler#compile). الخيارات الممكنة:

- `runes={true}` — يجبر الـ component على العمل في _runes mode_ (انظر قسم [الواجهات القديمة](legacy-overview))
- `runes={false}` — يجبر الـ component على العمل في _legacy mode_
- `namespace="..."` — فضاء الأسماء (namespace) الذي سيُستخدم فيه هذا الـ component، ويمكن أن يكون "html" (الافتراضي) أو "svg" أو "mathml"
- `customElement={...}` — [الخيارات](custom-elements#Component-options) المستخدمة عند تصريف هذا الـ component بوصفه custom element. وإذا مُرِّرت سلسلة نصية (string) فإنها تُستخدم قيمةً للخيار `tag`
- `css="injected"` — يحقن الـ component أنماطه مضمّنةً (inline): أثناء الـ server-side rendering تُحقن الأنماط في وسم `<style>` داخل `head`، وأثناء الـ client-side rendering تُحمَّل عبر JavaScript
- `customRenderer="..."` — الـ module الذي يوفّر [الـ custom renderer](custom-renderers) الذي يعرض به هذا الـ component. استخدم `customRenderer={null}` ليعرض بالـ DOM بدلًا من الـ renderer الافتراضي. ويتطلب خيار المصرّف `experimental.customRenderer`

> [!LEGACY] الخيارات المهملة
> كان Svelte 4 يتضمن الخيارات التالية أيضًا. وهي مهملة (deprecated) في Svelte 5 ولا تعمل في الـ runes mode.
>
> - `immutable={true}` — أنت لا تستخدم بيانات قابلة للتعديل أبدًا، فيستطيع المصرّف إجراء فحوص مساواة مرجعية بسيطة لمعرفة ما إذا تغيّرت القيم
> - `immutable={false}` — الافتراضي. يكون Svelte أكثر تحفظًا في الحكم على تغيّر الكائنات (object) القابلة للتعديل
> - `accessors={true}` — يضيف getters وsetters للـ props الخاصة بالـ component
> - `accessors={false}` — الافتراضي

```svelte
<svelte:options customElement="my-custom-element" />
```
