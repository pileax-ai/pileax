
export interface NoteBase {
  id: string;
  parent: string;
  title: string;
  icon?: string;
  cover?: string;
  favorite?: number;
  scope?: number;
  createTime?: string;
  updateTime: string;
}

export interface Note extends NoteBase {
  content: Indexable;
  contentMarkdown: string;
  styles?: Indexable;
  role: string;
  type: string;
  properties?: Indexable;
  dataSourceId: string;
}
