import { defineComponent, h } from 'vue'
import { marked } from 'marked'

// Render Markdown as Vue text and known elements. Never pass the announcement to an HTML sink.
function link(raw, image = false) {
  try {
    const url = new URL(raw, document.baseURI)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null
    if (image && url.origin !== location.origin) return null
    return url.href
  } catch { return null }
}

const render = tokens => (tokens || []).map(t => {
  const children = () => t.tokens ? render(t.tokens) : t.text || ''
  switch (t.type) {
    case 'paragraph': return h('p', children())
    case 'heading': return h('h' + Math.min(6, Math.max(1, t.depth)), children())
    case 'strong': case 'em': case 'del': case 'blockquote': return h(t.type, children())
    case 'codespan': return h('code', t.text)
    case 'code': return h('pre', [h('code', t.text)])
    case 'list': return h(t.ordered ? 'ol' : 'ul', t.ordered ? { start: t.start } : {}, t.items.map(i => h('li', render(i.tokens))))
    case 'table': {
      const cell = (tag, item) => h(tag, render(item.tokens))
      return h('div', { style: { overflowX: 'auto' } }, [h('table', [
        h('thead', [h('tr', t.header.map(c => cell('th', c)))]),
        h('tbody', t.rows.map(row => h('tr', row.map(c => cell('td', c)))))
      ])])
    }
    case 'link': {
      const href = link(t.href)
      return href ? h('a', { href, rel: 'noreferrer noopener' }, children()) : children()
    }
    case 'image': {
      const src = link(t.href, true)
      return src ? h('img', { src, alt: t.text, loading: 'lazy', style: { maxWidth: '100%' } }) : t.text
    }
    case 'br': case 'hr': return h(t.type)
    case 'space': case 'def': return ''
    case 'html': return t.raw
    default: return children()
  }
})

export default defineComponent({
  name: 'SafeWelcome',
  props: { text: { type: String, default: '' } },
  setup: props => () => h('div', { class: 'welcome-markdown' }, render(marked.lexer(props.text)))
})
