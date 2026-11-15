import { ref } from 'vue'
import useCommon from 'core/hooks/useCommon'
import { notifyDone } from 'core/utils/control'

export default function () {
  const side = ref({
    show: false,
    title: '',
    position: 'right',
    style: {width: '30vw', minWidth: '600px'}
  })
  const view = ref('details')

  const { t } = useCommon()

  function openSide(width = '50vw', viewAlt = 'details') {
    view.value = viewAlt
    side.value = {
      ...side.value,
      show: true,
      style: {
        width: width,
        minWidth: '600px'
      }
    }
  }
  function closeSide (notify = false) {
    side.value.show = false
    if (notify) notifyDone()
  }

  return {
    view,
    side,
    openSide,
    closeSide,
  }
}
