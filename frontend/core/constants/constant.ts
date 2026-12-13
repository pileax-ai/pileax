/**
 * App Global Constant
 *
 * @version 1.0
 */

export const NoteDefaultIcon = 'o_description'
export const NoteDefaultIcons = ['✍', '🏞', '🎵', '📹', '🎨', '👨‍👨‍👦',
  '🚴‍️', '🐶', '🐬', '🌾', '🍀', '🌴', '🍋', '🌏', '🚅', '🔥', '🥏',
  '💵', '🛠', '📖', '📗']
export const NoteDefaultCovers = [
  '/images/book/dark-bubble_nebula.jpg',
  '/images/book/dark-pillars_of_creation.jpg',
  '/images/book/light-old_book.jpg',
  '/images/book/light-willow_bank.jpg',
]
export const BookGroupDefaultIcon = 'mdi-folder-outline'
export const BookCollectionDefaultIcon = 'subject'
export const ImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.jxl', '.avif']
export const ImageExts = ImageExtensions.join(',')

export const AnnotationColors: Indexable = {
  red: '#FB7A8B',
  orange: '#FEC06B',
  purple: '#A987FF',
  blue: '#63A2FF',
  green: '#62CE6F',
}

export const AnnotationStyles: Indexable = {
  highlight: 'highlight',
  underline: 'underline',
  squiggly: 'squiggly',
  strikethrough: 'strikethrough',
}

export const AnnotationTypes: Indexable = {
  highlight: 'highlight',
  bookmark: 'bookmark',
  note: 'note',
  ai: 'ai',
}
