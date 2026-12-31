import { describe, expect, it } from 'vitest';
import html from '../index.html?raw';
import css from './styles.css?raw';
import workflow from '../.github/workflows/pages.yml?raw';
import viteConfig from '../vite.config.ts?raw';
import { DOWNLOAD_URL, RELEASES_URL, REPO_URL, applyConfig } from './config';

const doc = (): Document => new DOMParser().parseFromString(applyConfig(html), 'text/html');
const norm = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim();

describe('page structure and content (FR-1)', () => {
  it('has one h1, one hero CTA row, one advantages block and one footer', () => {
    const d = doc();
    expect(d.querySelectorAll('h1')).toHaveLength(1);
    expect(d.querySelectorAll('header')).toHaveLength(1);
    expect(d.querySelectorAll('main')).toHaveLength(1);
    expect(d.querySelectorAll('footer')).toHaveLength(1);
    expect(d.querySelectorAll('.hero__actions')).toHaveLength(1);
    expect(d.querySelectorAll('.advantages')).toHaveLength(1);
    expect(d.querySelectorAll('.advantages .advantage')).toHaveLength(3);
  });

  it('is in Russian and shows the required content', () => {
    const d = doc();
    const text = norm(d.body.textContent);
    expect(d.documentElement.getAttribute('lang')).toBe('ru');
    expect(norm(d.querySelector('h1')?.textContent)).toBe('Minecraft запускается в один клик.');
    expect(text).toContain('MClauncher');
    expect(text).toContain('Лёгкий');
    expect(text).toContain('Без рекламы');
    expect(text).toContain('Сам всё скачает');
    expect(text).toContain('Скачать для Windows');
    expect(text).toContain('GitHub');
  });

  it('has no template or placeholder leftovers', () => {
    const d = doc();
    const text = `${norm(d.body.textContent)} ${html}`;
    for (const bad of ['TODO', 'Lorem', 'React', 'Vite', 'localhost', 'example.com']) {
      expect(text).not.toContain(bad);
    }
  });

  it('has exactly two buttons and one footer text link', () => {
    const d = doc();
    expect(d.querySelectorAll('button')).toHaveLength(0);
    expect(d.querySelectorAll('input, select, textarea')).toHaveLength(0);
    expect(d.querySelectorAll('a[href]')).toHaveLength(3);
    expect(d.querySelectorAll('.hero__actions a[href]')).toHaveLength(2);
    expect(d.querySelectorAll('footer a[href]')).toHaveLength(1);
  });

  it('keeps focus order: primary button, github icon, footer link', () => {
    const d = doc();
    const links = [...d.querySelectorAll<HTMLAnchorElement>('.page a[href]')];
    expect(links).toHaveLength(3);
    expect(links[0].classList.contains('btn--download')).toBe(true);
    expect(links[1].classList.contains('btn--github')).toBe(true);
    expect(links[2].classList.contains('footer__link')).toBe(true);
  });
});

describe('primary download button (FR-2)', () => {
  it('is a plain anchor with the direct .exe URL and the required label', () => {
    const d = doc();
    const btn = d.querySelector<HTMLAnchorElement>('.hero__actions .btn--download');
    expect(btn).not.toBeNull();
    expect(btn!.tagName).toBe('A');
    expect(btn!.getAttribute('href')).toBe(DOWNLOAD_URL);
    expect(DOWNLOAD_URL).toMatch(/^https:\/\/github\.com\/w4attack\/MClauncher\/releases\/latest\/download\/.+\.exe$/);
    expect(norm(btn!.textContent)).toContain('Скачать для Windows');
  });

  it('config has the expected external URLs', () => {
    expect(DOWNLOAD_URL).toBe('https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe');
    expect(RELEASES_URL).toBe('https://github.com/w4attack/MClauncher/releases');
    expect(REPO_URL).toBe('https://github.com/w4attack/MClauncher');
  });

  it('reads URLs from src/config.ts at build time (single source of truth)', () => {
    expect(html).toContain('%DOWNLOAD_URL%');
    expect(html).toContain('%RELEASES_URL%');
    expect(html).toContain('%REPO_URL%');
    expect(html).not.toMatch(/https:\/\/github\.com\/w4attack\/MClauncher/);
    expect(applyConfig('<a href="%DOWNLOAD_URL%">x</a>')).toBe(`<a href="${DOWNLOAD_URL}">x</a>`);
    expect(applyConfig('<a href="%RELEASES_URL%">x</a><a href="%REPO_URL%">y</a>')).toBe(
      `<a href="${RELEASES_URL}">x</a><a href="${REPO_URL}">y</a>`,
    );
    expect(applyConfig('<span>%UNKNOWN%</span>')).toBe('<span>%UNKNOWN%</span>');
    expect(viteConfig).toMatch(/transformIndexHtml/);
    expect(viteConfig).toMatch(/applyConfig/);
  });
});

