import { useState, useEffect, useRef, useCallback } from 'preact/hooks';
import { getTheme } from '../lib/editorTheme';
import {
  type Memo, type MemoType,
  saveMemo, getAllMemos, deleteMemo,
  generateId,
} from '../lib/memo';
import CodeEditor from './CodeEditor';
import EditorHeader from './EditorHeader';
import EditorSidebar from './EditorSidebar';
import EditorToolbar from './EditorToolbar';

const CURRENT_ID_KEY   = 'memopaste_current_id';
const CURRENT_TYPE_KEY = 'memopaste_current_type';
const CURRENT_LANG_KEY = 'memopaste_current_lang';
const THEME_KEY        = 'memopaste_theme';

interface Props {
  embedded?: boolean;
}

export default function MemoEditor({ embedded = false }: Props) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [currentId, setCurrentId] = useState<string>('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<MemoType>(() => (sessionStorage.getItem(CURRENT_TYPE_KEY) as MemoType) || 'text');
  const [language, setLanguage] = useState(() => sessionStorage.getItem(CURRENT_LANG_KEY) || 'javascript');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === 'dark');
  const saveTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentIdRef = useRef(currentId);

  const th = getTheme(dark);

  // Keep ref in sync so debounce always reads the latest ID
  currentIdRef.current = currentId;

  // Listen for page-level theme toggle (used on homepage)
  useEffect(() => {
    const handler = (e: Event) => setDark((e as CustomEvent<{ dark: boolean }>).detail.dark);
    window.addEventListener('memopaste-theme', handler);
    return () => window.removeEventListener('memopaste-theme', handler);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  }

  // Load memos and restore session
  useEffect(() => {
    getAllMemos().then((all) => {
      const sorted = all.sort((a, b) => b.updatedAt - a.updatedAt);
      setMemos(sorted);

      const sessionId = sessionStorage.getItem(CURRENT_ID_KEY);
      if (sessionId) {
        // Session already has an ID — load its data from IndexedDB
        const memo = sorted.find((m) => m.id === sessionId);
        if (memo) {
          setCurrentId(memo.id);
          setContent(memo.content);
          setType(memo.type);
          sessionStorage.setItem(CURRENT_TYPE_KEY, memo.type);
          if (memo.language) { setLanguage(memo.language); sessionStorage.setItem(CURRENT_LANG_KEY, memo.language); }
        } else {
          createNew();
        }
      } else {
        // No session ID yet — generate one
        createNew();
      }
    }).catch(() => createNew());
  }, []);

  function loadMemo(memo: Memo) {
    setCurrentId(memo.id);
    setContent(memo.content);
    setType(memo.type);
    sessionStorage.setItem(CURRENT_ID_KEY, memo.id);
    sessionStorage.setItem(CURRENT_TYPE_KEY, memo.type);
    if (memo.language) { setLanguage(memo.language); sessionStorage.setItem(CURRENT_LANG_KEY, memo.language); }
    setSidebarOpen(false);
  }

  function createNew() {
    const id = generateId();
    setCurrentId(id);
    setContent('');
    setType('text');
    setLanguage('javascript');
    sessionStorage.setItem(CURRENT_ID_KEY, id);
    sessionStorage.setItem(CURRENT_TYPE_KEY, 'text');
    sessionStorage.setItem(CURRENT_LANG_KEY, 'javascript');
    setSidebarOpen(false);
  }

  const persistMemo = useCallback(
    (val: string, t: MemoType, lang: string, id: string) => {
      const memo: Memo = { id, content: val, type: t, language: lang, updatedAt: Date.now() };
      saveMemo(memo);
      setMemos((prev) => {
        const without = prev.filter((m) => m.id !== id);
        return [memo, ...without];
      });
    },
    []
  );

  function handleContentChange(val: string) {
    setContent(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => persistMemo(val, type, language, currentIdRef.current), 500);
  }

  function handleTypeChange(tp: MemoType) {
    setType(tp);
    sessionStorage.setItem(CURRENT_TYPE_KEY, tp);
    persistMemo(content, tp, language, currentId);
  }

  function handleLanguageChange(lang: string) {
    setLanguage(lang);
    sessionStorage.setItem(CURRENT_LANG_KEY, lang);
    persistMemo(content, type, lang, currentId);
  }

  async function handleDelete(id: string) {
    await deleteMemo(id);
    const updated = memos.filter((m) => m.id !== id);
    setMemos(updated);
    if (id === currentId) {
      if (updated.length > 0) {
        loadMemo(updated[0]);
      } else {
        createNew();
      }
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const currentMemo = memos.find((m) => m.id === currentId);

  return (
    <div class={`flex flex-col font-mono ${embedded ? 'h-full' : 'h-screen'} ${th.root}`}>
      <EditorHeader
        embedded={embedded}
        dark={dark}
        type={type}
        th={th}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onTypeChange={handleTypeChange}
        onToggleTheme={toggleTheme}
        onNew={createNew}
      />

      <div class="flex flex-1 overflow-hidden relative">
        {!embedded && (
          <EditorSidebar
            open={sidebarOpen}
            memos={memos}
            currentId={currentId}
            th={th}
            onClose={() => setSidebarOpen(false)}
            onLoad={loadMemo}
            onDelete={handleDelete}
          />
        )}

        {/* Overlay */}
        {!embedded && sidebarOpen && (
          <div
            class={`absolute inset-0 z-10 ${th.overlay}`}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main class="flex-1 flex flex-col overflow-hidden">
          <EditorToolbar
            content={content}
            currentMemo={currentMemo}
            type={type}
            language={language}
            copied={copied}
            th={th}
            onLanguageChange={handleLanguageChange}
            onCopy={handleCopy}
          />

          <div class="flex-1 relative overflow-hidden">
            <CodeEditor
              value={content}
              onChange={handleContentChange}
              language={language}
              isMarkdown={type === 'markdown'}
              plain={type === 'text'}
              dark={dark}
              placeholder={
                type === 'text'
                  ? 'Paste or type your text here…'
                  : type === 'markdown'
                  ? '# Start writing markdown…'
                  : `// Paste ${language} code here…`
              }
            />
          </div>
        </main>
      </div>
    </div>
  );
}
