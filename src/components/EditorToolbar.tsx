import type { ThemeTokens } from '../lib/editorTheme';
import type { Memo, MemoType } from '../lib/memo';
import { formatRelativeTime, CODE_LANGS } from '../lib/memo';

interface Props {
  content: string;
  currentMemo: Memo | undefined;
  type: MemoType;
  language: string;
  copied: boolean;
  th: ThemeTokens;
  onLanguageChange: (lang: string) => void;
  onCopy: () => void;
}

export default function EditorToolbar({ content, currentMemo, type, language, copied, th, onLanguageChange, onCopy }: Props) {
  return (
    <div class={`flex items-center justify-between px-4 py-2 border-b shrink-0 ${th.toolbar}`}>
      <span class={`text-xs ${th.toolbarMeta}`}>
        {content.length} chars · {content.split('\n').length} lines
        {currentMemo && (
          <span class="ml-2">· saved {formatRelativeTime(currentMemo.updatedAt)}</span>
        )}
      </span>
      <div class="flex items-center gap-2">
        {type === 'code' && (
          <select
            value={language}
            onChange={(e) => onLanguageChange((e.target as HTMLSelectElement).value)}
            class={`text-xs rounded-lg px-2 py-1 border focus:outline-none ${th.langSelect}`}
          >
            {CODE_LANGS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        )}
        <button
          onClick={onCopy}
          class={`text-xs transition-colors px-3 py-1 rounded flex items-center gap-1.5 ${th.copyBtn}`}
        >
          {copied ? (
            <>
              <svg class={`w-3.5 h-3.5 ${th.copySuccess}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span class={th.copySuccess}>Copied</span>
            </>
          ) : (
            <>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
    </div>
  );
}
