import { BaseService } from 'src/api/service/remote/base'
import { GET, POST, PUT } from 'src/hooks/useRequest'

/**
 * Data Source Service
 *
 * @version 1.0
 */
export class DataSourceService extends BaseService {
  protected apiName = 'dataSource'

  init(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/init', body })
  }

  restore(id: string): Promise<any> {
    return GET({ name: this.apiName, path: '/restore', query: { id } })
  }

  saveDetails(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/details', body })
  }

  updateDetails(body: Indexable): Promise<any> {
    return PUT({ name: this.apiName, path: '/details', body })
  }
}

export const dataSourceService = new DataSourceService()

