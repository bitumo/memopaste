import type { ThemeTokens } from '../lib/editorTheme';
import type { MemoType } from '../lib/memo';
import { TYPE_LABELS } from '../lib/memo';

interface Props {
  embedded: boolean;
  dark: boolean;
  type: MemoType;
  th: ThemeTokens;
  onToggleSidebar: () => void;
  onTypeChange: (t: MemoType) => void;
  onToggleTheme: () => void;
  onNew: () => void;
}

export default function EditorHeader({
  embedded, dark, type, th,
  onToggleSidebar, onTypeChange, onToggleTheme, onNew,
}: Props) {
  return (
    <header class={`flex items-center justify-between px-4 py-3 border-b shrink-0 ${th.header}`}>
      <div class="flex items-center gap-3">
        {!embedded && (
          <button
            onClick={onToggleSidebar}
            class={`p-1.5 rounded transition-colors ${th.menuBtn}`}
            title="History"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        {!embedded && (
          <a href="/" class="flex items-center gap-2 no-underline font-sans">
            <img src="/logo.svg" alt="MemoPaste logo" class="w-7 h-7 shrink-0" />
            <span class="text-xl font-brand font-bold tracking-tight">
              <span class="text-violet-500">Memo</span>Paste
            </span>
          </a>
        )}
      </div>

      <div class="flex items-center gap-2">
        {/* Type selector */}
        <div class={`flex rounded-lg p-0.5 gap-0.5 ${th.typeBar}`}>
          {(['text', 'markdown', 'code'] as MemoType[]).map((tp) => (
            <button
              key={tp}
              onClick={() => onTypeChange(tp)}
              class={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                type === tp ? th.typeActive : th.typeInactive
              }`}
            >
              {TYPE_LABELS[tp]}
            </button>
          ))}
        </div>

        {/* Theme toggle — hidden in embedded mode (handled at page level) */}
        {!embedded && (
          <button
            onClick={onToggleTheme}
            class={`p-1.5 rounded transition-colors ${th.menuBtn}`}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? (
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m8.66-9h-1M4.34 12h-1m15.07-6.07-.71.71M6.34 17.66l-.71.71m12.73 0-.71-.71M6.34 6.34l-.71-.71M12 7a5 5 0 100 10A5 5 0 0012 7z" />
              </svg>
            ) : (
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
        )}

        {embedded ? (
          <a
            href="/app"
            class={`p-1.5 rounded transition-colors ${th.menuBtn}`}
            title="Open full editor"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
            </svg>
          </a>
        ) : (
          <button
            onClick={onNew}
            class="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs rounded-lg transition-colors font-medium"
          >
            + New
          </button>
        )}
      </div>
    </header>
  );
}
