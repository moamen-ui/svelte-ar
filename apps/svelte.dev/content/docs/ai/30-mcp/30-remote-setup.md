---
title: "الإعداد عن بُعد"
---

تتوفر النسخة البعيدة من الـ MCP server على العنوان `https://mcp.svelte.dev/mcp`.

لا يسجّل فريق Svelte الشيفرة المرسلة إلى الـ server البعيد ولا يخزّنها ولا يفحصها.

إليك طريقة إعدادها في بعض الـ MCP clients الشائعة:

## Claude Code

لإضافة النسخة البعيدة من الـ MCP إلى Claude Code، يكفي تشغيل الأمر التالي:

```bash
claude mcp add -t http -s [scope] svelte https://mcp.svelte.dev/mcp
```

يمكنك اختيار `scope` (ويجب أن يكون `user` أو `project` أو `local`) و`name` كما تفضّل.

## Claude Desktop

- افتح Settings > Connectors
- اضغط على Add Custom Connector
- عندما يُطلب منك اسم، اكتب `svelte`
- في حقل Remote MCP server URL اكتب `https://mcp.svelte.dev/mcp`
- اضغط Add

## Codex CLI

أضف ما يلي إلى ملف `config.toml` (ومساره الافتراضي `~/.codex/config.toml`، وللإعدادات الأكثر تقدمًا راجع [توثيق الإعدادات](https://github.com/openai/codex/blob/main/docs/config.md)):

```toml
experimental_use_rmcp_client = true
[mcp_servers.svelte]
url = "https://mcp.svelte.dev/mcp"
```

## Copilot CLI

استخدم Copilot CLI لإضافة الـ MCP server بشكل تفاعلي:

```bash
/mcp add
```

أو أنشئ الملف `~/.copilot/mcp-config.json` أو عدّله وأضف إليه الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"url": "https://mcp.svelte.dev/mcp"
		}
	}
}
```

## Antigravity CLI

لاستخدام النسخة البعيدة من الـ MCP في Antigravity CLI، أنشئ الملف `~/.gemini/config/mcp_config.json` أو عدّله وأضف إليه الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"url": "https://mcp.svelte.dev/mcp"
		}
	}
}
```

## OpenCode

شغّل:

```bash
opencode mcp add
```

ثم اتبع التعليمات، واختر 'Remote' عند الطلب 'Select MCP server type':

```bash
opencode mcp add

┌  Add MCP server
│
◇  Enter MCP server name
│  svelte
│
◇  Select MCP server type
│  Remote
│
◇  Enter MCP server URL
│  https://mcp.svelte.dev/mcp
```

## VS Code

- افتح command palette
- اختر "MCP: Add Server..."
- اختر "HTTP (HTTP or Server-Sent-Events)"
- اكتب `https://mcp.svelte.dev/mcp` في حقل الإدخال واضغط `Enter`
- اكتب الاسم الذي تفضّله
- اختر إن كنت تريد إضافته بوصفه MCP server من نوع `Global` أو `Workspace`

## Cursor

لضبط الـ server البعيد:

- افتح command palette
- اختر "View: Open MCP Settings"
- اضغط على "Add custom MCP"

سيفتح ذلك ملفًا يضم الـ MCP servers الخاصة بك، وفيه يمكنك إضافة الإعدادات التالية:

```json
{
	"mcpServers": {
		"svelte": {
			"url": "https://mcp.svelte.dev/mcp"
		}
	}
}
```

## GitHub Coding Agent

- افتح مستودعك في GitHub
- انتقل إلى Settings
- افتح Copilot > Coding agent
- عدّل إعدادات الـ MCP

```json
{
	"mcpServers": {
		"svelte": {
			"type": "http",
			"url": "https://mcp.svelte.dev/mcp",
			"tools": ["*"]
		}
	}
}
```

- اضغط _Save MCP configuration_

## الـ MCP clients الأخرى [#Other-clients]

إن لم نذكر الـ MCP client الذي تستخدمه، فارجع إلى توثيقه الخاص بـ servers من نوع `remote`، واستخدم `https://mcp.svelte.dev/mcp` عنوانًا لها.
