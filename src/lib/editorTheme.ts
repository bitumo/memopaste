// Theme token sets — indexed by dark boolean for easy lookup

export interface ThemeTokens {
  root: string;
  header: string;
  menuBtn: string;
  typeBar: string;
  typeActive: string;
  typeInactive: string;
  langSelect: string;
  sidebar: string;
  sidebarHeader: string;
  sidebarTitle: string;
  sidebarClose: string;
  sidebarItem: string;
  sidebarItemActive: string;
  sidebarType: string;
  sidebarLang: string;
  sidebarPreview: string;
  sidebarEmpty: string;
  sidebarTime: string;
  sidebarDeleteBtn: string;
  sidebarEmptyMsg: string;
  overlay: string;
  toolbar: string;
  toolbarMeta: string;
  copyBtn: string;
  copySuccess: string;
}

const light: ThemeTokens = {
  root: 'bg-white text-gray-900',
  header: 'border-gray-200 bg-white',
  menuBtn: 'hover:bg-gray-100',
  typeBar: 'bg-gray-100',
  typeActive: 'bg-violet-600 text-white',
  typeInactive: 'text-gray-500 hover:text-gray-800',
  langSelect: 'bg-white text-gray-700 border-gray-300 focus:border-violet-500',
  sidebar: 'bg-gray-50 border-gray-200',
  sidebarHeader: 'border-gray-200',
  sidebarTitle: 'text-gray-700',
  sidebarClose: 'text-gray-400 hover:text-gray-700',
  sidebarItem: 'hover:bg-gray-100 border-gray-100',
  sidebarItemActive: 'bg-violet-50 border-l-2 border-l-violet-500',
  sidebarType: 'text-violet-600',
  sidebarLang: 'text-gray-400',
  sidebarPreview: 'text-gray-500',
  sidebarEmpty: 'italic text-gray-400',
  sidebarTime: 'text-gray-400',
  sidebarDeleteBtn: 'text-gray-300 hover:text-red-500',
  sidebarEmptyMsg: 'text-gray-400',
  overlay: 'bg-black/20',
  toolbar: 'border-gray-200/80',
  toolbarMeta: 'text-gray-400',
  copyBtn: 'text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200',
  copySuccess: 'text-green-600',
};

const dark: ThemeTokens = {
  root: 'bg-gray-950 text-gray-100',
  header: 'border-gray-800 bg-gray-950',
  menuBtn: 'hover:bg-gray-800',
  typeBar: 'bg-gray-800',
  typeActive: 'bg-violet-600 text-white',
  typeInactive: 'text-gray-400 hover:text-gray-200',
  langSelect: 'bg-gray-800 text-gray-300 border-gray-700 focus:border-violet-500',
  sidebar: 'bg-gray-900 border-gray-800',
  sidebarHeader: 'border-gray-800',
  sidebarTitle: 'text-gray-300',
  sidebarClose: 'text-gray-500 hover:text-gray-300',
  sidebarItem: 'hover:bg-gray-800 border-gray-800/50',
  sidebarItemActive: 'bg-gray-800 border-l-2 border-l-violet-500',
  sidebarType: 'text-violet-400',
  sidebarLang: 'text-gray-500',
  sidebarPreview: 'text-gray-400',
  sidebarEmpty: 'italic text-gray-600',
  sidebarTime: 'text-gray-600',
  sidebarDeleteBtn: 'text-gray-600 hover:text-red-400',
  sidebarEmptyMsg: 'text-gray-600',
  overlay: 'bg-black/40',
  toolbar: 'border-gray-800/50',
  toolbarMeta: 'text-gray-600',
  copyBtn: 'text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700',
  copySuccess: 'text-green-400',
};

export const editorTheme = { light, dark };

export function getTheme(isDark: boolean): ThemeTokens {
  return isDark ? dark : light;
}
