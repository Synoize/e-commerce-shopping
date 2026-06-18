export const themesPresets = {
  blinkit: {
    name: 'Blinkit Classic',
    primary: '255 197 12',
    secondary: '12 131 31',
    accent: '30 41 59',
    colorClass: 'from-yellow-400 to-green-600'
  },
  indigo: {
    name: 'Cosmic Indigo',
    primary: '99 102 241',
    secondary: '168 85 247',
    accent: '6 182 212',
    colorClass: 'from-indigo-500 to-purple-500'
  },
  emerald: {
    name: 'Emerald Aurora',
    primary: '16 185 129',
    secondary: '20 184 166',
    accent: '6 182 212',
    colorClass: 'from-emerald-500 to-teal-500'
  },
  rose: {
    name: 'Crimson Rose',
    primary: '244 63 94',
    secondary: '236 72 153',
    accent: '245 158 11',
    colorClass: 'from-rose-500 to-pink-500'
  }
};

export const applyTheme = (themeKey) => {
  const selectedTheme = themesPresets[themeKey] || themesPresets.blinkit;
  const root = document.documentElement;
  root.style.setProperty('--color-primary', selectedTheme.primary);
  root.style.setProperty('--color-secondary', selectedTheme.secondary);
  root.style.setProperty('--color-accent', selectedTheme.accent);
  localStorage.setItem('colorTheme', themeKey);
};

export const getStoredTheme = () => {
  return localStorage.getItem('colorTheme') || 'blinkit';
};
export const initTheme = () => {
  const current = getStoredTheme();
  applyTheme(current);
};
