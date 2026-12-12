import { $fetch, type $Fetch, type FetchOptions, type IFetchError } from 'ofetch'

import AuthModule from '~/repository/modules/auth'
import UsersModule from '~/repository/modules/users'
import UiPreferencesModule from '~/repository/modules/uiPreferences'
import ShippersModule from '~/repository/modules/catalogs/shippers'
import SeaTrafficsModule from '~/repository/modules/catalogs/seatraffics'
import SeaRegionsModule from '~/repository/modules/catalogs/searegions'
import CustomAgentsModule from '~/repository/modules/catalogs/customsagents'
import BeneficiariesModule from '~/repository/modules/catalogs/beneficiaries'
import ConsigneesModule from '~/repository/modules/catalogs/consignees'
import VesselsModule from '~/repository/modules/catalogs/vessels'
import VoyagesModule from '~/repository/modules/catalogs/voyages'
import ExchangeRateModule from '~/repository/modules/catalogs/exchangerates'
import EmailTemplatesModule from '~/repository/modules/catalogs/emailTemplates'
import ExecutivesModule from '~/repository/modules/catalogs/executives'
import FreightForwardersModule from '~/repository/modules/catalogs/freightforwarders'
import PortsModule from '~/repository/modules/catalogs/ports'
import PortLogbookModule from '~/repository/modules/catalogs/portLogbook'
import CountriesModule from '~/repository/modules/catalogs/countries'
import ContainersModule from '~/repository/modules/catalogs/containers'
import LinesModule from '~/repository/modules/catalogs/lines'
import LineCreditNotesModule from '~/repository/modules/catalogs/lineCreditNotes'
import BanksModule from '~/repository/modules/catalogs/banks'
import CurrenciesModule from '~/repository/modules/catalogs/currencies'
import NotificationsModule from '~/repository/modules/catalogs/notificationstypes'
import BankAccountsTypesModule from '~/repository/modules/catalogs/bankaccountstypes'
import ExecutiveGroupsModule from '~/repository/modules/catalogs/executivesgroups'
import ReferenciasModule from '~/repository/modules/catalogs/referencias'
import ReferenciasExportModule from '~/repository/modules/catalogs/referenciasExport'
import FreightForwardersGroupModule from '~/repository/modules/catalogs/freightforwardersgroups'
import ConsigneesGroupsModule from '~/repository/modules/catalogs/consigneesgroups'
import ChargesModule from '~/repository/modules/catalogs/charges'
import TransportationModesModule from '~/repository/modules/catalogs/transporationmodes'
import ServicesContractModule from '~/repository/modules/catalogs/servicescontract'
import TestServicesModule from '~/repository/modules/catalogs/testservices'
import ConsigneeMblsModule from '~/repository/modules/catalogs/consigneeMbls'
import AwsModule from '~/repository/modules/catalogs/aws'
import TmInvoicesModule from '~/repository/modules/catalogs/tmInvoices'
import WmInvoicesModule from '~/repository/modules/catalogs/wmInvoices'
import TmAirInvoicesModule from '~/repository/modules/catalogs/tmAirInvoices'
import WmAirInvoicesModule from '~/repository/modules/catalogs/wmAirInvoices'
import InvoicesModule from '~/repository/modules/catalogs/invoices'
import EmbalajeModule from '~/repository/modules/catalogs/embalajes'
import DestinationModule from '~/repository/modules/catalogs/destinations'
import AuthRequestsModule from '~/repository/modules/catalogs/authrequests'
import AuthProcessRequestsModule from '~/repository/modules/catalogs/authProcessRequests'
import RequestDecisionsModule from '~/repository/modules/catalogs/requestDecisions'
import BusinessCalendarsModule from '~/repository/modules/catalogs/businessCalendars'
import RequestAssistancesModule from '~/repository/modules/catalogs/requestAssistances'
import SystemAccountsModule from '~/repository/modules/catalogs/systemAccounts'
import BankMovementsModule from '~/repository/modules/catalogs/bankMovements'
import DemurragesModule from '~/repository/modules/catalogs/demurrages'
import LinePaymentsModule from '~/repository/modules/catalogs/linePayments'
import SuppliersModule from '~/repository/modules/catalogs/suppliers'
import SupplierTypesModule from '~/repository/modules/catalogs/supplierTypes'
import SupplierBanksModule from '~/repository/modules/catalogs/supplierBanks'
import ConsigneeCreditNotesModule from '~/repository/modules/catalogs/consigneeCreditNotes'
import FfNotesModule from '~/repository/modules/catalogs/ffNotes'
import SystemServicesModule from '~/repository/modules/catalogs/systemServices'
import AirExportModule from '~/repository/modules/catalogs/airExportReferences'
import AirImportModule from '~/repository/modules/catalogs/airImportReferences'
import AirServiceModule from '~/repository/modules/catalogs/airServices'
import AirlineModule from '~/repository/modules/catalogs/airlines'
import AirlineGuideNumbersModule from '~/repository/modules/catalogs/airlineGuideNumbers'
import HandlerModule from '~/repository/modules/catalogs/handlers'
import WarehouseModule from '~/repository/modules/catalogs/warehouses'
import AirportModule from '~/repository/modules/catalogs/airports'
import AirReferenceModule from '~/repository/modules/catalogs/airReferences'
import RefundModule from '~/repository/modules/catalogs/refunds'
import AdvancePaymentModule from '~/repository/modules/catalogs/advancepayments'
import FreightBanksModule from '~/repository/modules/catalogs/freightBanks'
import FreightGroupBanksModule from '~/repository/modules/catalogs/freightGroupBanks'
import CustomerBanksModule from '~/repository/modules/catalogs/customerBanks'
import SupplierInvoicesModule from '~/repository/modules/catalogs/supplierInvoices'
import SupplierReqPaymentsModule from '~/repository/modules/catalogs/supplierReqPayments'
import FreeFormatInvoicesModule from '~/repository/modules/catalogs/freeFormatInvoices'
import MaritimeDemurragesModule from '~/repository/modules/catalogs/maritimeDemurrages'
import MaritimeDetentionsModule from '~/repository/modules/catalogs/maritimeDetentions'
import DepartmentsModule from '~/repository/modules/catalogs/departments'
import MailNotificationsModule from '~/repository/modules/catalogs/mailNotifications'
import MailNotificationGroupsModule from '~/repository/modules/catalogs/mailNotificationGroups'
import ServicePrintsModule from '~/repository/modules/catalogs/servicePrints'
import ServiceChargeLogsModule from '~/repository/modules/catalogs/serviceChargeLogs'
import SeaTrackingModule from '~/repository/modules/catalogs/seaTrackings'
import TrackingEventModule from '~/repository/modules/catalogs/trackingEvents'
import servicePaymentsModule from '~/repository/modules/catalogs/servicePayments'
import AuditModule from '~/repository/modules/catalogs/audit'
import DashboardModule from '~/repository/modules/catalogs/dashboard'
import ReportsModule from '~/repository/modules/catalogs/reports'
import ContainerDelayRatesModule from '~/repository/modules/catalogs/containerDelayRates'
import AlertsModule from '~/repository/modules/alerts'
import LegacyModule from '~/repository/modules/legacy'
import SystemLogsModule from '~/repository/modules/systemLogs'
import DiagnosticsModule from '~/repository/modules/diagnostics'
import MailLogsModule from '~/repository/modules/mailLogs'
import ExportLogsModule from '~/repository/modules/exportLogs'
import TicketMessagesModule from '~/repository/modules/catalogs/ticketMessages'
import AuthRequestTypesModule from '~/repository/modules/catalogs/authRequestTypes'
import RequestCcUsersModule from '~/repository/modules/catalogs/requestCcUsers'
import ImportRepoModule from '~/repository/modules/reports/importRepo'
import AccountStatementModule from '~/repository/modules/reports/accountStatement'
import ExportRepoModule from '~/repository/modules/reports/exportRepo'
import ExportAccountStatementModule from '~/repository/modules/reports/exportAccountStatement'
import ControlOperacionesModule from '~/repository/modules/reports/controlOperaciones'
import ReleaseReportsModule from '~/repository/modules/reports/releaseReports'
import SpecialCasesModule from '~/repository/modules/reports/specialCases'
import RebateModule from '~/repository/modules/rebate'
import DemurrageDetentionModule from '~/repository/modules/reports/demurrageDetention'
import SupplierPayablesModule from '~/repository/modules/reports/supplierPayables'
import AnalyticsExplorerModule from '~/repository/modules/reports/analyticsExplorer'
import UserDataRestrictionsModule from '~/repository/modules/userDataRestrictions'
import UserMailNotificationsModule from '~/repository/modules/userMailNotifications'
import ViewAsModule from '~/repository/modules/viewAs'
import AccountSecurityModule from '~/repository/modules/accountSecurity'

