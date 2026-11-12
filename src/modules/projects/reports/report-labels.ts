/**
 * Every word that can appear in a report, in both languages.
 *
 * The English and Arabic objects are both typed as `ReportLabels`, so a key
 * added to one and forgotten in the other fails the build instead of printing
 * `undefined` into a customer-facing document.
 */
import { AssessmentKind } from '../../../core/entities/project-assessment.entity';
import { ReportFormat, ReportKind, ReportLang, ReportPeriod } from './report-types';

export interface ReportKindLabels {
  label: string;
  description: string;
  /** Printed as the document title on the cover. */
  title: string;
  /** Section titles in print order, used by the catalog and the contents list. */
  sections: string[];
}

export interface ReportLabels {
  locale: ReportLang;
  document: {
    classification: string;
    id: string;
    generatedAt: string;
    generatedBy: string;
    project: string;
    projectStatus: string;
    department: string;
    owner: string;
    kind: string;
    period: string;
    window: string;
    unassigned: string;
    notSet: string;
    total: string;
    percent: string;
    of: string;
  };
  declaration: {
    title: string;
    body: string;
    preparedBy: string;
    reviewedBy: string;
    date: string;
    signature: string;
  };
  contents: string;
  kinds: Record<ReportKind, ReportKindLabels>;
  assessmentKinds: Record<AssessmentKind, string>;
  periods: Record<ReportPeriod, string>;
  formats: Record<ReportFormat, string>;
  languages: Record<ReportLang, string>;
  /** Shared column headers, fact labels and value words. */
  words: {
    asset: string;
    assets: string;
    activeAssets: string;
    suspendedAssets: string;
    criticalAssets: string;
    vendors: string;
    products: string;
    technologies: string;
    findings: string;
    openFindings: string;
    confirmed: string;
    possible: string;
    cves: string;
    severity: string;
    criticality: string;
    status: string;
    vendor: string;
    product: string;
    version: string;
    technology: string;
    host: string;
    name: string;
    url: string;
    address: string;
    ipAddress: string;
    count: string;
    assetCount: string;
    findingCount: string;
    coverageRate: string;
    covered: string;
    uncovered: string;
    notCovered: string;
    inScope: string;
    notInScope: string;
    none: string;
    noData: string;
    yes: string;
    no: string;
    date: string;
    windowFrom: string;
    windowTo: string;
    duration: string;
    statusActive: string;
    statusSuspended: string;
    criticalityCritical: string;
    criticalityHigh: string;
    criticalityMedium: string;
    criticalityLow: string;
    severityCritical: string;
    severityHigh: string;
    severityMedium: string;
    severityLow: string;
    severityNone: string;
    riskScore: string;
    worstAssets: string;
    worstVulnerabilities: string;
    assessmentStatusPlanned: string;
    assessmentStatusAuthorized: string;
    assessmentStatusInProgress: string;
    assessmentStatusCompleted: string;
    assessmentStatusCancelled: string;
    assessmentWindowUnscheduled: string;
    assessmentWindowUpcoming: string;
    assessmentWindowOpen: string;
    assessmentWindowClosed: string;
    assessmentAuthorizationActive: string;
    assessmentExpiringSoon: string;
    assessmentExpired: string;
  };
  inventory: {
    summary: string;
    register: string;
    footprint: string;
    infrastructure: string;
    findings: string;
    activity: string;
    quality: string;
    methodology: string;
    /** Fact labels unique to this kind. */
    facts: {
      assets: string;
      active: string;
      suspended: string;
      projects: string;
      vendors: string;
      products: string;
      technologies: string;
      findings: string;
      confirmed: string;
      possible: string;
      containers: string;
      services: string;
      ungrouped: string;
      assetsCreated: string;
      technologiesDetected: string;
      findingsCreated: string;
      assessmentsTouched: string;
      missingUrl: string;
      missingHosting: string;
      missingVendor: string;
      missingVersion: string;
      withoutTechnology: string;
      outsideAssessment: string;
      noAssetsTitle: string;
      noAssetsBody: string;
    };
    /** The summary card that carries the project mark and its owner. */
    projectCard: string;
    ownerJobTitle: string;
    ownerEmail: string;
    ownerPhone: string;
    ownerOrganization: string;
    projectStatusActive: string;
    projectStatusArchived: string;
    /** Layer names used by the technology footprint. */
    stacks: {
      infrastructure: string;
      runtime: string;
      framework: string;
      cms: string;
      library: string;
      service: string;
      other: string;
    };
    /** One short explanation per figure in the summary grid. */
    hints: {
      assets: string;
      active: string;
      suspended: string;
      vendors: string;
      products: string;
      technologies: string;
      findings: string;
      confirmed: string;
      possible: string;
      coverage: string;
      coverageHint: string;
      exposure: string;
    };
    columns: {
      container: string;
      service: string;
      members: string;
      firstSeen: string;
      stack: string;
    };
    methodologyLines: string[];
  };
  assessment: {
    summary: string;
    attention: string;
    scope: string;
    technology: string;
    exposure: string;
    actions: string;
    methodology: string;
    /** Per-asset technology and version-gap wording. */
    technologyIntro: string;
    technologyNone: string;
    versionMissing: string;
    versionComplete: string;
    assetsTruncated: string;
    technologyFacts: {
      assetsWithTechnology: string;
      assetsWithoutTechnology: string;
      technologies: string;
      missingVersion: string;
      versionRate: string;
    };
    facts: {
      total: string;
      active: string;
      expiringSoon: string;
      expired: string;
      planned: string;
      coveredAssets: string;
      uncoveredAssets: string;
      coverageRate: string;
      confirmedFindings: string;
      possibleFindings: string;
      worstState: string;
    };
    columns: {
      assessment: string;
      kind: string;
      status: string;
      window: string;
      windowState: string;
      authorization: string;
      authorizedBy: string;
      assets: string;
      severity: string;
      findings: string;
      required: string;
    };
    callout: {
      expiredTitle: string;
      expiredDetail: string;
      expiringTitle: string;
      expiringDetail: string;
      unsanctionedTitle: string;
      unsanctionedDetail: string;
      coverageTitle: string;
      coverageDetail: string;
      clearTitle: string;
      clearDetail: string;
    };
    actionLines: {
      expired: string;
      expiring: string;
      unsanctioned: string;
      uncovered: string;
      noAssessments: string;
      confirmWindow: string;
      archive: string;
    };
    noEngagements: string;
    emptyScope: string;
    recordTitle: string;
    methodologyLines: string[];
  };
  severityNote: string;
  truncatedNote: string;
}

