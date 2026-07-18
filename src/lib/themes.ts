export interface ThemeConfig {
  id: string;
  name: string;
  vars: Record<string, string>;
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'dark',
    name: 'Liquid Dark',
    vars: {
      '--background': '222 40% 6%',
      '--foreground': '220 25% 96%',
      '--card': '222 32% 10%',
      '--card-foreground': '220 25% 96%',
      '--popover': '222 32% 10%',
      '--popover-foreground': '220 25% 96%',
      '--secondary': '222 25% 14%',
      '--secondary-foreground': '220 20% 92%',
      '--muted': '222 22% 12%',
      '--muted-foreground': '220 15% 65%',
      '--accent': '222 25% 16%',
      '--accent-foreground': '220 25% 96%',
      '--border': '220 30% 22%',
      '--input': '220 30% 22%',
    },
  },
  {
    id: 'light',
    name: 'Cool Gray Glass',
    vars: {
      '--background': '215 25% 92%',
      '--foreground': '222 45% 10%',
      '--card': '215 30% 97%',
      '--card-foreground': '222 45% 10%',
      '--popover': '215 30% 97%',
      '--popover-foreground': '222 45% 10%',
      '--secondary': '215 20% 86%',
      '--secondary-foreground': '222 40% 15%',
      '--muted': '215 18% 88%',
      '--muted-foreground': '222 15% 40%',
      '--accent': '215 20% 84%',
      '--accent-foreground': '222 45% 10%',
      '--border': '215 20% 78%',
      '--input': '215 20% 78%',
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
