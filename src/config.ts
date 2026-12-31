export const DOWNLOAD_URL =
  'https://github.com/w4attack/MClauncher/releases/latest/download/MClauncher.exe';

export const RELEASES_URL = 'https://github.com/w4attack/MClauncher/releases';

export const REPO_URL = 'https://github.com/w4attack/MClauncher';

const TOKENS: Record<string, string> = {
  '%DOWNLOAD_URL%': DOWNLOAD_URL,
  '%RELEASES_URL%': RELEASES_URL,
  '%REPO_URL%': REPO_URL,
};

export function applyConfig(html: string): string {
  return html.replace(/%(?:DOWNLOAD|RELEASES|REPO)_URL%/g, (token) => TOKENS[token] ?? token);
}
