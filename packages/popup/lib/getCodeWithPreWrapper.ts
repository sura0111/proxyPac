import { escapeHtml } from './escapeHtml'

/** Wraps plain text (not HTML) in a code block; the text is escaped so `&&` / `<` survive. */
export const getCodeWithPreWrapper = (content = '', language = 'javascript') => {
  return `<pre><code class="language-${language}">${escapeHtml(content)}</code></pre>`
}
