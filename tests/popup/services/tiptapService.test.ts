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
})
