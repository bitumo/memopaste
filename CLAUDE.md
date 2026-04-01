# MemoPaste

A browser-based scratchpad for text, markdown, and code. No login required — data lives in the browser. Domain: **memopaste.com**.

## Tech Stack

- **Framework**: AstroJS v6, static output
- **UI**: Preact (via `client:only="preact"` islands)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` plugin)
- **Editor**: CodeMirror 6 (manual extension setup, no `basicSetup`)
- **Storage**: IndexedDB (memo history) + sessionStorage (current session ID) + localStorage (theme preference only)

## Project Structure

```
src/
  pages/
    index.astro       — Homepage: hero + embedded editor
    app.astro         — Full-screen editor at /app
  components/
    MemoEditor.tsx    — Orchestrator: state + event handlers
    EditorHeader.tsx  — Type selector, language selector, theme toggle, new/expand btn
    EditorSidebar.tsx — History panel (full editor only)
    EditorToolbar.tsx — Char/line count, language selector (code mode), copy btn
    CodeEditor.tsx    — CodeMirror 6 wrapper
  lib/
    memo.ts           — Memo type, DB ops, generateId, formatRelativeTime, constants
    editorTheme.ts    — ThemeTokens interface, light/dark token sets, getTheme()
  styles/
    global.css        — @import "tailwindcss" only
```

## Pages

### `/` (index.astro)
- Full-width hero section + embedded editor below

### `/app` (app.astro)
- Full-screen `MemoEditor` 
- Sidebar with memo history

## UI Style

### Design language
- Minimalist, zero-friction aesthetic
- Color palette: violet/purple accent (`violet-500`, `violet-600`) on neutral gray backgrounds
- Dark mode: deep near-black backgrounds (`#0d0520` hero, `gray-950` page)
- Light mode: soft violet tint (`violet-50`) fading to white
- Font: `font-mono` for the editor UI; `font-sans` for the brand/logo

### Theme system
- Dark/light toggled by adding/removing `dark` class on `<html>`
- Tailwind `dark:` variants used throughout (prefer over CSS custom properties)
- Only exceptions kept as CSS custom properties: grid pattern color (`--hero-grid`), page gradient colors (`--page-from`, `--page-to`) — these can't be expressed in Tailwind
- Theme preference persisted in `localStorage` under key `memopaste_theme`
- Theme token object in `src/lib/editorTheme.ts` (`getTheme(isDark)`) drives all component colors

## User Interactions

### Memo types
- **Plain Text**: CodeMirror with line numbers, no syntax highlighting, no bracket matching/autocomplete
- **Markdown**: Full CodeMirror markdown mode with syntax highlighting
- **Code**: CodeMirror with language-specific highlighting, bracket matching, autocompletion, fold gutter
- Language selector appears in toolbar only when type = `code`
- Type switching is instant; layout never shifts (language selector conditionally rendered in toolbar)

### Session & persistence
- On first visit / new tab: generate a new memo ID, store in `sessionStorage`; do NOT save to IndexedDB until content is typed
- On page refresh: restore session from `sessionStorage` ID → load from IndexedDB
- On content change: debounced 500ms save to IndexedDB (last ~500ms of keystrokes may be lost on hard refresh — acceptable)
- `localStorage` used for theme preference
- `sessionStorage` used for current memo ID (`memopaste_current_id`)
- IndexedDB (`memopaste` DB, `memos` store) holds full memo history

## Code Conventions

- Prefer Tailwind `dark:` variants over CSS custom properties; use arbitrary values (`[#hex]`) for colors without a direct Tailwind equivalent
- Reuse components when used in multiple places
- `ThemeTokens` passed as `th` prop to sub-components — never hardcode theme colors in components
- `CodeEditor.tsx` uses `Compartment` for hot-swapping language, theme, highlight, and code extensions without remounting
- No `basicSetup` — extensions are manually composed so plain text mode can disable auto-indent/bracket matching
