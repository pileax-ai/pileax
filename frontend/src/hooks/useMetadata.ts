
import { computed } from 'vue'
import useCommon from 'core/hooks/useCommon'

export default function() {
  const { t } = useCommon()

  const getArrayItem = (array :Indexable[], value :string, field = '') => {
    field = field || 'value'
    for (const item of array) {
      if (item[field] !== undefined && (item[field].toString() === value?.toString())) {
        return item as OptionValue
      }
    }
    return {} as OptionValue
  }

  const BookMediaTypes = computed(() => {
    return [
      { label: t('book.mediaType.digital'), value: 'digital', color: 'blue' },
      { label: t('book.mediaType.physical'), value: 'physical', color: 'cyan' },
    ]
  })

  const BookAnnotationTypes = computed(() => {
    return [
      { label: t('book.annotationType.all'), value: '', color: 'blue-grey', icon: 'notes' },
      { label: t('book.annotationType.highlight'), value: 'annotation', color: 'lime', icon: 'mdi-square-rounded' },
      { label: t('book.annotationType.bookmark'), value: 'bookmark', color: 'blue', icon: 'bookmark' },
      { label: t('book.annotationType.note'), value: 'note', color: 'purple', icon: 'article' },
      { label: t('book.annotationType.ai'), value: 'ai', color: 'purple', icon: 'mdi-creation' },
    ]
  })

  const LLMTypes = computed(() => {
    return [
      { label: t('ai.models.chat'), value: 'chat', color: 'blue' },
      { label: t('ai.models.embedding'), value: 'embedding', color: 'indigo' },
      { label: t('ai.models.rerank'), value: 'rerank', color: 'indigo' },
      { label: t('ai.models.sttModel'), value: 'speech2text', color: 'indigo' },
      { label: t('ai.models.tts'), value: 'tts', color: 'indigo' },
    ]
  })

  const StandardColors = computed(() => {
    return [
      { label: t('appearances.colors.none'), value: '', icon: 'mdi-square-rounded', color: 'grey', hex: '#9e9e9e', filters: [''] },
      { label: t('appearances.colors.red'), value: 'red', icon: 'mdi-square-rounded', color: 'red', hex: '#f44336', filters: ['readable'] },
      { label: t('appearances.colors.pink'), value: 'pink', icon: 'mdi-square-rounded', color: 'pink', hex: '#e91e63', filters: ['readable'] },
      { label: t('appearances.colors.purple'), value: 'purple', icon: 'mdi-square-rounded', color: 'purple', hex: '#9c27b0', filters: ['readable'] },
      { label: t('appearances.colors.deepPurple'), value: 'deep-purple', icon: 'mdi-square-rounded', color: 'deep-purple', hex: '#673ab7', filters: ['readable'] },
      { label: t('appearances.colors.indigo'), value: 'indigo', icon: 'mdi-square-rounded', color: 'indigo', hex: '#3f51b5', filters: ['readable'] },
      { label: t('appearances.colors.blue'), value: 'blue', icon: 'mdi-square-rounded', color: 'blue', hex: '#2196f3', filters: ['readable'] },
      { label: t('appearances.colors.lightBlue'), value: 'light-blue', icon: 'mdi-square-rounded', color: 'light-blue', hex: '#03a9f4', filters: ['readable'] },
      { label: t('appearances.colors.cyan'), value: 'cyan', icon: 'mdi-square-rounded', color: 'cyan', hex: '#00bcd4', filters: ['readable'] },
      { label: t('appearances.colors.teal'), value: 'teal', icon: 'mdi-square-rounded', color: 'teal', hex: '#009688', filters: ['readable'] },
      { label: t('appearances.colors.green'), value: 'green', icon: 'mdi-square-rounded', color: 'green', hex: '#4caf50', filters: ['readable'] },
      { label: t('appearances.colors.lightGreen'), value: 'light-green', icon: 'mdi-square-rounded', color: 'light-green', hex: '#8bc34a', filters: [''] },
      { label: t('appearances.colors.lime'), value: 'lime', icon: 'mdi-square-rounded', color: 'lime', hex: '#cddc39', filters: [''] },
      { label: t('appearances.colors.yellow'), value: 'yellow', icon: 'mdi-square-rounded', color: 'yellow', hex: '#ffeb3b', filters: [''] },
      { label: t('appearances.colors.amber'), value: 'amber', icon: 'mdi-square-rounded', color: 'amber', hex: '#ffc107', filters: [''] },
      { label: t('appearances.colors.orange'), value: 'orange', icon: 'mdi-square-rounded', color: 'orange', hex: '#ff9800', filters: ['readable'] },
      { label: t('appearances.colors.deepOrange'), value: 'deep-orange', icon: 'mdi-square-rounded', color: 'deep-orange', hex: '#ff5722', filters: ['readable'] },
      { label: t('appearances.colors.brown'), value: 'brown', icon: 'mdi-square-rounded', color: 'brown', hex: '#795548', filters: ['readable'] },
      { label: t('appearances.colors.grey'), value: 'grey', icon: 'mdi-square-rounded', color: 'grey', hex: '#9e9e9e', filters: [''] },
      { label: t('appearances.colors.blueGrey'), value: 'blue-grey', icon: 'mdi-square-rounded', color: 'blue-grey', hex: '#607d8b', filters: ['readable'] },
    ]
  })

  const ReadableColors = computed(() => StandardColors.value.filter(c => c.filters.includes('readable')))

  const WorkspaceMemberRoles = computed(() => {
    return [
      { label: t('workspace.memberRoles.owner'), value: 'owner', color: 'purple' },
      { label: t('workspace.memberRoles.admin'), value: 'admin', color: 'indigo' },
      { label: t('workspace.memberRoles.editor'), value: 'editor', color: 'cyan' },
      { label: t('workspace.memberRoles.normal'), value: 'normal', color: 'blue' },
    ]
  })

  const WorkspaceMemberStatus = computed(() => {
    return [
      { label: t('workspace.memberStatus.disabled'), value: -1, color: 'red' },
      { label: t('workspace.memberStatus.inviting'), value: 0, color: 'amber' },
      { label: t('workspace.memberStatus.normal'), value: 1, color: 'green' },
    ]
  })

  const WorkspaceTypes = computed(() => {
    return [
      { label: t('workspace.types.personal'), value: 'personal', color: 'blue' },
      { label: t('workspace.types.team'), value: 'team', color: 'indigo' },
    ]
  })

  const ReadingStatus = computed(() => {
    return [
      {
        label: t('reading.status.notStarted'),
        value: 0,
        icon: 'schedule',
      },
      {
        label: t('reading.status.wantToRead'),
        value: 1,
        icon: 'arrow_circle_right',
      },
      {
        label: t('reading.status.currentlyReading'),
        value: 2,
        icon: 'downloading',
      },
      {
        label: t('reading.status.finished'),
        value: 3,
        icon: 'check_circle',
      },
    ]
  })

  const Status = computed(() => {
    return [
      { label: t('statusOptions.disabled'), value: -1, color: 'red' },
      { label: t('statusOptions.pending'), value: 0, color: 'amber' },
      { label: t('statusOptions.enabled'), value: 1, color: 'green' },
    ]
  })

  const DateFormats = computed(() => {
    return [
      { label: t('data.dateFormat.fullDate'), value: 'MMMM D, YYYY' },
      { label: t('data.dateFormat.shortDate'), value: 'MMM D' },
      { label: t('data.dateFormat.mdy'), value: 'MM/DD/YYYY' },
      { label: t('data.dateFormat.dmy'), value: 'DD/MM/YYYY' },
      { label: t('data.dateFormat.ymd'), value: 'YYYY/MM/DD' },
      { label: t('data.dateFormat.relative'), value: 'fromNow' },
    ]
  })

  const TimeFormats = computed(() => {
    return [
      { label: t('data.timeFormat.hidden'), value: '' },
      { label: t('data.timeFormat.h12'), value: 'h:mm A' },
      { label: t('data.timeFormat.h24'), value: 'HH:mm' },
    ]
  })

  const Operators = computed((): Indexable[] => {
    const textFilters = ['text', 'email', 'phone', 'url']
    return [
      { label: t('data.operator.is'), value: 'eq', filters: textFilters, default: false },
      { label: t('data.operator.isNot'), value: 'ne', filters: textFilters, default: false },
      { label: t('data.operator.is'), value: 'in', filters: ['select'], default: true },
      { label: t('data.operator.isNot'), value: 'notin', filters: ['select'], default: false },
      { label: t('data.operator.is'), value: 'anyof', filters: ['multiSelect', 'relation'], default: true },
      { label: t('data.operator.isNot'), value: 'noneof', filters: ['multiSelect', 'relation'], default: false },
      { label: t('data.operator.contains'), value: 'icontains', filters: textFilters, default: true },
      { label: t('data.operator.notContain'), value: 'inocontains', filters: textFilters, default: false },
      { label: t('data.operator.startsWith'), value: 'istartswith', filters: textFilters, default: false },
      { label: t('data.operator.endsWith'), value: 'iendswith', filters: textFilters, default: false },
      // { label: t('data.operator.isEmpty'), value: 'isnull', filters: textFilters, default: false },
      // { label: t('data.operator.isNotEmpty'), value: 'notnull', filters: textFilters, default: false },
      { label: '=', value: 'eq', filters: ['number'], default: true },
      { label: '≠', value: 'ne', filters: ['number'], default: true },
      { label: '>', value: 'gt', filters: ['number'], default: false },
      { label: '<', value: 'lt', filters: ['number'], default: false },
      { label: '≥', value: 'ge', filters: ['number'], default: false },
      { label: '≤', value: 'le', filters: ['number'], default: false },
      { label: t('data.operator.is'), value: 'eq', filters: ['checkbox'], default: true },
      { label: t('data.operator.isNot'), value: 'ne', filters: ['checkbox'], default: false },
    ]
  })

  const SortOptions = computed((): Indexable[] => {
    const textFilters = ['text', 'email', 'phone', 'url']
    const timeFilters = ['createTime', 'updateTime']
    const numberFilters = ['number']
    const defaultFilters = ['checkbox']
    return [
      { label: t('data.sort.alphabeticalAsc'), value: 'asc', icon: 'arrow_upward', filters: textFilters },
      { label: t('data.sort.alphabeticalDesc'), value: 'desc', icon: 'arrow_downward', filters: textFilters },
      { label: t('data.sort.timeAsc'), value: 'asc', icon: 'arrow_upward', filters: timeFilters },
      { label: t('data.sort.timeDesc'), value: 'desc', icon: 'arrow_downward', filters: timeFilters },
      { label: t('data.sort.numberAsc'), value: 'asc', icon: 'arrow_upward', filters: numberFilters },
      { label: t('data.sort.numberDesc'), value: 'desc', icon: 'arrow_downward', filters: numberFilters },
      { label: t('data.sort.asc'), value: 'asc', icon: 'arrow_upward', filters: defaultFilters },
      { label: t('data.sort.desc'), value: 'desc', icon: 'arrow_downward', filters: defaultFilters },
    ]
  })

  const CheckOptions = computed(() => {
    return [
      { label: 'Unchecked', value: false },
      { label: 'Checked', value: true },
      { label: 'Clear', value: null, separator: true, },
    ]
  })

  const RelationLimits = computed(() => {
    return [
      { label: t('data.property.relation.limitNo'), value: 'limitNo' },
      { label: t('data.property.relation.limitOne'), value: 'limitOne' },
    ]
  })

  const DatabaseLayouts = computed((): Indexable[] => {
    return [
      { label: t('data.layout.table'), value: 'table', icon: 'mdi-table' },
      { label: t('data.layout.gallery'), value: 'gallery', icon: 'grid_view' },
      { label: t('data.layout.list'), value: 'list', icon: 'view_list' },
    ]
  })

  const CardSize = computed((): Indexable[] => {
    return [
      { label: t('data.gallery.cardSize.small'), value: 'small', icon: 'mdi-table' },
      { label: t('data.gallery.cardSize.medium'), value: 'medium', icon: 'grid_view' },
      { label: t('data.gallery.cardSize.large'), value: 'large', icon: 'view_list' },
    ]
  })

  function getRandomColor(readable = false) {
    const colors = readable ? ReadableColors.value : StandardColors.value
    const idx = Math.floor(Math.random() * colors.length)
    return colors.at(idx)
  }

  return {
    getArrayItem,
    getRandomColor,
    BookMediaTypes,
    BookAnnotationTypes,
    LLMTypes,
    StandardColors,
    ReadableColors,
    Status,
    WorkspaceMemberRoles,
    WorkspaceMemberStatus,
    WorkspaceTypes,
    ReadingStatus,
    DateFormats,
    TimeFormats,
    Operators,
    SortOptions,
    CheckOptions,
    RelationLimits,
    DatabaseLayouts,
    CardSize,
  }
}
