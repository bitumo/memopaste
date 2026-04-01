import { useEffect, useRef } from 'preact/hooks';
import {
  EditorView, lineNumbers, highlightActiveLineGutter, highlightSpecialChars,
  drawSelection, dropCursor, rectangularSelection, highlightActiveLine,
  keymap, placeholder as cmPlaceholder,
} from '@codemirror/view';
import { EditorState, Compartment } from '@codemirror/state';
import { history, defaultKeymap, historyKeymap } from '@codemirror/commands';
import {
  syntaxHighlighting, HighlightStyle, StreamLanguage,
  indentOnInput, bracketMatching, foldGutter, foldKeymap,
} from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { tags } from '@lezer/highlight';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { rust } from '@codemirror/lang-rust';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { json } from '@codemirror/lang-json';
import { sql } from '@codemirror/lang-sql';
import { markdown } from '@codemirror/lang-markdown';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { go } from '@codemirror/legacy-modes/mode/go';

// ── Language map ──────────────────────────────────────────────────────────────

function getLanguageExt(lang: string) {
  switch (lang) {
    case 'javascript': return javascript({ jsx: true });
    case 'typescript': return javascript({ typescript: true, jsx: true });
    case 'python':     return python();
    case 'rust':       return rust();
    case 'go':         return StreamLanguage.define(go);
    case 'java':       return java();
    case 'c':
    case 'c++':        return cpp();
    case 'css':        return css();
    case 'html':       return html();
    case 'json':       return json();
    case 'sql':        return sql();
    case 'bash':       return StreamLanguage.define(shell);
    default:           return [];
  }
}

// ── Highlight styles ──────────────────────────────────────────────────────────

const lightHighlight = HighlightStyle.define([
  { tag: tags.keyword,                          color: '#7c3aed', fontWeight: '600' },
  { tag: tags.comment,                          color: '#9ca3af', fontStyle: 'italic' },
  { tag: tags.lineComment,                      color: '#9ca3af', fontStyle: 'italic' },
  { tag: tags.blockComment,                     color: '#9ca3af', fontStyle: 'italic' },
  { tag: tags.string,                           color: '#16a34a' },
  { tag: tags.special(tags.string),             color: '#15803d' },
  { tag: tags.number,                           color: '#ea580c' },
  { tag: tags.bool,                             color: '#7c3aed' },
  { tag: tags.null,                             color: '#7c3aed' },
  { tag: tags.operator,                         color: '#4b5563' },
  { tag: tags.punctuation,                      color: '#6b7280' },
  { tag: tags.function(tags.variableName),      color: '#2563eb' },
  { tag: tags.function(tags.propertyName),      color: '#2563eb' },
  { tag: tags.className,                        color: '#b45309' },
  { tag: tags.definition(tags.variableName),    color: '#1d4ed8' },
  { tag: tags.typeName,                         color: '#0891b2' },
  { tag: tags.propertyName,                     color: '#374151' },
  { tag: tags.angleBracket,                     color: '#6b7280' },
  { tag: tags.tagName,                          color: '#dc2626' },
  { tag: tags.attributeName,                    color: '#d97706' },
  { tag: tags.attributeValue,                   color: '#16a34a' },
  { tag: tags.meta,                             color: '#6b7280' },
  { tag: tags.heading,                          color: '#7c3aed', fontWeight: '700' },
  { tag: tags.emphasis,                         fontStyle: 'italic' },
  { tag: tags.strong,                           fontWeight: '700' },
  { tag: tags.strikethrough,                    textDecoration: 'line-through' },
  { tag: tags.link,                             color: '#2563eb', textDecoration: 'underline' },
  { tag: tags.url,                              color: '#2563eb' },
  { tag: tags.atom,                             color: '#7c3aed' },
  { tag: tags.variableName,                     color: '#1f2937' },
]);