interface IApiInstance {
  audit: AuditModule
  dashboard: DashboardModule
  reports: ReportsModule
  importRepo: ImportRepoModule
  accountStatement: AccountStatementModule
  exportRepo: ExportRepoModule
  exportAccountStatement: ExportAccountStatementModule
  controlOperaciones: ControlOperacionesModule
  releaseReports: ReleaseReportsModule
  specialCases: SpecialCasesModule
  rebate: RebateModule
  demurrageDetention: DemurrageDetentionModule
  supplierPayables: SupplierPayablesModule
  analyticsExplorer: AnalyticsExplorerModule
  authRequestTypes: AuthRequestTypesModule
  auth: AuthModule
  users: UsersModule
  uiPreferences: UiPreferencesModule
  shippers: ShippersModule
  seaTraffics: SeaTrafficsModule
  seaRegions: SeaRegionsModule
  customAgents: CustomAgentsModule
  beneficiaries: BeneficiariesModule
  consignees: ConsigneesModule
  customerBanks: CustomerBanksModule
  consigneeMbls: ConsigneeMblsModule
  vessels: VesselsModule
  voyages: VoyagesModule
  executives: ExecutivesModule
  freightForwarders: FreightForwardersModule
  freightBanks: FreightBanksModule
  freightGroupBanks: FreightGroupBanksModule
  ports: PortsModule
  portLogbook: PortLogbookModule
  countries: CountriesModule
  containers: ContainersModule
  lines: LinesModule
  banks: BanksModule
  referencias: ReferenciasModule
  referenciasExport: ReferenciasExportModule
  currencies: CurrenciesModule
  notificationsTypes: NotificationsModule
  bankAccountsTypes: BankAccountsTypesModule
  executivesGroups: ExecutiveGroupsModule
  freightForwardersGroups: FreightForwardersGroupModule
  consigneeGroups: ConsigneesGroupsModule
  charges: ChargesModule
  transportationModes: TransportationModesModule
  servicesContracts: ServicesContractModule
  testServices: TestServicesModule
  aws: AwsModule
  tmInvoices: TmInvoicesModule
  wmInvoices: WmInvoicesModule
  tmAirInvoices: TmAirInvoicesModule
  wmAirInvoices: WmAirInvoicesModule
  invoices: InvoicesModule
  embalajes: EmbalajeModule
  destinations: DestinationModule
  authRequests: AuthRequestsModule
  authProcessRequests: AuthProcessRequestsModule
  requestDecisions: RequestDecisionsModule
  businessCalendars: BusinessCalendarsModule
  requestAssistances: RequestAssistancesModule
  systemAccounts: SystemAccountsModule
  bankMovements: BankMovementsModule
  servicePayments: servicePaymentsModule
  demurrages: DemurragesModule
  lineCreditNotes: LineCreditNotesModule
  linePayments: LinePaymentsModule
  suppliers: SuppliersModule
  supplierTypes: SupplierTypesModule
  supplierBanks: SupplierBanksModule
  consigneeCreditNotes: ConsigneeCreditNotesModule
  ffNotes: FfNotesModule
  systemServices: SystemServicesModule
  airReferences: AirReferenceModule
  airImport: AirImportModule
  airExport: AirExportModule
  airServices: AirServiceModule
  airlines: AirlineModule
  airlineGuideNumbers: AirlineGuideNumbersModule
  airports: AirportModule
  handlers: HandlerModule
  warehouses: WarehouseModule
  exchangeRates: ExchangeRateModule
  emailTemplates: EmailTemplatesModule
  refunds: RefundModule
  advancePayments: AdvancePaymentModule
  supplierInvoices: SupplierInvoicesModule
  supplierReqPayments: SupplierReqPaymentsModule
  freeFormatInvoices: FreeFormatInvoicesModule
  maritimeDemurrages: MaritimeDemurragesModule
  maritimeDetentions: MaritimeDetentionsModule
  departments: DepartmentsModule
  mailNotifications: MailNotificationsModule
  mailNotificationGroups: MailNotificationGroupsModule
  servicePrints: ServicePrintsModule
  serviceChargeLogs: ServiceChargeLogsModule
  seaTrackings: SeaTrackingModule
  trackingEvents: TrackingEventModule
  containerDelayRates: ContainerDelayRatesModule
  alerts: AlertsModule
  legacy: LegacyModule
  systemLogs: SystemLogsModule
  diagnostics: DiagnosticsModule
  mailLogs: MailLogsModule
  exportLogs: ExportLogsModule
  ticketMessages: TicketMessagesModule
  requestCcUsers: RequestCcUsersModule
  userDataRestrictions: UserDataRestrictionsModule
  userMailNotifications: UserMailNotificationsModule
  viewAs: ViewAsModule
  accountSecurity: AccountSecurityModule
}

