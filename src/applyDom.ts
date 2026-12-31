import type { SiteContent } from '../shared/content';

function setText(root: ParentNode, selector: string, value: string): void {
  const el = root.querySelector(selector);
  if (el) el.textContent = value;
}

function setAttr(root: ParentNode, selector: string, name: string, value: string): void {
  const el = root.querySelector(selector);
  if (el) el.setAttribute(name, value);
}

export function applyContentToDom(doc: Document, content: SiteContent): void {
  setText(doc, '#hero-title', content.title);
  setText(doc, '.hero__lead', content.lead);
  setText(doc, '.hero__note', content.note);
  setText(doc, '.btn__label', content.downloadLabel);
  setAttr(doc, '.btn--download', 'href', content.downloadUrl);
  setAttr(doc, '.btn--github', 'href', content.releasesUrl);
  setAttr(doc, '.footer__link', 'href', content.repoUrl);

  const items = doc.querySelectorAll('.advantage');
  content.advantages.forEach((advantage, index) => {
    const item = items[index];
    if (!item) return;
    const title = item.querySelector('h2');
    const text = item.querySelector('p');
    if (title) title.textContent = advantage.title;
    if (text) text.textContent = advantage.text;
  });
}
