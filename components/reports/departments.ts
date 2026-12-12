export interface DeptReport {
  key: string
  title: string
  icon: string
  /** Globally-registered (auto-imported) component name. Empty => coming soon. */
  component?: string
  /** Granular permission required to access this report. */
  permission?: string
}

export interface ReportDept {
  key: string
  title: string
  icon: string
  color: string
  reports: DeptReport[]
}

/**
 * Information architecture for the reports module, grouped by department.
 * Only Sea Import / Finance / Billing have implemented reports today; the rest
 * render a "coming soon" state and are ready to be filled in later.
 */
export const REPORT_DEPARTMENTS: ReportDept[] = [
  {
    key: 'maritime-import',
    title: 'Maritime Import',
    icon: 'mdi-ferry',
    color: 'indigo',
    reports: [
      {
        key: 'comparative',
        title: 'Comparative Analytics',
        icon: 'mdi-chart-line',
        component: 'SeaImportReports',
        permission: 'reports-maritime-import-comparative-view',
      },
      {
        key: 'import-repo',
        title: 'General Import Report',
        icon: 'mdi-sail-boat',
        component: 'ImportRepoReport',
        permission: 'reports-maritime-import-repo-view',
      },
      {
        key: 'control-operaciones',
        title: 'Operations Control',
        icon: 'mdi-anchor',
        component: 'ControlOperacionesReport',
        permission: 'reports-maritime-import-control-operaciones-view',
      },
      {
        key: 'account-statement',
        title: 'Account Statement',
        icon: 'mdi-card-account-details-outline',
        component: 'AccountStatementReport',
        permission: 'reports-maritime-import-account-statement-view',
      },
      {
        key: 'comparative-teus',
        title: 'Comparative TEUs',
        icon: 'mdi-chart-timeline-variant-shimmer',
        component: 'ComparativeTeusImportReport',
        permission: 'reports-maritime-import-comparative-teus-view',
      },
      {
        key: 'containers-client-shipper',
        title: 'Containers by Client & Supplier',
        icon: 'mdi-package-variant-closed',
        component: 'ContainersByClientShipperReport',
        permission: 'reports-maritime-import-containers-client-shipper-view',
      },
      {
        key: 'releases',
        title: 'Release & Revalidations',
        icon: 'mdi-file-document-check',
        component: 'ReleaseReportsReport',
        permission: 'reports-maritime-import-releases-view',
      },
    ],
  },
  {
    key: 'maritime-export',
    title: 'Maritime Export',
    icon: 'mdi-ferry',
    color: 'cyan',
    reports: [
      {
        key: 'export-repo',
        title: 'General Export Report',
        icon: 'mdi-sail-boat',
        component: 'ExportRepoReport',
        permission: 'reports-maritime-export-repo-view',
      },
      {
        key: 'account-statement',
        title: 'Account Statement',
        icon: 'mdi-card-account-details-outline',
        component: 'ExportAccountStatementReport',
        permission: 'reports-maritime-export-account-statement-view',
      },
      {
        key: 'comparative-teus-export',
        title: 'Comparative TEUs Export',
        icon: 'mdi-chart-timeline-variant-shimmer',
        component: 'ComparativeTeusExportReport',
        permission: 'reports-maritime-export-comparative-teus-view',
      },
    ],
  },
  {
    key: 'air-import',
    title: 'Air Import',
    icon: 'mdi-airplane-landing',
    color: 'blue',
    reports: [],
  },
  {
    key: 'air-export',
    title: 'Air Export',
    icon: 'mdi-airplane-takeoff',
    color: 'light-blue',
    reports: [],
  },
  {
    key: 'finance',
    title: 'Finance',
    icon: 'mdi-finance',
    color: 'green',
    reports: [
      {
        key: 'global-financial',
        title: 'Global Financial Report',
        icon: 'mdi-finance',
        component: 'GlobalFinancialReport',
        permission: 'reports-finance-global-view',
      },
      {
        key: 'cobranza',
        title: 'Cobranza',
        icon: 'mdi-cash-multiple',
        component: 'CobranzaReport',
        permission: 'reports-finance-cobranza-view',
      },
      {
        key: 'payments-history',
        title: 'Payments History',
        icon: 'mdi-history',
        component: 'PaymentsHistoryReport',
        permission: 'reports-finance-payments-history-view',
      },
      {
        key: 'movement-payments',
        title: 'Movement Payments',
        icon: 'mdi-transfer',
        component: 'MovementPaymentsReport',
        permission: 'reports-finance-movements-payments-view',
      },
    ],
  },
  {
    key: 'billing',
    title: 'Billing',
    icon: 'mdi-receipt-text',
    color: 'amber',
    reports: [
      {
        key: 'invoices',
        title: 'Customer Invoices',
        icon: 'mdi-receipt-text',
        component: 'CustomerInvoicesReport',
        permission: 'reports-billing-customer-invoices-view',
      },
      {
        key: 'pending-invoice',
        title: 'Pending Invoice',
        icon: 'mdi-receipt-clock-outline',
        component: 'ChargesPendingInvoiceReport',
        permission: 'reports-billing-charges-pending-invoice-view',
      },
      {
        key: 'executive',
        title: 'Executive Reports',
        icon: 'mdi-account-star',
        component: 'ExecutiveReport',
        permission: 'reports-billing-executives-view',
      },
      {
        key: 'executive-arrap',
        title: 'Reporte Ejecutivo ARRAP',
        icon: 'mdi-account-tie',
        component: 'ExecutiveArrapReport',
        permission: 'reports-billing-executive-arrap-view',
      },
    ],
  },
  {
    key: 'demurrage',
    title: 'Demurrage & Detentions',
    icon: 'mdi-timer-sand',
    color: 'orange',
    reports: [
      {
        key: 'demurrage-detention',
        title: 'Demurrage',
        icon: 'mdi-clock-alert-outline',
        component: 'DemurrageDetentionReport',
        permission: 'reports-demurrage-detention-view',
      },
    ],
  },
  {
    key: 'accounts-payable',
    title: 'Accounts Payable',
    icon: 'mdi-cash-fast',
    color: 'blue-grey',
    reports: [
      {
        key: 'supplier-payables',
        title: 'Supplier Payables',
        icon: 'mdi-account-cash-outline',
        component: 'SupplierPayablesReport',
        permission: 'reports-accounts-payable-suppliers-view',
      },
    ],
  },
  {
    key: 'accounting',
    title: 'Accounting',
    icon: 'mdi-calculator',
    color: 'teal',
    reports: [],
  },
  {
    key: 'management',
    title: 'Management',
    icon: 'mdi-briefcase-outline',
    color: 'deep-purple',
    reports: [
      {
        key: 'special-cases',
        title: 'Special Cases',
        icon: 'mdi-folder-star-outline',
        component: 'SpecialCasesReport',
        permission: 'reports-special-cases-view',
      },
      {
        key: 'analytics-explorer',
        title: 'Explorador de carga y profit',
        icon: 'mdi-chart-box-outline',
        component: 'AnalyticsExplorerReport',
        permission: 'reports-management-explorer-view',
      },
    ],
  },
]
