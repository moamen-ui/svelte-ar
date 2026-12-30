---
title: style:
tags: template-style
---

يوفّر التوجيه (directive) `style:` صيغة مختصرة (shorthand) لضبط عدة أنماط على عنصر (element).

```svelte
<!-- These are equivalent -->
<div style:color="red">...</div>
<div style="color: red;">...</div>
```

يمكن أن تحتوي القيمة على أي تعبير (expression):

```svelte
<div style:color={myColor}>...</div>
```

والصيغة المختصرة مسموحة:

```svelte
<div style:color>...</div>
```

ويمكن ضبط عدة أنماط على عنصر واحد:

```svelte
<div style:color style:width="12rem" style:background-color={darkMode ? 'black' : 'white'}>...</div>
```

ولجعل النمط مهمًّا (important)، استخدم المعدِّل `|important`:

```svelte
<div style:color|important="red">...</div>
```

عند الجمع بين التوجيهات `style:` والسمة (attribute) `style`، تكون الأولوية للتوجيهات، حتى على الخصائص (property) المعلَّمة بـ `!important`:

```svelte
<div style:color="red" style="color: blue">This will be red</div>
<div style:color="red" style="color: blue !important">This will still be red</div>
```

ويمكنك ضبط الخصائص المخصصة (custom property) في CSS:

```svelte
<div style:--columns={columns}>...</div>
```
