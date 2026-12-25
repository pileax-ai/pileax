import { computed } from 'vue'

import useCommon from 'core/hooks/useCommon'

export default function () {
  const { t } = useCommon()

  const PropertyTypes = computed(() => {
    return [
      { label: t('data.propertyType.text'), value: 'text', group: t('type'), filter: true, sort: true, defaultWidth: 160 },
      { label: t('data.propertyType.number'), value: 'number', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.select'), value: 'select', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.multiSelect'), value: 'multiSelect', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.checkbox'), value: 'checkbox', filter: true, sort: false, defaultWidth: 33 },
      { label: t('data.propertyType.url'), value: 'url', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.email'), value: 'email', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.phone'), value: 'phone', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.relation'), value: 'relation', filter: true, sort: false, defaultWidth: 100 },
      { label: t('data.propertyType.createTime'), value: 'createTime', filter: false, sort: false, defaultWidth: 130 },
      { label: t('data.propertyType.updateTime'), value: 'updateTime', filter: false, sort: false, defaultWidth: 130 },
      { label: t('data.propertyType.secret'), value: 'secret', group: t('data.source.encryption'), filter: false, sort: false, defaultWidth: 100 },
    ] as Indexable[]
  })

  function getPropertyType(val: string) {
    return PropertyTypes.value.find(p => p.value === val) || {}
  }

  return {
    PropertyTypes,
    getPropertyType,
  }
}
