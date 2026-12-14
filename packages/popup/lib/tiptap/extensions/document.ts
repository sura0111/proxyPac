import BaseDocument from '@tiptap/extension-document'

// A PAC is one script: the document holds exactly one code block, never a list of blocks.
export const Document = BaseDocument.extend({
  content: 'codeBlock',
})
