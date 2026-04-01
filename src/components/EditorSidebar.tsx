import type { ThemeTokens } from '../lib/editorTheme';
import type { Memo } from '../lib/memo';
import { formatRelativeTime } from '../lib/memo';

interface Props {
  open: boolean;
  memos: Memo[];
  currentId: string;
  th: ThemeTokens;
  onClose: () => void;
  onLoad: (memo: Memo) => void;
  onDelete: (id: string) => void;
}

export default function EditorSidebar({ open, memos, currentId, th, onClose, onLoad, onDelete }: Props) {
  return (
    <aside
      class={`absolute inset-y-0 left-0 z-20 w-72 border-r flex flex-col transform transition-transform duration-200 ${th.sidebar} ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div class={`flex items-center justify-between px-4 py-3 border-b ${th.sidebarHeader}`}>
        <span class={`text-sm font-medium ${th.sidebarTitle}`}>History</span>
        <button onClick={onClose} class={th.sidebarClose}>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto">
        {memos.length === 0 && (
          <p class={`text-xs text-center mt-8 ${th.sidebarEmptyMsg}`}>No memos yet</p>
        )}
        {memos.map((memo) => (
          <div
            key={memo.id}
            onClick={() => onLoad(memo)}
            class={`group flex items-start gap-2 px-4 py-3 cursor-pointer border-b transition-colors ${th.sidebarItem} ${
              memo.id === currentId ? th.sidebarItemActive : ''
            }`}
          >
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <span class={`text-xs uppercase tracking-wide ${th.sidebarType}`}>{memo.type}</span>
                {memo.type === 'code' && memo.language && (
                  <span class={`text-xs ${th.sidebarLang}`}>{memo.language}</span>
                )}
              </div>
              <p class={`text-xs truncate ${th.sidebarPreview}`}>
                {memo.content.trim() || <span class={th.sidebarEmpty}>empty</span>}
              </p>
              <p class={`text-xs mt-1 ${th.sidebarTime}`}>{formatRelativeTime(memo.updatedAt)}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(memo.id); }}
              class={`opacity-0 group-hover:opacity-100 p-1 transition-all shrink-0 ${th.sidebarDeleteBtn}`}
              title="Delete"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
