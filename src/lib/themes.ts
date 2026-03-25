export interface ThemeConfig {
  id: string;
  name: string;
  vars: Record<string, string>;
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'dark',
    name: 'Dark',
    vars: {
      '--background': '220 20% 4%',
      '--foreground': '210 20% 95%',
      '--card': '220 18% 8%',
      '--card-foreground': '210 20% 95%',
      '--popover': '220 18% 8%',
      '--popover-foreground': '210 20% 95%',
      '--secondary': '220 15% 14%',
      '--secondary-foreground': '210 20% 90%',
      '--muted': '220 12% 12%',
      '--muted-foreground': '215 12% 55%',
      '--accent': '220 15% 16%',
      '--accent-foreground': '210 20% 95%',
      '--border': '220 12% 16%',
      '--input': '220 12% 16%',
    },
  },
  {
    id: 'light',
    name: 'Light',
    vars: {
      '--background': '0 0% 97%',
      '--foreground': '220 20% 10%',
      '--card': '0 0% 100%',
      '--card-foreground': '220 20% 10%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '220 20% 10%',
      '--secondary': '220 10% 92%',
      '--secondary-foreground': '220 15% 20%',
      '--muted': '220 10% 94%',
      '--muted-foreground': '215 12% 45%',
      '--accent': '220 10% 90%',
      '--accent-foreground': '220 20% 10%',
      '--border': '220 10% 85%',
      '--input': '220 10% 85%',
    },
  },
  {
    id: 'amoled',
    name: 'AMOLED Black',
    vars: {
      '--background': '0 0% 0%',
      '--foreground': '0 0% 95%',
      '--card': '0 0% 4%',
      '--card-foreground': '0 0% 95%',
      '--popover': '0 0% 4%',
      '--popover-foreground': '0 0% 95%',
      '--secondary': '0 0% 8%',
      '--secondary-foreground': '0 0% 85%',
      '--muted': '0 0% 6%',
      '--muted-foreground': '0 0% 50%',
      '--accent': '0 0% 10%',
      '--accent-foreground': '0 0% 95%',
      '--border': '0 0% 12%',
      '--input': '0 0% 12%',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight Blue',
    vars: {
      '--background': '230 30% 6%',
      '--foreground': '220 20% 95%',
      '--card': '230 28% 10%',
      '--card-foreground': '220 20% 95%',
      '--popover': '230 28% 10%',
      '--popover-foreground': '220 20% 95%',
      '--secondary': '230 25% 16%',
      '--secondary-foreground': '220 20% 90%',
      '--muted': '230 20% 13%',
      '--muted-foreground': '225 15% 50%',
      '--accent': '230 25% 18%',
      '--accent-foreground': '220 20% 95%',
      '--border': '230 20% 18%',
      '--input': '230 20% 18%',
    },
  },
  {
    id: 'forest',
    name: 'Forest Green',
    vars: {
      '--background': '150 20% 5%',
      '--foreground': '140 15% 93%',
      '--card': '150 18% 9%',
      '--card-foreground': '140 15% 93%',
      '--popover': '150 18% 9%',
      '--popover-foreground': '140 15% 93%',
      '--secondary': '150 15% 14%',
      '--secondary-foreground': '140 15% 88%',
      '--muted': '150 12% 12%',
      '--muted-foreground': '145 10% 48%',
      '--accent': '150 15% 16%',
      '--accent-foreground': '140 15% 93%',
      '--border': '150 12% 16%',
      '--input': '150 12% 16%',
    },
  },
];

export function applyTheme(themeId: string) {
  const theme = THEMES.find(t => t.id === themeId);
  if (!theme) return;
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([prop, value]) => {
    root.style.setProperty(prop, value);
  });
  localStorage.setItem('sv-theme', themeId);
}

export function applyAccent(accent: string) {
  document.documentElement.style.setProperty('--primary', accent);
  document.documentElement.style.setProperty('--ring', accent);
  localStorage.setItem('sv-accent', accent);
}

export function initTheme() {
  const themeId = localStorage.getItem('sv-theme') || 'dark';
  const accent = localStorage.getItem('sv-accent') || '0 85% 55%';
  applyTheme(themeId);
  applyAccent(accent);
}
