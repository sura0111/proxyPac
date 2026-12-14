// @vitest-environment happy-dom
import { type Editor } from '@tiptap/vue-3'
import { computed, createApp, defineComponent, nextTick, ref, type Ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { useTiptapService } from '../../../packages/popup/services/tiptapService'

// Mirrors pacConfig.vue: the store keeps trimmed plain text, the editor edits it.
const mountEditor = (initialText: string) => {
  const text = ref(initialText)
  const mounted: { editor?: Ref<Editor | null> } = {}

  const Host = defineComponent({
    setup: () => {
      const content = computed({
        get: () => text.value,
        set: (value: string) => {
          text.value = value.trim()
        },
      })
      mounted.editor = useTiptapService(content).editor
      return () => null
    },
  })

  const host = document.createElement('div')
  document.body.appendChild(host)
  createApp(Host).mount(host)

  const editor = mounted.editor?.value
  if (!editor) {
    throw new Error('editor was not created on mount')
  }
  return { text, editor }
}

const typeAt = async (editor: Editor, position: number, character: string) => {
  editor.chain().setTextSelection(position).insertContent(character).run()
  await nextTick()
  await nextTick()
}

describe('useTiptapService (issue #8: caret jumps to end while typing)', () => {
  it('keeps the caret in place when the PAC contains HTML-special characters', async () => {
    const { editor, text } = mountEditor('function FindProxyForURL(url, host) {\n  if (a && b < c) return "DIRECT"\n}')
    const position = 5

    await typeAt(editor, position, 'x')

    expect(editor.state.selection.from).toBe(position + 1)
    expect(text.value.startsWith('funcxtion')).toBe(true)
  })

  it('keeps the caret in place when typing a trailing newline/space', async () => {
    const { editor } = mountEditor('return "DIRECT"')
    const end = editor.state.doc.content.size - 1

    await typeAt(editor, end, ' ')

    expect(editor.state.selection.from).toBe(end + 1)
  })

  it('round-trips text containing < > & without losing characters', () => {
    const source = 'if (a < b && c > d) {}'
    const { editor } = mountEditor(source)

    expect(editor.getText()).toBe(source)
  })

  it('updates the editor when the text changes from outside', async () => {
    const { editor, text } = mountEditor('one')

    text.value = 'two'
    await nextTick()

    expect(editor.getText()).toBe('two')
  })

  it('keeps a multi-line paste in one code block (pasting split lines into separate blocks)', async () => {
    const { editor, text } = mountEditor('')
    const pasted = 'function FindProxyForURL(url, host) {\n  return "PROXY 127.0.0.1:9";\n}'

    editor.view.pasteText(pasted)
    await nextTick()

    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.getText()).toBe(pasted)
    expect(text.value).toBe(pasted)
  })

  it('pastes in the middle of existing code without splitting it', async () => {
    const { editor } = mountEditor('return "DIRECT"')

    editor.commands.setTextSelection(1)
    editor.view.pasteText('// a\n// b\n')
    await nextTick()

    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.getText()).toBe('// a\n// b\nreturn "DIRECT"')
  })

  it('keeps an HTML paste (copied from a web page) in one code block as plain text', async () => {
    const { editor } = mountEditor('')
    const html = '<p>function FindProxyForURL(url, host) {</p><p>  return "PROXY 127.0.0.1:9";</p><p>}</p>'

    editor.view.pasteHTML(html)
    await nextTick()

    // HTML-only paste: one block, one line per paragraph (HTML collapses the indent).
    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.getText().split('\n')).toHaveLength(3)
  })

  it('prefers the clipboard plain text, keeping indentation exactly', async () => {
    const { editor } = mountEditor('')
    const plainText = 'function FindProxyForURL(url, host) {\n  return "PROXY 127.0.0.1:9";\n}'
    const clipboardData = { getData: (type: string) => (type === 'text/plain' ? plainText : '<p>ignored</p>') }
    // Real paste events carry both text/plain and text/html; happy-dom has no ClipboardEvent.
    const pasteEvent = Object.assign(new Event('paste'), { clipboardData })

    editor.view.pasteHTML('<p>ignored</p>', pasteEvent as ClipboardEvent)
    await nextTick()

    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.getText()).toBe(plainText)
  })
})
