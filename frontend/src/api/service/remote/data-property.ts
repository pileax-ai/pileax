import { BaseService } from 'src/api/service/remote/base'

/**
 * Data Property Service
 *
 * @version 1.0
 */
export class DataPropertyService extends BaseService {
  protected apiName = 'dataProperty'
}

export const dataPropertyService = new DataPropertyService()

