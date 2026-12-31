import { applyContentToDom } from './applyDom';
import { validateContent } from '../shared/content';

document.documentElement.classList.add('js');

if (document.documentElement.dataset.liveApi === 'true') {
  void fetch('/api/content', { headers: { accept: 'application/json' }, cache: 'no-store' })
    .then((response) => (response.ok ? (response.json() as Promise<unknown>) : null))
    .then((data) => {
      if (data === null) return;
      const valid = validateContent(data);
      if (valid.ok) applyContentToDom(document, valid.value);
    })
    .catch(() => {
      /* static hosting without API or offline: baked content stays */
    });
}
