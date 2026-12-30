interface EmptyReportNotice {
  code: 'report_empty'
  latest_date: string | null
  latest_in_range: boolean
}

/**
 * Saves the Excel returned by a report endpoint. When the request carries
 * `noticeWhenEmpty: true` and no reference matches, the API answers a JSON
 * notice instead of an empty file: it is shown and nothing is downloaded.
 */
export function useReportDownload() {
  const snackbar = useSnackbar()

  // 'YYYY-MM-DD' parsed by parts: new Date('YYYY-MM-DD') is UTC and shows the previous day in Mexico.
  const formatDay = (value: string) => {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const noticeText = (notice: EmptyReportNotice) => {
    if (!notice.latest_date) return 'No references found with these filters.'
    if (notice.latest_in_range) {
      return `No references found with all these filters, although there are some in this date range (latest: ${formatDay(notice.latest_date)}). Check the ETA status and the other filters.`
    }
    return `No references found in this date range. The most recent one with these filters is from ${formatDay(notice.latest_date)}.`
  }

  /** @returns true when the file was downloaded, false when the report was empty. */
  const saveReport = async (response: unknown, filename: string): Promise<boolean> => {
    if (response instanceof Blob && response.type.includes('json')) {
      const body = JSON.parse(await response.text())
      if (body?.code !== 'report_empty') throw new Error(body?.error || 'Unexpected report response')
      snackbar.add({ text: noticeText(body), type: 'warning', duration: 10000 })
      return false
    }

    const url = window.URL.createObjectURL(
      new Blob([response as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    return true
  }

  return { saveReport }
}
