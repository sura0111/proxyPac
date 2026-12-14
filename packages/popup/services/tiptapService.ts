import { getCodeWithPreWrapper } from '@packages/popup/lib'
import { CodeBlock, Document, Placeholder, Text } from '@packages/popup/lib/tiptap'
import { Editor, type EditorOptions } from '@tiptap/vue-3'
import { type Ref, onMounted, onUnmounted, ref, watch } from 'vue'

/**
 * Binds a code-block editor to a plain-text ref.
 * Comparison is text-to-text: comparing HTML breaks on escaping (`&` vs `&amp;`) and
 * resets the caret to the end on every keystroke (issue #8).
 */
export const useTiptapService = (text: Ref<string>, options?: Partial<EditorOptions>) => {
  const editor: Ref<Editor | null> = ref(null)

  onMounted(() => {
    editor.value = new Editor({
      content: getCodeWithPreWrapper(text.value),
      extensions: [
        Document,
        Text,
        CodeBlock,
        Placeholder.configure({
          placeholder: ({ node }) => {
            if (node.type.name === 'codeBlock') {
              return 'pac'
            }
            return 'url'
          },
          emptyNodeClass: 'tiptapNode--empty',
        }),
      ],
      ...options,
      editorProps: {
        ...options?.editorProps,
        // Paste as plain text: HTML from web pages arrives as <p> per line, which
        // would otherwise be split into separate code blocks.
        handlePaste: (view, event, slice) => {
          const clipboardText = event.clipboardData?.getData('text/plain') ?? ''
          const pastedText = clipboardText !== '' ? clipboardText : slice.content.textBetween(0, slice.content.size, '\n')
          view.dispatch(view.state.tr.insertText(pastedText).scrollIntoView())
          return true
        },
      },
      onUpdate: (props) => {
        text.value = props.editor.getText()
        options?.onUpdate?.(props)
      },
    })
  })

  onUnmounted(() => {
    editor.value?.destroy()
    editor.value = null
  })

  watch(text, (value) => {
    if (editor.value && editor.value.getText().trim() !== value.trim()) {
      editor.value.commands.setContent(getCodeWithPreWrapper(value.trim()))
    }
  })

  return {
    editor,
  }
}
