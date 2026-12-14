export enum CollabEvent {
  NOTE_ADD = 'NOTE_ADD',
  NOTE_DELETE = 'NOTE_DELETE',
  NOTE_REFRESH = 'NOTE_REFRESH',
  ROW_NOTE_DELETE = 'ROW_NOTE_DELETE',
  ROW_NOTE_REFRESH = 'ROW_NOTE_REFRESH',
  DATA_SOURCE = 'DATA_SOURCE',
  DATA_VIEW = 'DATA_VIEW',
}

export type CollabCallback = (meta?: any) => void