const en: ReportLabels = {
  locale: 'en',
  document: {
    classification: 'Internal use',
    id: 'Document ID',
    generatedAt: 'Generated at',
    generatedBy: 'Generated by',
    project: 'Project',
    projectStatus: 'Project status',
    department: 'Department',
    owner: 'Accountable owner',
    kind: 'Report type',
    period: 'Period',
    window: 'Covered window',
    unassigned: 'Unassigned',
    notSet: 'Not set',
    total: 'Total',
    percent: 'Rate',
    of: 'of',
  },
  declaration: {
    title: 'Declaration',
    body:
      'This report was produced automatically from the CVEM platform data as it stood at the moment of issue. '
      + 'Every figure in it is derived from the database rather than entered by hand, and the same data produced '
      + 'both the PDF and the DOCX versions. The report describes what the platform knows about these assets on the '
      + 'issue date; it does not prove that they are free of vulnerabilities, and synchronization, re-matching or '
      + 're-detection after that date can change every number here. Sections that depend on a period state their '
      + 'window explicitly, and a missing value is printed as "Not set" rather than estimated.',
    preparedBy: 'Prepared by',
    reviewedBy: 'Reviewed by',
    date: 'Date',
    signature: 'Signature',
  },
  contents: 'Contents',
  kinds: {
    assessment_alert: {
      label: 'Assessment alert',
      description:
        'Engagements whose authorization has expired or expires within a week, the assets they do not cover, '
        + 'and the action each gap requires.',
      title: 'Security assessment authorization alert',
      sections: [
        'Executive summary',
        'Assessments needing action',
        'Assets in scope',
        'Technologies and version gaps',
        'Exposure of scoped assets',
        'Required actions',
        'Methodology and limitations',
      ],
    },
    inventory_detail: {
      label: 'Detailed asset inventory',
      description:
        'A full snapshot of the project assets: versions, products, vendors, infrastructure grouping, findings '
        + 'and the activity recorded during the selected period.',
      title: 'Detailed asset inventory report',
      sections: [
        'Executive summary',
        'Asset register',
        'Technology footprint',
        'Technology stack per asset',
        'Infrastructure',
        'Vulnerabilities',
        'Activity in the period',
        'Inventory data quality',
        'Methodology and limitations',
      ],
    },
  },
  assessmentKinds: {
    penetration_test: 'Penetration test',
    vulnerability_scan: 'Vulnerability scan',
    configuration_review: 'Configuration review',
    code_review: 'Code review',
    red_team: 'Red team',
    compliance_audit: 'Compliance audit',
    physical_test: 'Physical test',
    other: 'Other',
  },
  periods: {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
  },
  formats: {
    pdf: 'PDF',
    docx: 'DOCX',
  },
  languages: {
    ar: 'Arabic',
    en: 'English',
  },
  words: {
    asset: 'Asset',
    assets: 'Assets',
    activeAssets: 'Active assets',
    suspendedAssets: 'Suspended assets',
    criticalAssets: 'Critical assets',
    vendors: 'Vendors',
    products: 'Products',
    technologies: 'Technologies',
    findings: 'Findings',
    openFindings: 'Open findings',
    confirmed: 'Confirmed',
    possible: 'Possible',
    cves: 'CVEs',
    severity: 'Severity',
    criticality: 'Criticality',
    status: 'Status',
    vendor: 'Vendor',
    product: 'Product',
    version: 'Version',
    technology: 'Technology',
    host: 'Host',
    name: 'Name',
    url: 'URL',
    address: 'Address',
    ipAddress: 'IP address',
    count: 'Count',
    assetCount: 'Assets',
    findingCount: 'Findings',
    coverageRate: 'Coverage',
    covered: 'Covered',
    uncovered: 'Uncovered',
    notCovered: 'Not covered',
    inScope: 'In scope',
    notInScope: 'Not in scope',
    none: 'None',
    noData: 'No data',
    yes: 'Yes',
    no: 'No',
    date: 'Date',
    windowFrom: 'From',
    windowTo: 'To',
    duration: 'Duration',
    statusActive: 'Active',
    statusSuspended: 'Suspended',
    criticalityCritical: 'Critical',
    criticalityHigh: 'High',
    criticalityMedium: 'Medium',
    criticalityLow: 'Low',
    severityCritical: 'Critical',
    severityHigh: 'High',
    severityMedium: 'Medium',
    severityLow: 'Low',
    severityNone: 'None',
    riskScore: 'Exposure score',
    worstAssets: 'Most exposed assets',
    worstVulnerabilities: 'Most frequent vulnerabilities',
    assessmentStatusPlanned: 'Planned',
    assessmentStatusAuthorized: 'Authorized',
    assessmentStatusInProgress: 'In progress',
    assessmentStatusCompleted: 'Completed',
    assessmentStatusCancelled: 'Cancelled',
    assessmentWindowUnscheduled: 'Unscheduled',
    assessmentWindowUpcoming: 'Upcoming',
    assessmentWindowOpen: 'Open',
    assessmentWindowClosed: 'Closed',
    assessmentAuthorizationActive: 'Authorization active',
    assessmentExpiringSoon: 'Expires within a week',
    assessmentExpired: 'Authorization expired',
  },
  inventory: {
    summary: 'Executive summary',
    register: 'Asset register',
    footprint: 'Technology footprint',
    infrastructure: 'Infrastructure',
    findings: 'Vulnerabilities',
    activity: 'Activity in the period',
    quality: 'Inventory data quality',
    methodology: 'Methodology and limitations',
    facts: {
      assets: 'Assets in the project',
      active: 'Active',
      suspended: 'Suspended',
      projects: 'Projects',
      vendors: 'Distinct vendors',
      products: 'Distinct products',
      technologies: 'Detected technologies',
      findings: 'Findings',
      confirmed: 'Confirmed',
      possible: 'Possible',
      containers: 'Containers',
      services: 'Services',
      ungrouped: 'Assets outside any service',
      assetsCreated: 'Assets added',
      technologiesDetected: 'Technologies detected',
      findingsCreated: 'Findings created',
      assessmentsTouched: 'Assessments updated',
      missingUrl: 'Assets with no URL',
      missingHosting: 'Assets with no URL and no IP address',
      missingVendor: 'Assets with no vendor',
      missingVersion: 'Assets with no version',
      withoutTechnology: 'Assets with no detected technology',
      outsideAssessment: 'Assets outside every assessment scope',
      noAssetsTitle: 'No assets in this project',
      noAssetsBody:
        'The project has no assets linked to it, so the register, the footprint and the infrastructure '
        + 'sections are empty. Findings are never inferred from an empty inventory.',
    },
    columns: {
      container: 'Container',
      service: 'Service',
      members: 'Assets',
      firstSeen: 'Detected',
      stack: 'Stack',
    },
    projectCard: 'Project card',
    ownerJobTitle: 'Job title',
    ownerEmail: 'Email',
    ownerPhone: 'Phone',
    ownerOrganization: 'Organization',
    projectStatusActive: 'Active',
    projectStatusArchived: 'Archived',
    stacks: {
      infrastructure: 'Infrastructure',
      runtime: 'Runtime',
      framework: 'Framework',
      cms: 'CMS',
      library: 'Library',
      service: 'Service',
      other: 'Other',
    },
    hints: {
      assets: 'Every asset linked to the project, suspended ones included.',
      active: 'Assets that can be tested now.',
      suspended: 'Assets paused for the project; they are kept, never deleted.',
      vendors: 'Distinct vendors, counted from the asset record and the technology footprint.',
      products: 'Distinct products from both sources, keyed case-insensitively.',
      technologies: 'Technologies detected across every asset.',
      findings: 'Open findings at every certainty level.',
      confirmed: 'Findings proven by a detected version inside the affected range.',
      possible: 'Findings where the product matched but the version could not be proven.',
      coverage: 'Assets inside a non-cancelled assessment scope.',
      coverageHint: 'Covered assets as a share of the project inventory.',
      exposure: 'Mean severity of confirmed findings, on a 1000-point scale.',
    },
    methodologyLines: [
      'The register and every derived total are a snapshot of the inventory at generation time, not a period total. '
        + 'Only the activity section is bounded by the selected period.',
      'A finding is a link between an asset and an advisory. "Confirmed" means the detected version falls inside the '
        + 'affected range; "possible" means the product matched but the version could not be proven either way.',
      'Suspended assets keep their rows and their findings. They are counted in the register and excluded from the '
        + 'exposure aggregates, matching the lifecycle rule in the platform.',
      'Technologies are listed as detected, with the vendor, product and version the detector reported. A missing '
        + 'version is shown as "Not set" and never guessed from the product name.',
      'Infrastructure grouping uses the containers and services recorded in the platform topology. An asset with no '
        + 'service is reported as ungrouped rather than attached to a guessed host.',
    ],
  },
  assessment: {
    summary: 'Executive summary',
    attention: 'Assessments needing action',
    scope: 'Assets in scope',
    technology: 'Technologies and version gaps',
    exposure: 'Exposure of scoped assets',
    actions: 'Required actions',
    methodology: 'Methodology and limitations',
    technologyIntro:
      'Every project asset is listed below with the technologies recorded against it and the version each '
      + 'detector reported. A technology with no version is a gap: its exposure can neither be confirmed nor '
      + 'excluded from evidence, so it has to be re-detected or its version recorded by hand.',
    technologyNone:
      'No technology has been detected on this asset, so no version can be checked and its inventory is '
      + 'incomplete.',
    versionMissing: '{count} technology(ies) carry no detected version: {names}.',
    versionComplete: 'Every detected technology on this asset reports a version.',
    assetsTruncated:
      'Only the first {max} assets are printed here. The project holds {total} assets, and the rest are counted '
      + 'in the scope section.',
    technologyFacts: {
      assetsWithTechnology: 'Assets with detected technology',
      assetsWithoutTechnology: 'Assets with no detected technology',
      technologies: 'Technologies detected',
      missingVersion: 'Technologies with no version',
      versionRate: 'Version coverage',
    },
    facts: {
      total: 'Engagements recorded',
      active: 'Authorizations active',
      expiringSoon: 'Expiring within a week',
      expired: 'Expired authorizations',
      planned: 'Still planned',
      coveredAssets: 'Covered assets',
      uncoveredAssets: 'Uncovered assets',
      coverageRate: 'Coverage',
      confirmedFindings: 'Confirmed findings on scoped assets',
      possibleFindings: 'Possible findings on scoped assets',
      worstState: 'Most severe state',
    },
    columns: {
      assessment: 'Assessment',
      kind: 'Kind',
      status: 'Status',
      window: 'Authorization window',
      windowState: 'Window',
      authorization: 'Authorization ref.',
      authorizedBy: 'Authorized by',
      assets: 'Assets',
      severity: 'Severity',
      findings: 'Findings',
      required: 'Required action',
    },
    callout: {
      expiredTitle: 'Testing permitted past the authorization window',
      expiredDetail:
        '{count} engagement(s) are still authorized or running after the end of their written window. '
        + 'Testing in this state has no current authorization on record.',
      expiringTitle: 'Authorization closes within a week',
      expiringDetail:
        '{count} engagement(s) reach the end of their window within seven days. Renew or close them before the '
        + 'window ends.',
      unsanctionedTitle: 'Engagements without complete authorization',
      unsanctionedDetail:
        '{count} engagement(s) moved past planning without the full paperwork: scope, reference, authorizer or window.',
      coverageTitle: 'Assets outside every assessment scope',
      coverageDetail:
        '{count} of {total} project assets are not covered by any non-cancelled assessment, so their exposure has '
        + 'never been tested.',
      clearTitle: 'No outstanding assessment evidence gap',
      clearDetail:
        'Every engagement is inside its authorization window and every project asset is covered by at least one '
        + 'non-cancelled assessment. This is a statement about paperwork and scope, not about security posture.',
    },
    actionLines: {
      expired:
        'Close or re-authorize "{name}": its window ended on {date} and the engagement is still {status}.',
      expiring: 'Renew or close "{name}": its authorization ends on {date}.',
      unsanctioned: 'Complete the authorization record of "{name}": {gaps}.',
      uncovered: 'Bring {count} uncovered asset(s) into an assessment scope: {names}.',
      noAssessments: 'Record at least one assessment so the project has an authorization history.',
      confirmWindow: 'Confirm the window and the authorizing party before the next test starts.',
      archive: 'Keep this report with the engagement file so the authorization history stays auditable.',
    },
    noEngagements: 'No assessment has been recorded for this project.',
    emptyScope:
      'No asset is currently attached to an assessment scope, so there is nothing to test under authorization.',
    recordTitle: 'Engagements recorded',
    methodologyLines: [
      'An engagement is reported when it is currently unsafe regardless of the period, and when it was created or '
        + 'updated inside the period. A daily alert therefore cannot hide an authorization that expired earlier.',
      'An authorization is active when the engagement is authorized or in progress and today falls inside its window. '
        + 'It is expired when that engagement is past the end of the window, which is a compliance finding, not a '
        + 'historical note.',
      'Coverage counts distinct project assets linked to any assessment that was not cancelled. Cancelling an '
        + 'engagement removes its scope from the coverage figure.',
      'Findings on scoped assets come from the exposure layer. They are context for the assessment, not its result: '
        + 'this platform does not record per-engagement results.',
      'A technology is listed only as detected. When the detector reports no version the row is counted as a version '
        + 'gap and printed as "Not set"; the platform never infers a version from the product name.',
      'A missing value is printed as "Not set". Nothing in this report is estimated, extrapolated or inferred from '
        + 'the absence of data.',
    ],
  },
  severityNote:
    'Severity is the advisory severity recorded by the source. Risk combines severity with asset criticality and '
    + 'match confidence, so the two columns can rank differently.',
  truncatedNote:
    'The table is limited to {max} rows to keep the document readable. The full set holds {total} rows.',
};

