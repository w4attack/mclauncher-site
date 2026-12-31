import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONTENT,
  escapeHtml,
  isHttpsUrl,
  renderHtml,
  validateContent,
  type SiteContent,
} from './content';

const clone = (value: unknown): unknown => JSON.parse(JSON.stringify(value)) as unknown;

describe('validateContent', () => {
  it('accepts the default content and returns a trimmed copy', () => {
    const result = validateContent(DEFAULT_CONTENT);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(DEFAULT_CONTENT);

    const padded = clone(DEFAULT_CONTENT) as SiteContent;
    padded.title = '  Заголовок с пробелами  ';
    const trimmed = validateContent(padded);
    expect(trimmed.ok).toBe(true);
    if (trimmed.ok) expect(trimmed.value.title).toBe('Заголовок с пробелами');
  });

  it('rejects non-objects and missing or empty text fields', () => {
    expect(validateContent(null).ok).toBe(false);
    expect(validateContent([]).ok).toBe(false);
    expect(validateContent('text').ok).toBe(false);

    const emptyTitle = clone(DEFAULT_CONTENT) as SiteContent;
    emptyTitle.title = '   ';
    const result = validateContent(emptyTitle);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toContain('Заголовок');

    const missingLead = clone(DEFAULT_CONTENT) as Record<string, unknown>;
    delete missingLead.lead;
    expect(validateContent(missingLead).ok).toBe(false);
  });

  it('enforces length limits', () => {
    const tooLong = clone(DEFAULT_CONTENT) as SiteContent;
    tooLong.title = 'a'.repeat(121);
    expect(validateContent(tooLong).ok).toBe(false);

    const longLead = clone(DEFAULT_CONTENT) as SiteContent;
    longLead.lead = 'b'.repeat(301);
    expect(validateContent(longLead).ok).toBe(false);

    const longLabel = clone(DEFAULT_CONTENT) as SiteContent;
    longLabel.downloadLabel = 'c'.repeat(41);
    expect(validateContent(longLabel).ok).toBe(false);

    const longAdv = clone(DEFAULT_CONTENT) as SiteContent;
    longAdv.advantages[1].text = 'd'.repeat(241);
    expect(validateContent(longAdv).ok).toBe(false);

    const longNote = clone(DEFAULT_CONTENT) as SiteContent;
    longNote.note = 'e'.repeat(241);
    expect(validateContent(longNote).ok).toBe(false);
  });

  it('only allows https URLs without credentials', () => {
    expect(isHttpsUrl('https://example.org/file.exe')).toBe(true);
    expect(isHttpsUrl('http://example.org/file.exe')).toBe(false);
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpsUrl('data:text/html,hi')).toBe(false);
    expect(isHttpsUrl('https://user:pass@example.org/x.exe')).toBe(false);
    expect(isHttpsUrl('https://user@example.org/x.exe')).toBe(false);
    expect(isHttpsUrl('not a url')).toBe(false);
    expect(isHttpsUrl(`https://example.org/${'a'.repeat(500)}`)).toBe(false);
    expect(isHttpsUrl(42)).toBe(false);
  });

  it('rejects bad URLs in every link field', () => {
    for (const key of ['downloadUrl', 'releasesUrl', 'repoUrl'] as const) {
      const bad = clone(DEFAULT_CONTENT) as Record<string, unknown>;
      bad[key] = 'javascript:alert(1)';
      const result = validateContent(bad);
      expect(result.ok, key).toBe(false);
    }
  });

  it('requires exactly three advantages with title and text', () => {
    const two = clone(DEFAULT_CONTENT) as SiteContent;
    two.advantages = two.advantages.slice(0, 2);
    const result = validateContent(two);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join(' ')).toContain('3 преимущества');

    const four = clone(DEFAULT_CONTENT) as SiteContent;
    four.advantages = [...four.advantages, { title: 'Ещё', text: 'Текст' }];
    expect(validateContent(four).ok).toBe(false);

    const emptyAdv = clone(DEFAULT_CONTENT) as SiteContent;
    emptyAdv.advantages[2].title = '';
    const badAdv = validateContent(emptyAdv);
    expect(badAdv.ok).toBe(false);
    if (!badAdv.ok) expect(badAdv.errors.join(' ')).toContain('Преимущество 3');
  });
});

describe('escapeHtml', () => {
  it('escapes markup characters', () => {
    expect(escapeHtml('<script>alert("x") & \'y\'</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;',
    );
  });
});

describe('renderHtml', () => {
  const template =
    '<html data-live="%LIVE_API%"><h1>%TITLE%</h1><p>%LEAD%</p><p>%NOTE%</p>' +
    '<a href="%DOWNLOAD_URL%">%DOWNLOAD_LABEL%</a><a href="%RELEASES_URL%"></a><a href="%REPO_URL%"></a>' +
    '<i>%ADV1_TITLE%</i><i>%ADV1_TEXT%</i><i>%ADV2_TITLE%</i><i>%ADV2_TEXT%</i><i>%ADV3_TITLE%</i><i>%ADV3_TEXT%</i>' +
    '<span>%UNKNOWN%</span></html>';

  it('injects every content field and leaves unknown tokens', () => {
    const content = clone(DEFAULT_CONTENT) as SiteContent;
    content.title = 'Свой заголовок';
    content.advantages[0] = { title: 'Раз', text: 'Два' };
    content.advantages[2] = { title: 'Три', text: 'Четыре' };
    const html = renderHtml(template, content, { liveApi: true });
    expect(html).toContain('<h1>Свой заголовок</h1>');
    expect(html).toContain(`href="${content.downloadUrl}"`);
    expect(html).toContain(`href="${content.releasesUrl}"`);
    expect(html).toContain(`href="${content.repoUrl}"`);
    expect(html).toContain('<i>Раз</i><i>Два</i>');
    expect(html).toContain('<i>Три</i><i>Четыре</i>');
    expect(html).toContain('data-live="true"');
    expect(html).toContain('<span>%UNKNOWN%</span>');
  });

  it('escapes html in text fields and escapes urls in attributes', () => {
    const content = clone(DEFAULT_CONTENT) as SiteContent;
    content.title = '<img src=x onerror=alert(1)>';
    content.lead = 'A & B "quoted"';
    content.downloadUrl = 'https://example.org/a.exe?x=1&y=2';
    const html = renderHtml(template, content, { liveApi: false });
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('<h1>&lt;img src=x onerror=alert(1)&gt;</h1>');
    expect(html).toContain('<p>A &amp; B &quot;quoted&quot;</p>');
    expect(html).toContain('href="https://example.org/a.exe?x=1&amp;y=2"');
    expect(html).toContain('data-live="false"');
  });
});
