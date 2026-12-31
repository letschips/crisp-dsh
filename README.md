# Crisp DSH

> **DeepSeek Harness (dsh)** integration for Obsidian with a translucent card UI, hover navigation, and native note workflows.

Part of the **Crisp Series** for Obsidian by [letschips](https://github.com/letschips).

---

## ✨ Features

- **🐳 Native Right Sidebar Workspace**: Seamlessly embeds DeepSeek Harness Web interface (`http://127.0.0.1:3080`) directly into Obsidian's right sidebar.
- **⚡ Smart Hover Navigation Rail**: Automatically tucks away the internal left icon rail to give 100% full width to your chat and input box. Hovering near the left edge smoothly reveals the navigation drawer.
- **✍️ Quote notes**: Right-click a selection, quote the active note, or type `@` at the beginning of a local DSH draft or after whitespace to search notes. Markdown files include the full text unless you quote a selection. Other files and folders include only their path. Review the draft before sending. If the local Lexical editor is unavailable, use the tray to retry or copy manually.
- **Write an answer to a note**: Choose a vault session and a single assistant reply from recent history. Preview its Markdown, then confirm insertion, append, selection replacement or creation in the export folder. Open a note in editing mode for in-place actions. Use the editor's Undo for those actions.
- **📥 Confirmed Session Export**: Click `📥` to choose the exact DSH session to export. The plugin reads DeepSeek Harness's authenticated `GET /api/session.export` ZIP route and converts the root JSONL log to Markdown. Re-exporting the same session refreshes only its managed transcript block while preserving human notes and its stable ID.
- **🗂️ Bounded Research Export**: Research-card mode reads a bounded recent window through DSH's official `session/events` API, while full-evidence mode preserves the complete JSONL files from the official ZIP export.
- **🚀 Managed DSH Startup**: The offline card, command palette, and view actions can start the official `dsh --profile web` surface without shell evaluation or duplicate startup when a service is already reachable.
- **🔋 Delayed Background Suspension**: When the sidebar is hidden or Obsidian is backgrounded, the plugin stops health probes immediately and unloads the iframe only after five minutes of inactivity.
- **📐 Responsive Sidebar Header**: Narrow sidebars keep the internal sidebar toggle and live status visible while moving secondary actions into a keyboard-friendly native menu.
- **♿ Accessible Interaction**: Action buttons expose clear labels and pressed states, connection status is announced politely, focus rings stay visible, and reduced-motion preferences are respected.
- **🟢 Live Status & Latency Pill**: Real-time status badge monitoring `http://127.0.0.1:3080` with response latency and offline recovery card.
- **🎨 Crisp Translucent Card**: Crafted with 14px smooth squircle corners, ambient light gradient, capsule action buttons, and full dark/light theme adaptability. Uses semi-opaque fills without CSS backdrop blur, so translucent Obsidian windows stay crisp.
- **🌐 Interface Language**: Follows Obsidian: English, Simplified Chinese and Traditional Chinese (zh-TW). Exported notes and the context sent to DSH are not translated.
- **🛡️ 100% Free & Local-First**: Completely free to use with no license activation required. Loopback addresses are enforced by default; remote servers require an explicit opt-in.

### DSH compatibility boundary

Crisp DSH wraps the official DeepSeek Harness Web UI. The bridge uses the typed API Gateway envelope (`payload.args`) for session listing and history pages, plus session-log export for full Markdown evidence. Quoting places content in the local DSH draft, which DSH may persist. The plugin never submits the draft. In `Manual Toggle` mode the header button drives DSH's own sidebar toggle. Tokenized setup URLs (`?token=...`) are treated as the same document after DSH redirects.

---

## 🚀 Quick Start

### Open Crisp DSH in Obsidian

- Click the **Bot (🤖) ribbon icon** in the left ribbon bar, or
- Run `Crisp DSH: 在右侧栏打开 DeepSeek Harness` from the Command Palette (`Cmd + P`).

With the default local address and official web preset, opening the panel starts DSH on demand with `--no-open` and uses the authenticated startup URL automatically. On macOS this prefers an installed Homebrew DSH over npx. Restoring the workspace does not launch the service unless startup is explicitly enabled.

An existing service is reused. If it requires a fresh token, use its launch link or stop that external service when idle and reopen Crisp DSH. Custom commands and ports still have the manual **启动 DSH 服务** action.

---

## 📦 Installation

### Method 1: Via BRAT (Recommended)

1. Install and enable the **[Obsidian42 - BRAT](https://github.com/TfTHacker/obsidian42-brat)** community plugin.
2. Open Obsidian Settings → **BRAT** → **Add Beta plugin**.
3. Enter `letschips/crisp-dsh` and click **Add Plugin**.
4. Enable **Crisp DSH** under **Community plugins**.

### Method 2: Manual Installation

1. Download the latest release (`main.js`, `manifest.json`, `styles.css`) from [Releases](https://github.com/letschips/crisp-dsh/releases).
2. Create a folder named `crisp-dsh` in your Obsidian vault plugins directory:
   `<VaultFolder>/.obsidian/plugins/crisp-dsh/`
3. Copy `main.js`, `manifest.json`, and `styles.css` into that folder.
4. Reload Obsidian (`Cmd + R`) and enable **Crisp DSH** in Settings → Community Plugins.

---

## ⚙️ Settings

| Setting | Description | Default |
| :--- | :--- | :--- |
| **Server URL** | DeepSeek Harness Web address | `http://127.0.0.1:3080` |
| **Allow Remote Server** | Explicitly allow a trusted non-loopback DSH server | `Disabled` |
| **Sidebar Mode** | `Auto-Hide (Hover)` / `Manual Toggle` / `Always Show` | `Auto-Hide` |
| **Sidebar Offset** | Internal icon sidebar width compensation | `52px` |
| **Zoom Level** | Interface scaling (85% ~ 105%) | `100%` |
| **Export Folder** | Vault folder path for real-session export | `Topics/self-media/research/content-projects/dsh-explorations` |
| **Export Mode** | `Research Card` (bounded `session/events`) / `Full Evidence` (complete JSONL) | `Research Card` |
| **Research Card Message Limit** | Number of recent logical messages read for a bounded export | `24` |
| **Smart Battery Saver** | Suspend health probes when tab is hidden | `Enabled` |
| **Auto Check Interval** | Background heartbeat probe frequency | `15s` |
| **Auto Start DSH Service** | Start DSH only when the configured address is unreachable | `Disabled` |
| **Auto Open on Start** | Automatically open DSH sidebar on vault load | `Disabled` |

---

## 🔒 Privacy & Security

- **Local by Default**: The plugin accepts only `localhost`, `127.0.0.1`, and `::1` unless remote access is explicitly enabled.
- **Least-Privilege Embed**: The embedded page receives clipboard access only; camera and microphone permissions are not requested.
- **No License / No Activation**: Crisp DSH is 100% free and open-source under the MIT License.
- **Data Isolation**: With the default loopback configuration, vault notes, conversations, and prompts remain on your machine. Remote mode sends DSH traffic to the explicitly configured server.
- **Credential Hygiene**: DSH authentication remains in the service URL/settings when needed for the connection, but exported ANKS notes redact the `token` query parameter.

---

## 📄 License

[MIT License](LICENSE) © 2026 [letschips](https://github.com/letschips)