const darkHighlight = HighlightStyle.define([
  { tag: tags.keyword,                          color: '#c792ea', fontWeight: '600' },
  { tag: tags.comment,                          color: '#4b5563', fontStyle: 'italic' },
  { tag: tags.lineComment,                      color: '#4b5563', fontStyle: 'italic' },
  { tag: tags.blockComment,                     color: '#4b5563', fontStyle: 'italic' },
  { tag: tags.string,                           color: '#a5d6a7' },
  { tag: tags.special(tags.string),             color: '#80cbc4' },
  { tag: tags.number,                           color: '#f78c6c' },
  { tag: tags.bool,                             color: '#c792ea' },
  { tag: tags.null,                             color: '#c792ea' },
  { tag: tags.operator,                         color: '#89ddff' },
  { tag: tags.punctuation,                      color: '#6b7280' },
  { tag: tags.function(tags.variableName),      color: '#82aaff' },
  { tag: tags.function(tags.propertyName),      color: '#82aaff' },
  { tag: tags.className,                        color: '#ffcb6b' },
  { tag: tags.definition(tags.variableName),    color: '#82aaff' },
  { tag: tags.typeName,                         color: '#80cbc4' },
  { tag: tags.propertyName,                     color: '#f07178' },
  { tag: tags.angleBracket,                     color: '#89ddff' },
  { tag: tags.tagName,                          color: '#f07178' },
  { tag: tags.attributeName,                    color: '#ffcb6b' },
  { tag: tags.attributeValue,                   color: '#a5d6a7' },
  { tag: tags.meta,                             color: '#4b5563' },
  { tag: tags.heading,                          color: '#c792ea', fontWeight: '700' },
  { tag: tags.emphasis,                         fontStyle: 'italic' },
  { tag: tags.strong,                           fontWeight: '700' },
  { tag: tags.strikethrough,                    textDecoration: 'line-through' },
  { tag: tags.link,                             color: '#80cbc4', textDecoration: 'underline' },
  { tag: tags.url,                              color: '#80cbc4' },
  { tag: tags.atom,                             color: '#c792ea' },
  { tag: tags.variableName,                     color: '#e5e7eb' },
]);

// ── Editor themes ─────────────────────────────────────────────────────────────

const lightEditorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '14px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    backgroundColor: '#ffffff',
  },
  '.cm-scroller': { overflow: 'auto', lineHeight: '1.75' },
  '.cm-content': { padding: '24px 24px 24px 0', caretColor: '#7c3aed', color: '#1f2937' },
  '.cm-line': { paddingLeft: '8px' },
  '.cm-gutters': {
    backgroundColor: '#f9fafb',
    borderRight: '1px solid #e5e7eb',
    color: '#9ca3af',
    paddingRight: '4px',
    minWidth: '40px',
  },
  '.cm-gutter': { userSelect: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { paddingLeft: '8px', paddingRight: '12px' },
  '.cm-activeLineGutter': { backgroundColor: '#f3f4f6', color: '#6b7280' },
  '.cm-activeLine': { backgroundColor: '#f5f3ff30' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#7c3aed', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground': { backgroundColor: '#ddd6fe' },
  '.cm-selectionBackground': { backgroundColor: '#ddd6fe' },
  '.cm-selectionMatch': { backgroundColor: '#c4b5fd40' },
  '.cm-matchingBracket': { backgroundColor: '#ddd6fe', outline: '1px solid #a78bfa' },
  '.cm-tooltip': { backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '6px' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#ede9fe', color: '#5b21b6' },
  '.cm-foldGutter': { cursor: 'pointer' },
  '.cm-placeholder': { color: '#d1d5db' },
}, { dark: false });

const darkEditorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '14px',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    backgroundColor: '#030712',
  },
  '.cm-scroller': { overflow: 'auto', lineHeight: '1.75' },
  '.cm-content': { padding: '24px 24px 24px 0', caretColor: '#a78bfa', color: '#e5e7eb' },
  '.cm-line': { paddingLeft: '8px' },
  '.cm-gutters': {
    backgroundColor: '#030712',
    borderRight: '1px solid #1f2937',
    color: '#374151',
    paddingRight: '4px',
    minWidth: '40px',
  },
  '.cm-gutter': { userSelect: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { paddingLeft: '8px', paddingRight: '12px' },
  '.cm-activeLineGutter': { backgroundColor: '#0f172a', color: '#6b7280' },
  '.cm-activeLine': { backgroundColor: '#ffffff06' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#a78bfa', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground': { backgroundColor: '#4c1d9555' },
  '.cm-selectionBackground': { backgroundColor: '#4c1d9555' },
  '.cm-selectionMatch': { backgroundColor: '#7c3aed25' },
  '.cm-matchingBracket': { backgroundColor: '#4c1d9550', outline: '1px solid #7c3aed' },
  '.cm-tooltip': { backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '6px' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#4c1d95', color: '#ddd6fe' },
  '.cm-foldGutter': { cursor: 'pointer' },
  '.cm-placeholder': { color: '#374151' },
}, { dark: true });

// ── Component ─────────────────────────────────────────────────────────────────

// Extensions only for code/markdown (not plain text)
function getCodeExtensions() {
  return [
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    foldGutter(),
    keymap.of([...closeBracketsKeymap, ...foldKeymap, ...completionKeymap]),
  ];
}

interface Props {
  value: string;
  onChange: (val: string) => void;
  language: string;
  isMarkdown: boolean;
  plain: boolean;
  dark: boolean;
  placeholder?: string;
}

export default function CodeEditor({ value, onChange, language, isMarkdown, plain, dark, placeholder }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const langCompartment = useRef(new Compartment());
  const themeCompartment = useRef(new Compartment());
  const highlightCompartment = useRef(new Compartment());
  const codeCompartment = useRef(new Compartment());
  // Prevent feedback loop: ignore doc-change events we triggered ourselves
  const skipNextUpdate = useRef(false);

  // Mount editor once
  useEffect(() => {
    if (!containerRef.current) return;

    const langExt = isMarkdown ? markdown({ addKeymap: true }) : getLanguageExt(language);
    const themeExt = dark ? darkEditorTheme : lightEditorTheme;
    const hlExt = plain ? [] : syntaxHighlighting(dark ? darkHighlight : lightHighlight);

    const baseExtensions = [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      drawSelection(),
      dropCursor(),
      EditorState.allowMultipleSelections.of(true),
      rectangularSelection(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap]),
    ];

    const extensions = [
      ...baseExtensions,
      langCompartment.current.of(langExt),
      themeCompartment.current.of(themeExt),
      highlightCompartment.current.of(hlExt),
      codeCompartment.current.of(plain ? [] : getCodeExtensions()),
      EditorView.lineWrapping,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          if (skipNextUpdate.current) { skipNextUpdate.current = false; return; }
          onChange(update.state.doc.toString());
        }
      }),
      ...(placeholder ? [cmPlaceholder(placeholder)] : []),
    ];

    const view = new EditorView({
      state: EditorState.create({ doc: value, extensions }),
      parent: containerRef.current,
    });

    viewRef.current = view;
    return () => { view.destroy(); viewRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g. switching memos)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      skipNextUpdate.current = true;
      view.dispatch({ changes: { from: 0, to: current.length, insert: value } });
    }
  }, [value]);

  // Reconfigure language
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const langExt = isMarkdown ? markdown({ addKeymap: true }) : getLanguageExt(language);
    view.dispatch({ effects: langCompartment.current.reconfigure(langExt) });
  }, [language, isMarkdown]);

  // Reconfigure code-specific extensions when switching plain ↔ code/markdown
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        codeCompartment.current.reconfigure(plain ? [] : getCodeExtensions()),
        highlightCompartment.current.reconfigure(
          plain ? [] : syntaxHighlighting(dark ? darkHighlight : lightHighlight)
        ),
      ],
    });
  }, [plain]);

  // Reconfigure theme + highlight
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        themeCompartment.current.reconfigure(dark ? darkEditorTheme : lightEditorTheme),
        ...(!plain ? [highlightCompartment.current.reconfigure(
          syntaxHighlighting(dark ? darkHighlight : lightHighlight)
        )] : []),
      ],
    });
  }, [dark]);

  return <div ref={containerRef} class="absolute inset-0 overflow-hidden" />;
}
