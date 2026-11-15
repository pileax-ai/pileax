import { BaseService } from 'src/api/service/remote/base'
import { POST, PUT } from 'src/hooks/useRequest'

/**
 * Data View Service
 *
 * @version 1.0
 */
export class DataViewService extends BaseService {
  protected apiName = 'dataView'

  saveDetails(body: Indexable): Promise<any> {
    return POST({ name: this.apiName, path: '/details', body })
  }

  updateDetails(body: Indexable): Promise<any> {
    return PUT({ name: this.apiName, path: '/details', body })
  }
}

export const dataViewService = new DataViewService()

