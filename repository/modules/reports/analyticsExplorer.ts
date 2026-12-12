import { type FetchOptions } from 'ofetch'
import FetchFactory from '../../factory'

/** Explorador de carga y profit (Reports > Management). */
class AnalyticsExplorerModule extends FetchFactory<any> {
  private RESOURCE = '/reports/analytics-explorer'

  async getCatalog(fetchOptions?: FetchOptions) {
    return this.call('GET', `${this.RESOURCE}/catalog`, fetchOptions)
  }

  async getValues(field: string, q: string, fetchOptions?: FetchOptions) {
    return this.call('GET', `${this.RESOURCE}/values`, { ...fetchOptions, query: { field, q } })
  }

  async run(spec: Record<string, any>, fetchOptions?: FetchOptions) {
    return this.call('POST', `${this.RESOURCE}/run`, { ...fetchOptions, body: { spec } })
  }

  async detail(spec: Record<string, any>, cell: Record<string, any>, page = 1, perPage = 50, fetchOptions?: FetchOptions) {
    return this.call('POST', `${this.RESOURCE}/detail`, { ...fetchOptions, body: { spec, cell, page, per_page: perPage } })
  }

  async exportExcel(spec: Record<string, any>, fetchOptions?: FetchOptions) {
    return this.call('POST', `${this.RESOURCE}/export`, { ...fetchOptions, body: { spec }, responseType: 'blob' })
  }
}

export default AnalyticsExplorerModule
