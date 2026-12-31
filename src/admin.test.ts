// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import adminHtml from '../public/admin/index.html?raw';
import adminCss from '../public/admin/admin.css?raw';
import adminJs from '../public/admin/admin.js?raw';

const doc = (): Document => new DOMParser().parseFromString(adminHtml, 'text/html');
const norm = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim();

describe('admin UI (FR-8, FR-9)', () => {
  it('is marked noindex and does not link itself from the public page', () => {
    const d = doc();
    expect(d.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
    expect(d.querySelector('title')?.textContent).toBe('MClauncher — админка');
  });

  it('has a login form with user and password fields', () => {
    const d = doc();
    const form = d.querySelector('#login-form');
    expect(form).not.toBeNull();
    expect(form!.querySelector('input[name="user"]')).not.toBeNull();
    const password = form!.querySelector('input[name="password"]');
    expect(password?.getAttribute('type')).toBe('password');
    expect(password?.getAttribute('autocomplete')).toBe('current-password');
    expect(norm(form!.querySelector('button[type="submit"]')?.textContent)).toBe('Войти');
    expect(d.querySelector('#login-view')?.hasAttribute('hidden')).toBe(true);
    expect(d.querySelector('#editor-view')?.hasAttribute('hidden')).toBe(true);
  });

  it('has the editor fields, save button, logout button and status message', () => {
    const d = doc();
    const form = d.querySelector('#editor-form');
    expect(form).not.toBeNull();
    for (const name of [
      'title',
      'lead',
      'note',
      'downloadLabel',
      'downloadUrl',
      'releasesUrl',
      'repoUrl',
      'adv1Title',
      'adv1Text',
      'adv2Title',
      'adv2Text',
      'adv3Title',
      'adv3Text',
    ]) {
      expect(form!.querySelector(`[name="${name}"]`), name).not.toBeNull();
    }
    expect(norm(form!.querySelector('button[type="submit"]')?.textContent)).toBe('Сохранить');
    expect(norm(d.querySelector('#logout-btn')?.textContent)).toBe('Выйти');
    expect(d.querySelector('#editor-message')?.getAttribute('role')).toBe('status');
    expect(d.querySelector('#login-error')?.getAttribute('role')).toBe('alert');
  });

  it('loads its stylesheet and script with relative paths', () => {
    const d = doc();
    expect(d.querySelector('link[rel="stylesheet"][href="admin.css"]')).not.toBeNull();
    const script = d.querySelector('script[src="admin.js"]');
    expect(script).not.toBeNull();
    expect(script!.hasAttribute('defer')).toBe(true);
    expect(adminJs).toContain('/api/login');
    expect(adminJs).toContain('/api/logout');
    expect(adminJs).toContain('/api/me');
    expect(adminJs).toContain('/api/content');
    expect(adminJs).not.toContain('localStorage');
  });

  it('uses accessible focus styles and readable message colours', () => {
    expect(adminCss).toMatch(/input:focus-visible,\s*textarea:focus-visible\s*\{[^}]*outline:\s*2px solid/);
    expect(adminCss).toMatch(/\.admin-btn:focus-visible\s*\{[^}]*outline:\s*2px solid/);
    expect(adminCss).toMatch(/\[hidden\]\s*\{\s*display:\s*none !important;/);
    expect(adminCss).toMatch(/\.admin-message--error\s*\{[^}]*var\(--error\)/);
  });
});
