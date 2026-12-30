---
title: "الإعداد المحلي"
---

تتوفر النسخة المحلية (أو stdio) من الـ MCP server عبر الـ package المسمّى [`@sveltejs/mcp`](https://www.npmjs.com/package/@sveltejs/mcp) على npm. يمكنك تثبيتها على مستوى النظام ثم الإشارة إليها في إعداداتك، أو تشغيلها بـ `npx`:

```bash
npx -y @sveltejs/mcp
```

إليك طريقة إعدادها في بعض الـ MCP clients الشائعة:

## Claude Code

لإضافة النسخة المحلية من الـ MCP إلى Claude Code، يكفي تشغيل الأمر التالي:

```bash
claude mcp add -t stdio -s [scope] svelte -- npx -y @sveltejs/mcp
```

يجب أن يكون `[scope]` أحد هذه الخيارات: `user` أو `project` أو `local`.

أو ثبّت الـ plugin المسمّى `svelte` من [الـ marketplace الخاص بـ Svelte لـ Claude Code](claude-plugin) ليضبط الـ server المحلي مع [skills](skills) مفيدة.

## Claude Desktop

في قسم Settings > Developer، اضغط على Edit Config. سيفتح هذا المجلد الذي يحوي ملف `claude_desktop_config.json`. عدّل الملف ليتضمن الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"command": "npx",
			"args": ["-y", "@sveltejs/mcp"]
		}
	}
}
```

## Codex CLI

يمكنك ضبط الـ MCP server تلقائيًا باستخدام [الـ Codex plugin](codex-plugin) (وهو الموصى به). وإن أردت ضبطه يدويًا، فأضف ما يلي إلى ملف `config.toml` (ومساره الافتراضي `~/.codex/config.toml`، وللإعدادات الأكثر تقدمًا راجع [توثيق الإعدادات](https://github.com/openai/codex/blob/main/docs/config.md)):

```toml
[mcp_servers.svelte]
command = "npx"
args = ["-y", "@sveltejs/mcp"]
```

## Copilot CLI

يمكنك ضبط الـ MCP server تلقائيًا باستخدام [الـ Copilot plugin](copilot-plugin) (وهو الموصى به). وإن أردت ضبطه يدويًا، فاستخدم Copilot CLI لإضافة الـ MCP server بشكل تفاعلي:

```bash
/mcp add
```

أو أنشئ الملف `~/.copilot/mcp-config.json` أو عدّله وأضف إليه الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"command": "npx",
			"args": ["-y", "@sveltejs/mcp"]
		}
	}
}
```

## Antigravity CLI

لاستخدام النسخة المحلية من الـ MCP في Antigravity CLI، أنشئ الملف `~/.gemini/config/mcp_config.json` أو عدّله وأضف إليه الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"command": "npx",
			"args": ["-y", "@sveltejs/mcp"]
		}
	}
}
```

## OpenCode

يمكنك ضبط الـ MCP server تلقائيًا باستخدام [الـ OpenCode plugin](opencode-plugin) (وهو الموصى به). وإن أردت ضبطه يدويًا، فشغّل:

```bash
opencode mcp add
```

ثم اتبع التعليمات، واختر 'Local' عند الطلب 'Select MCP server type':

```bash
opencode mcp add

┌  Add MCP server
│
◇  Enter MCP server name
│  svelte
│
◇  Select MCP server type
│  Local
│
◆  Enter command to run
│  npx -y @sveltejs/mcp
```

## VS Code

- افتح command palette
- اختر "MCP: Add Server..."
- اختر "Command (stdio)"
- اكتب `npx -y @sveltejs/mcp` في حقل الإدخال واضغط `Enter`
- عندما يُطلب منك اسم، اكتب `svelte`
- اختر إن كنت تريد إضافته بوصفه MCP server من نوع `Global` أو `Workspace`

## Cursor

يمكنك ضبط الـ MCP server تلقائيًا باستخدام [الـ Cursor plugin](cursor-plugin) (وهو الموصى به). وإن أردت ضبطه يدويًا فيمكنك اتباع الخطوات التالية:

- افتح command palette
- اختر "View: Open MCP Settings"
- اضغط على "Add custom MCP"

سيفتح ذلك ملفًا يضم الـ MCP servers الخاصة بك، وفيه يمكنك إضافة الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"command": "npx",
			"args": ["-y", "@sveltejs/mcp"]
		}
	}
}
```

## Zed

ثبّت [إضافة Svelte MCP Server](https://zed.dev/extensions/svelte-mcp).

<details>

<summary>الإعداد اليدوي</summary>

- افتح command palette
- ابحث عن "agent:open settings" واخترها
- في لوحة الإعدادات ابحث عن `Model Context Protocol (MCP) Servers`
- اضغط على "Add Server"
- اختر: "Add Custom Server"

ستظهر نافذة منبثقة بإعدادات الـ MCP server، وفيها يمكنك إضافة الإعدادات التالية:

```json
{
	"svelte": {
		"command": "npx",
		"args": ["-y", "@sveltejs/mcp"]
	}
}
```

</details>

## الـ MCP clients الأخرى [#Other-clients]

إن لم نذكر الـ MCP client الذي تستخدمه، فارجع إلى توثيقه الخاص بـ servers من نوع `stdio`، واستخدم `npx` أمرًا و`-y @sveltejs/mcp` وسائط (argument) له.
