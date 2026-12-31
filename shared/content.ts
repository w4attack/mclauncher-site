export interface Advantage {
  title: string;
  text: string;
}

export interface SiteContent {
  title: string;
  lead: string;
  note: string;
  downloadLabel: string;
  downloadUrl: string;
  releasesUrl: string;
  repoUrl: string;
  advantages: Advantage[];
}

export const DEFAULT_CONTENT: SiteContent = {
  title: 'Minecraft запускается в один клик.',
  lead: 'Лёгкий лаунчер для Windows: сам скачивает игру и Java, запоминает ник и ничего не навязывает.',
  note: 'Windows 10 и 11, файл .exe. Бесплатно, без регистрации.',
  downloadLabel: 'Скачать для Windows',
  downloadUrl: 'https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe',
  releasesUrl: 'https://github.com/w4attack/MClauncher/releases',
  repoUrl: 'https://github.com/w4attack/MClauncher',
  advantages: [
    { title: 'Лёгкий', text: 'Сделан на Tauri: быстро открывается и почти не занимает память.' },
    { title: 'Без рекламы', text: 'Только ник, версия и кнопка «Запустить». Ни баннеров, ни новостей.' },
    {
      title: 'Сам всё скачает',
      text: 'Игра, файлы и Java — с официальных серверов Mojang. Java ставить вручную не нужно.',
    },
  ],
};

export const LIMITS = {
  title: 120,
  lead: 300,
  note: 240,
  downloadLabel: 40,
  url: 500,
  advantageTitle: 60,
  advantageText: 240,
} as const;

export function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > LIMITS.url) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isText(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
}

export type ValidationResult = { ok: true; value: SiteContent } | { ok: false; errors: string[] };

export function validateContent(input: unknown): ValidationResult {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, errors: ['Ожидается объект с полями страницы.'] };
  }
  const obj = input as Record<string, unknown>;
  const errors: string[] = [];

  const readText = (key: string, label: string, max: number): string => {
    const value = obj[key];
    if (!isText(value, max)) {
      errors.push(`Поле «${label}» должно быть непустым текстом до ${max} символов.`);
      return '';
    }
    return value.trim();
  };

  const readUrl = (key: string, label: string): string => {
    const value = obj[key];
    if (!isHttpsUrl(value)) {
      errors.push(`Поле «${label}» должно быть ссылкой https:// без логина и пароля (до ${LIMITS.url} символов).`);
      return '';
    }
    return value.trim();
  };

  const title = readText('title', 'Заголовок', LIMITS.title);
  const lead = readText('lead', 'Описание', LIMITS.lead);
  const note = readText('note', 'Подпись под кнопками', LIMITS.note);
  const downloadLabel = readText('downloadLabel', 'Надпись на кнопке', LIMITS.downloadLabel);
  const downloadUrl = readUrl('downloadUrl', 'Ссылка на .exe');
  const releasesUrl = readUrl('releasesUrl', 'Страница релизов GitHub');
  const repoUrl = readUrl('repoUrl', 'Репозиторий GitHub');

  const advantagesRaw = obj.advantages;
  const advantages: Advantage[] = [];
  if (!Array.isArray(advantagesRaw) || advantagesRaw.length !== 3) {
    errors.push('Нужно ровно 3 преимущества.');
  } else {
    advantagesRaw.forEach((item, index) => {
      const n = index + 1;
      const entry = typeof item === 'object' && item !== null && !Array.isArray(item) ? (item as Record<string, unknown>) : {};
      const advTitle = entry.title;
      const advText = entry.text;
      if (!isText(advTitle, LIMITS.advantageTitle)) {
        errors.push(`Преимущество ${n}: заголовок — непустой текст до ${LIMITS.advantageTitle} символов.`);
      }
      if (!isText(advText, LIMITS.advantageText)) {
        errors.push(`Преимущество ${n}: текст — непустой текст до ${LIMITS.advantageText} символов.`);
      }
      advantages.push({
        title: isText(advTitle, LIMITS.advantageTitle) ? advTitle.trim() : '',
        text: isText(advText, LIMITS.advantageText) ? advText.trim() : '',
      });
    });
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: { title, lead, note, downloadLabel, downloadUrl, releasesUrl, repoUrl, advantages },
  };
}

export function escapeHtml(value: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (ch) => map[ch] ?? ch);
}

const TOKEN_RE = /%(?:TITLE|LEAD|NOTE|DOWNLOAD_LABEL|DOWNLOAD_URL|RELEASES_URL|REPO_URL|ADV[123]_(?:TITLE|TEXT)|LIVE_API)%/g;

export function renderHtml(html: string, content: SiteContent, options: { liveApi?: boolean } = {}): string {
  const advantages = [0, 1, 2].map((i) => content.advantages[i] ?? { title: '', text: '' });
  const values: Record<string, string> = {
    '%TITLE%': content.title,
    '%LEAD%': content.lead,
    '%NOTE%': content.note,
    '%DOWNLOAD_LABEL%': content.downloadLabel,
    '%DOWNLOAD_URL%': content.downloadUrl,
    '%RELEASES_URL%': content.releasesUrl,
    '%REPO_URL%': content.repoUrl,
    '%ADV1_TITLE%': advantages[0].title,
    '%ADV1_TEXT%': advantages[0].text,
    '%ADV2_TITLE%': advantages[1].title,
    '%ADV2_TEXT%': advantages[1].text,
    '%ADV3_TITLE%': advantages[2].title,
    '%ADV3_TEXT%': advantages[2].text,
    '%LIVE_API%': options.liveApi ? 'true' : 'false',
  };
  return html.replace(TOKEN_RE, (token) => escapeHtml(values[token] ?? token));
}