export function useApiFactory() {

  const client = useSanctumClient();

  const modules: IApiInstance = {
    audit: new AuditModule(client),
    dashboard: new DashboardModule(client),
    reports: new ReportsModule(client), // Assuming reports is part of the dashboard module
    importRepo: new ImportRepoModule(client),
    accountStatement: new AccountStatementModule(client),
    exportRepo: new ExportRepoModule(client),
    exportAccountStatement: new ExportAccountStatementModule(client),
    controlOperaciones: new ControlOperacionesModule(client),
    releaseReports: new ReleaseReportsModule(client),
    specialCases: new SpecialCasesModule(client),
    rebate: new RebateModule(client),
    demurrageDetention: new DemurrageDetentionModule(client),
    supplierPayables: new SupplierPayablesModule(client),
    analyticsExplorer: new AnalyticsExplorerModule(client),
    auth: new AuthModule(client),
    users: new UsersModule(client),
    uiPreferences: new UiPreferencesModule(client),
    shippers: new ShippersModule(client),
    seaTraffics: new SeaTrafficsModule(client),
    seaRegions: new SeaRegionsModule(client),
    customAgents: new CustomAgentsModule(client),
    beneficiaries: new BeneficiariesModule(client),
    consignees: new ConsigneesModule(client),
    customerBanks: new CustomerBanksModule(client),
    vessels: new VesselsModule(client),
    voyages: new VoyagesModule(client),
    executives: new ExecutivesModule(client),
    freightForwarders: new FreightForwardersModule(client),
    ports: new PortsModule(client),
    portLogbook: new PortLogbookModule(client),
    countries: new CountriesModule(client),
    containers: new ContainersModule(client),
    lines: new LinesModule(client),
    banks: new BanksModule(client),
    referencias: new ReferenciasModule(client),
    referenciasExport: new ReferenciasExportModule(client),
    currencies: new CurrenciesModule(client),
    notificationsTypes: new NotificationsModule(client),
    bankAccountsTypes: new BankAccountsTypesModule(client),
    executivesGroups: new ExecutiveGroupsModule(client),
    freightForwardersGroups: new FreightForwardersGroupModule(client),
    consigneeGroups: new ConsigneesGroupsModule(client),
    charges: new ChargesModule(client),
    transportationModes: new TransportationModesModule(client),
    servicesContracts: new ServicesContractModule(client),
    testServices: new TestServicesModule(client),
    consigneeMbls: new ConsigneeMblsModule(client),
    aws: new AwsModule(client),
    tmInvoices: new TmInvoicesModule(client),
    wmInvoices: new WmInvoicesModule(client),
    tmAirInvoices: new TmAirInvoicesModule(client),
    wmAirInvoices: new WmAirInvoicesModule(client),
    invoices: new InvoicesModule(client),
    embalajes: new EmbalajeModule(client),
    destinations: new DestinationModule(client),
    authRequests: new AuthRequestsModule(client),
    authProcessRequests: new AuthProcessRequestsModule(client),
    requestDecisions: new RequestDecisionsModule(client),
    businessCalendars: new BusinessCalendarsModule(client),
    requestAssistances: new RequestAssistancesModule(client),
    systemAccounts: new SystemAccountsModule(client),
    bankMovements: new BankMovementsModule(client),
    servicePayments: new servicePaymentsModule(client),
    demurrages: new DemurragesModule(client),
    linePayments: new LinePaymentsModule(client),
    lineCreditNotes: new LineCreditNotesModule(client),
    suppliers: new SuppliersModule(client),
    supplierTypes: new SupplierTypesModule(client),
    supplierBanks: new SupplierBanksModule(client),
    consigneeCreditNotes: new ConsigneeCreditNotesModule(client),
    ffNotes: new FfNotesModule(client),
    systemServices: new SystemServicesModule(client),
    airImport: new AirImportModule(client),
    airExport: new AirExportModule(client),
    airServices: new AirServiceModule(client),
    airReferences: new AirReferenceModule(client),
    airlines: new AirlineModule(client),
    airlineGuideNumbers: new AirlineGuideNumbersModule(client),
    airports: new AirportModule(client),
    handlers: new HandlerModule(client),
    warehouses: new WarehouseModule(client),
    exchangeRates: new ExchangeRateModule(client),
    emailTemplates: new EmailTemplatesModule(client),
    refunds: new RefundModule(client),
    advancePayments: new AdvancePaymentModule(client),
    freightBanks: new FreightBanksModule(client),
    freightGroupBanks: new FreightGroupBanksModule(client),
    supplierInvoices: new SupplierInvoicesModule(client),
    supplierReqPayments: new SupplierReqPaymentsModule(client),
    freeFormatInvoices: new FreeFormatInvoicesModule(client),
    maritimeDemurrages: new MaritimeDemurragesModule(client),
    maritimeDetentions: new MaritimeDetentionsModule(client),
    departments: new DepartmentsModule(client),
    mailNotifications: new MailNotificationsModule(client),
    mailNotificationGroups: new MailNotificationGroupsModule(client),
    servicePrints: new ServicePrintsModule(client),
    serviceChargeLogs: new ServiceChargeLogsModule(client),
    seaTrackings: new SeaTrackingModule(client),
    trackingEvents: new TrackingEventModule(client),
    containerDelayRates: new ContainerDelayRatesModule(client),
    alerts: new AlertsModule(client),
    legacy: new LegacyModule(client),
    systemLogs: new SystemLogsModule(client),
    diagnostics: new DiagnosticsModule(client),
    mailLogs: new MailLogsModule(client),
    exportLogs: new ExportLogsModule(client),
    ticketMessages: new TicketMessagesModule(client),
    authRequestTypes: new AuthRequestTypesModule(client),
    requestCcUsers: new RequestCcUsersModule(client),
    userDataRestrictions: new UserDataRestrictionsModule(client),
    userMailNotifications: new UserMailNotificationsModule(client),
    viewAs: new ViewAsModule(client),
    accountSecurity: new AccountSecurityModule(client),
  }

  return modules
}
