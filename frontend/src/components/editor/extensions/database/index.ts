import { VueNodeViewRenderer } from '@tiptap/vue-3'
import { DatabaseBlock, type DatabaseBlockOptions } from '@yiitap/extension-database'

import View from './view/index.vue'

export interface ODatabaseBlockOptions extends DatabaseBlockOptions {
  targetId: string,
  targetRole: string,
}

const ODatabaseBlock = DatabaseBlock.extend<ODatabaseBlockOptions>({
  addOptions() {
    return {
      HTMLAttributes: {},
      ...this.parent?.(),
      targetId: '',
      targetRole: ''
    }
  },

  addNodeView() {
    return VueNodeViewRenderer(View)
  }
})

export default ODatabaseBlock