describe('github button and footer link (FR-3)', () => {
  it('small square icon button links to releases with a11y attributes', () => {
    const d = doc();
    const btn = d.querySelector<HTMLAnchorElement>('.hero__actions .btn--github');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('href')).toBe(RELEASES_URL);
    expect(btn!.getAttribute('aria-label')).toBe('Релизы на GitHub');
    expect(btn!.getAttribute('target')).toBe('_blank');
    expect(btn!.getAttribute('rel') ?? '').toContain('noopener');
    expect(btn!.getAttribute('rel') ?? '').toContain('noreferrer');
    const svg = btn!.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
    expect(norm(btn!.textContent)).toBe('');
  });

  it('icon button is an equal-sided square of at least 44px', () => {
    const rule = css.match(/\.btn--github\s*\{([^}]*)\}/)?.[1] ?? '';
    const width = rule.match(/width:\s*(\d+)px/)?.[1];
    const height = rule.match(/height:\s*(\d+)px/)?.[1];
    expect(width).toBeTruthy();
    expect(width).toBe(height);
    expect(Number(width)).toBeGreaterThanOrEqual(44);
  });

  it('footer text link points to the launcher repository', () => {
    const d = doc();
    const link = d.querySelector<HTMLAnchorElement>('footer a[href]');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe(REPO_URL);
    expect(norm(link!.textContent)).toBe('GitHub');
    expect(link!.getAttribute('target')).toBe('_blank');
    expect(link!.getAttribute('rel') ?? '').toContain('noopener');
    expect(link!.getAttribute('rel') ?? '').toContain('noreferrer');
  });

  it('uses https for every link', () => {
    const d = doc();
    for (const a of [...d.querySelectorAll('a[href]')]) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\//);
    }
  });
});

