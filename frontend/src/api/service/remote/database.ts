import { BaseService } from 'src/api/service/remote/base'
import { GET, POST } from 'src/hooks/useRequest'

/**
 * Database Service
 *
 * @version 1.0
 */
export class DatabaseService extends BaseService {
  protected apiName = 'database'

  init(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/init', body })
  }

  getViews(id: string): Promise<any> {
    return GET({ name: this.apiName, path: '/views', query: { id } })
  }
}

export const databaseService = new DatabaseService()