const ar: ReportLabels = {
  locale: 'ar',
  document: {
    classification: 'للاستخدام الداخلي',
    id: 'معرّف المستند',
    generatedAt: 'تاريخ الإصدار',
    generatedBy: 'أصدره',
    project: 'المشروع',
    projectStatus: 'حالة المشروع',
    department: 'الإدارة',
    owner: 'المسؤول عن المشروع',
    kind: 'نوع التقرير',
    period: 'الفترة',
    window: 'النطاق الزمني المشمول',
    unassigned: 'غير مسند',
    notSet: 'غير محدد',
    total: 'الإجمالي',
    percent: 'النسبة',
    of: 'من',
  },
  declaration: {
    title: 'إقرار',
    body:
      'أُعدّ هذا التقرير آلياً من بيانات منصة CVEM كما كانت مسجّلة في لحظة الإصدار. كل رقم فيه مستخرج من قاعدة '
      + 'البيانات ولم يُدخل يدوياً، والنسختان PDF وDOCX مبنيتان من البيانات نفسها. يصف التقرير ما تعرفه المنصة عن '
      + 'هذه الأصول في تاريخ الإصدار، ولا يُثبت خلوّها من الثغرات، وقد تتغير كل الأرقام بعده بأي مزامنة أو إعادة '
      + 'مطابقة أو كشف لاحق. الأقسام المرتبطة بفترة تذكر نطاقها صراحةً، وأي قيمة غائبة تُطبع بعبارة «غير محدد» بدل '
      + 'تقديرها.',
    preparedBy: 'أعدّه',
    reviewedBy: 'اعتمده',
    date: 'التاريخ',
    signature: 'التوقيع',
  },
  contents: 'المحتويات',
  kinds: {
    assessment_alert: {
      label: 'تنبيه التقييمات',
      description:
        'التقييمات التي انتهى تصريحها أو ينتهي خلال أسبوع، والأصول غير المشمولة بها، والإجراء المطلوب لكل فجوة.',
      title: 'تقرير تنبيه تصاريح التقييمات الأمنية',
      sections: [
        'الملخص التنفيذي',
        'التقييمات التي تحتاج إجراءً',
        'الأصول المشمولة',
        'التقنيات وفجوات الإصدارات',
        'انكشاف الأصول المشمولة',
        'الإجراءات المطلوبة',
        'المنهجية والحدود',
      ],
    },
    inventory_detail: {
      label: 'حصر الأصول التفصيلي',
      description:
        'صورة كاملة لأصول المشروع: الإصدارات والمنتجات والمورّدون وتجميع البنية التحتية والنتائج، مع النشاط '
        + 'المسجّل خلال الفترة المختارة.',
      title: 'تقرير حصر الأصول التفصيلي',
      sections: [
        'الملخص التنفيذي',
        'سجل الأصول',
        'البصمة التقنية',
        'حزمة التقنيات لكل أصل',
        'البنية التحتية',
        'الثغرات الأمنية',
        'النشاط خلال الفترة',
        'جودة بيانات الحصر',
        'المنهجية والحدود',
      ],
    },
  },
  assessmentKinds: {
    penetration_test: 'اختبار اختراق',
    vulnerability_scan: 'مسح ثغرات',
    configuration_review: 'مراجعة إعدادات',
    code_review: 'مراجعة شيفرة',
    red_team: 'فريق أحمر',
    compliance_audit: 'تدقيق التزام',
    physical_test: 'اختبار مادي',
    other: 'أخرى',
  },
  periods: {
    daily: 'يومي',
    weekly: 'أسبوعي',
    monthly: 'شهري',
  },
  formats: {
    pdf: 'PDF',
    docx: 'DOCX',
  },
  languages: {
    ar: 'العربية',
    en: 'English',
  },
  words: {
    asset: 'الأصل',
    assets: 'الأصول',
    activeAssets: 'الأصول النشطة',
    suspendedAssets: 'الأصول الموقوفة',
    criticalAssets: 'الأصول الحرجة',
    vendors: 'المورّدون',
    products: 'المنتجات',
    technologies: 'التقنيات',
    findings: 'النتائج',
    openFindings: 'النتائج المفتوحة',
    confirmed: 'مؤكدة',
    possible: 'محتملة',
    cves: 'الثغرات',
    severity: 'الخطورة',
    criticality: 'الأهمية',
    status: 'الحالة',
    vendor: 'المورّد',
    product: 'المنتج',
    version: 'الإصدار',
    technology: 'التقنية',
    host: 'المضيف',
    name: 'الاسم',
    url: 'الرابط',
    address: 'العنوان',
    ipAddress: 'عنوان IP',
    count: 'العدد',
    assetCount: 'الأصول',
    findingCount: 'النتائج',
    coverageRate: 'التغطية',
    covered: 'مشمول',
    uncovered: 'غير مشمول',
    notCovered: 'غير مشمول',
    inScope: 'داخل النطاق',
    notInScope: 'خارج النطاق',
    none: 'لا يوجد',
    noData: 'لا توجد بيانات',
    yes: 'نعم',
    no: 'لا',
    date: 'التاريخ',
    windowFrom: 'من',
    windowTo: 'إلى',
    duration: 'المدة',
    statusActive: 'نشط',
    statusSuspended: 'موقوف',
    criticalityCritical: 'حرجة',
    criticalityHigh: 'عالية',
    criticalityMedium: 'متوسطة',
    criticalityLow: 'منخفضة',
    severityCritical: 'حرجة',
    severityHigh: 'عالية',
    severityMedium: 'متوسطة',
    severityLow: 'منخفضة',
    severityNone: 'بلا تصنيف',
    riskScore: 'درجة الانكشاف',
    worstAssets: 'أكثر الأصول انكشافاً',
    worstVulnerabilities: 'أكثر الثغرات تكراراً',
    assessmentStatusPlanned: 'مخطّط',
    assessmentStatusAuthorized: 'مصرّح به',
    assessmentStatusInProgress: 'قيد التنفيذ',
    assessmentStatusCompleted: 'مكتمل',
    assessmentStatusCancelled: 'ملغى',
    assessmentWindowUnscheduled: 'بلا موعد',
    assessmentWindowUpcoming: 'لم يبدأ',
    assessmentWindowOpen: 'مفتوح',
    assessmentWindowClosed: 'منتهٍ',
    assessmentAuthorizationActive: 'التصريح ساري',
    assessmentExpiringSoon: 'ينتهي خلال أسبوع',
    assessmentExpired: 'التصريح منتهٍ',
  },
  inventory: {
    summary: 'الملخص التنفيذي',
    register: 'سجل الأصول',
    footprint: 'البصمة التقنية',
    infrastructure: 'البنية التحتية',
    findings: 'الثغرات الأمنية',
    activity: 'النشاط خلال الفترة',
    quality: 'جودة بيانات الحصر',
    methodology: 'المنهجية والحدود',
    facts: {
      assets: 'أصول المشروع',
      active: 'نشطة',
      suspended: 'موقوفة',
      projects: 'المشاريع',
      vendors: 'مورّدون مختلفون',
      products: 'منتجات مختلفة',
      technologies: 'تقنيات مكتشفة',
      findings: 'النتائج',
      confirmed: 'مؤكدة',
      possible: 'محتملة',
      containers: 'الحاويات',
      services: 'الخدمات',
      ungrouped: 'أصول خارج أي خدمة',
      assetsCreated: 'أصول أُضيفت',
      technologiesDetected: 'تقنيات كُشفت',
      findingsCreated: 'نتائج أُنشئت',
      assessmentsTouched: 'تقييمات حُدّثت',
      missingUrl: 'أصول بلا رابط',
      missingHosting: 'أصول بلا رابط ولا عنوان IP',
      missingVendor: 'أصول بلا مورّد',
      missingVersion: 'أصول بلا إصدار',
      withoutTechnology: 'أصول بلا تقنية مكتشفة',
      outsideAssessment: 'أصول خارج نطاق كل التقييمات',
      noAssetsTitle: 'لا توجد أصول في هذا المشروع',
      noAssetsBody:
        'لا توجد أصول مرتبطة بهذا المشروع، لذا فإن سجل الأصول والبصمة التقنية والبنية التحتية فارغة. '
        + 'ولا تُستنتج أي نتائج من حصر فارغ.',
    },
    columns: {
      container: 'الحاوية',
      service: 'الخدمة',
      members: 'الأصول',
      firstSeen: 'تاريخ الكشف',
      stack: 'الطبقة',
    },
    projectCard: 'بطاقة المشروع',
    ownerJobTitle: 'المسمى الوظيفي',
    ownerEmail: 'البريد الإلكتروني',
    ownerPhone: 'الهاتف',
    ownerOrganization: 'الجهة',
    projectStatusActive: 'نشط',
    projectStatusArchived: 'مؤرشف',
    stacks: {
      infrastructure: 'البنية التحتية',
      runtime: 'بيئة التشغيل',
      framework: 'إطار العمل',
      cms: 'نظام إدارة المحتوى',
      library: 'مكتبة',
      service: 'خدمة خارجية',
      other: 'أخرى',
    },
    hints: {
      assets: 'كل أصل مرتبط بالمشروع، بما فيه الموقوف.',
      active: 'أصول قابلة للفحص الآن.',
      suspended: 'أصول موقوفة تُحفظ ولا تُحذف.',
      vendors: 'مورّدون مميزون من سجل الأصل ومن حزمة التقنيات.',
      products: 'منتجات مميزة من المصدرين، دون تمييز لحالة الأحرف.',
      technologies: 'تقنيات مكتشفة عبر كل الأصول.',
      findings: 'نتائج مفتوحة بكل درجات التأكيد.',
      confirmed: 'نتائج أثبتها إصدار مكتشف داخل النطاق المتأثر.',
      possible: 'نتائج تطابق المنتج دون إثبات الإصدار في أي اتجاه.',
      coverage: 'أصول داخل نطاق تقييم غير ملغى.',
      coverageHint: 'نسبة الأصول المشمولة إلى إجمالي أصول المشروع.',
      exposure: 'متوسط خطورة النتائج المؤكدة على مقياس من 1000.',
    },
    methodologyLines: [
      'سجل الأصول وكل إجمالي مشتق منه صورة للحصر في لحظة الإصدار، وليس إجمالاً لفترة. القسم الوحيد المقيّد '
        + 'بالفترة المختارة هو قسم النشاط.',
      'النتيجة هي ارتباط بين أصل وثغرة. «مؤكدة» تعني أن الإصدار المكتشف يقع داخل النطاق المتأثر، و«محتملة» تعني '
        + 'أن المنتج تطابق لكن الإصدار لم يُثبت في أي اتجاه.',
      'الأصول الموقوفة تحتفظ بصفوفها ونتائجها، وتُحسب في السجل وتُستبعد من تجميعات الانكشاف، وفق قاعدة دورة '
        + 'الحياة في المنصة.',
      'تُذكر التقنيات كما كشفها الفاحص بالمورّد والمنتج والإصدار. الإصدار الغائب يُطبع «غير محدد» ولا يُخمَّن من '
        + 'اسم المنتج.',
      'تجميع البنية التحتية يعتمد الحاويات والخدمات المسجّلة في طوبولوجيا المنصة. الأصل غير المرتبط بخدمة يُذكر '
        + 'ضمن غير المجمّع بدل إلحاقه بمضيف مخمّن.',
    ],
  },
  assessment: {
    summary: 'الملخص التنفيذي',
    attention: 'التقييمات التي تحتاج إجراءً',
    scope: 'الأصول المشمولة',
    technology: 'التقنيات وفجوات الإصدارات',
    exposure: 'انكشاف الأصول المشمولة',
    actions: 'الإجراءات المطلوبة',
    methodology: 'المنهجية والحدود',
    technologyIntro:
      'يُعرض أدناه كل أصل في المشروع مع التقنيات المسجّلة عليه والإصدار الذي أبلغ عنه الكاشف لكل تقنية. التقنية '
      + 'التي لا تحمل إصداراً فجوة: لا يمكن تأكيد انكشافها أو نفيه من الدليل، فيجب إعادة كشفها أو تسجيل إصدارها '
      + 'يدوياً.',
    technologyNone: 'لم تُكتشف أي تقنية على هذا الأصل، لذا لا يمكن التحقق من أي إصدار، وحصره غير مكتمل.',
    versionMissing: '{count} تقنية بلا إصدار مكتشف: {names}.',
    versionComplete: 'كل تقنية مكتشفة على هذا الأصل تحمل إصداراً.',
    assetsTruncated:
      'تُطبع أول {max} أصلاً فقط. يضم المشروع {total} أصلاً، والباقي محسوب في قسم النطاق.',
    technologyFacts: {
      assetsWithTechnology: 'أصول كُشفت فيها تقنيات',
      assetsWithoutTechnology: 'أصول بلا تقنيات مكتشفة',
      technologies: 'تقنيات مكتشفة',
      missingVersion: 'تقنيات بلا إصدار',
      versionRate: 'تغطية الإصدارات',
    },
    facts: {
      total: 'التقييمات المسجّلة',
      active: 'تصاريح سارية',
      expiringSoon: 'تنتهي خلال أسبوع',
      expired: 'تصاريح منتهية',
      planned: 'ما زال مخطّطاً',
      coveredAssets: 'أصول مشمولة',
      uncoveredAssets: 'أصول غير مشمولة',
      coverageRate: 'التغطية',
      confirmedFindings: 'نتائج مؤكدة على الأصول المشمولة',
      possibleFindings: 'نتائج محتملة على الأصول المشمولة',
      worstState: 'أشد حالة',
    },
    columns: {
      assessment: 'التقييم',
      kind: 'النوع',
      status: 'الحالة',
      window: 'نافذة التصريح',
      windowState: 'النافذة',
      authorization: 'مرجع التصريح',
      authorizedBy: 'جهة التصريح',
      assets: 'الأصول',
      severity: 'الخطورة',
      findings: 'النتائج',
      required: 'الإجراء المطلوب',
    },
    callout: {
      expiredTitle: 'اختبار مسموح بعد انتهاء نافذة التصريح',
      expiredDetail:
        'يوجد {count} تقييم ما زال مصرّحاً به أو قيد التنفيذ بعد نهاية نافذته المكتوبة. الاختبار في هذه الحالة '
        + 'بلا تصريح ساري في السجل.',
      expiringTitle: 'تصريح ينتهي خلال أسبوع',
      expiringDetail:
        'يبلغ {count} تقييم نهاية نافذته خلال سبعة أيام. جدّد التصريح أو أغلق التقييم قبل انتهاء النافذة.',
      unsanctionedTitle: 'تقييمات بلا استكمال التصريح',
      unsanctionedDetail:
        'انتقل {count} تقييم إلى ما بعد التخطيط دون استكمال الأوراق: النطاق والمرجع وجهة التصريح والنافذة.',
      coverageTitle: 'أصول خارج نطاق كل التقييمات',
      coverageDetail:
        'لا يغطي أي تقييم غير ملغى {count} من أصل {total} من أصول المشروع، لذا لم يُختبر انكشافها قط.',
      clearTitle: 'لا توجد فجوة قائمة في أدلة التقييم',
      clearDetail:
        'كل التقييمات داخل نافذة تصريحها، وكل أصول المشروع مشمولة بتقييم واحد غير ملغى على الأقل. هذا بيان عن '
        + 'الأوراق والنطاق، وليس حكماً على الوضع الأمني.',
    },
    actionLines: {
      expired: 'أغلق أو أعد التصريح لـ «{name}»: انتهت نافذته في {date} والتقييم ما زال {status}.',
      expiring: 'جدّد أو أغلق «{name}»: ينتهي تصريحه في {date}.',
      unsanctioned: 'استكمل سجل التصريح لـ «{name}»: {gaps}.',
      uncovered: 'أدخل {count} أصلاً غير مشمول ضمن نطاق تقييم: {names}.',
      noAssessments: 'سجّل تقييماً واحداً على الأقل ليصبح للمشروع سجل تصاريح.',
      confirmWindow: 'أكّد النافذة وجهة التصريح قبل بدء الاختبار التالي.',
      archive: 'احفظ هذا التقرير مع ملف التقييم ليبقى سجل التصريح قابلاً للتدقيق.',
    },
    noEngagements: 'لا يوجد أي تقييم مسجّل لهذا المشروع.',
    emptyScope: 'لا يوجد أصل مرتبط بنطاق تقييم حالياً، فلا شيء يُختبر بموجب تصريح.',
    recordTitle: 'التقييمات المسجّلة',
    methodologyLines: [
      'يُذكر التقييم إذا كان غير آمن حالياً بغض النظر عن الفترة، أو إذا أُنشئ أو حُدّث خلال الفترة. لذلك لا '
        + 'يستطيع تنبيه يومي أن يخفي تصريحاً انتهى قبل يوم.',
      'التصريح ساري عندما يكون التقييم مصرّحاً به أو قيد التنفيذ ويقع اليوم داخل نافذته. ويكون منتهياً عندما '
        + 'يتجاوز التقييم نهاية النافذة، وهذه مخالفة يجب معالجتها وليست ملاحظة تاريخية.',
      'تحسب التغطية الأصول المتميزة المرتبطة بأي تقييم غير ملغى. وإلغاء التقييم يُخرج نطاقه من حساب التغطية.',
      'نتائج الأصول المشمولة تأتي من طبقة الانكشاف، وهي سياق للتقييم وليست نتيجته، فالمنصة لا تسجّل نتائج لكل '
        + 'تقييم على حدة.',
      'تُدرج التقنية كما كُشفت فقط. وإذا لم يبلّغ الكاشف عن إصدار يُحتسب الصف فجوة إصدار ويُطبع «غير محدد»، ولا '
        + 'تفترض المنصة إصداراً من اسم المنتج.',
      'القيمة الغائبة تُطبع «غير محدد». ولا شيء في هذا التقرير مُقدَّر أو مُستنتج من غياب البيانات.',
    ],
  },
  severityNote:
    'الخطورة هي تصنيف الثغرة كما ورد من المصدر. أما المخاطر فتجمع الخطورة مع أهمية الأصل ودرجة تأكيد المطابقة، '
    + 'لذلك قد يختلف ترتيب العمودين.',
  truncatedNote: 'يُحدّد الجدول بأول {max} صفاً لإبقاء المستند مقروءاً، والمجموعة الكاملة تحتوي {total} صفاً.',
};

const LABELS: Record<ReportLang, ReportLabels> = { ar, en };

export function reportLabels(lang: ReportLang): ReportLabels {
  return LABELS[lang] ?? en;
}

/** Section titles of a kind in print order; the catalog and both renderers share them. */
export function kindSections(lang: ReportLang, kind: ReportKind): string[] {
  return reportLabels(lang).kinds[kind].sections;
}