describe('launcher window mockup (FR-4)', () => {
  it('is one image for assistive tech and has no interactive children', () => {
    const d = doc();
    const w = d.querySelector('.window');
    expect(w).not.toBeNull();
    expect(w!.getAttribute('role')).toBe('img');
    expect(norm(w!.getAttribute('aria-label'))).not.toBe('');
    for (const sel of ['a[href]', 'button', 'input', 'select', 'textarea', '[tabindex]']) {
      expect(w!.querySelectorAll(sel)).toHaveLength(0);
    }
    for (const el of [w!, ...w!.querySelectorAll('*')]) {
      expect(el.hasAttribute('tabindex')).toBe(false);
    }
  });

  it('contains the required launcher texts', () => {
    const d = doc();
    const text = norm(d.querySelector('.window')?.textContent);
    for (const t of ['MClauncher', 'Steve', '1.21.4', 'Отложенный запуск', 'Обновить клиент', 'Запустить']) {
      expect(text).toContain(t);
    }
  });

  it('stacks the five groups in order with four equal icon buttons', () => {
    const d = doc();
    const groups = [...d.querySelectorAll('.window .launcher > *')].map((el) => el.className);
    expect(groups).toEqual([
      'launcher__field',
      'launcher__field',
      'launcher__checks',
      'launcher__play',
      'launcher__actions',
    ]);
    const icons = [...d.querySelectorAll('.launcher__actions > *')];
    expect(icons).toHaveLength(4);
    expect(icons.every((el) => el.classList.contains('launcher__icon-btn'))).toBe(true);
    expect(icons.every((el) => el.tagName === 'SPAN')).toBe(true);
    const actionsRule = css.match(/\.launcher__actions\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(actionsRule).toMatch(/grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  });
});

describe('design tokens, motion and accessibility (FR-5)', () => {
  const lum = (hex: string): number => {
    const channels = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const [r, g, b] = channels;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string): number => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const token = (name: string): string => {
    const match = css.match(new RegExp(`${name}\\s*:\\s*(#[0-9a-fA-F]{6})`));
    expect(match, `CSS token ${name} is missing`).not.toBeNull();
    return match![1];
  };

  it('defines the soft grey + sky palette without pure black or white surfaces', () => {
    const mist = token('--mist').toLowerCase();
    expect(mist).not.toBe('#000000');
    expect(mist).not.toBe('#ffffff');
    expect(token('--sky')).toBeTruthy();
    expect(token('--ink')).toBeTruthy();
  });

  it('keeps text and button contrast at WCAG AA or better', () => {
    expect(contrast(token('--ink'), token('--mist'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--ink-soft'), token('--mist'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--sky-ink'), token('--sky'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--sky-ink'), token('--sky-hover'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--sky-deep'), token('--mist'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('--sky-deep'), token('--cloud'))).toBeGreaterThanOrEqual(4.5);
  });

  it('uses palette tokens for the buttons and footer link', () => {
    expect(css).toMatch(/\.btn--download\s*\{[^}]*background:\s*var\(--sky\)/);
    expect(css).toMatch(/\.btn--download\s*\{[^}]*color:\s*var\(--sky-ink\)/);
    expect(css).toMatch(/\.btn--download\s*\{[^}]*min-height:\s*56px/);
    expect(css).toMatch(/\.btn--download\s*\{[^}]*padding:\s*0\s+\d+px/);
    expect(css).toMatch(/\.footer__link\s*\{[^}]*color:\s*var\(--sky-deep\)/);
    expect(css).toMatch(/\.btn:focus-visible[^{]*\{[^}]*outline:\s*2px solid var\(--ink\)/);
    expect(css).toMatch(/\.btn:focus-visible[^{]*\{[^}]*outline-offset:\s*2px/);
  });

  it('primary button is bigger than the icon button: same height, padded, icon stays 56x56 (AC-2.3)', () => {
    const dl = css.match(/\.btn--download\s*\{([^}]*)\}/)?.[1] ?? '';
    const ghRule = css.match(/\.btn--github\s*\{([^}]*)\}/)?.[1] ?? '';
    const minH = Number(dl.match(/min-height:\s*(\d+)px/)?.[1]);
    const padX = Number(dl.match(/padding:\s*0\s+(\d+)px/)?.[1]);
    const ghW = Number(ghRule.match(/width:\s*(\d+)px/)?.[1]);
    const ghH = Number(ghRule.match(/height:\s*(\d+)px/)?.[1]);
    expect(minH).toBe(ghH);
    expect(ghW).toBe(ghH);
    expect(ghW).toBeGreaterThanOrEqual(44);
    expect(padX).toBeGreaterThanOrEqual(20);
  });

  it('animates with JS enabled and turns animations off for prefers-reduced-motion', () => {
    expect(css).toMatch(/\.js \.window\s*\{[^}]*animation:/);
    expect(css).toMatch(/\.js \.cloud\s*\{[^}]*animation:/);
    const block = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*)\}\s*$/);
    expect(block, 'prefers-reduced-motion block must be present at the end of the stylesheet').not.toBeNull();
    expect(block![1]).toMatch(/animation:\s*none/);
    expect(block![1]).toMatch(/transition:\s*none/);
  });
});

describe('build and deployment setup (FR-6)', () => {
  it('uses a relative base so one build works on GitHub Pages and Vercel', () => {
    expect(viteConfig).toMatch(/base:\s*'\.\/'/);
  });

  it('workflow uses least-privilege permissions, official actions, and runs tests before deploy', () => {
    expect(workflow).toMatch(/permissions:\s*\n\s*contents:\s*read/);
    expect(workflow).toMatch(/pages:\s*write/);
    expect(workflow).toMatch(/id-token:\s*write/);
    expect(workflow).toMatch(/npm ci/);
    expect(workflow).toMatch(/npm test/);
    expect(workflow).toMatch(/npm run build/);
    const uses = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.every((u) => u.startsWith('actions/'))).toBe(true);
    expect(workflow).not.toMatch(/permissions:\s*write-all/);
  });
});
