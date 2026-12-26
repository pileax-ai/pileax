import { BaseService } from 'src/api/service/remote/base'
import { DELETE, POST } from 'src/hooks/useRequest'

/**
 * Note Service
 *
 * @version 1.0
 */


export class NoteService extends BaseService {
  protected apiName = 'note'

  duplicate(id: string): Promise<any> {
    return POST({ name: this.apiName, path: '/duplicate', query: { id } })
  }

  favorite(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/favorite', body })
  }

  deletePermanently(id: string): Promise<any> {
    return DELETE({ name: this.apiName, path: '/permanently', query: { id } })
  }

  queryRow(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/query/row', body })
  }

  queryTemplate(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/query/template', body })
  }

  createFromTemplate(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/template', body })
  }

}

export const noteService = new NoteService()

