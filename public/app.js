/* global window, document, fetch */

'use strict';

/* ------------------------------ i18n ------------------------------ */

const STR = {
  ar: {
    uiWorkspace: 'مساحة العمل',
    uiUnrated: 'غير مصنّفة',
    uiConnection: 'متصل بالخادم',
    uiGroupAssets: 'تجميع حسب الهيكل',
    uiCriticalAssets: 'أصول بثغرات حرجة',
    uiHighAssets: 'أصول بثغرات عالية',
    uiAddScan: 'إضافة وفحص',
    uiNoFindings: 'بدون ثغرات مسجّلة',
    dastTitle: 'التحقق الفني و DAST',
    dastSub: 'الفحص السلبي آمن افتراضياً. الفحص النشط يحتاج تفعيل المشغل وموافقة واضحة.',
    dastPassive: 'فحص سلبي',
    dastActive: 'فحص نشط محدود',
    dastFull: 'فحص نشط كامل مصرح',
    dastRunning: 'الفحص جارٍ',
    dastNotConfigured: 'ZAP غير مهيأ أو لا توجد صلاحية لهذا النطاق.',
    dastNoScans: 'لم يتم تشغيل فحص بعد.',
    dastCoverage: 'التغطية',
    dastFindings: 'نتائج الفحص',
    dastCandidate: 'مرشحة للمراجعة',
    dastConfirmed: 'مؤكدة بالدليل',
    dastVersionMatch: 'مطابقة إصدار',
    dastPartial: 'مكتمل جزئياً',
    dastView: 'عرض التقرير',
    dastCancel: 'إلغاء الفحص',
    dastScope: 'النطاق: الرابط الحالي فقط',
    dastNoFindings: 'لم تسجل نتائج في هذا الفحص. هذا لا يثبت أن الأصل آمن.',
    smartTesting: 'الاختبار الذكي',
    smartTestingSub: 'اختر خدمة أو مهمة لفحص كل الأصول التابعة لها، مع إبراز CVE المطابقة للإصدار قبل الفحص.',
    selectTarget: 'اختر الخدمة أو المهمة',
    serviceTarget: 'خدمة',
    taskTarget: 'مهمة',
    linkedByVersion: 'CVE مرتبطة بالإصدار',
    assetsToTest: 'الأصول التي ستُفحص',
    startSmartTest: 'ابدأ الاختبار الذكي',
    smartQueued: 'تم وضع الفحوصات في قائمة الانتظار',
    smartEmpty: 'لا توجد أصول فعّالة في هذا الاختيار.',
    smartDisclaimer: 'يتم الفحص ضمن نطاق كل رابط فقط. التطابق مع الإصدار يظل دليلاً أولياً؛ الحكم المؤكد يحتاج دليلاً فنياً.',
    smartResults: 'نتائج الفحص',
    viewAsset: 'فتح الأصل',
    confirmedVulns: 'ثغرات مؤكدة',
    falsePositives: 'إيجابيات كاذبة',
    needReview: 'تحتاج مراجعة',
    noScanRuns: 'لا توجد فحوصات بعد.',
    scanCenterSub: 'راجع الأدلة والنتائج حسب حالة التحقق، وليس حسب تنبيه الأداة فقط.',
    uiOverview: 'نظرة عامة',
    uiAssets: 'الأصول والتقنيات',
    uiFindings: 'الثغرات على أصولك',
    uiTesting: 'مركز الفحص',
    uiTools: 'أدوات متقدمة',
    uiSearch: 'ابحث عن CVE أو تقنية…',
    uiSkip: 'انتقل إلى المحتوى',
    uiCloseMenu: 'إغلاق القائمة',
    uiDashSub: 'اعرف ما يحتاج إلى انتباهك، ثم ابدأ بالمعالجة.',
    uiSecurity: 'إدارة الثغرات الأمنية',
    uiNext: 'خطوتك التالية',
    uiStep1: 'أضف الأصل',
    uiStep1Sub: 'اسم الموقع ورابطه يكفيان للبدء.',
    uiStep2: 'اكتشف التقنيات',
    uiStep2Sub: 'افتح الأصل وافحصه باستخدام Wappalyzer.',
    uiStep3: 'راجع وعالج',
    uiStep3Sub: 'رتّب الثغرات وحدّث حالة المعالجة.',
    uiMonitored: 'الأصول المسجّلة',
    uiAtRisk: 'أصول تحتاج مراجعة',
    uiOpen: 'ثغرات مفتوحة',
    uiConfirmed: 'مطابقات بإصدار معروف',
    uiConfirmHint: 'توافق الإصدار لا يؤكد قابلية الاستغلال.',
    uiRiskTitle: 'أصول تحتاج إلى انتباهك',
    uiRiskSub: 'ابدأ بالأصول الأعلى خطورة.',
    uiSeverity: 'توزيع الثغرات على أصولك',
    uiDatabase: 'قاعدة بيانات الثغرات',
    uiDatabaseSub: 'مرجع للمراجعة؛ ليست كل ثغرة فيه مرتبطة بأصولك.',
    uiNoRisk: 'لا توجد أصول ذات ثغرات مفتوحة حالياً.',
    uiEmptyAssets: 'ابدأ بإضافة أول أصل',
    uiEmptyAssetsSub: 'أضف رابط موقعك لاكتشاف التقنيات ومراجعة الثغرات المرتبطة بها.',
    uiRetry: 'إعادة المحاولة',
    uiUnavailable: 'تعذّر تحميل هذا القسم.',
    uiAdvancedFilters: 'فلاتر إضافية',
    uiAssetSub: 'مواقعك، تقنياتها المكتشفة، والثغرات المرتبطة بها في مكان واحد.',
    uiOptionalPlacement: 'تنظيم الأصل (اختياري)',
    uiAddHint: 'أدخل الاسم والرابط. سيبدأ اكتشاف التقنيات ومطابقة الثغرات بعد الإضافة.',
    uiScanHint: 'يفحص Wappalyzer الصفحة بعد تشغيل JavaScript؛ قد يستغرق الفحص نحو دقيقة.',
    uiAssetOptions: 'إدارة الأصل',
    uiLoginHeading: 'رؤية واضحة. معالجة أسرع.',
    uiLoginSub: 'مساحة واحدة لمتابعة أصولك وتقنياتها والثغرات التي تحتاج إلى اهتمامك.',
    docTitle: 'Qi ISC · VA/PT — منصة إدارة الثغرات',
    appSub: 'إدارة أمن المعلومات · فرع VA/PT',
    navDashboard: 'لوحة التحكم',
    navCves: 'قاعدة الثغرات',
    navAssets: 'قائمة الأصول',
    navSync: 'مزامنة NVD',
    navTopology: 'البنية التحتية',
    navDraw: 'لوحة الرسم',
    drawTitle: 'لوحة الرسم والعرض',
    drawSub: 'ارسم الأشكال والأسطر والنصوص لبناء العرض التقديمي',
    toolSelect: 'تحديد',
    toolRect: 'مستطيل',
    toolRound: 'مستطيل دائري',
    toolEllipse: 'بيضاوي',
    toolDiamond: 'معيّن',
    toolText: 'نص',
    toolConnect: 'ربط',
    delSelected: 'حذف المحدد',
    gridLabel: 'الشبكة',
    undo: 'تراجع',
    redo: 'إعادة',
    newDiagram: 'جديد',
    openDiagram: 'فتح',
    saveDiagram: 'حفظ',
    deleteDiagram: 'حذف الرسم',
    diagramNamePh: 'اسم الرسم',
    diagramSaved: 'تم حفظ الرسم',
    diagramLoaded: 'تم فتح الرسم',
    diagramNew: 'رسم جديد',
    deleteDiagramConfirm: 'حذف هذا الرسم؟',
    editText: 'نص العنصر',
    newShapeText: 'عنصر',
    selectFirst: 'اختر عنصراً أولاً',
    untitled: 'بلا عنوان',
    properties: 'الخصائص',
    propText: 'النص',
    propShape: 'الشكل',
    propColor: 'اللون',
    propSize: 'الحجم',
    paletteTitle: 'عناصر البنية',
    paletteEmpty: 'لا توجد عناصر.',
    containerMaster: 'الحاوية الرئيسية',
    servicesLbl: 'الخدمات',
    tasksLbl: 'المهام',
    assetsLbl: 'الأصول',
    linkedTo: 'مرتبط بـ',
    expand: 'توسيع',
    collapse: 'طي',
    propFindings: 'النتائج (C/H/M/L)',
    tabShapes: 'أشكال',
    tabInfra: 'البنية',
    paletteHint: 'انقر عنصراً لإضافته إلى اللوحة',
    addedToBoard: 'أُضيف إلى اللوحة',
    fitView: 'ملاءمة العرض',
    propFill: 'التعبئة',
    propAccent: 'اللون',
    propFont: 'حجم الخط',
    propRadius: 'الاستدارة',
    propW: 'العرض',
    propH: 'الارتفاع',
    duplicate: 'تكرار',
    bringFront: 'للأمام',
    sendBack: 'للخلف',
    addImage: 'إضافة صورة',
    imageAdded: 'أُضيفت الصورة',
    replaceImage: 'استبدال الصورة',
    selectedItems: 'عناصر محددة',
    share: 'مشاركة',
    publish: 'نشر الرابط العام',
    deactivate: 'إيقاف النشر',
    published: 'تم النشر',
    deactivated: 'تم إيقاف النشر',
    publishedHint: 'التصميم منشور ومتاح عبر الرابط العام (بيانات حيّة).',
    unpublishedHint: 'النشر مغلق — فعّل الرابط العام لمشاركة التصميم.',
    copy: 'نسخ',
    copied: 'تم النسخ',
    live: 'حي',
    saveFirst: 'احفظ التصميم أولاً.',
    shareUnavailable: 'هذا التصميم غير منشور أو تم إيقافه.',
    back: 'رجوع',
    loading: 'جارٍ التحميل…',
    navStructure: 'إدارة الهيكل',
    navPresent: 'العرض التقديمي',
    navExposure: 'الاستجابة للتعرّض',
    navSection: 'القائمة الرئيسية',
    sidebarToggle: 'طي/فتح القائمة',
    loginTitle: 'تسجيل الدخول',
    loginSub: 'سجّل الدخول للوصول إلى منصة إدارة الثغرات',
    loginUser: 'اسم المستخدم',
    loginPass: 'كلمة المرور',
    loginBtn: 'دخول',
    loginErr: 'بيانات الدخول غير صحيحة',
    loginWelcome: 'أهلاً بك',
    logout: 'تسجيل الخروج',
    roleAdmin: 'مدير',
    roleAnalyst: 'محلل',
    roleViewer: 'مشاهد',
    readOnly: 'قراءة فقط',
    usersTitle: 'إدارة المستخدمين',
    usersSub: 'إنشاء الحسابات والأدوار — للمدير فقط',
    userName: 'الاسم المعروض',
    userRole: 'الدور',
    userActive: 'نشط',
    userActions: 'إجراءات',
    userAdd: 'إضافة مستخدم',
    userResetPw: 'كلمة مرور جديدة (8 أحرف فأكثر):',
    userDeleteC: 'حذف هذا المستخدم؟',
    userSaved: 'تم حفظ المستخدم',
    grpOverview: 'نظرة عامة',
    grpVulns: 'الثغرات',
    grpAssets: 'الأصول',
    grpSources: 'المصادر',
    grpReports: 'التقارير',
    grpIntegrations: 'الاتصالات',
    grpSettings: 'الإعدادات',
    navSourcesList: 'مصادر البيانات',
    navReportsList: 'مركز التقارير',
    navIntegrationsList: 'التكاملات',
    navSettingsList: 'الإعدادات العامة',
    sourcesTitle: 'مصادر البيانات',
    sourcesSub: 'مصادر الثغرات والتقنيات المتصلة بالمنصة',
    sourceNvd: 'NVD — قاعدة الثغرات الوطنية',
    sourceNvdDesc: 'مصدر بيانات CVE الرسمي؛ تتم المزامنة منه إلى قاعدة الثغرات.',
    openSync: 'فتح المزامنة',
    reportsTitle: 'مركز التقارير',
    reportsSub: 'تقارير وعروض جاهزة من بيانات المنصة',
    reportPresent: 'العرض التقديمي للبنية التحتية',
    reportPresentDesc: 'عرض تفاعلي لحالة البنية التحتية والتعرّض.',
    reportAssets: 'تقرير الأصول',
    reportAssetsDesc: 'قائمة الأصول مع تقييم الخطورة.',
    reportCves: 'تقرير الثغرات',
    reportCvesDesc: 'قاعدة الثغرات مع الفلاتر والإحصاءات.',
    liveReportsTitle: 'التقارير اللايف',
    liveReportsSub: 'روابط عامة قابلة للمشاركة ببيانات حيّة، مع احتساب مشاهدات كل رابط.',
    liveReportsTab: 'التقارير اللايف',
    standardReportsTab: 'تقارير قياسية',
    lrNew: 'تقرير جديد',
    lrName: 'اسم التقرير',
    lrNamePh: 'مثال: تقرير الأمان للربع الثالث',
    lrStatus: 'الحالة',
    lrLink: 'الرابط',
    lrViews: 'المشاهدات',
    lrLastView: 'آخر مشاهدة',
    lrActions: 'إجراءات',
    lrEmpty: 'لا توجد تقارير بعد — أنشئ أول تقرير لايف.',
    lrOpen: 'فتح',
    lrEdit: 'تعديل',
    lrStats: 'الإحصائيات',
    lrDelete: 'حذف',
    lrDeleteConfirm: 'حذف هذا التقرير؟ الرابط العام سيتوقف عن العمل.',
    lrPublishHint: 'عند النشر يظهر رابط عام (بيانات حيّة) قابل للمشاركة.',
    lrSave: 'حفظ التقرير',
    lrOpenEditor: 'فتح المحرر',
    lrPublishedOff: 'غير منشور',
    lrStatsTitle: 'إحصائيات المشاهدات',
    lrStatsSub: 'عدد مرّات فتح الرابط العام، لكل يوم.',
    lrTotal: 'إجمالي المشاهدات',
    lrFirstSeen: 'أول مشاهدة',
    lrNoData: 'لا مشاهدات مسجلة بعد — شارك الرابط لبدء الاحتساب.',
    lrEditTitle: 'تعديل التقرير',
    lrNewTitle: 'تقرير جديد (لايف)',
    lrPerViewerDay: 'يُحتسب أقصى مشاهدة واحدة لنفس الزائر خلال الساعة.',
    lrNameRequired: 'اكتب اسم التقرير من فضلك.',
    lrPassword: 'كلمة مرور الرابط',
    lrPasswordPh: 'اختياري — اتركها فارغة لرابط مفتوح',
    lrPasswordHint: 'عند التعيين، لن يُفتح الرابط العام بدون كلمة المرور. اترك الحقل فارغاً للإبقاء على الحالية.',
    lrProtected: 'محمي',
    lrRemovePassword: 'إزالة كلمة المرور',
    lrPasswordRemoved: 'أُزيلت كلمة المرور — الرابط مفتوح الآن.',
    shareLockedTitle: 'هذا التقرير محمي',
    shareLockedHint: 'أدخل كلمة المرور لعرض التقرير.',
    sharePasswordPh: 'كلمة المرور',
    shareUnlock: 'فتح التقرير',
    sharePasswordWrong: 'كلمة المرور غير صحيحة.',
    publishAction: 'نشر',
    unpublishAction: 'إيقاف النشر',
    integrationsTitle: 'الاتصالات والتكاملات',
    integrationsSub: 'اربط المنصة بالأنظمة الخارجية (تنبيهات، تذاكر، مزامنة)',
    integWebhook: 'Webhook',
    integWebhookDesc: 'إرسال إشعارات الأحداث إلى نظام خارجي عبر HTTP.',
    integEmail: 'البريد الإلكتروني',
    integEmailDesc: 'تنبيهات بالبريد عند ظهور ثغرات حرجة.',
    integSlack: 'Slack',
    integSlackDesc: 'قناة تنبيهات لفريق الأمن.',
    integJira: 'Jira',
    integJiraDesc: 'إنشاء تذاكر آلية للثغرات المؤكدة.',
    comingSoon: 'قريباً',
    settingsTitle: 'الإعدادات العامة',
    settingsSub: 'التفضيلات العامة للغة والذكاء الاصطناعي',
    settingsLang: 'اللغة',
    settingsLangDesc: 'اختر لغة الواجهة.',
    settingsAi: 'الذكاء الاصطناعي (DeepSeek)',
    settingsAiDesc: 'حالة تكامل تحليل الـCVE.',
    settingsAiConfigured: 'مفتاح DeepSeek مهيّأ — التحليل الذكي مفعّل.',
    settingsAiNotConfigured: 'غير مهيّأ — أضف DEEPSEEK_API_KEY لتشغيل التحليل الذكي.',
    settingsAbout: 'حول النظام',
    settingsVersion: 'الإصدار',
    settingsMode: 'النمط',
    open: 'فتح',
    connecting: 'جارٍ الاتصال…',
    connected: 'متصل — كل الأنظمة تعمل',
    offline: 'غير متصل',
    serverDown: 'تعذر الاتصال بالخادم',
    syncing: 'مزامنة جارية الآن…',
    syncRunning: 'مزامنة NVD قيد التشغيل',
    lastSync: 'آخر مزامنة:',
    never: 'لم تتم بعد',
    searchPh: 'ابحث: CVE-2021-44228، كلمة، أو تقنية بإصدار مثل Next.js 15.4.8',
    syncShort: 'مزامنة',
    backList: 'العودة للقائمة',
    backAssets: 'العودة للأصول',
    heroTitle: 'نظرة عامة على قاعدة الثغرات',
    heroSub: 'ثغرات موثقة من 1999 إلى اليوم',
    total: 'إجمالي السجلات',
    critical: 'حرجة',
    high: 'عالية',
    medium: 'متوسطة',
    low: 'منخفضة',
    openOnAssets: 'مفتوحة على أصولك',
    new24: 'ثغرات جديدة — آخر 24 ساعة · مرتبة حسب الخطورة',
    vulnUnit: 'ثغرة',
    noNew24: 'لا توجد ثغرات جديدة في آخر 24 ساعة — قد تكون المزامنة لم تكتمل بعد.',
    recentMod: 'أحدث التعديلات · مرتبة حسب الخطورة',
    dashKicker: 'الوضع الأمني · نظرة تنفيذية',
    dashSub: 'ملخص الثغرات والتعرّض والأصول حسب الخطورة',
    dashMix: 'توزيع الخطورة',
    dashToday: 'نشاط اليوم',
    dashTopRisk: 'الأعلى خطورة',
    dashLatest: 'أحدث الإفصاحات · 24 ساعة',
    dashViewAll: 'عرض الكل',
    dashExposure: 'التعرّض',
    dashSyncState: 'حالة المزامنة',
    dashTopAssets: 'أعلى الأصول خطورة',
    dashEmpty: 'لا عناصر للعرض',
    dashOfTotal: 'من الإجمالي',
    dashOnAssets: 'على أصولك',
    statsErr: 'تعذر تحميل الإحصائيات:',
    manageSync: 'إدارة المزامنة',
    cvesTitle: 'قاعدة الثغرات',
    cvesSub: 'ابحث وفَلْتر عبر كامل قاعدة بيانات CVE',
    cvesDaily: 'جديد اليوم',
    cvesDailySub: 'الثغرات المنشورة منذ بداية اليوم، الأحدث أولاً',
    cvesDailyEmpty: 'لا ثغرات جديدة اليوم حتى الآن.',
    thCve: 'CVE ID',
    thDesc: 'الوصف',
    thSeverity: 'الشدة',
    thYear: 'السنة',
    thPublished: 'نُشر',
    thDetails: 'تفاصيل',
    severityAll: 'الكل',
    filterYear: 'السنة',
    sort: 'الترتيب',
    sortRisk: 'الخطورة',
    sortModified: 'آخر تعديل',
    sortPublished: 'تاريخ النشر',
    search: 'بحث',
    reset: 'تصفير',
    loading: 'جارٍ التحميل…',
    noResults: 'لا توجد نتائج مطابقة.',
    loadErr: 'تعذر تحميل القائمة:',
    page: 'صفحة',
    of: 'من',
    prev: 'السابق',
    next: 'التالي',
    description: 'الوصف',
    cvssScore: 'CVSS Score',
    cvssVector: 'CVSS Vector',
    published: 'تاريخ النشر',
    modified: 'آخر تعديل',
    cpesTitle: 'تطابقات CPE',
    refsTitle: 'المراجع',
    aiTitle: 'تحليل الذكاء الاصطناعي',
    aiRun: 'توليد التحليل',
    aiRegenerate: 'إعادة التوليد',
    aiRunning: 'جارٍ التحليل…',
    aiNotConfigured: 'مفتاح DeepSeek غير مهيّأ. أضف DEEPSEEK_API_KEY في ملف .env لتشغيل التحليل.',
    aiEmpty: 'اضغط «توليد التحليل» لإنشاء مخطط الاختبار وPoC والتحليل المعمّق.',
    aiSummary: 'الملخّص',
    aiFlowchart: 'مخطط الاختبار/الاستغلال',
    aiPoc: 'إثبات المفهوم (PoC)',
    aiDeepsearch: 'البحث المعمّق',
    aiSafety: 'ملاحظات السلامة',
    aiCopy: 'نسخ',
    aiCopied: 'تم النسخ',
    aiFailed: 'فشل التحليل',
    aiDeepAnalysis: 'تحليل CVE بالذكاء الاصطناعي',
    cveTech: 'التفاصيل التقنية',
    cvePlaybook: 'مخطط التحقق',
    cvePlaybookDesc: 'خطوات التحقق المختبري مولّدة بالذكاء الاصطناعي',
    cveMakeFlow: 'إنشاء مخطط التحقق',
    cveFlowEmpty: 'اضغط الزر لتوليد مخطط خطوات التحقق من الثغرة.',
    cveDownloadMmd: 'تحميل .mmd',
    cvePocPy: 'PoC بايثون',
    cvePocPyDesc: 'سكربت بايثون جاهز للفحص المختبري',
    cveMakePoc: 'توليد ملف PoC',
    cvePocEmpty: 'اضغط الزر لتوليد سكربت بايثون جاهز للفحص.',
    cveDownloadPy: 'تحميل .py',
    cveReport: 'تقرير رسمي Word',
    cveReportDesc: 'ملخص الفكرة وخطوات الاستنساخ والقدرة والمتطلبات — ملف Word جاهز',
    cveMakeReport: 'توليد وتحميل التقرير',
    cveReportDone: 'تم تحميل التقرير',
    cveOverview: 'نظرة عامة',
    cveLab: 'مختبر التحقق',
    cveAnnex: 'الملحقات',
    cveTabVerify: 'تحقق ميداني',
    verifyTitle: 'التحقق الميداني (اختبار على الأصول)',
    verifyRun: 'اختبر على أصولي',
    verifyRunning: 'جارٍ الفحص…',
    verifyEmpty: 'اضغط «اختبر على أصولي» لفحص كل أصل نشط مرتبط بهذا الـCVE (قراءة فقط).',
    verifyNoAssets: 'لا توجد أصول نشطة مرتبطة بهذا الـCVE.',
    verifyFailed: 'فشل الفحص',
    verdictAffected: 'متأثر',
    verdictNotAffected: 'غير متأثر',
    verdictInconclusive: 'غير حاسم',
    sumAffected: 'تم تأكيد إصدار/توقيع الثغرة.',
    sumNotAffected: 'الهدف مُرقّع أو الإصدار خارج النطاق المتأثر.',
    sumInconclusive: 'تعذّر تأكيد أو نفي الإصابة من الخارج.',
    verifyConfidence: 'الثقة',
    confHigh: 'عالية',
    confMedium: 'متوسطة',
    confLow: 'منخفضة',
    verifyEvidence: 'الأدلة',
    verifyChecks: 'الفحوصات',
    assetScanTitle: 'فحص الأصل (اختبار حيّ)',
    assetScanBadge: 'قراءة فقط',
    assetScanRun: 'افحص الأصل الآن',
    assetScanRunning: 'جارٍ فحص الأصل…',
    assetScanEmpty: 'اضغط «افحص الأصل الآن» لفحص الأصل مباشرةً والتحقق من ثغراته المرتبطة.',
    assetScanUnreachable: 'تعذّر الوصول إلى الأصل',
    assetScanDetected: 'التقنيات المرصودة حيّاً',
    assetScanNoDetected: 'لم تُرصد تقنيات.',
    assetScanFindings: 'نتائج التحقق',
    assetScanNoFindings: 'لا توجد ثغرات مفتوحة للتحقق.',
    assetScanFailed: 'فشل الفحص',
    deepScanBtn: 'فحص ذكي',
    deepScanTitle: 'فحص ذكي على الأصل',
    deepScanRunning: 'جارٍ الفحص الذكي…',
    deepScanFailed: 'فشل الفحص الذكي',
    deepScanPoc: 'سكربت PoC (من DeepSeek)',
    deepScanTests: 'الاختبارات المنفّذة',
    deepScanEndpoint: 'الـEndpoint',
    deepScanNoChecks: 'لم يقترح الموديل اختبارات قابلة للتنفيذ لهذه الثغرة.',
    deepScanVersion: 'مطابقة النسخة الحيّة',
    deepScanNoVersion: 'لا توجد نسخة قابلة للمطابقة.',
    deepScanBehavioral: 'الإثبات السلوكي (تنفيذ فعلي بمتصفح)',
    deepScanExecuted: 'نُفّذت',
    deepScanNotExecuted: 'لم تُنفّذ',
    deepScanNotAttempted: 'غير متاح',
    none: 'لا يوجد',
    assetsTitle: 'الأصول',
    assetsSub: 'سجّل أنظمتك وسيطابقها النظام تلقائياً مع قاعدة الثغرات',
    addAsset: 'إضافة أصل جديد',
    name: 'الاسم',
    version: 'الإصدار',
    criticality: 'الأهمية',
    critLow: 'منخفضة',
    critMedium: 'متوسطة',
    critHigh: 'عالية',
    critCritical: 'حرجة',
    addMatch: 'إضافة ومطابقة',
    assetsList: 'قائمة الأصول',
    noAssets: 'لا توجد أصول بعد — أضف أول أصل من الأعلى.',
    view: 'عرض',
    delete: 'حذف',
    deleteConfirm: 'حذف هذا الأصل؟ سيحذف كل نتائج مطابقته.',
    deleted: 'تم الحذف',
    added: 'تمت الإضافة والمطابقة بنجاح',
    fail: 'فشل:',
    nameRequired: 'الاسم مطلوب',
    matchedTitle: 'الثغرات المطابقة',
    rematch: 'إعادة المطابقة',
    rematched: 'تمت المطابقة:',
    matchedCount: 'ثغرات مطابقة',
    status: 'الحالة',
    changeStatus: 'تغيير الحالة',
    statusUpdated: 'تم تحديث حالة التتبع',
    noVulns: 'لا توجد ثغرات مطابقة بعد.',
    stOpen: 'مفتوحة',
    stTriaged: 'قيد الفحص',
    stMitigated: 'مخففة',
    stClosed: 'مغلقة',
    syncTitle: 'مزامنة NVD',
    syncSub: 'تحديثات يومية تلقائية 03:00 + تحكم يدوي كامل',
    liveStatus: 'الحالة المباشرة',
    operations: 'العمليات',
    runIncr: 'مزامنة تدريجية',
    bfFrom: 'Backfill من',
    bfFull: 'Backfill كامل 1999 → اليوم',
    syncHint: 'التدريجية تجلب التعديلات منذ آخر مزامنة. الـ Backfill يجلب كل الثغرات (نوافذ 119 يوماً تلقائياً). إذا تُرك التاريخ فارغاً يُستأنف من نقطة التوقف السابقة.',
    startedIncr: 'بدأت المزامنة التدريجية',
    startedBf: 'بدأ الـ Backfill',
    allGood: 'الكل سليم',
    error: 'خطأ',
    affectedStack: 'التقنيات المتأثرة',
    technique: 'التقنية',
    url: 'الموقع (URL)',
    techsTitle: 'التقنيات المكتشفة',
    redetect: 'إعادة الكشف',
    detecting: 'جارٍ الكشف…',
    noTechs: 'لا توجد تقنيات مكتشفة بعد.',
    detectedOk: 'تم الكشف عن',
    techUnit: 'تقنية',
    certain: 'مؤكد',
    tentative: 'مبدئي',
    otherFindings: 'نتائج أخرى',
    editVersion: 'اضغط لتعديل الإصدار',
    versionSaved: 'تم حفظ الإصدار وإعادة المطابقة',
    riskAssessment: 'تقييم الخطورة',
    riskLevel: 'مستوى الخطورة',
    score: 'النقاط',
    certainVulns: 'ثغرات مؤكدة حسب الإصدار',
    possibleVulns: 'غير مؤكدة الإصدار (تحتاج مراجعة)',
    confirmVulnsTitle: 'الثغرات المؤكدة على إصدار الخدمات',
    confirmVulnsSub: 'ثغرات مطابقة لإصدار الخدمة أو التقنية المكتشفة',
    generalVulnsTitle: 'الثغرات العامة',
    generalVulnsSub: 'ثغرات غير مرتبطة بإصدار مؤكد — تحتاج مراجعة',
    totalFindings: 'إجمالي النتائج',
    servicesDetected: 'الخدمات المكتشفة',
    noConfirmVulns: 'لا توجد ثغرات مؤكدة على إصدار.',
    noGeneralVulns: 'لا توجد ثغرات عامة.',
    noVersion: 'بلا إصدار',
    assetsTotal: 'إجمالي الأصول',
    assetsActive: 'نشط',
    assetsSuspended: 'معلّق',
    searchAssets: 'ابحث في الأصول: الاسم، الموقع، البائع، المنتج…',
    allLevels: 'كل مستويات الخطورة',
    statusAll: 'كل الحالات',
    sortScore: 'الترتيب حسب الخطورة',
    sortName: 'الترتيب حسب الاسم',
    sortUpdated: 'الترتيب حسب آخر تحديث',
    viewList: 'قائمة',
    viewCards: 'بطاقات',
    colName: 'الاسم',
    colSeverity: 'الخطورة',
    colVulns: 'الثغرات',
    colScore: 'النقاط',
    colCriticality: 'الأهمية',
    colStatus: 'الحالة',
    colUpdated: 'آخر تحديث',
    unassignedGroup: 'غير مرتبط بحاوية',
    placement: 'الموقع في الهيكل',
    noContainer: 'بلا حاوية',
    noService: 'بلا خدمة',
    noTask: 'بلا مهمة',
    selectedCount: 'المحدد',
    rematchSelected: 'إعادة مطابقة المحدد',
    clearSelection: 'إلغاء التحديد',
    selectAll: 'تحديد الكل',
    bulkRematched: 'تمت إعادة مطابقة المحدد',
    refresh: 'تحديث',
    editAsset: 'تعديل الأصل',
    save: 'حفظ',
    cancel: 'إلغاء',
    suspend: 'تعليق',
    resume: 'استئناف',
    suspendConfirm: 'تعليق هذا الأصل؟ سيُستبعد من المطابقة ومن كل مقاييس التعرّض حتى الاستئناف.',
    resumeConfirm: 'استئناف هذا الأصل وعودته للمطابقة؟',
    toggledSuspended: 'تم تعليق الأصل',
    toggledResumed: 'تم استئناف الأصل',
    saved: 'تم الحفظ',
    createdLabel: 'أُنشئ',
    updatedLabel: 'آخر تحديث',
    noResults: 'لا توجد أصول مطابقة للبحث أو الفلاتر.',
    assetInfo: 'بيانات الأصل',
    levelNone: 'لا توجد مخاطر',
    levelLow: 'منخفض',
    levelMedium: 'متوسط',
    levelHigh: 'مرتفع',
    levelCritical: 'حرج',
    shareOfTotal: 'من الإجمالي',
    newToday: 'جديد اليوم',
    modifiedToday: 'معدّل اليوم',
    topoTitle: 'بنية الأصول التحتية',
    topoSub: 'Master Container ← خدمات ← مواقع',
    addContainer: 'إضافة Master Container',
    containerPh: 'اسم الحاوية…',
    addService: 'إضافة خدمة',
    servicePh: 'اسم الخدمة…',
    addWeb: 'إضافة موقع',
    webPh: 'رابط الموقع…',
    unassigned: 'أصول غير مُسندة',
    assign: 'إسناد',
    asUnassign: 'إلغاء الإسناد',
    asUnassignC: 'إلغاء إسناد هذا الأصل؟',
    asSelectAsset: 'اختر أصلاً للإسناد…',
    asAssigned: 'تم إسناد الأصل',
    asUnassigned: 'أُلغي إسناد الأصل',
    asUnassignAll: 'إلغاء إسناد الكل',
    asUnassignAllT: 'إلغاء إسناد كل أصول هذه المهمة؟',
    asUnassignAllC: 'إلغاء إسناد كل أصول هذه الخدمة؟',
    asAllUnassigned: 'أُلغي إسناد كل الأصول',
    rename: 'إعادة تسمية',
    create: 'إنشاء',
    cancel: 'إلغاء',
    save: 'حفظ',
    deleteContainerC: 'حذف هذه الحاوية؟ ستُحذف خدماتها وتُفك أصولها.',
    deleteServiceC: 'حذف هذه الخدمة؟ ستصبح أصولها غير مُسندة.',
    assetCount: 'أصل',
    noTechDetected: 'لم يتم اكتشاف تقنيات',
    bulkAppendUrls: 'إضافة روابط بالجملة',
    bulkUrlDesc: 'أضف روابط لعدة أصول دفعة واحدة. سيتم توزيع الروابط بالتساوي على الأصول المحددة.',
    reachChecking: 'جارٍ الفحص',
    reachDown: 'غير متاح',
    cveRecordEyebrow: 'سجل CVE · NVD',
    cveStatSeverity: 'الخطورة',
    cveCopyId: 'نسخ المعرّف',
    cveOpenNvd: 'فتح في NVD',
    cveCopied: 'تم النسخ',
    alignLeft: 'محاذاة لليسار',
    alignHCenter: 'محاذاة أفقية للوسط',
    alignRight: 'محاذاة لليمين',
    alignTop: 'محاذاة للأعلى',
    alignVCenter: 'محاذاة عمودية للوسط',
    alignBottom: 'محاذاة للأسفل',
    distH: 'توزيع أفقي متساوٍ',
    distV: 'توزيع عمودي متساوٍ',
    exportPng: 'تصدير كصورة PNG',
    exportEmpty: 'لا توجد عناصر للتصدير',
    exportDone: 'تم تصدير الصورة',
    resizeHint: 'اسحب إحدى الزوايا لتغيير الحجم. اضغط Alt للتحجيم الحر.',
    ratioOn: 'النسبة: مقفلة',
    ratioOff: 'النسبة: حرة',
    imageOriginal: 'الحجم الأصلي',
    urlsInput: 'الروابط',
    urlsPlaceholder: 'https://example.com/page1&#10;https://example.com/page2&#10;https://example.com/page3',
    apply: 'تطبيق',
    urlsRequired: 'أدخل رابطاً واحداً على الأقل',
    noAssetsToUpdate: 'لا توجد أصول للتحديث',
    urlsApplied: 'تم تطبيق الروابط بنجاح',
    masterContainer: 'Master Container',
    collapse: 'طي / توسيع',
    dragHint: 'اسحب للنقل',
    addTask: 'إضافة مهمة',
    taskPh: 'اسم المهمة…',
    deleteTaskC: 'حذف هذه المهمة؟ ستنتقل أصولها لمستوى الخدمة.',
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    resetView: 'إعادة التعيين',
    canvasHint: 'اسحب رأس العقدة للتحريك · عجلة الفأرة للتقريب · اسحب الخلفية للتنقل',
    editPanel: 'الإضافة والتعديل',
    editorEdit: 'تعديل العنصر',
    newContainer: 'حاوية جديدة',
    inContainer: 'الخدمة داخل الحاوية',
    inService: 'المهمة / الموقع داخل الخدمة',
    clickNodeHint: 'اضغط على أي عقدة في المخطط لتعديلها هنا',
    nodeServiceLbl: 'الخدمة',
    nodeTaskLbl: 'المهمة',
    selectContainer: 'اختر الحاوية أولاً',
    selectService: 'اختر الخدمة أولاً',
    created: 'تم الإنشاء',
    saved: 'تم الحفظ',
    dragToConnect: 'اسحب من هنا للتوصيل',
    edgeCreated: 'تم التوصيل',
    edgeDeleteC: 'حذف هذا الاتصال؟',
    webTarget: 'وجهة الموقع (خدمة أو مهمة)',
    webTargetPh: 'اختر الخدمة أو المهمة',
    sevCountsTitle: 'حرجة · عالية · متوسطة · منخفضة',
    structureTitle: 'إدارة الهيكل',
    structureSub: 'كل عملية مستقلة: إضافة، إعادة تسمية، نقل، ترتيب، حذف',
    containersTitle: 'الحاويات',
    navContainers: 'الحاويات الرئيسية',
    contSub: 'إنشاء وإدارة الحاويات الرئيسية وخدماتها',
    contServices: 'الخدمات',
    contTasks: 'المهام',
    contAssets: 'الأصول',
    contNoContainers: 'لا حاويات بعد — أنشئ الأولى بالأعلى.',
    servicesTitle: 'الخدمات',
    tasksTitle: 'المهام',
    moveTo: 'نقل إلى',
    moveUp: 'تحريك لأعلى',
    moveDown: 'تحريك لأسفل',
    addWebListPh: 'موقع أو قائمة مواقع (افصل بفواصل أو أسطر)',
    unlink: 'إزالة من المهمة',
    unlinked: 'أُزيلت من المهمة',
    pickWebsites: 'اختر المواقع',
    pickSearchPh: 'ابحث في المواقع…',
    free: 'غير مُسند',
    assignedElsewhere: 'مسند في مكان آخر',
    openPicker: 'اختيار المواقع',
    presentMode: 'وضع العرض التقديمي',
    presentTitle: 'نظرة عامة على البنية التحتية',
    exitPresent: 'خروج',
    sitesTitle: 'المواقع',
    addingTo: 'إضافة إلى',
    noContainers: 'لا توجد حاويات بعد. ابدأ بإضافة حاوية رئيسية.',
    noServices: 'لا خدمات بعد',
    noTasks: 'لا مهام بعد',
    noSites: 'لا مواقع',
    bulkHint: 'اكتب موقعاً واحداً أو قائمة مواقع — كل موقع في سطر، أو افصل بينها بفواصل.',
    alreadyExists: 'موجود مسبقاً',
    cfRun: 'تحديث يومي (CveFeed)',
    cfStarted: 'بدأ جلب تحديث CveFeed',
    cfStatus: 'حالة CveFeed',
    exposureTitle: 'الاستجابة للتعرّض',
    exposureSub: 'الأولوية مبنية على الخطورة والتحقق والأهمية وعمر الثغرة',
    expKicker: 'التعرّض · الوضع الحي',
    expScore: 'مؤشر التعرّض',
    expFindings: 'النتائج المفتوحة',
    expAssetsAtRisk: 'أصول معرّضة',
    expConfirmed: 'مؤكدة بالإصدار',
    expNewWeek: 'جديدة هذا الأسبوع',
    expTopAssets: 'أعلى الأصول تعرضاً',
    expTopVulns: 'أخطر الثغرات',
    expTrend: 'الاتجاه',
    expAllFindings: 'كل النتائج',
    expNoFindings: 'لا توجد نتائج مطابقة',
    expConfirmedOnly: 'المؤكدة فقط',
    expPossibleOnly: 'غير المؤكدة',
    expCriticality: 'أهمية الأصل',
    expPublished: 'نُشرت',
    expAsset: 'الأصل',
    expPriority: 'الأولوية',
    expFinding: 'النتيجة',
    expStatus: 'الحالة',
    expCertainty: 'التحقق',
    expFilterSeverity: 'الخطورة',
    expLastDays: 'آخر',
    expDays7: '7 أيام',
    expDays30: '30 يوم',
    expDays90: '90 يوم',
    expDays365: 'سنة',
    expAllTime: 'كل الوقت',
    expSortPriority: 'ترتيب بالأولوية',
    expSortSeverity: 'ترتيب بالخطورة',
    expSortNewest: 'الأحدث',
    expSortAsset: 'حسب الأصل',
    expLoading: 'جارٍ حساب التعرّض…',
    expPerAsset: 'متوسط العبء لكل أصل',
  },
  en: {
    uiWorkspace: 'Workspace',
    uiUnrated: 'Unrated',
    uiConnection: 'Server connected',
    uiGroupAssets: 'Group by structure',
    uiCriticalAssets: 'Assets with critical findings',
    uiHighAssets: 'Assets with high findings',
    uiAddScan: 'Add & scan',
    uiNoFindings: 'No recorded findings',
    dastTitle: 'Technical verification & DAST',
    dastSub: 'Passive scanning is safe by default. Active scanning requires explicit server enablement and approval.',
    dastPassive: 'Passive scan',
    dastActive: 'Limited active scan',
    dastFull: 'Full authorized active scan',
    dastRunning: 'Scan running',
    dastNotConfigured: 'ZAP is not configured or this origin is not authorized.',
    dastNoScans: 'No scan has been started yet.',
    dastCoverage: 'Coverage',
    dastFindings: 'Scan findings',
    dastCandidate: 'Needs review',
    dastConfirmed: 'Evidence confirmed',
    dastVersionMatch: 'Version match',
    dastPartial: 'Partial completion',
    dastView: 'View report',
    dastCancel: 'Cancel scan',
    dastScope: 'Scope: current URL only',
    dastNoFindings: 'No findings were recorded. This does not prove the asset is safe.',
    smartTesting: 'Smart testing',
    smartTestingSub: 'Choose a service or task to test every attached asset, with version-linked CVEs highlighted before scanning.',
    selectTarget: 'Select a service or task',
    serviceTarget: 'Service',
    taskTarget: 'Task',
    linkedByVersion: 'version-linked CVEs',
    assetsToTest: 'Assets to test',
    startSmartTest: 'Start smart test',
    smartQueued: 'Scans queued successfully',
    smartEmpty: 'No active assets are attached to this selection.',
    smartDisclaimer: 'Each URL is tested within its own scope. A version match is preliminary evidence; confirmation requires technical proof.',
    smartResults: 'Scan results',
    viewAsset: 'Open asset',
    confirmedVulns: 'Confirmed vulnerabilities',
    falsePositives: 'False positives',
    needReview: 'Needs review',
    noScanRuns: 'No scans yet.',
    scanCenterSub: 'Review evidence and verification states, not scanner alerts alone.',
    uiOverview: 'Overview',
    uiAssets: 'Assets & technologies',
    uiFindings: 'Asset findings',
    uiTesting: 'Scan center',
    uiTools: 'Advanced tools',
    uiSearch: 'Search a CVE or technology…',
    uiSkip: 'Skip to content',
    uiCloseMenu: 'Close navigation',
    uiDashSub: 'See what needs your attention. Know where to start.',
    uiSecurity: 'Vulnerability management',
    uiNext: 'Your next step',
    uiStep1: 'Add an asset',
    uiStep1Sub: 'Start with a website name and URL.',
    uiStep2: 'Discover technologies',
    uiStep2Sub: 'Open an asset and scan it with Wappalyzer.',
    uiStep3: 'Review & resolve',
    uiStep3Sub: 'Prioritize findings and track remediation.',
    uiMonitored: 'Registered assets',
    uiAtRisk: 'Assets to review',
    uiOpen: 'Open findings',
    uiConfirmed: 'Version-matched findings',
    uiConfirmHint: 'A version match does not confirm exploitability.',
    uiRiskTitle: 'Assets that need your attention',
    uiRiskSub: 'Start with your highest-risk assets.',
    uiSeverity: 'Finding severity on your assets',
    uiDatabase: 'Vulnerability intelligence',
    uiDatabaseSub: 'A reference library. Not every record affects your assets.',
    uiNoRisk: 'No assets with open findings at the moment.',
    uiEmptyAssets: 'Add your first asset',
    uiEmptyAssetsSub: 'Add a website URL to discover its technologies and review related findings.',
    uiRetry: 'Try again',
    uiUnavailable: 'This section could not be loaded.',
    uiAdvancedFilters: 'More filters',
    uiAssetSub: 'Your websites, detected technologies and related findings in one place.',
    uiOptionalPlacement: 'Organize this asset (optional)',
    uiAddHint: 'Enter a name and URL. Technology detection and vulnerability matching start after creation.',
    uiScanHint: 'Wappalyzer examines the page after JavaScript runs. Allow about a minute for the scan.',
    uiAssetOptions: 'Manage asset',
    uiLoginHeading: 'Clear visibility. Faster action.',
    uiLoginSub: 'One workspace for your assets, their technologies and the findings that need your attention.',
    docTitle: 'Qi ISC · VA/PT — Vulnerability Management',
    appSub: 'Information Security Department · VA/PT Branch',
    navDashboard: 'Dashboard',
    navCves: 'Vulnerabilities',
    navAssets: 'Assets list',
    navSync: 'NVD Sync',
    navTopology: 'Infrastructure',
    navDraw: 'Drawing board',
    drawTitle: 'Drawing board',
    drawSub: 'Draw shapes, connectors and text to build a presentation',
    toolSelect: 'Select',
    toolRect: 'Rectangle',
    toolRound: 'Rounded',
    toolEllipse: 'Ellipse',
    toolDiamond: 'Diamond',
    toolText: 'Text',
    toolConnect: 'Connect',
    delSelected: 'Delete selected',
    gridLabel: 'Grid',
    undo: 'Undo',
    redo: 'Redo',
    newDiagram: 'New',
    openDiagram: 'Open',
    saveDiagram: 'Save',
    deleteDiagram: 'Delete',
    diagramNamePh: 'Diagram name',
    diagramSaved: 'Diagram saved',
    diagramLoaded: 'Diagram loaded',
    diagramNew: 'New diagram',
    deleteDiagramConfirm: 'Delete this diagram?',
    editText: 'Element text',
    newShapeText: 'Shape',
    selectFirst: 'Select an element first',
    untitled: 'Untitled',
    properties: 'Properties',
    propText: 'Text',
    propShape: 'Shape',
    propColor: 'Color',
    propSize: 'Size',
    paletteTitle: 'Infrastructure elements',
    paletteEmpty: 'No elements.',
    containerMaster: 'Master container',
    servicesLbl: 'Services',
    tasksLbl: 'Tasks',
    assetsLbl: 'Assets',
    linkedTo: 'Linked to',
    expand: 'Expand',
    collapse: 'Collapse',
    propFindings: 'Findings (C/H/M/L)',
    tabShapes: 'Shapes',
    tabInfra: 'Infrastructure',
    paletteHint: 'Click an element to add it to the board',
    addedToBoard: 'Added to board',
    fitView: 'Fit',
    propFill: 'Fill',
    propAccent: 'Accent',
    propFont: 'Font size',
    propRadius: 'Radius',
    propW: 'Width',
    propH: 'Height',
    duplicate: 'Duplicate',
    bringFront: 'Bring to front',
    sendBack: 'Send to back',
    addImage: 'Add image',
    imageAdded: 'Image added',
    replaceImage: 'Replace image',
    selectedItems: 'items selected',
    share: 'Share',
    publish: 'Enable public link',
    deactivate: 'Deactivate',
    published: 'Published',
    deactivated: 'Deactivated',
    publishedHint: 'Published and available at the public URL (live data).',
    unpublishedHint: 'Not published — enable the public link to share.',
    copy: 'Copy',
    copied: 'Copied',
    live: 'Live',
    saveFirst: 'Save the design first.',
    shareUnavailable: 'This design is not published or was deactivated.',
    back: 'Back',
    loading: 'Loading…',
    navStructure: 'Structure',
    navPresent: 'Presentation',
    navExposure: 'Exposure Response',
    navSection: 'Main menu',
    sidebarToggle: 'Toggle sidebar',
    loginTitle: 'Sign in',
    loginSub: 'Sign in to access the vulnerability management platform',
    loginUser: 'Username',
    loginPass: 'Password',
    loginBtn: 'Sign in',
    loginErr: 'Invalid credentials',
    loginWelcome: 'Welcome',
    logout: 'Sign out',
    roleAdmin: 'Admin',
    roleAnalyst: 'Analyst',
    roleViewer: 'Viewer',
    readOnly: 'Read only',
    usersTitle: 'User management',
    usersSub: 'Create accounts and roles — admin only',
    userName: 'Display name',
    userRole: 'Role',
    userActive: 'Active',
    userActions: 'Actions',
    userAdd: 'Add user',
    userResetPw: 'New password (8+ characters):',
    userDeleteC: 'Delete this user?',
    userSaved: 'User saved',
    grpOverview: 'Overview',
    grpVulns: 'Vulnerabilities',
    grpAssets: 'Assets',
    grpSources: 'Sources',
    grpReports: 'Reports',
    grpIntegrations: 'Integrations',
    grpSettings: 'Settings',
    navSourcesList: 'Data sources',
    navReportsList: 'Reports hub',
    navIntegrationsList: 'Integrations',
    navSettingsList: 'General settings',
    sourcesTitle: 'Data sources',
    sourcesSub: 'Vulnerability and technology feeds connected to the platform',
    sourceNvd: 'NVD — National Vulnerability Database',
    sourceNvdDesc: 'Official CVE data source; synced into the vulnerability database.',
    openSync: 'Open sync',
    reportsTitle: 'Reports hub',
    reportsSub: 'Ready-made reports and views from platform data',
    reportPresent: 'Infrastructure presentation',
    reportPresentDesc: 'Interactive view of infrastructure and exposure.',
    reportAssets: 'Assets report',
    reportAssetsDesc: 'Asset list with risk assessment.',
    reportCves: 'Vulnerabilities report',
    reportCvesDesc: 'Vulnerability database with filters and statistics.',
    liveReportsTitle: 'Live reports',
    liveReportsSub: 'Public shareable links with live data, plus per-link view counting.',
    liveReportsTab: 'Live reports',
    standardReportsTab: 'Standard reports',
    lrNew: 'New report',
    lrName: 'Report name',
    lrNamePh: 'e.g. Q3 security report',
    lrStatus: 'Status',
    lrLink: 'Link',
    lrViews: 'Views',
    lrLastView: 'Last view',
    lrActions: 'Actions',
    lrEmpty: 'No reports yet — create your first live report.',
    lrOpen: 'Open',
    lrEdit: 'Edit',
    lrStats: 'Stats',
    lrDelete: 'Delete',
    lrDeleteConfirm: 'Delete this report? The public link will stop working.',
    lrPublishHint: 'When published, a public link (live data) becomes shareable.',
    lrSave: 'Save report',
    lrOpenEditor: 'Open editor',
    lrPublishedOff: 'Not published',
    lrStatsTitle: 'View statistics',
    lrStatsSub: 'How many times the public link was opened, per day.',
    lrTotal: 'Total views',
    lrFirstSeen: 'First seen',
    lrNoData: 'No views recorded yet — share the link to start counting.',
    lrEditTitle: 'Edit report',
    lrNewTitle: 'New live report',
    lrPerViewerDay: 'At most one view per visitor per hour is counted.',
    lrNameRequired: 'Please enter a report name.',
    lrPassword: 'Link password',
    lrPasswordPh: 'Optional — leave empty for an open link',
    lrPasswordHint: 'When set, the public link cannot be opened without the password. Leave the field empty to keep the current one.',
    lrProtected: 'Protected',
    lrRemovePassword: 'Remove password',
    lrPasswordRemoved: 'Password removed — the link is now open.',
    shareLockedTitle: 'This report is protected',
    shareLockedHint: 'Enter the password to view the report.',
    sharePasswordPh: 'Password',
    shareUnlock: 'Unlock report',
    sharePasswordWrong: 'Incorrect password.',
    publishAction: 'Publish',
    unpublishAction: 'Unpublish',
    integrationsTitle: 'Integrations',
    integrationsSub: 'Connect the platform to external systems (alerts, tickets, sync)',
    integWebhook: 'Webhook',
    integWebhookDesc: 'Send event notifications to an external system over HTTP.',
    integEmail: 'Email',
    integEmailDesc: 'Email alerts when critical vulnerabilities appear.',
    integSlack: 'Slack',
    integSlackDesc: 'Alert channel for the security team.',
    integJira: 'Jira',
    integJiraDesc: 'Auto-create tickets for confirmed vulnerabilities.',
    comingSoon: 'Coming soon',
    settingsTitle: 'General settings',
    settingsSub: 'General preferences for language and AI',
    settingsLang: 'Language',
    settingsLangDesc: 'Choose the interface language.',
    settingsAi: 'Artificial intelligence (DeepSeek)',
    settingsAiDesc: 'Status of the CVE analysis integration.',
    settingsAiConfigured: 'DeepSeek key is configured — AI analysis is enabled.',
    settingsAiNotConfigured: 'Not configured — add DEEPSEEK_API_KEY to enable AI analysis.',
    settingsAbout: 'About',
    settingsVersion: 'Version',
    settingsMode: 'Mode',
    open: 'Open',
    connecting: 'Connecting…',
    connected: 'Connected — all systems operational',
    offline: 'Offline',
    serverDown: 'Cannot reach server',
    syncing: 'Sync in progress…',
    syncRunning: 'NVD sync running',
    lastSync: 'Last sync:',
    never: 'never',
    searchPh: 'Search: CVE-2021-44228, keyword, or tech+version like Next.js 15.4.8',
    syncShort: 'Sync',
    backList: 'Back to list',
    backAssets: 'Back to assets',
    heroTitle: 'Vulnerability Database Overview',
    heroSub: 'Vulnerabilities tracked from 1999 to today',
    total: 'Total records',
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    openOnAssets: 'Open on your assets',
    new24: 'New vulnerabilities — last 24 hours · ranked by severity',
    vulnUnit: 'vulnerabilities',
    noNew24: 'No new vulnerabilities in the last 24 hours.',
    recentMod: 'Recently modified · ranked by severity',
    dashKicker: 'Security posture · executive view',
    dashSub: 'Vulnerabilities, exposure and at-risk assets by severity',
    dashMix: 'Severity mix',
    dashToday: "Today's activity",
    dashTopRisk: 'Highest risk',
    dashLatest: 'Latest disclosures · 24h',
    dashViewAll: 'View all',
    dashExposure: 'Exposure',
    dashSyncState: 'Sync status',
    dashTopAssets: 'Highest-risk assets',
    dashEmpty: 'Nothing to show',
    dashOfTotal: 'of total',
    dashOnAssets: 'on your assets',
    statsErr: 'Failed to load stats:',
    manageSync: 'Manage sync',
    cvesTitle: 'Vulnerability Database',
    cvesSub: 'Search and filter the full CVE database',
    cvesDaily: "Today's additions",
    cvesDailySub: 'Vulnerabilities published since start of day, newest first',
    cvesDailyEmpty: 'No new vulnerabilities today yet.',
    thCve: 'CVE ID',
    thDesc: 'Description',
    thSeverity: 'Severity',
    thYear: 'Year',
    thPublished: 'Published',
    thDetails: 'Details',
    severityAll: 'All',
    filterYear: 'Year',
    sort: 'Sort',
    sortRisk: 'Risk',
    sortModified: 'Last modified',
    sortPublished: 'Published',
    search: 'Search',
    reset: 'Reset',
    loading: 'Loading…',
    noResults: 'No matching results.',
    loadErr: 'Failed to load:',
    page: 'Page',
    of: 'of',
    prev: 'Previous',
    next: 'Next',
    description: 'Description',
    cvssScore: 'CVSS Score',
    cvssVector: 'CVSS Vector',
    published: 'Published',
    modified: 'Last modified',
    cpesTitle: 'CPE matches',
    refsTitle: 'References',
    aiTitle: 'AI analysis',
    aiRun: 'Generate analysis',
    aiRegenerate: 'Regenerate',
    aiRunning: 'Analyzing…',
    aiNotConfigured: 'DeepSeek is not configured. Add DEEPSEEK_API_KEY to .env to enable analysis.',
    aiEmpty: 'Click “Generate analysis” to create the flowchart, PoC and deep analysis.',
    aiSummary: 'Summary',
    aiFlowchart: 'Verification / exploitation flowchart',
    aiPoc: 'Proof of Concept (PoC)',
    aiDeepsearch: 'Deep analysis',
    aiSafety: 'Safety notes',
    aiCopy: 'Copy',
    aiCopied: 'Copied',
    aiFailed: 'Analysis failed',
    aiDeepAnalysis: 'AI CVE analysis',
    cveTech: 'Technical details',
    cvePlaybook: 'Verification flowchart',
    cvePlaybookDesc: 'AI-generated lab verification steps',
    cveMakeFlow: 'Generate verification flowchart',
    cveFlowEmpty: 'Press the button to generate the vulnerability verification flowchart.',
    cveDownloadMmd: 'Download .mmd',
    cvePocPy: 'Python PoC',
    cvePocPyDesc: 'Ready-to-scan lab Python script',
    cveMakePoc: 'Generate PoC file',
    cvePocEmpty: 'Press the button to generate a ready-to-scan Python script.',
    cveDownloadPy: 'Download .py',
    cveReport: 'Official Word report',
    cveReportDesc: 'Concept summary, reproduction steps, capability and requirements — ready Word file',
    cveMakeReport: 'Generate & download report',
    cveReportDone: 'Report downloaded',
    cveOverview: 'Overview',
    cveLab: 'Verification lab',
    cveAnnex: 'Appendices',
    cveTabVerify: 'Field verification',
    verifyTitle: 'Field verification (test on assets)',
    verifyRun: 'Test on my assets',
    verifyRunning: 'Testing…',
    verifyEmpty: 'Click “Test on my assets” to probe every active asset linked to this CVE (read-only).',
    verifyNoAssets: 'No active assets are linked to this CVE.',
    verifyFailed: 'Verification failed',
    verdictAffected: 'Affected',
    verdictNotAffected: 'Not affected',
    verdictInconclusive: 'Inconclusive',
    sumAffected: 'Vulnerable version/signature confirmed.',
    sumNotAffected: 'Target is patched or the version is outside the affected range.',
    sumInconclusive: 'Could not confirm or rule out from outside.',
    verifyConfidence: 'Confidence',
    confHigh: 'High',
    confMedium: 'Medium',
    confLow: 'Low',
    verifyEvidence: 'Evidence',
    verifyChecks: 'Checks',
    assetScanTitle: 'Asset live scan',
    assetScanBadge: 'Read-only',
    assetScanRun: 'Scan asset now',
    assetScanRunning: 'Scanning asset…',
    assetScanEmpty: 'Click “Scan asset now” to probe the asset directly and verify its linked findings.',
    assetScanUnreachable: 'Asset unreachable',
    assetScanDetected: 'Technologies detected live',
    assetScanNoDetected: 'No technologies detected.',
    assetScanFindings: 'Verification results',
    assetScanNoFindings: 'No open findings to verify.',
    assetScanFailed: 'Scan failed',
    deepScanBtn: 'AI deep scan',
    deepScanTitle: 'AI deep scan on asset',
    deepScanRunning: 'Running AI deep scan…',
    deepScanFailed: 'Deep scan failed',
    deepScanPoc: 'PoC script (from DeepSeek)',
    deepScanTests: 'Executed tests',
    deepScanEndpoint: 'Endpoint',
    deepScanNoChecks: 'The model proposed no executable checks for this CVE.',
    deepScanVersion: 'Live version match',
    deepScanNoVersion: 'No comparable version detected.',
    deepScanBehavioral: 'Behavioral proof (real browser execution)',
    deepScanExecuted: 'Executed',
    deepScanNotExecuted: 'Not executed',
    deepScanNotAttempted: 'N/A',
    none: 'None',
    assetsTitle: 'Assets',
    assetsSub: 'Register your systems; they are matched automatically against the CVE database',
    addAsset: 'Add new asset',
    name: 'Name',
    version: 'Version',
    criticality: 'Criticality',
    critLow: 'Low',
    critMedium: 'Medium',
    critHigh: 'High',
    critCritical: 'Critical',
    addMatch: 'Add & match',
    assetsList: 'Asset list',
    noAssets: 'No assets yet — add your first asset above.',
    view: 'View',
    delete: 'Delete',
    deleteConfirm: 'Delete this asset? All its matched findings will be removed.',
    deleted: 'Deleted',
    added: 'Added and matched successfully',
    fail: 'Failed:',
    nameRequired: 'Name is required',
    matchedTitle: 'Matched vulnerabilities',
    rematch: 'Re-match',
    rematched: 'Matched:',
    matchedCount: 'Matched vulnerabilities',
    status: 'Status',
    changeStatus: 'Change status',
    statusUpdated: 'Tracking status updated',
    noVulns: 'No matched vulnerabilities yet.',
    stOpen: 'Open',
    stTriaged: 'Triaged',
    stMitigated: 'Mitigated',
    stClosed: 'Closed',
    syncTitle: 'NVD Sync',
    syncSub: 'Daily automatic updates at 03:00 + full manual control',
    liveStatus: 'Live status',
    operations: 'Operations',
    runIncr: 'Incremental sync',
    bfFrom: 'Backfill from',
    bfFull: 'Full backfill 1999 → today',
    syncHint: 'Incremental fetches changes since the last sync. Backfill fetches everything (119-day windows automatically). Leave the date empty to resume from the previous checkpoint.',
    startedIncr: 'Incremental sync started',
    startedBf: 'Backfill started',
    allGood: 'All good',
    error: 'Error',
    affectedStack: 'Affected stack',
    technique: 'Technique',
    url: 'Website (URL)',
    techsTitle: 'Detected technologies',
    redetect: 'Re-detect',
    detecting: 'Detecting…',
    noTechs: 'No technologies detected yet.',
    detectedOk: 'Detected',
    techUnit: 'technologies',
    certain: 'certain',
    tentative: 'tentative',
    otherFindings: 'Other findings',
    editVersion: 'Click to edit version',
    versionSaved: 'Version saved and re-matched',
    riskAssessment: 'Risk assessment',
    riskLevel: 'Risk level',
    score: 'Score',
    certainVulns: 'Version-confirmed vulnerabilities',
    possibleVulns: 'Version-unverified (needs review)',
    confirmVulnsTitle: 'Version-confirmed vulnerabilities',
    confirmVulnsSub: 'Matched to the detected service or technology version',
    generalVulnsTitle: 'General vulnerabilities',
    generalVulnsSub: 'Not tied to a confirmed version — needs review',
    totalFindings: 'Total findings',
    servicesDetected: 'Detected services',
    noConfirmVulns: 'No version-confirmed vulnerabilities.',
    noGeneralVulns: 'No general vulnerabilities.',
    noVersion: 'No version',
    assetsTotal: 'Total assets',
    assetsActive: 'Active',
    assetsSuspended: 'Suspended',
    searchAssets: 'Search assets: name, url, vendor, product…',
    allLevels: 'All risk levels',
    statusAll: 'All statuses',
    sortScore: 'Sort by risk',
    sortName: 'Sort by name',
    sortUpdated: 'Sort by last update',
    viewList: 'List',
    viewCards: 'Cards',
    colName: 'Name',
    colSeverity: 'Severity',
    colVulns: 'Vulnerabilities',
    colScore: 'Score',
    colCriticality: 'Criticality',
    colStatus: 'Status',
    colUpdated: 'Updated',
    unassignedGroup: 'Unassigned to a container',
    placement: 'Placement',
    noContainer: 'No container',
    noService: 'No service',
    noTask: 'No task',
    selectedCount: 'Selected',
    rematchSelected: 'Rematch selected',
    clearSelection: 'Clear',
    selectAll: 'Select all',
    bulkRematched: 'Selected assets re-matched',
    refresh: 'Refresh',
    editAsset: 'Edit asset',
    save: 'Save',
    cancel: 'Cancel',
    suspend: 'Suspend',
    resume: 'Resume',
    suspendConfirm: 'Suspend this asset? It will be excluded from matching and from all exposure metrics until resumed.',
    resumeConfirm: 'Resume this asset and re-enable matching?',
    toggledSuspended: 'Asset suspended',
    toggledResumed: 'Asset resumed',
    saved: 'Saved',
    createdLabel: 'Created',
    updatedLabel: 'Last updated',
    noResults: 'No assets match the search or filters.',
    assetInfo: 'Asset details',
    levelNone: 'No risk',
    levelLow: 'Low',
    levelMedium: 'Medium',
    levelHigh: 'High',
    levelCritical: 'Critical',
    shareOfTotal: 'of total',
    newToday: 'New today',
    modifiedToday: 'Modified today',
    topoTitle: 'Asset Infrastructure',
    topoSub: 'Master Container → Services → Web assets',
    addContainer: 'Add Master Container',
    containerPh: 'Container name…',
    addService: 'Add service',
    servicePh: 'Service name…',
    addWeb: 'Add website',
    webPh: 'Website URL…',
    unassigned: 'Unassigned assets',
    assign: 'Assign',
    asUnassign: 'Unassign',
    asUnassignC: 'Unassign this asset?',
    asSelectAsset: 'Select asset to assign…',
    asAssigned: 'Asset assigned',
    asUnassigned: 'Asset unassigned',
    asUnassignAll: 'Unassign all',
    asUnassignAllT: 'Unassign all assets of this task?',
    asUnassignAllC: 'Unassign all assets of this service?',
    asAllUnassigned: 'All assets unassigned',
    rename: 'Rename',
    create: 'Create',
    cancel: 'Cancel',
    save: 'Save',
    deleteContainerC: 'Delete this container? Its services will be removed and its assets unassigned.',
    deleteServiceC: 'Delete this service? Its assets will become unassigned.',
    assetCount: 'assets',
    noTechDetected: 'No tech detected',
    masterContainer: 'Master Container',
    collapse: 'Collapse / Expand',
    dragHint: 'Drag to move',
    addTask: 'Add task',
    taskPh: 'Task name…',
    deleteTaskC: 'Delete this task? Its assets will move to the service level.',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetView: 'Reset view',
    canvasHint: 'Drag node headers to move · Scroll to zoom · Drag background to pan',
    editPanel: 'Add & edit',
    editorEdit: 'Edit item',
    newContainer: 'New container',
    inContainer: 'Service inside container',
    inService: 'Task / website inside service',
    clickNodeHint: 'Click any node on the canvas to edit it',
    nodeServiceLbl: 'Service',
    nodeTaskLbl: 'Task',
    selectContainer: 'Select a container first',
    selectService: 'Select a service first',
    created: 'Created',
    saved: 'Saved',
    dragToConnect: 'Drag from here to connect',
    edgeCreated: 'Connected',
    edgeDeleteC: 'Delete this connection?',
    webTarget: 'Website target (service or task)',
    webTargetPh: 'Select a service or task',
    sevCountsTitle: 'Critical · High · Medium · Low',
    structureTitle: 'Structure Manager',
    structureSub: 'Every operation is independent: add, rename, move, reorder, delete',
    containersTitle: 'Master Containers',
    navContainers: 'Master containers',
    contSub: 'Create and manage master containers and their services',
    contServices: 'Services',
    contTasks: 'Tasks',
    contAssets: 'Assets',
    contNoContainers: 'No containers yet — create the first one above.',
    servicesTitle: 'Services',
    tasksTitle: 'Tasks',
    moveTo: 'Move to',
    moveUp: 'Move up',
    moveDown: 'Move down',
    addWebListPh: 'Website or a list of websites (commas / new lines)',
    unlink: 'Remove from task',
    unlinked: 'Removed from task',
    pickWebsites: 'Choose websites',
    pickSearchPh: 'Filter websites…',
    free: 'Unassigned',
    assignedElsewhere: 'Assigned elsewhere',
    openPicker: 'Choose websites',
    presentMode: 'Presentation mode',
    presentTitle: 'Infrastructure Overview',
    exitPresent: 'Exit',
    sitesTitle: 'Sites',
    addingTo: 'Adding to',
    noContainers: 'No containers yet. Start by adding a container.',
    noServices: 'No services yet',
    noTasks: 'No tasks yet',
    noSites: 'No sites',
    bulkHint: 'Enter one site or a list of sites — one per line, or separated by commas.',
    alreadyExists: 'Already exists',
    cfRun: 'Daily update (CveFeed)',
    cfStarted: 'CveFeed update started',
    cfStatus: 'CveFeed status',
    exposureTitle: 'Exposure Response',
    exposureSub: 'Priority combines severity, version certainty, asset criticality and vulnerability age',
    expKicker: 'EXPOSURE · LIVE POSTURE',
    expScore: 'Exposure Score',
    expFindings: 'Open Findings',
    expAssetsAtRisk: 'Assets at Risk',
    expConfirmed: 'Version-Confirmed',
    expNewWeek: 'New This Week',
    expTopAssets: 'Most Exposed Assets',
    expTopVulns: 'Highest-Risk Vulnerabilities',
    expTrend: 'Trend',
    expAllFindings: 'All Findings',
    expNoFindings: 'No matching findings',
    expConfirmedOnly: 'Confirmed only',
    expPossibleOnly: 'Unconfirmed only',
    expCriticality: 'Asset Criticality',
    expPublished: 'Published',
    expAsset: 'Asset',
    expPriority: 'Priority',
    expFinding: 'Finding',
    expStatus: 'Status',
    expCertainty: 'Certainty',
    expFilterSeverity: 'Severity',
    expLastDays: 'Last',
    expDays7: '7 days',
    expDays30: '30 days',
    expDays90: '90 days',
    expDays365: '1 year',
    expAllTime: 'All time',
    expSortPriority: 'Sort by priority',
    expSortSeverity: 'Sort by severity',
    expSortNewest: 'Newest',
    expSortAsset: 'By asset',
    expLoading: 'Calculating exposure…',
    expPerAsset: 'Mean burden per asset',
    bulkAppendUrls: 'Bulk Append URLs',
    bulkUrlDesc: 'Add URLs to multiple assets at once. URLs will be distributed evenly across the selected assets.',
    reachChecking: 'Checking',
    reachDown: 'Unreachable',
    cveRecordEyebrow: 'CVE RECORD · NVD',
    cveStatSeverity: 'Severity',
    cveCopyId: 'Copy ID',
    cveOpenNvd: 'Open in NVD',
    cveCopied: 'Copied',
    alignLeft: 'Align left',
    alignHCenter: 'Align horizontal centers',
    alignRight: 'Align right',
    alignTop: 'Align top',
    alignVCenter: 'Align vertical centers',
    alignBottom: 'Align bottom',
    distH: 'Distribute horizontally',
    distV: 'Distribute vertically',
    exportPng: 'Export as PNG',
    exportEmpty: 'Nothing to export',
    exportDone: 'Image exported',
    resizeHint: 'Drag a corner to resize. Hold Alt to resize freely.',
    ratioOn: 'Ratio: locked',
    ratioOff: 'Ratio: free',
    imageOriginal: 'Original size',
    urlsInput: 'URLs',
    urlsPlaceholder: 'https://example.com/page1&#10;https://example.com/page2&#10;https://example.com/page3',
    apply: 'Apply',
    urlsRequired: 'Enter at least one URL',
    noAssetsToUpdate: 'No assets to update',
    urlsApplied: 'URLs applied successfully',
  },
};

const STATUS_LABELS = {
  ar: { open: 'مفتوحة', triaged: 'قيد الفحص', mitigated: 'مخففة', closed: 'مغلقة' },
  en: { open: 'Open', triaged: 'Triaged', mitigated: 'Mitigated', closed: 'Closed' },
};

let LANG = localStorage.getItem('cvem-lang') === 'en' ? 'en' : 'ar';

function t(key) {
  return (STR[LANG] && STR[LANG][key]) || key;
}

function statusLabel(status) {
  return (STATUS_LABELS[LANG] && STATUS_LABELS[LANG][status]) || status;
}

function setLang(lang) {
  LANG = lang === 'en' ? 'en' : 'ar';
  localStorage.setItem('cvem-lang', LANG);
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  applyStaticTexts();
  navigate();
}

function applyStaticTexts() {
  $('#doc-title').textContent = t('docTitle');
  $('#logo-sub').textContent = t('uiSecurity');
  $('#nav-dashboard').textContent = t('uiOverview');
  $('#nav-cves').textContent = t('navCves');
  const navContainers = $('#nav-containers');
  if (navContainers) navContainers.textContent = t('navContainers');
  const navCvesNew = $('#nav-cves-new');
  if (navCvesNew) navCvesNew.textContent = t('cvesDaily');
  $('#nav-assets').textContent = t('uiAssets');
  $('#nav-sync').textContent = t('navSync');
  const navTopology = $('#nav-topology');
  if (navTopology) navTopology.textContent = t('navTopology');
  const navDraw = $('#nav-draw');
  if (navDraw) navDraw.textContent = t('navDraw');
  const navPresent = $('#nav-present');
  if (navPresent) navPresent.textContent = t('navPresent');
  const navExposure = $('#nav-exposure');
  if (navExposure) navExposure.textContent = t('uiFindings');
  const setTxt = (id, key) => { const el = $(id); if (el) el.textContent = t(key); };
  setTxt('#nav-testing', 'uiTesting');
  setTxt('#grp-overview', 'grpOverview');
  setTxt('#grp-vulns', 'grpVulns');
  setTxt('#grp-assets', 'grpAssets');
  setTxt('#grp-sources', 'grpSources');
  setTxt('#grp-reports', 'grpReports');
  setTxt('#grp-integrations', 'grpIntegrations');
  setTxt('#grp-settings', 'grpSettings');
  setTxt('#nav-sources', 'navSourcesList');
  setTxt('#nav-reports', 'navReportsList');
  setTxt('#nav-integrations', 'navIntegrationsList');
  setTxt('#nav-settings', 'navSettingsList');
  const navLabel = $('#nav-label');
  if (navLabel) navLabel.textContent = t('uiWorkspace');
  setTxt('#nav-tools-label', 'uiTools');
  setTxt('#skip-link', 'uiSkip');
  $('#sidebar').setAttribute('aria-label', t('uiWorkspace'));
  $('#nav').setAttribute('aria-label', t('uiWorkspace'));
  ['#nav-close', '#nav-backdrop'].forEach((id) => $(id).setAttribute('aria-label', t('uiCloseMenu')));
  $$('.nav-item').forEach((a) => { a.title = a.textContent.trim(); });
  const sideToggle = $('#sidebar-toggle');
  if (sideToggle) sideToggle.title = t('sidebarToggle');
  $('#topbar-sync').textContent = t('syncShort');
  $('#global-search').placeholder = t('uiSearch');
  $('#global-search').setAttribute('aria-label', t('uiSearch'));
  $('#lang-toggle-label').textContent = LANG === 'ar' ? 'EN' : 'عربي';
  const chip = $('#chip-text');
  if (chip && !chip.dataset.dynamic) chip.textContent = `${t('lastSync')} —`;
  const foot = $('#foot-status');
  if (foot && foot.dataset.lang === LANG) return; // keep dynamic state
}

/* ------------------------------ Helpers ------------------------------ */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

const I = {
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  bug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.3 3.8 1.7-2.1 1.7 2.1"/><path d="M13.8 14.2 12 16.3l-1.8-2.1"/><path d="m3.5 9 3.1-1.2L8 11"/><path d="m16 11 1.4-3.2L20.5 9"/><path d="M4 19h16"/><path d="M12 3.5V6"/><path d="M12 13v2.5"/><path d="M5.5 14a6.5 6.5 0 0 1 13 0"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
  database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
  server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/><path d="M10 7h.01M10 17h.01"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  logoutIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 6h12v12"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  linkIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="5" r="1.5"/><circle cx="15" cy="5" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="15" cy="19" r="1.5"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
};

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function toast(message, isError) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.toggle('error', Boolean(isError));
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 4200);
}

function authToken() {
  try { return localStorage.getItem('cvem-token'); } catch { return null; }
}

function authUser() {
  try { return JSON.parse(localStorage.getItem('cvem-user') || 'null'); } catch { return null; }
}

function clearAuth() {
  try {
    localStorage.removeItem('cvem-token');
    localStorage.removeItem('cvem-user');
  } catch { /* ignore */ }
}

function isAdmin() {
  const u = authUser();
  return Boolean(u && u.role === 'admin');
}

async function api(path, options) {
  const opts = options || {};
  opts.headers = { ...(opts.headers || {}) };
  const tok = authToken();
  if (tok) opts.headers['Authorization'] = `Bearer ${tok}`;
  const response = await fetch(path, opts);
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body && body.message
      ? (Array.isArray(body.message) ? body.message.join('؛ ') : body.message)
      : `HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.body = body;
    if (response.status === 401 && !(body && body.protected)) {
      const hash = window.location.hash || '';
      if (hash !== '#login' && !hash.startsWith('#share')) {
        clearAuth();
        window.location.hash = '#login';
      }
    }
    throw error;
  }
  return body;
}

function fmtNum(value) {
  return Number(value ?? 0).toLocaleString('en-US');
}

function fmtDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const locale = LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const locale = LANG === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  return date.toLocaleString(locale, {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

function severityBadge(severity) {
  const level = severity ? severity.toUpperCase() : 'NONE';
  return `<span class="badge ${esc(level)}">${esc(level)}</span>`;
}

function statusBadge(status) {
  return `<span class="badge ${esc(status)}">${esc(statusLabel(status))}</span>`;
}

const LEVEL_LABELS = {
  none: 'levelNone', low: 'levelLow', medium: 'levelMedium', high: 'levelHigh', critical: 'levelCritical',
};

function levelPill(level, small) {
  const safe = LEVEL_LABELS[level] ? level : 'none';
  return `<span class="level-pill ${esc(safe)}${small ? ' sm' : ''}">${esc(t(LEVEL_LABELS[safe]))}</span>`;
}

function cvssClass(score) {
  if (score == null) return '';
  if (score >= 9) return 'risk-crit';
  if (score >= 7) return 'risk-high';
  if (score >= 4) return 'risk-med';
  return 'risk-low';
}

function skeleton(rows) {
  return Array.from({ length: rows }, () =>
    `<div class="skeleton" style="height:18px;margin:12px 0"></div>`).join('');
}
/* ---------------------------- Exposure response ---------------------------- */

const expState = {
  summary: null,
  filters: { severity: [], days: 0, confirmed: '', criticality: '', q: '', sort: 'priority' },
  page: 1,
  pageSize: 25,
  total: 0,
  pages: 1,
};

function prioClass(priority) {
  if (priority >= 75) return 'risk-crit';
  if (priority >= 50) return 'risk-high';
  if (priority >= 25) return 'risk-med';
  if (priority > 0) return 'risk-low';
  return '';
}

function expKpiSkeleton() {
  return kpiSkeletons(5);
}

function expApplySeverity(sev) {
  const boxes = $$('#exp-facets input[data-sev]');
  if (!boxes.length) return;
  expState.filters.severity = sev ? [sev] : [];
  expState.page = 1;
  boxes.forEach((cb) => { cb.checked = sev ? cb.dataset.sev === sev : false; });
  loadExposureFindings();
}

function expApplyDays(days) {
  const sel = $('#exp-days');
  expState.filters.days = days;
  expState.page = 1;
  if (sel) sel.value = String(days);
  loadExposureFindings();
}

function paintExposureKpis(summary) {
  const sev = summary.findings.bySeverity;
  const box = $('#exp-kpis');
  if (!box) return;
  paintKpiStrip('#exp-kpis', [
    { cls: 'total', label: t('expScore'), value: summary.exposureScore, sub: `${t('expPerAsset')} ${fmtNum(summary.exposurePerAsset)}` },
    { cls: 'info', label: t('expFindings'), value: summary.findings.total, sub: `<span class="exp-pick risk-crit" data-sev="critical">${fmtNum(sev.critical)}</span> · <span class="exp-pick risk-high" data-sev="high">${fmtNum(sev.high)}</span> · <span class="exp-pick risk-med" data-sev="medium">${fmtNum(sev.medium)}</span> · <span class="exp-pick risk-low" data-sev="low">${fmtNum(sev.low)}</span>` },
    { cls: 'critical', label: t('expAssetsAtRisk'), value: summary.assets.atRisk, sub: `${t('dashOfTotal')} ${fmtNum(summary.assets.total)}`, href: '#assets' },
    { cls: 'low', label: t('expConfirmed'), value: summary.confirmedRate, sub: `${fmtNum(summary.findings.confirmed)} / ${fmtNum(summary.findings.total)}` },
    { cls: 'total', label: t('expNewWeek'), value: summary.newThisWeek, sub: t('expDays7'), pick: 'days:7' },
  ], (pick) => {
    if (String(pick).indexOf('days:') === 0) { expApplyDays(Number(pick.slice(5)) || 0); return; }
    expApplySeverity(pick);
  });
  box.querySelectorAll('[data-sev]').forEach((s) => {
    s.addEventListener('click', (e) => { e.stopPropagation(); expApplySeverity(s.dataset.sev); });
  });
}

async function renderSmartTestingPanel() {
  const box = $('#smart-testing');
  if (!box) return;
  try {
    const [tree, assets, dast] = await Promise.all([api('/api/topology'), api('/api/assets'), api('/api/dast/status')]);
    const targets = [];
    for (const container of tree.containers || []) {
      for (const service of container.services || []) {
        targets.push({ value: `service:${service.id}`, kind: 'service', id: service.id, name: service.name, parent: container.name, assets: [...(service.assets || []), ...(service.tasks || []).flatMap((task) => task.assets || [])] });
        for (const task of service.tasks || []) targets.push({ value: `task:${task.id}`, kind: 'task', id: task.id, name: task.name, parent: service.name, assets: task.assets || [] });
      }
    }
    const assetMap = new Map((assets || []).map((asset) => [asset.id, asset]));
    box.innerHTML = `<div class="smart-head"><div><span class="dash-kicker">${t('smartTesting')}</span><h3 class="panel-title">${t('smartTesting')}</h3><p class="page-sub">${t('smartTestingSub')}</p></div><span class="smart-engine ${dast.activeEnabled ? 'ready' : ''}">${I.shield} ZAP · ${dast.activeEnabled ? 'Active' : 'Passive'}</span></div><div class="smart-controls"><label class="field"><span>${t('selectTarget')}</span><select id="smart-target"><option value="">—</option>${targets.map((target) => `<option value="${target.value}">${esc(target.kind === 'service' ? t('serviceTarget') : t('taskTarget'))} · ${esc(target.name)}${target.parent ? ` / ${esc(target.parent)}` : ''}</option>`).join('')}</select></label><label class="field"><span>${t('dastActive')}</span><select id="smart-mode"><option value="active" ${dast.activeEnabled ? 'selected' : ''}>${t('dastActive')}</option><option value="full">${t('dastFull')}</option><option value="passive" ${dast.activeEnabled ? '' : 'selected'}>${t('dastPassive')}</option></select></label><button class="btn" id="smart-start" disabled>${I.shield} ${t('startSmartTest')}</button></div><div id="smart-preview" class="smart-preview"><p class="muted small">${t('selectTarget')}</p></div><div id="smart-runs" class="smart-runs" hidden></div><p class="smart-disclaimer">${I.alert} ${t('smartDisclaimer')}</p>`;
    const targetSelect = $('#smart-target'), preview = $('#smart-preview'), start = $('#smart-start');
    const paint = () => {
      const target = targets.find((item) => item.value === targetSelect.value);
      if (!target) { preview.innerHTML = `<p class="muted small">${t('selectTarget')}</p>`; start.disabled = true; return; }
      const targetAssets = target.assets.map((item) => assetMap.get(item.id) || item).filter((asset) => asset.status === 'active' && asset.url);
      const linked = targetAssets.reduce((sum, asset) => sum + Number(asset.assessment?.certainOpen || 0), 0);
      const assetCards = targetAssets.slice(0, 12).map((asset) => `<a href="#asset/${asset.id}" class="smart-asset"><span>${I.server}</span><strong dir="auto">${esc(asset.name)}</strong><small>${esc(hostOf(asset.url))}</small><b>${fmtNum(asset.assessment?.certainOpen || 0)}</b></a>`).join('');
      const previewItems = targetAssets.length ? `<div class="smart-assets">${assetCards}</div>${targetAssets.length > 12 ? `<small class="muted">+${targetAssets.length - 12} ${t('assetsToTest')}</small>` : ''}` : `<p class="muted">${t('smartEmpty')}</p>`;
      preview.innerHTML = `<div class="smart-summary"><strong>${fmtNum(targetAssets.length)}</strong><span>${t('assetsToTest')}</span><strong>${fmtNum(linked)}</strong><span>${t('linkedByVersion')}</span></div>${previewItems}`;
      const mode = $('#smart-mode').value;
      start.disabled = !targetAssets.length || !dast.available || (mode !== 'passive' && !dast.activeEnabled);
    };
    targetSelect.addEventListener('change', paint);
    $('#smart-mode').addEventListener('change', paint);
    start.addEventListener('click', async () => {
      const [kind, id] = targetSelect.value.split(':');
      start.disabled = true; start.innerHTML = `${I.refresh} ${t('dastRunning')}`;
      try {
        const fullScan = $('#smart-mode').value === 'full';
        const result = await api(`/api/dast/targets/${kind}/${id}/scan`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: fullScan ? 'active' : $('#smart-mode').value, fullScan, scopePath: '/', maxPages: fullScan ? 500 : 15, maxDurationSeconds: fullScan ? 1800 : 300, activeRules: fullScan ? [] : ['40012'] }) });
        toast(`${t('smartQueued')}: ${result.queued.length}`);
        const runs = $('#smart-runs');
        runs.hidden = false;
        runs.innerHTML = `<div class="smart-runs-head"><strong>${t('smartResults')}</strong><span class="muted small">${result.queued.length} ${t('dastRunning')}</span></div>${result.queued.map((run) => `<div class="smart-run-row"><span class="pulse busy"></span><span class="smart-run-name" dir="auto">${esc(run.targetUrl)}</span><a class="btn btn-ghost btn-sm" href="#asset/${run.assetId}">${t('viewAsset')}</a><a class="btn btn-ghost btn-sm" href="#dast/${run.id}">${t('dastView')}</a></div>`).join('')}`;
        start.innerHTML = `${I.shield} ${t('startSmartTest')}`;
        paint();
      } catch (error) { toast(`${t('fail')} ${error.message}`, true); start.disabled = false; start.innerHTML = `${I.shield} ${t('startSmartTest')}`; }
    });
  } catch (error) { box.innerHTML = `<div class="dast-notice">${I.alert} ${esc(error.message)}</div>`; }
}

async function renderExposure() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <div class="dash-kicker">${t('expKicker')}</div>
        <h2 class="page-title">${t('exposureTitle')}</h2>
        <p class="page-sub">${t('exposureSub')}</p>
      </div>
      <div class="dash-actions">
        <a class="btn btn-ghost btn-sm" href="#assets">${t('navAssets')}</a>
      </div>
    </div>
    <section class="panel smart-testing-panel" id="smart-testing"><div class="skeleton-line"></div><div class="skeleton-line"></div></section>
    <div class="dash-kpis kpis-row" id="exp-kpis">${expKpiSkeleton()}</div>
    <div class="card exp-facets exp-facets-h" id="exp-facets">${skeleton(6)}</div>
    <div class="card exp-toolbar" id="exp-toolbar">${skeleton(2)}</div>
    <div class="card exp-grid-card">
      <div class="table-wrap"><div id="exp-grid">${skeleton(6)}</div></div>
      <div class="pagination" id="exp-pager"></div>
    </div>
    <div class="exp-lower">
      <div class="panel" id="exp-top-assets">${skeleton(4)}</div>
      <div class="panel" id="exp-top-vulns">${skeleton(4)}</div>
      <div class="panel" id="exp-trend">${skeleton(4)}</div>
    </div>`;

  const summary = await loadExposureSummary();
  renderSmartTestingPanel();
  paintFacets();
  wireFacets();
  await loadExposureFindings();
  if (summary) paintExposureLower(summary);
}

async function loadExposureSummary() {
  try {
    const summary = await api('/api/exposure/summary');
    expState.summary = summary;
    paintExposureKpis(summary);
    return summary;
  } catch (error) {
    $('#exp-kpis').innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
    return null;
  }
}

function paintFacets() {
  const sev = expState.summary ? expState.summary.findings.bySeverity : {};
  const f = expState.filters;
  $('#exp-facets').innerHTML = `
    <div class="facet-block">
      <span class="facet-title">${t('expFilterSeverity')}</span>
      ${['critical', 'high', 'medium', 'low'].map((band) => `
        <label class="facet-item">
          <input type="checkbox" data-sev="${band}" ${f.severity.includes(band) ? 'checked' : ''} />
          <span class="sev-dot sev-${band}"></span>
          <span class="facet-name">${esc(t(band))}</span>
          <span class="facet-count">${fmtNum(sev[band] || 0)}</span>
        </label>`).join('')}
    </div>
    <div class="facet-block">
      <span class="facet-title">${t('expCertainty')}</span>
      <label class="facet-item"><input type="radio" name="exp-conf" value="" ${f.confirmed === '' ? 'checked' : ''} /><span class="facet-name">${t('expAllFindings')}</span></label>
      <label class="facet-item"><input type="radio" name="exp-conf" value="true" ${f.confirmed === 'true' ? 'checked' : ''} /><span class="facet-name">${t('expConfirmedOnly')}</span></label>
      <label class="facet-item"><input type="radio" name="exp-conf" value="false" ${f.confirmed === 'false' ? 'checked' : ''} /><span class="facet-name">${t('expPossibleOnly')}</span></label>
    </div>
    <div class="facet-block">
      <span class="facet-title">${t('expCriticality')}</span>
      <select id="exp-crit">
        <option value="">—</option>
        ${['critical', 'high', 'medium', 'low'].map((band) => `<option value="${band}" ${f.criticality === band ? 'selected' : ''}>${esc(t(band))}</option>`).join('')}
      </select>
    </div>
    <div class="facet-block">
      <span class="facet-title">${t('expLastDays')}</span>
      <select id="exp-days">
        <option value="0" ${f.days === 0 ? 'selected' : ''}>${t('expAllTime')}</option>
        <option value="7" ${f.days === 7 ? 'selected' : ''}>${t('expDays7')}</option>
        <option value="30" ${f.days === 30 ? 'selected' : ''}>${t('expDays30')}</option>
        <option value="90" ${f.days === 90 ? 'selected' : ''}>${t('expDays90')}</option>
        <option value="365" ${f.days === 365 ? 'selected' : ''}>${t('expDays365')}</option>
      </select>
    </div>`;
}

function wireFacets() {
  $('#exp-facets').addEventListener('change', (event) => {
    const f = expState.filters;
    const target = event.target;
    if (target.dataset.sev) {
      const band = target.dataset.sev;
      f.severity = target.checked ? [...new Set([...f.severity, band])] : f.severity.filter((item) => item !== band);
    } else if (target.name === 'exp-conf') {
      f.confirmed = target.value;
    } else if (target.id === 'exp-crit') {
      f.criticality = target.value;
    } else if (target.id === 'exp-days') {
      f.days = Number(target.value);
    } else {
      return;
    }
    expState.page = 1;
    loadExposureFindings();
  });
}

async function loadExposureFindings() {
  const f = expState.filters;
  const params = new URLSearchParams({ page: String(expState.page), pageSize: String(expState.pageSize), sort: f.sort });
  if (f.severity.length) params.set('severity', f.severity.join(','));
  if (f.confirmed) params.set('confirmed', f.confirmed);
  if (f.criticality) params.set('criticality', f.criticality);
  if (f.days) params.set('days', String(f.days));
  if (f.q) params.set('q', f.q);

  $('#exp-toolbar').innerHTML = `
    <div class="exp-toolbar-row">
      <input id="exp-q" type="search" placeholder="${t('searchPh')}" value="${esc(f.q)}" />
      <select id="exp-sort">
        <option value="priority" ${f.sort === 'priority' ? 'selected' : ''}>${t('expSortPriority')}</option>
        <option value="severity" ${f.sort === 'severity' ? 'selected' : ''}>${t('expSortSeverity')}</option>
        <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>${t('expSortNewest')}</option>
        <option value="asset" ${f.sort === 'asset' ? 'selected' : ''}>${t('expSortAsset')}</option>
      </select>
    </div>`;

  $('#exp-q').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    expState.filters.q = event.target.value.trim();
    expState.page = 1;
    loadExposureFindings();
  });
  $('#exp-sort').addEventListener('change', (event) => {
    expState.filters.sort = event.target.value;
    expState.page = 1;
    loadExposureFindings();
  });

  let data;
  try {
    data = await api(`/api/exposure/findings?${params.toString()}`);
  } catch (error) {
    $('#exp-grid').innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
    return;
  }
  expState.total = data.total || 0;
  expState.pages = Math.max(1, Math.ceil(expState.total / expState.pageSize));
  paintFindingsGrid(data.items || []);
  paintPager();
}

function paintFindingsGrid(items) {
  if (!items.length) {
    $('#exp-grid').innerHTML = `<p class="muted">${t('expNoFindings')}</p>`;
    return;
  }
  $('#exp-grid').innerHTML = `
    <table class="exp-table">
      <thead>
        <tr>
          <th>${t('expPriority')}</th>
          <th>${t('expFinding')}</th>
          <th>${t('expAsset')}</th>
          <th>${t('expCertainty')}</th>
          <th>${t('expCriticality')}</th>
          <th>${t('expPublished')}</th>
          <th>${t('expStatus')}</th>
        </tr>
      </thead>
      <tbody>
        ${items.map((row) => `
          <tr>
            <td><span class="prio ${prioClass(row.priority)}">${row.priority}</span></td>
            <td>
              <div class="exp-finding">
                <a class="mono" href="#cve/${esc(row.cveId)}">${esc(row.cveId)}</a>
                ${levelPill(row.severity, true)}
                ${row.cvssScore != null ? `<span class="mono cvss ${cvssClass(row.cvssScore)}">${row.cvssScore.toFixed(1)}</span>` : ''}
              </div>
              ${row.cwe ? `<div class="mono exp-cwe">${esc(row.cwe)}</div>` : ''}
            </td>
            <td><a href="#asset/${row.assetId}">${esc(row.assetName)}</a></td>
            <td>
              <span class="conf-dot ${row.confirmed ? 'certain' : 'tentative'}"
                    title="${row.confirmed ? t('certain') : t('tentative')}"></span>
              <span class="small muted">${row.confirmed ? t('expConfirmedOnly') : t('expPossibleOnly')}</span>
            </td>
            <td>${levelPill(row.criticality, true)}</td>
            <td class="mono">${row.published ? esc(fmtDate(row.published)) : '—'}</td>
            <td>${statusBadge(row.status)}</td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function paintPager() {
  $('#exp-pager').innerHTML = `
    <button class="btn btn-ghost btn-sm" id="exp-prev" ${expState.page <= 1 ? 'disabled' : ''}>${t('prev')}</button>
    <span class="pager-count">${t('page')} ${fmtNum(expState.page)} ${t('of')} ${fmtNum(expState.pages)} · ${fmtNum(expState.total)}</span>
    <button class="btn btn-ghost btn-sm" id="exp-next" ${expState.page >= expState.pages ? 'disabled' : ''}>${t('next')}</button>`;
  $('#exp-prev').onclick = () => { expState.page -= 1; loadExposureFindings(); };
  $('#exp-next').onclick = () => { expState.page += 1; loadExposureFindings(); };
}

function paintExposureLower(summary) {
  $('#exp-top-assets').innerHTML = `
    <div class="panel-head"><h3 class="panel-title">${t('expTopAssets')}</h3><a class="dash-link" href="#assets">${t('dashViewAll')}</a></div>
    <table>
      <tbody>
        ${summary.topAssets.map((item) => `
          <tr>
            <td><a href="#asset/${item.assetId}">${esc(item.name)}</a></td>
            <td>${levelPill(item.criticality, true)}</td>
            <td class="mono">${fmtNum(item.findings)}</td>
            <td><span class="prio ${prioClass(item.score)}">${item.score}</span></td>
          </tr>`).join('') || `<tr><td class="muted">—</td></tr>`}
      </tbody>
    </table>`;

  $('#exp-top-vulns').innerHTML = `
    <div class="panel-head"><h3 class="panel-title">${t('expTopVulns')}</h3><a class="dash-link" href="#cves">${t('dashViewAll')}</a></div>
    <table>
      <tbody>
        ${summary.topVulnerabilities.map((item) => `
          <tr>
            <td><a class="mono" href="#cve/${esc(item.cveId)}">${esc(item.cveId)}</a></td>
            <td>${levelPill(item.severity, true)}</td>
            <td class="mono cvss ${cvssClass(item.cvssScore)}">${item.cvssScore != null ? item.cvssScore.toFixed(1) : '—'}</td>
            <td class="mono">${fmtNum(item.findings)}</td>
            <td><span class="prio ${prioClass(item.priority)}">${item.priority}</span></td>
          </tr>`).join('') || `<tr><td class="muted">—</td></tr>`}
      </tbody>
    </table>`;

  const max = Math.max(1, ...summary.trend.map((point) => point.findings));
  $('#exp-trend').innerHTML = `
    <div class="panel-head"><h3 class="panel-title">${t('expTrend')}</h3></div>
    <div class="exp-trend">
      ${summary.trend.map((point) => `
        <div class="trend-col" title="${point.date}: ${point.findings}">
          <span class="trend-bar" style="height:${Math.max(4, Math.round((point.findings / max) * 100))}%"></span>
          <span class="trend-day mono">${point.date.slice(8)}</span>
        </div>`).join('')}
    </div>`;
}

function animateCount(el, target, duration) {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    el.textContent = fmtNum(target);
    return;
  }
  const start = performance.now();
  const easeOutExpo = (p) => (p === 1 ? 1 : 1 - Math.pow(2, -10 * p));
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    el.textContent = fmtNum(Math.round(target * easeOutExpo(p)));
    if (p < 1) {
      requestAnimationFrame(frame);
    }
  }
  requestAnimationFrame(frame);
}

/* ------------------------------ Sidebar groups ------------------------------ */

function wireNavGroups() {
  $$('.nav-group-head').forEach((head) => {
    head.addEventListener('click', () => {
      const group = head.closest('.nav-group');
      if (!group) return;
      const collapsed = group.classList.toggle('collapsed');
      head.setAttribute('aria-expanded', String(!collapsed));
    });
  });
}

/* ------------------------------ Sidebar collapse ------------------------------ */

function spinQiLogo() {
  const mark = document.querySelector('.logo-mark');
  if (!mark) return;
  mark.classList.remove('qi-spin');
  void mark.offsetWidth;
  mark.classList.add('qi-spin');
}

function setSidebarCollapsed(collapsed, animate) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  const btn = $('#sidebar-toggle');
  if (btn) btn.setAttribute('aria-expanded', String(!collapsed));
  $('#sidebar').inert = collapsed;
  try { localStorage.setItem('cvem-sidebar', collapsed ? 'collapsed' : 'open'); } catch {}
}

function setMobileNav(open) {
  document.body.classList.toggle('nav-open', open);
  $('#nav-backdrop').hidden = !open;
  $('#sidebar-toggle').setAttribute('aria-expanded', String(open));
  $('#sidebar').inert = !open;
  $('.main').inert = open;
  if (open) $('#nav-close').focus();
  else $('#sidebar-toggle').focus();
}

function wireSidebar() {
  let collapsed = false;
  try { collapsed = localStorage.getItem('cvem-sidebar') === 'collapsed'; } catch {}
  const media = window.matchMedia('(max-width: 900px)');
  const syncLayout = () => {
    document.body.classList.remove('nav-open');
    $('#nav-backdrop').hidden = true;
    $('.main').inert = false;
    $('#sidebar').inert = media.matches || document.body.classList.contains('sidebar-collapsed');
    $('#sidebar-toggle').setAttribute('aria-expanded', String(!$('#sidebar').inert));
  };
  if (collapsed) setSidebarCollapsed(true, false);
  syncLayout();
  media.addEventListener('change', syncLayout);
  const btn = $('#sidebar-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      if (media.matches) setMobileNav(!document.body.classList.contains('nav-open'));
      else setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'), false);
    });
  }
  $('#nav-close').addEventListener('click', () => setMobileNav(false));
  $('#nav-backdrop').addEventListener('click', () => setMobileNav(false));
  $('#sidebar').addEventListener('click', (event) => {
    if (event.target.closest('a') && document.body.classList.contains('nav-open')) setMobileNav(false);
  });
  document.addEventListener('keydown', (event) => {
    if (!document.body.classList.contains('nav-open')) return;
    if (event.key === 'Escape') { event.preventDefault(); setMobileNav(false); }
    if (event.key === 'Tab') {
      const controls = $$('a, button, summary', $('#sidebar')).filter((el) => el.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}

/* ------------------------------ Hub pages (sources / reports / integrations / settings) ------------------------------ */

function hubCard(icon, title, desc, href, cta) {
  return `<a class="hub-card" href="${href}">
    <span class="hub-ico">${icon}</span>
    <span class="hub-body">
      <span class="hub-title">${esc(title)}</span>
      <span class="hub-desc">${esc(desc)}</span>
    </span>
    <span class="hub-cta">${esc(cta)} ${I.chevron}</span>
  </a>`;
}

function hubTodos(items) {
  return items.map(([icon, title, desc]) => `<div class="hub-card static">
    <span class="hub-ico">${icon}</span>
    <span class="hub-body">
      <span class="hub-title">${esc(title)}</span>
      <span class="hub-desc">${esc(desc)}</span>
    </span>
    <span class="hub-badge">${t('comingSoon')}</span>
  </div>`).join('');
}

function renderSources() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.database} ${t('sourcesTitle')}</h2>
        <p class="page-sub">${t('sourcesSub')}</p>
      </div>
    </div>
    <div class="hub-grid">
      ${hubCard(I.database, t('sourceNvd'), t('sourceNvdDesc'), '#sync', t('openSync'))}
    </div>`;
}

function renderReports() {
  const hash = window.location.hash.replace(/^#\/?/, '') || 'reports';
  const parts = hash.split('/').filter(Boolean);
  const sub = parts[1] || '';
  if (sub === 'standard') return renderStandardReports();
  if (sub === 'new') return renderLiveReportForm(null);
  if (sub === 'edit') return renderLiveReportForm(Number(parts[2]) || null);
  if (sub === 'stats') return renderLiveReportStats(Number(parts[2]) || 0);
  return renderLiveReports();
}

function reportsTabBar(active) {
  return `<div class="lr-tabs">
    <a class="lr-tab${active === 'live' ? ' active' : ''}" href="#reports">${I.activity} ${t('liveReportsTab')}</a>
    <a class="lr-tab${active === 'standard' ? ' active' : ''}" href="#reports/standard">${I.grid} ${t('standardReportsTab')}</a>
  </div>`;
}

function renderStandardReports() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.list} ${t('reportsTitle')}</h2>
        <p class="page-sub">${t('reportsSub')}</p>
      </div>
    </div>
    ${reportsTabBar('standard')}
    <div class="hub-grid">
      ${hubCard(I.network, t('reportPresent'), t('reportPresentDesc'), '#present', t('open'))}
      ${hubCard(I.server, t('reportAssets'), t('reportAssetsDesc'), '#assets', t('open'))}
      ${hubCard(I.bug, t('reportCves'), t('reportCvesDesc'), '#cves', t('open'))}
    </div>`;
}

function liveReportRowHtml(d) {
  const url = d.publicId ? `${location.origin}/#share/${d.publicId}` : '';
  const published = Boolean(d.published);
  const lock = d.passwordProtected ? ` <span class="badge mitigated lr-lock">${I.shield} ${t('lrProtected')}</span>` : '';
  const status = published
    ? `<span class="badge ok">${t('published')}</span>${lock}`
    : `<span class="badge">${t('lrPublishedOff')}</span>${lock}`;
  const link = published && url
    ? `<span class="lr-url"><a href="${esc(url)}" target="_blank" rel="noopener" title="${t('lrOpen')}">${I.external}</a><code>${esc(url)}</code></span>`
    : `<span class="muted small">—</span>`;
  return `<tr class="${published ? '' : 'lr-off'}">
    <td><div class="lr-name">${I.activity} <span>${esc(d.name)}</span></div></td>
    <td>${status}</td>
    <td>${link}</td>
    <td><strong>${fmtNum(d.views)}</strong></td>
    <td class="muted small">${d.lastViewedAt ? fmtDateTime(d.lastViewedAt) : '—'}</td>
    <td><div class="lr-actions">
      <a class="btn btn-ghost btn-sm" href="#reports/edit/${d.id}">${I.edit} ${t('lrEdit')}</a>
      <a class="btn btn-ghost btn-sm" href="#reports/stats/${d.id}">${I.activity} ${t('lrStats')}</a>
      <a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${I.external} ${t('lrOpen')}</a>
      <button class="btn btn-ghost btn-sm" data-op="publish" data-id="${d.id}" data-pub="${published ? 1 : 0}">${I.refresh} ${published ? t('unpublishAction') : t('publishAction')}</button>
      <button class="btn btn-danger btn-sm" data-op="delete" data-id="${d.id}">${I.trash} ${t('lrDelete')}</button>
    </div></td>
  </tr>`;
}

async function onLiveReportOp(e) {
  const b = e.currentTarget;
  const id = Number(b.dataset.id);
  const op = b.dataset.op;
  if (op === 'delete' && !window.confirm(t('lrDeleteConfirm'))) return;
  b.disabled = true;
  try {
    if (op === 'delete') {
      await api(`/api/diagrams/${id}`, { method: 'DELETE' });
      toast(t('deleted'));
    } else {
      await api(`/api/diagrams/${id}/${b.dataset.pub === '1' ? 'unpublish' : 'publish'}`, { method: 'POST' });
      toast(t('saved'));
    }
    renderLiveReports();
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
    b.disabled = false;
  }
}

async function renderLiveReports() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.linkIcon} ${t('liveReportsTitle')}</h2>
        <p class="page-sub">${t('liveReportsSub')}</p>
      </div>
      <div class="topo-toolbar"><a class="btn btn-sm" href="#reports/new">${I.plus} ${t('lrNew')}</a></div>
    </div>
    ${reportsTabBar('live')}
    <div class="panel">
      <div class="table-wrap"><table class="asset-table lr-table">
        <thead><tr>
          <th>${t('lrName')}</th>
          <th>${t('lrStatus')}</th>
          <th>${t('lrLink')}</th>
          <th>${t('lrViews')}</th>
          <th>${t('lrLastView')}</th>
          <th>${t('lrActions')}</th>
        </tr></thead>
        <tbody id="lr-body"><tr><td colspan="6" class="muted">${t('loading')}</td></tr></tbody>
      </table></div>
    </div>`;
  try {
    const list = await api('/api/diagrams');
    const body = $('#lr-body');
    if (!body) return;
    if (!list.length) {
      body.innerHTML = `<tr><td colspan="6" class="muted">${t('lrEmpty')}</td></tr>`;
      return;
    }
    body.innerHTML = list.map(liveReportRowHtml).join('');
    body.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', onLiveReportOp));
  } catch (error) {
    const body = $('#lr-body');
    if (body) body.innerHTML = `<tr><td colspan="6" class="muted">${esc(error.message)}</td></tr>`;
  }
}

async function renderLiveReportForm(id) {
  let d = null;
  if (id) {
    try {
      d = await api(`/api/diagrams/${id}`);
    } catch (error) {
      toast(`${t('fail')} ${error.message}`, true);
      window.location.hash = '#reports';
      return;
    }
  }
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.edit} ${id ? t('lrEditTitle') : t('lrNewTitle')}</h2>
        <p class="page-sub">${t('lrPublishHint')}</p>
      </div>
      <a class="btn btn-ghost btn-sm" href="#reports">${I.back} ${t('back')}</a>
    </div>
    ${reportsTabBar('live')}
    <div class="panel lr-form">
      <label class="lr-field">
        <span>${t('lrName')}</span>
        <input id="lr-name" maxlength="200" value="${esc(d ? d.name : '')}" placeholder="${t('lrNamePh')}" />
      </label>
      <label class="lr-toggle">
        <input type="checkbox" id="lr-pub" ${(d && d.published) ? 'checked' : ''} />
        <span>${t('published')}</span>
      </label>
      <label class="lr-field">
        <span>${t('lrPassword')}</span>
        <input type="password" id="lr-pass" maxlength="128" placeholder="${t('lrPasswordPh')}" autocomplete="new-password" />
      </label>
      <p class="muted small">${t('lrPasswordHint')}</p>
      ${(d && d.passwordProtected) ? `
      <div><button class="btn btn-ghost btn-sm" id="lr-clear-pass" type="button">${I.trash} ${t('lrRemovePassword')}</button></div>` : ''}
      ${(d && d.publicId) ? `
      <div class="share-url lr-url-static">
        <input readonly value="${esc(`${location.origin}/#share/${d.publicId}`)}" />
        <button class="btn btn-sm" id="lr-copy" type="button">${t('copy')}</button>
      </div>` : ''}
      <div class="lr-form-actions">
        <button class="btn btn-sm" id="lr-save" type="button">${I.shield} ${t('lrSave')}</button>
        ${d ? `<a class="btn btn-ghost btn-sm" href="#draw/${d.id}">${I.edit} ${t('lrOpenEditor')}</a>` : ''}
      </div>
    </div>`;
  const name = $('#lr-name');
  const pub = $('#lr-pub');
  const pass = $('#lr-pass');
  const copy = $('#lr-copy');
  if (copy && d) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${location.origin}/#share/${d.publicId}`);
        toast(t('copied'));
      } catch { toast(t('fail'), true); }
    });
  }
  const clearPass = $('#lr-clear-pass');
  if (clearPass && d) {
    clearPass.addEventListener('click', async () => {
      clearPass.disabled = true;
      try {
        await api(`/api/diagrams/${d.id}/password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: '' }) });
        toast(t('lrPasswordRemoved'));
        renderLiveReportForm(d.id);
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
        clearPass.disabled = false;
      }
    });
  }
  $('#lr-save').addEventListener('click', async () => {
    const trimmed = name.value.trim();
    if (!trimmed) { toast(t('lrNameRequired'), true); name.focus(); return; }
    const body = { name: trimmed, data: (d && d.data) || {} };
    try {
      let saved = id
        ? await api(`/api/diagrams/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        : await api('/api/diagrams', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (pub.checked && !saved.published) saved = await api(`/api/diagrams/${saved.id}/publish`, { method: 'POST' });
      else if (!pub.checked && saved.published) saved = await api(`/api/diagrams/${saved.id}/unpublish`, { method: 'POST' });
      const newPass = pass.value;
      if (newPass) {
        await api(`/api/diagrams/${saved.id}/password`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: newPass }) });
      }
      toast(t('saved'));
      window.location.hash = '#reports';
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });
}

async function renderLiveReportStats(id) {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.activity} ${t('lrStatsTitle')}</h2>
        <p class="page-sub">${t('lrStatsSub')}</p>
      </div>
      <a class="btn btn-ghost btn-sm" href="#reports">${I.back} ${t('back')}</a>
    </div>
    ${reportsTabBar('live')}
    <div class="panel lr-stats" id="lr-stats"><p class="muted">${t('loading')}</p></div>`;
  try {
    const s = await api(`/api/diagrams/${id}/stats`);
    const el = $('#lr-stats');
    if (!el) return;
    const max = Math.max(1, ...s.daily.map((r) => r.views));
    el.innerHTML = `
      <h3 class="panel-title">${I.network} ${esc(s.name)}</h3>
      <div class="lr-stat-cards">
        <div class="lr-stat"><span class="lr-stat-num">${fmtNum(s.totalViews)}</span><span>${t('lrTotal')}</span></div>
        <div class="lr-stat"><span class="lr-stat-num">${s.lastViewedAt ? fmtDateTime(s.lastViewedAt) : '—'}</span><span>${t('lrLastView')}</span></div>
        <div class="lr-stat"><span class="lr-stat-num">${s.firstViewedAt ? fmtDateTime(s.firstViewedAt) : '—'}</span><span>${t('lrFirstSeen')}</span></div>
      </div>
      <p class="muted small">${t('lrPerViewerDay')}</p>
      ${s.daily.length ? `
      <div class="lr-chart">
        ${s.daily.map((r) => `
          <div class="lr-col" title="${esc(r.day)}: ${r.views}">
            <div class="lr-bar" style="height:${Math.max(4, Math.round((r.views / max) * 100))}%"></div>
            <span class="lr-day">${esc(r.day.slice(5))}</span>
          </div>`).join('')}
      </div>` : `<p class="muted">${t('lrNoData')}</p>`}`;
  } catch (error) {
    const el = $('#lr-stats');
    if (el) el.innerHTML = `<p class="muted">${esc(error.message)}</p>`;
  }
}

function renderIntegrations() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.linkIcon} ${t('integrationsTitle')}</h2>
        <p class="page-sub">${t('integrationsSub')}</p>
      </div>
    </div>
    <div class="hub-grid">
      ${hubTodos([
        [I.external, t('integWebhook'), t('integWebhookDesc')],
        [I.linkIcon, t('integEmail'), t('integEmailDesc')],
        [I.linkIcon, t('integSlack'), t('integSlackDesc')],
        [I.linkIcon, t('integJira'), t('integJiraDesc')],
      ])}
    </div>`;
}

async function renderSettings() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.sliders} ${t('settingsTitle')}</h2>
        <p class="page-sub">${t('settingsSub')}</p>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3 class="panel-title">${I.network} ${t('settingsLang')}</h3></div>
      <p class="muted small">${t('settingsLangDesc')}</p>
      <div class="chips" style="margin-top:8px">
        <button class="btn btn-sm ${LANG === 'ar' ? '' : 'btn-ghost'}" data-lang="ar">العربية</button>
        <button class="btn btn-sm ${LANG === 'en' ? '' : 'btn-ghost'}" data-lang="en">English</button>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3 class="panel-title">${I.activity} ${t('settingsAi')}</h3></div>
      <p class="muted small">${t('settingsAiDesc')}</p>
      <p id="settings-ai-status" class="muted small">…</p>
    </div>
    <div class="panel">
      <div class="panel-head"><h3 class="panel-title">${I.shield} ${t('settingsAbout')}</h3></div>
      <dl class="kv">
        <dt>${t('settingsVersion')}</dt><dd class="mono">CVEM v0.1.0</dd>
        <dt>${t('settingsMode')}</dt><dd>Offline-first</dd>
      </dl>
    </div>
    <div id="users-mount"></div>`;
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  try {
    const status = await api('/api/ai/status');
    const el = $('#settings-ai-status');
    if (el) el.textContent = status.configured ? t('settingsAiConfigured') : t('settingsAiNotConfigured');
  } catch {
    /* keep placeholder */
  }
  if (isAdmin()) renderUsersPanel();
}

async function renderUsersPanel() {
  const mount = $('#users-mount');
  if (!mount) return;
  mount.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3 class="panel-title">${I.list} ${t('usersTitle')}</h3></div>
      <p class="muted small">${t('usersSub')}</p>
      <div class="table-wrap"><table>
        <thead><tr>
          <th>ID</th><th>${t('loginUser')}</th><th>${t('userName')}</th>
          <th>${t('userRole')}</th><th>${t('userActive')}</th><th>${t('userActions')}</th>
        </tr></thead>
        <tbody id="users-body"><tr><td colspan="6" class="muted">${t('loading')}</td></tr></tbody>
      </table></div>
      <div class="cont-addsvc" style="margin-top:12px" id="user-addrow">
        <input id="nu-name" maxlength="32" placeholder="${t('loginUser')}" style="max-width:150px" />
        <input id="nu-display" maxlength="100" placeholder="${t('userName')}" style="max-width:170px" />
        <input id="nu-pass" type="password" maxlength="128" placeholder="${t('loginPass')}" style="max-width:150px" />
        <select id="nu-role">
          <option value="viewer">${t('roleViewer')}</option>
          <option value="analyst">${t('roleAnalyst')}</option>
          <option value="admin">${t('roleAdmin')}</option>
        </select>
        <button class="btn btn-sm" id="nu-add" type="button">${I.plus} ${t('userAdd')}</button>
      </div>
    </div>`;
  $('#nu-add').addEventListener('click', async () => {
    try {
      await api('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: $('#nu-name').value.trim(),
          password: $('#nu-pass').value,
          displayName: $('#nu-display').value.trim(),
          role: $('#nu-role').value,
        }),
      });
      toast(t('userSaved'));
      renderUsersPanel();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });
  await loadUsersTable();
}

async function loadUsersTable() {
  const body = $('#users-body');
  if (!body) return;
  try {
    const list = await api('/api/users');
    const me = authUser();
    body.innerHTML = list.map((u) => `
      <tr>
        <td class="mono">${u.id}</td>
        <td class="mono" dir="ltr" style="text-align:left">${esc(u.username)}</td>
        <td>${esc(u.displayName || '—')}</td>
        <td>
          <select data-u="role" data-id="${u.id}" ${u.id === me?.id ? 'disabled' : ''}>
            ${['admin', 'analyst', 'viewer'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${t(r === 'admin' ? 'roleAdmin' : r === 'analyst' ? 'roleAnalyst' : 'roleViewer')}</option>`).join('')}
          </select>
        </td>
        <td><input type="checkbox" data-u="active" data-id="${u.id}" ${u.isActive ? 'checked' : ''} ${u.id === me?.id ? 'disabled' : ''} /></td>
        <td><div class="lr-actions">
          <button class="btn btn-ghost btn-sm" data-u="reset" data-id="${u.id}" type="button">${t('loginPass')}</button>
          <button class="btn btn-danger btn-sm" data-u="del" data-id="${u.id}" type="button" ${u.id === me?.id ? 'disabled' : ''}>${I.trash}</button>
        </div></td>
      </tr>`).join('');
    body.querySelectorAll('select[data-u="role"]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/users/${sel.dataset.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: sel.value }) });
          toast(t('userSaved'));
          const fresh = authUser();
          if (fresh && Number(sel.dataset.id) === fresh.id) { fresh.role = sel.value; try { localStorage.setItem('cvem-user', JSON.stringify(fresh)); } catch {} paintUserChip(); }
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); loadUsersTable(); }
      });
    });
    body.querySelectorAll('input[data-u="active"]').forEach((cb) => {
      cb.addEventListener('change', async () => {
        try {
          await api(`/api/users/${cb.dataset.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: cb.checked }) });
          toast(t('userSaved'));
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); loadUsersTable(); }
      });
    });
    body.querySelectorAll('button[data-u="reset"]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pw = window.prompt(t('userResetPw'));
        if (!pw) return;
        try {
          await api(`/api/users/${btn.dataset.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
          toast(t('userSaved'));
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
      });
    });
    body.querySelectorAll('button[data-u="del"]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm(t('userDeleteC'))) return;
        try {
          await api(`/api/users/${btn.dataset.id}`, { method: 'DELETE' });
          toast(t('deleted'));
          loadUsersTable();
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
      });
    });
  } catch (error) {
    body.innerHTML = `<tr><td colspan="6" class="muted">${esc(error.message)}</td></tr>`;
  }
}

/* ------------------------------ Drawing board (Canva-style) ------------------------------ */

const DRAW_SHAPES = ['rect', 'round', 'ellipse', 'diamond', 'text'];
const DRAW_CORNERS = ['nw', 'ne', 'sw', 'se'];

const DRAW_KIND = {
  shape: { color: '#f59e0b', w: 180, h: 90, icon: null },
  container: { color: '#d97706', w: 240, h: 78, icon: 'database' },
  service: { color: '#2563eb', w: 220, h: 72, icon: 'server' },
  task: { color: '#7c3aed', w: 200, h: 66, icon: 'folder' },
  asset: { color: '#0891b2', w: 200, h: 62, icon: 'external' },
};

const drawState = {
  id: null,
  name: '',
  published: false,
  publicId: null,
  nodes: [],
  edges: [],
  tool: 'select',
  selected: null,
  selection: new Set(),
  connectFrom: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  grid: true,
  history: [],
  future: [],
  seq: 1,
  infra: [],
  infraIndex: new Map(),
  paletteOpen: new Set(),
  lastClick: null,
  zTop: 1,
  zBottom: 0,
};

function drawId(prefix) {
  drawState.seq += 1;
  return `${prefix}${drawState.seq}`;
}

function assetCounts(a) {
  const by = (a && a.assessment && a.assessment.bySeverity) || {};
  return { critical: by.critical || 0, high: by.high || 0, medium: by.medium || 0, low: by.low || 0 };
}

function mergeCounts(list) {
  const c = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const x of list || []) {
    c.critical += (x.counts && x.counts.critical) || 0;
    c.high += (x.counts && x.counts.high) || 0;
    c.medium += (x.counts && x.counts.medium) || 0;
    c.low += (x.counts && x.counts.low) || 0;
  }
  return c;
}

function buildInfraTree(topo) {
  const containers = (topo.containers || []).map((c) => {
    const services = (c.services || []).map((s) => {
      const tasks = (s.tasks || []).map((tk) => ({
        kind: 'task',
        id: tk.id,
        name: tk.name,
        counts: mergeCounts((tk.assets || []).map((a) => ({ counts: assetCounts(a) }))),
        children: (tk.assets || []).map((a) => ({ kind: 'asset', id: a.id, name: assetDisplayName(a), counts: assetCounts(a), children: [] })),
      }));
      const direct = (s.assets || []).map((a) => ({ kind: 'asset', id: a.id, name: assetDisplayName(a), counts: assetCounts(a), children: [] }));
      return { kind: 'service', id: s.id, name: s.name, counts: mergeCounts([...tasks, ...direct]), children: [...tasks, ...direct] };
    });
    return { kind: 'container', id: c.id, name: c.name, counts: mergeCounts(services), children: services };
  });
  const index = new Map();
  const walk = (nodes) => nodes.forEach((n) => {
    index.set(`${n.kind}:${n.id}`, n);
    if (n.children && n.children.length) walk(n.children);
  });
  walk(containers);
  return { containers, index };
}

function renderDraw() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.edit} ${t('drawTitle')}</h2>
        <p class="page-sub">${t('drawSub')}</p>
      </div>
      <div class="topo-toolbar">
        <button class="btn btn-ghost btn-sm" id="draw-new">${I.plus} ${t('newDiagram')}</button>
        <select id="draw-open" class="draw-open"><option value="">${t('openDiagram')}…</option></select>
        <input id="draw-name" class="draw-name" placeholder="${t('diagramNamePh')}" value="${esc(drawState.name)}" />
        <button class="btn btn-sm" id="draw-save">${I.shield} ${t('saveDiagram')}</button>
        <button class="btn btn-ghost btn-sm" id="draw-share">${I.linkIcon} ${t('share')}</button>
        <button class="btn btn-danger btn-sm" id="draw-delete" ${drawState.id ? '' : 'disabled'}>${I.trash}</button>
      </div>
    </div>
    <div class="cv-layout">
      <aside class="cv-panel cv-left">
        <div class="cv-tabs">
          <button class="cv-tab active" data-ctab="shapes">${t('tabShapes')}</button>
          <button class="cv-tab" data-ctab="infra">${t('tabInfra')}</button>
        </div>
        <div class="cv-panel-body" id="cv-body"></div>
      </aside>
      <div class="cv-main">
        <div class="cv-toolbar">
          <button class="cv-btn${drawState.tool === 'select' ? ' active' : ''}" data-tool="select" title="${t('toolSelect')}">${I.minus}</button>
          <span class="cv-sep"></span>
          <button class="cv-btn" id="cv-shape-rect" title="${t('toolRect')}">${I.grid}</button>
          <button class="cv-btn" id="cv-shape-round" title="${t('toolRound')}">${I.grid}</button>
          <button class="cv-btn" id="cv-shape-ellipse" title="${t('toolEllipse')}">${I.database}</button>
          <button class="cv-btn" id="cv-shape-diamond" title="${t('toolDiamond')}">${I.flame}</button>
          <button class="cv-btn" id="cv-shape-text" title="${t('toolText')}">${I.list}</button>
          <button class="cv-btn${drawState.tool === 'connect' ? ' active' : ''}" data-tool="connect" title="${t('toolConnect')}">${I.linkIcon}</button>
          <span class="cv-sep"></span>
          <button class="cv-btn" id="cv-undo" title="${t('undo')}">${I.back}</button>
          <button class="cv-btn" id="cv-redo" title="${t('redo')}">${I.external}</button>
          <button class="cv-btn" id="cv-grid" title="${t('gridLabel')}">${I.sliders}</button>
          <button class="cv-btn" id="cv-select-all" title="${t('selectAll')}">${I.list}</button>
          <span class="cv-sep"></span>
          ${alignBarHtml()}
          <span class="cv-spacer"></span>
          <button class="cv-btn" id="cv-zoom-out" title="${t('zoomOut')}">${I.minus}</button>
          <span class="zoom-level mono" id="cv-zoom-level">100%</span>
          <button class="cv-btn" id="cv-zoom-in" title="${t('zoomIn')}">${I.plus}</button>
          <button class="cv-btn" id="cv-fit" title="${t('fitView')}">${I.network}</button>
          <button class="cv-btn" id="cv-export" title="${t('exportPng')}">${I.external}</button>
        </div>
        <div class="cv-canvas${drawState.grid ? ' grid' : ''}" id="cv-canvas">
          <div class="cv-world" id="cv-world">
            <svg class="cv-edges" id="cv-edges"></svg>
            <div id="cv-nodes"></div>
          </div>
        </div>
      </div>
      <aside class="cv-panel cv-right" id="cv-props">
        <div class="cv-panel-title">${t('properties')}</div>
        <div class="cv-panel-body" id="cv-props-body"></div>
      </aside>
    </div>`;
  wireDrawBoard();
  renderDrawCanvas();
  renderDrawProps();
  loadDrawList();
  loadDrawPalette();
  renderCvPanel('shapes');
}

function selectedNode() {
  return drawState.nodes.find((n) => n.id === drawState.selected) || null;
}

function wireDrawBoard() {
  $$('#view [data-tool]').forEach((b) => b.addEventListener('click', () => setDrawTool(b.dataset.tool)));
  $$('#view [data-ctab]').forEach((b) => b.addEventListener('click', () => renderCvPanel(b.dataset.ctab)));
  $('#cv-shape-rect').addEventListener('click', () => addShapeAtView('rect'));
  $('#cv-shape-round').addEventListener('click', () => addShapeAtView('round'));
  $('#cv-shape-ellipse').addEventListener('click', () => addShapeAtView('ellipse'));
  $('#cv-shape-diamond').addEventListener('click', () => addShapeAtView('diamond'));
  $('#cv-shape-text').addEventListener('click', () => addShapeAtView('text'));
  $('#cv-undo').addEventListener('click', drawUndo);
  $('#cv-redo').addEventListener('click', drawRedo);
  $('#cv-grid').addEventListener('click', () => { drawState.grid = !drawState.grid; $('#cv-canvas').classList.toggle('grid', drawState.grid); });
  $('#cv-select-all').addEventListener('click', selectAllNodes);
  $('#cv-zoom-in').addEventListener('click', () => zoomDraw(1.15));
  $('#cv-zoom-out').addEventListener('click', () => zoomDraw(1 / 1.15));
  $('#cv-fit').addEventListener('click', fitDrawView);
  $('#cv-export').addEventListener('click', exportDiagramPng);
  $$('#view [data-align]').forEach((b) => b.addEventListener('click', () => alignSelection(b.dataset.align)));
  $('#draw-name').addEventListener('input', (e) => { drawState.name = e.target.value; });
  $('#draw-save').addEventListener('click', saveDiagram);
  $('#draw-share').addEventListener('click', openShareModal);
  $('#draw-delete').addEventListener('click', () => deleteDiagram());
  $('#draw-new').addEventListener('click', newDiagram);
  $('#draw-open').addEventListener('change', (e) => { if (e.target.value) loadDiagram(Number(e.target.value)); });

  const canvas = $('#cv-canvas');
  canvas.addEventListener('pointerdown', onDrawPointerDown);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomDraw(e.deltaY < 0 ? 1.08 : 1 / 1.08, e.clientX, e.clientY); }, { passive: false });
  canvas.addEventListener('dblclick', (e) => {
    const el = e.target.closest('.cv-node');
    if (!el) return;
    const node = drawState.nodes.find((n) => n.id === el.dataset.node);
    if (node && node.kind === 'image') { pickImage((f) => addImageFromFile(f, node)); return; }
    startInlineEdit(el);
  });
  window.addEventListener('keydown', drawKeydown);
}

function drawKeydown(e) {
  if (!document.getElementById('cv-canvas')) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'Delete' || e.key === 'Backspace') deleteDrawSelection();
  else if (e.key === 'Escape') { drawState.connectFrom = null; setDrawSelection(null); }
  else if (e.key.startsWith('Arrow') && drawState.selection.size && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const [dx, dy] = moves[e.key];
    nudgeSelection(dx, dy);
  }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) drawRedo(); else drawUndo(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); selectAllNodes(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelected(); }
}

function setDrawTool(tool) {
  drawState.tool = tool;
  drawState.connectFrom = null;
  $$('#view [data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
  const c = $('#cv-canvas');
  if (c) c.style.cursor = tool === 'select' ? 'default' : 'crosshair';
}

function setDrawSelection(id) {
  drawState.selection = new Set(id ? [id] : []);
  drawState.selected = id || null;
  refreshSelectionDom();
  renderDrawProps();
}

function toggleDrawSelection(id) {
  if (drawState.selection.has(id)) drawState.selection.delete(id);
  else drawState.selection.add(id);
  drawState.selected = drawState.selection.size ? [...drawState.selection][drawState.selection.size - 1] : null;
  refreshSelectionDom();
  renderDrawProps();
}

function selectAllNodes() {
  drawState.selection = new Set(drawState.nodes.map((n) => n.id));
  drawState.selected = drawState.nodes.length ? drawState.nodes[drawState.nodes.length - 1].id : null;
  refreshSelectionDom();
  renderDrawProps();
}

function refreshSelectionDom() {
  updateAlignBar();
  const single = drawState.selection.size === 1;
  $$('#cv-nodes .cv-node').forEach((el) => {
    const isSel = drawState.selection.has(el.dataset.node);
    el.classList.toggle('selected', isSel);
    const tools = el.querySelector('.cv-tools');
    if (isSel && single && !tools) {
      const handles = DRAW_CORNERS.map((c) => `<span class="cv-handle c-${c}" data-corner="${c}"></span>`).join('');
      el.insertAdjacentHTML('beforeend', `${handles}<div class="cv-tools"><button data-act="front" title="${t('bringFront')}">${I.up}</button><button data-act="back" title="${t('sendBack')}">${I.down}</button><button data-act="dup" title="${t('duplicate')}">${I.plus}</button><button data-act="del" title="${t('delete')}">${I.trash}</button></div>`);
    } else if ((!isSel || !single) && tools) {
      el.querySelectorAll('.cv-handle, .cv-tools').forEach((n) => n.remove());
    }
  });
}

/* ---------- left panel (shapes / infrastructure) ---------- */

function renderCvPanel(tab) {
  drawState.tab = tab;
  $$('#view [data-ctab]').forEach((b) => b.classList.toggle('active', b.dataset.ctab === tab));
  const box = $('#cv-body');
  if (!box) return;
  if (tab === 'shapes') {
    const shapes = [['rect', t('toolRect')], ['round', t('toolRound')], ['ellipse', t('toolEllipse')], ['diamond', t('toolDiamond')], ['text', t('toolText')]];
    box.innerHTML = `<div class="cv-grid-shapes">${shapes.map(([s, label]) => `<button class="cv-shape-item" data-addshape="${s}">${I.grid}<span>${esc(label)}</span></button>`).join('')}</div>
      <button class="cv-image-btn" id="cv-add-image">${I.plus} ${t('addImage')}</button>`;
    $$('#cv-body [data-addshape]').forEach((b) => b.addEventListener('click', () => addShapeAtView(b.dataset.addshape)));
    $('#cv-add-image').addEventListener('click', () => pickImage((f) => addImageFromFile(f, null)));
    return;
  }
  renderDrawPalette();
}

/* ---------- infrastructure palette (tree with C/H/M/L) ---------- */

async function loadDrawPalette() {
  try {
    const topo = await api('/api/topology');
    const tree = buildInfraTree(topo);
    drawState.infra = tree.containers;
    drawState.infraIndex = tree.index;
    if (!drawState.paletteOpen.size) drawState.infra.forEach((c) => drawState.paletteOpen.add(`container:${c.id}`));
    if (drawState.tab === 'infra') renderDrawPalette();
  } catch (error) {
    const box = $('#cv-body');
    if (box && drawState.tab === 'infra') box.innerHTML = `<p class="muted small">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

function paletteNodeHtml(node, depth) {
  const key = `${node.kind}:${node.id}`;
  const hasChildren = node.children && node.children.length;
  const open = drawState.paletteOpen.has(key);
  const meta = DRAW_KIND[node.kind] || DRAW_KIND.asset;
  const icon = meta.icon && I[meta.icon] ? I[meta.icon] : '';
  const kids = hasChildren && open ? `<div class="ptree-children">${node.children.map((ch) => paletteNodeHtml(ch, depth + 1)).join('')}</div>` : '';
  return `<div class="ptree-node">
    <div class="ptree-row k-${node.kind}" data-kind="${node.kind}" data-id="${node.id}" style="padding-inline-start:${6 + depth * 12}px">
      <button class="ptree-caret${hasChildren ? '' : ' empty'}" data-toggle="${key}">${hasChildren ? (open ? '▾' : '▸') : ''}</button>
      <span class="ptree-ico k-${node.kind}">${icon}</span>
      <span class="ptree-name">${esc(node.name)}</span>
      <span class="ptree-sev">${sevDotsHtml(node.counts || {})}</span>
    </div>
    ${kids}
  </div>`;
}

function renderDrawPalette() {
  const box = $('#cv-body');
  if (!box) return;
  box.innerHTML = drawState.infra.length
    ? `<p class="cv-hint">${t('paletteHint')}</p><div class="ptree">${drawState.infra.map((c) => paletteNodeHtml(c, 0)).join('')}</div>`
    : `<p class="muted small">${t('paletteEmpty')}</p>`;
  $$('#cv-body .ptree-caret').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const key = btn.dataset.toggle;
    if (!key || btn.classList.contains('empty')) return;
    if (drawState.paletteOpen.has(key)) drawState.paletteOpen.delete(key); else drawState.paletteOpen.add(key);
    renderDrawPalette();
  }));
  $$('#cv-body .ptree-row').forEach((row) => row.addEventListener('click', (e) => {
    if (e.target.closest('.ptree-caret')) return;
    addEntityCard(row.dataset.kind, Number(row.dataset.id));
  }));
}

/* ---------- adding elements ---------- */

function viewCenterWorld() {
  const c = $('#cv-canvas');
  if (!c) return { x: 200, y: 200 };
  const r = c.getBoundingClientRect();
  return screenToWorld(r.left + r.width / 2, r.top + r.height / 2);
}

function addEntityCard(kind, refId) {
  const src = drawState.infraIndex.get(`${kind}:${refId}`);
  const meta = DRAW_KIND[kind] || DRAW_KIND.asset;
  const center = viewCenterWorld();
  snapshotDraw();
  const rootX = Math.round(center.x - meta.w / 2);
  const rootY = Math.round(center.y - meta.h / 2);
  const makeNode = (k, id, data, x, y) => {
    const m = DRAW_KIND[k] || DRAW_KIND.asset;
    return {
      id: drawId('n'),
      kind: k,
      refId: id ?? null,
      type: 'rect',
      x,
      y,
      w: m.w,
      h: m.h,
      text: data ? data.name : t('newShapeText'),
      color: m.color,
      fill: '#ffffff',
      fontSize: 13,
      radius: 10,
      z: drawState.zTop++,
      counts: data ? { ...data.counts } : { critical: 0, high: 0, medium: 0, low: 0 },
    };
  };
  const parent = makeNode(kind, refId, src, rootX, rootY);
  drawState.nodes.push(parent);

  const children = (src && src.children) ? src.children : [];
  const gapY = 14;
  let cy = rootY + meta.h + 44;
  children.forEach((ch) => {
    const m = DRAW_KIND[ch.kind] || DRAW_KIND.asset;
    const child = makeNode(ch.kind, ch.id, ch, rootX, cy);
    drawState.nodes.push(child);
    drawState.edges.push({ id: drawId('e'), from: parent.id, to: child.id });
    cy += m.h + gapY;
  });

  setDrawTool('select');
  renderDrawCanvas();
  setDrawSelection(parent.id);
  toast(t('addedToBoard'));
}

function addShapeAtView(type) {
  const meta = DRAW_KIND.shape;
  const center = viewCenterWorld();
  const size = type === 'text' ? { w: 200, h: 52 } : type === 'ellipse' || type === 'diamond' ? { w: 150, h: 130 } : { w: meta.w, h: meta.h };
  snapshotDraw();
  const node = {
    id: drawId('n'),
    kind: 'shape',
    refId: null,
    type,
    x: Math.round(center.x - size.w / 2),
    y: Math.round(center.y - size.h / 2),
    w: size.w,
    h: size.h,
    text: t('newShapeText'),
    color: '#f59e0b',
    fill: '#ffffff',
    fontSize: 15,
    radius: type === 'round' ? 18 : 10,
    z: drawState.zTop++,
  };
  drawState.nodes.push(node);
  setDrawTool('select');
  renderDrawCanvas();
  setDrawSelection(node.id);
}

function pickImage(cb) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => { const f = input.files && input.files[0]; if (f) cb(f); };
  input.click();
}

function fileToDataUrl(file, maxDim = 1400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve({ src: canvas.toDataURL('image/png'), w, h });
      };
      img.onerror = () => reject(new Error('image load failed'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('file read failed'));
    reader.readAsDataURL(file);
  });
}

async function addImageFromFile(file, replaceNode) {
  try {
    const { src, w, h } = await fileToDataUrl(file);
    if (replaceNode) {
      snapshotDraw();
      replaceNode.src = src;
      replaceNode.w = Math.max(60, Math.round(w * Math.min(1, replaceNode.w / w)));
      replaceNode.h = Math.max(40, Math.round(h * Math.min(1, replaceNode.w / w)));
      renderDrawCanvas();
      renderDrawProps();
      toast(t('imageAdded'));
      return;
    }
    const center = viewCenterWorld();
    const scale = Math.min(1, 320 / w);
    const nw = Math.round(w * scale);
    const nh = Math.round(h * scale);
    snapshotDraw();
    const node = {
      id: drawId('n'),
      kind: 'image',
      refId: null,
      type: 'image',
      x: Math.round(center.x - nw / 2),
      y: Math.round(center.y - nh / 2),
      w: nw,
      h: nh,
      text: '',
      color: '#64748b',
      fill: '#ffffff',
      src,
      radius: 12,
      fontSize: 13,
      z: drawState.zTop++,
    };
    drawState.nodes.push(node);
    renderDrawCanvas();
    setDrawSelection(node.id);
    toast(t('imageAdded'));
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

/* ---------- properties panel ---------- */

/* Set an image to its natural pixel size, capped so it still fits a slide. */
async function resetImageToNatural(node) {
  const img = new Image();
  img.src = node.src || '';
  try {
    await img.decode();
  } catch {
    toast(t('fail'), true);
    return;
  }
  const scale = Math.min(1, 720 / img.naturalWidth);
  snapshotDraw();
  node.w = Math.max(40, Math.round(img.naturalWidth * scale));
  node.h = Math.max(40, Math.round(img.naturalHeight * scale));
  renderDrawCanvas();
  renderDrawProps();
}

function renderDrawProps() {
  const body = $('#cv-props-body');
  if (!body) return;
  const node = selectedNode();
  if (!node) {
    body.innerHTML = `<p class="muted small">${t('selectFirst')}</p>`;
    return;
  }
  if (drawState.selection.size > 1) {
    const fills = ['#ffffff', '#f8fafc', '#fef3c7', '#dbeafe', '#dcfce7', '#fee2e2', '#ede9fe', '#f59e0b', '#2563eb', '#dc2626', '#16a34a', '#7c3aed', '#0891b2', '#0f172a'];
    const accents = ['#d97706', '#f59e0b', '#2563eb', '#0891b2', '#16a34a', '#dc2626', '#7c3aed', '#64748b'];
    body.innerHTML = `
      <p class="cv-hint">${drawState.selection.size} ${t('selectedItems')}</p>
      <div class="cv-field"><label>${t('propFill')}</label>
        <div class="cv-swatches">${fills.map((c) => `<button class="cv-swatch" data-fill="${c}" style="--sc:${c}"></button>`).join('')}</div>
      </div>
      <div class="cv-field"><label>${t('propAccent')}</label>
        <div class="cv-swatches">${accents.map((c) => `<button class="cv-swatch" data-accent="${c}" style="--sc:${c}"></button>`).join('')}</div>
      </div>
      <div class="cv-row">
        <button class="btn btn-ghost btn-sm" id="p-front">${I.up} ${t('bringFront')}</button>
        <button class="btn btn-ghost btn-sm" id="p-back">${I.down} ${t('sendBack')}</button>
      </div>
      <div class="cv-row">
        <button class="btn btn-sm" id="p-dup">${I.plus} ${t('duplicate')}</button>
        <button class="btn btn-danger btn-sm" id="p-del">${I.trash} ${t('delete')}</button>
      </div>`;
    $$('#cv-props-body [data-fill]').forEach((b) => b.addEventListener('click', () => { snapshotDraw(); drawState.nodes.forEach((n) => { if (drawState.selection.has(n.id)) n.fill = b.dataset.fill; }); renderDrawCanvas(); }));
    $$('#cv-props-body [data-accent]').forEach((b) => b.addEventListener('click', () => { snapshotDraw(); drawState.nodes.forEach((n) => { if (drawState.selection.has(n.id)) n.color = b.dataset.accent; }); renderDrawCanvas(); }));
    $('#p-dup').addEventListener('click', duplicateSelected);
    $('#p-del').addEventListener('click', deleteDrawSelection);
    $('#p-front').addEventListener('click', bringSelectionToFront);
    $('#p-back').addEventListener('click', sendSelectionToBack);
    return;
  }
  if (node.kind === 'image') {
    body.innerHTML = `
      <div class="cv-row">
        <div class="cv-field"><label>${t('propW')}</label><input id="p-w" type="number" min="40" value="${node.w}" /></div>
        <div class="cv-field"><label>${t('propH')}</label><input id="p-h" type="number" min="40" value="${node.h}" /></div>
      </div>
      <div class="cv-field"><label>${t('propRadius')}</label><input id="p-radius" type="number" min="0" max="60" value="${node.radius || 0}" /></div>
      <p class="cv-hint">${t('resizeHint')}</p>
      <div class="cv-row">
        <button class="btn btn-ghost btn-sm${node.lockRatio !== false ? ' active' : ''}" id="p-lock">${node.lockRatio !== false ? t('ratioOn') : t('ratioOff')}</button>
        <button class="btn btn-ghost btn-sm" id="p-natural">${t('imageOriginal')}</button>
      </div>
      <button class="btn btn-ghost btn-sm" id="p-replace">${I.plus} ${t('replaceImage')}</button>
      <div class="cv-row" style="margin-top:8px">
        <button class="btn btn-ghost btn-sm" id="p-front">${I.up} ${t('bringFront')}</button>
        <button class="btn btn-ghost btn-sm" id="p-back">${I.down} ${t('sendBack')}</button>
      </div>
      <div class="cv-row">
        <button class="btn btn-sm" id="p-dup">${I.plus} ${t('duplicate')}</button>
        <button class="btn btn-danger btn-sm" id="p-del">${I.trash} ${t('delete')}</button>
      </div>`;
    const locked = node.lockRatio !== false;
    $('#p-w').addEventListener('change', () => {
      const w = Math.max(40, Number($('#p-w').value) || node.w);
      snapshotDraw();
      if (locked) node.h = Math.max(40, Math.round((w * node.h) / node.w));
      node.w = w;
      renderDrawCanvas();
      renderDrawProps();
    });
    $('#p-h').addEventListener('change', () => {
      const h = Math.max(40, Number($('#p-h').value) || node.h);
      snapshotDraw();
      if (locked) node.w = Math.max(40, Math.round((h * node.w) / node.h));
      node.h = h;
      renderDrawCanvas();
      renderDrawProps();
    });
    $('#p-lock').addEventListener('click', () => { node.lockRatio = !locked; renderDrawProps(); });
    $('#p-natural').addEventListener('click', () => resetImageToNatural(node));
    $('#p-radius').addEventListener('change', () => { snapshotDraw(); node.radius = Math.max(0, Number($('#p-radius').value) || 0); renderDrawCanvas(); });
    $('#p-replace').addEventListener('click', () => pickImage((f) => addImageFromFile(f, node)));
    $('#p-dup').addEventListener('click', duplicateSelected);
    $('#p-del').addEventListener('click', deleteDrawSelection);
    $('#p-front').addEventListener('click', bringSelectionToFront);
    $('#p-back').addEventListener('click', sendSelectionToBack);
    return;
  }
  const swatches = ['#ffffff', '#f8fafc', '#fef3c7', '#dbeafe', '#dcfce7', '#fee2e2', '#ede9fe', '#f59e0b', '#2563eb', '#dc2626', '#16a34a', '#7c3aed', '#0891b2', '#0f172a'];
  const sev = node.counts || { critical: 0, high: 0, medium: 0, low: 0 };
  body.innerHTML = `
    <div class="cv-field"><label>${t('propText')}</label><textarea id="p-text" rows="3">${esc(node.text || '')}</textarea></div>
    <div class="cv-field"><label>${t('propFill')}</label>
      <div class="cv-swatches">${swatches.map((c) => `<button class="cv-swatch${node.fill === c ? ' active' : ''}" data-fill="${c}" style="--sc:${c}"></button>`).join('')}</div>
    </div>
    <div class="cv-field"><label>${t('propAccent')}</label>
      <div class="cv-swatches">${['#d97706', '#f59e0b', '#2563eb', '#0891b2', '#16a34a', '#dc2626', '#7c3aed', '#64748b'].map((c) => `<button class="cv-swatch${node.color === c ? ' active' : ''}" data-accent="${c}" style="--sc:${c}"></button>`).join('')}</div>
    </div>
    <div class="cv-row">
      <div class="cv-field"><label>${t('propFont')}</label><input id="p-font" type="number" min="8" max="48" value="${node.fontSize || 13}" /></div>
      <div class="cv-field"><label>${t('propRadius')}</label><input id="p-radius" type="number" min="0" max="60" value="${node.radius || 0}" /></div>
    </div>
    <div class="cv-row">
      <div class="cv-field"><label>${t('propW')}</label><input id="p-w" type="number" min="40" value="${node.w}" /></div>
      <div class="cv-field"><label>${t('propH')}</label><input id="p-h" type="number" min="30" value="${node.h}" /></div>
    </div>
    ${node.kind !== 'shape' ? `<div class="cv-field"><label>${t('propFindings')}</label><div>${sevDotsHtml(sev)} <span class="muted small">C${sev.critical} H${sev.high} M${sev.medium} L${sev.low}</span></div></div>` : ''}
    <div class="cv-row">
      <button class="btn btn-ghost btn-sm" id="p-front">${I.up} ${t('bringFront')}</button>
      <button class="btn btn-ghost btn-sm" id="p-back">${I.down} ${t('sendBack')}</button>
    </div>
    <div class="cv-row">
      <button class="btn btn-sm" id="p-dup">${I.plus} ${t('duplicate')}</button>
      <button class="btn btn-danger btn-sm" id="p-del">${I.trash} ${t('delete')}</button>
    </div>`;

  $('#p-text').addEventListener('focus', snapshotDraw);
  $('#p-text').addEventListener('input', (e) => {
    node.text = e.target.value;
    node.baseW = null;
    const tEl = document.querySelector(`.cv-node[data-node="${cssEscape(node.id)}"] .cv-title, .cv-node[data-node="${cssEscape(node.id)}"] .cv-text`);
    if (tEl) tEl.textContent = node.text;
  });
  $$('#cv-props-body [data-fill]').forEach((b) => b.addEventListener('click', () => { snapshotDraw(); node.fill = b.dataset.fill; renderDrawCanvas(); renderDrawProps(); }));
  $$('#cv-props-body [data-accent]').forEach((b) => b.addEventListener('click', () => { snapshotDraw(); node.color = b.dataset.accent; renderDrawCanvas(); renderDrawProps(); }));
  const num = (id, key, min) => $(id).addEventListener('change', () => { snapshotDraw(); node[key] = Math.max(min, Number($(id).value) || node[key]); renderDrawCanvas(); });
  num('#p-font', 'fontSize', 8);
  num('#p-radius', 'radius', 0);
  $('#p-w').addEventListener('change', () => { snapshotDraw(); node.autoSize = false; node.w = Math.max(40, Number($('#p-w').value) || node.w); renderDrawCanvas(); });
  $('#p-h').addEventListener('change', () => { snapshotDraw(); node.autoSize = false; node.h = Math.max(30, Number($('#p-h').value) || node.h); renderDrawCanvas(); });
  $('#p-dup').addEventListener('click', duplicateSelected);
  $('#p-del').addEventListener('click', deleteDrawSelection);
  $('#p-front').addEventListener('click', bringSelectionToFront);
  $('#p-back').addEventListener('click', sendSelectionToBack);
}

function cssEscape(value) {
  return window.CSS && CSS.escape ? CSS.escape(value) : String(value).replace(/"/g, '\\"');
}

function startInlineEdit(el) {
  if (el.querySelector('.cv-inline')) return;
  const node = drawState.nodes.find((n) => n.id === el.dataset.node);
  if (!node) return;
  const target = el.querySelector('.cv-title') || el.querySelector('.cv-text');
  if (!target) return;
  const multi = target.classList.contains('cv-text');
  const input = document.createElement(multi ? 'textarea' : 'input');
  input.className = 'cv-inline';
  input.value = node.text || '';
  input.style.fontSize = `${node.fontSize || 15}px`;
  if (multi) input.rows = Math.min(8, Math.max(2, String(node.text || '').split('\n').length));
  target.replaceWith(input);
  input.focus();
  input.select();
  let done = false;
  const commit = () => { if (done) return; done = true; snapshotDraw(); node.text = input.value; node.baseW = null; renderDrawCanvas(); renderDrawProps(); };
  input.addEventListener('pointerdown', (e) => e.stopPropagation());
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { done = true; renderDrawCanvas(); }
    else if (multi && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); input.blur(); }
    else if (!multi && e.key === 'Enter') { e.preventDefault(); input.blur(); }
  });
}

/* ---------- canvas interactions ---------- */

function screenToWorld(clientX, clientY) {
  const r = $('#cv-canvas').getBoundingClientRect();
  return { x: (clientX - r.left - drawState.panX) / drawState.zoom, y: (clientY - r.top - drawState.panY) / drawState.zoom };
}

function onDrawPointerDown(e) {
  if (e.button !== 0 && e.button !== 1) return;
  if (e.button === 1 || (e.ctrlKey && e.shiftKey)) { startPan(e); return; }
  const toolBtn = e.target.closest('.cv-tools button');
  if (toolBtn) {
    const act = toolBtn.dataset.act;
    if (act === 'dup') duplicateSelected();
    else if (act === 'del') deleteDrawSelection();
    else if (act === 'front') bringSelectionToFront();
    else if (act === 'back') sendSelectionToBack();
    return;
  }
  const handle = e.target.closest('.cv-handle');
  const nodeEl = e.target.closest('.cv-node');
  if (nodeEl) {
    const id = nodeEl.dataset.node;
    if (drawState.tool === 'connect') { handleConnectClick(id); return; }
    const now = Date.now();
    if (drawState.lastClick && drawState.lastClick.id === id && now - drawState.lastClick.t < 400) {
      drawState.lastClick = null;
      const node = drawState.nodes.find((n) => n.id === id);
      if (node && node.kind === 'image') { pickImage((f) => addImageFromFile(f, node)); return; }
      const el = document.querySelector(`.cv-node[data-node="${cssEscape(id)}"]`);
      if (el) startInlineEdit(el);
      return;
    }
    drawState.lastClick = { id, t: now };
    const additive = e.ctrlKey || e.metaKey || e.shiftKey;
    if (additive) { toggleDrawSelection(id); return; }
    if (!drawState.selection.has(id)) setDrawSelection(id);
    else { drawState.selected = id; refreshSelectionDom(); renderDrawProps(); }
    if (handle) startResize(e, id, handle.dataset.corner);
    else startMove(e, id);
    return;
  }
  if (drawState.tool === 'connect') return;
  if (drawState.tool === 'select') { startMarquee(e); return; }
  startPan(e);
}

function handleConnectClick(id) {
  if (!drawState.connectFrom) { drawState.connectFrom = id; renderDrawCanvas(); return; }
  if (drawState.connectFrom === id) { drawState.connectFrom = null; renderDrawCanvas(); return; }
  if (!drawState.edges.some((ed) => ed.from === drawState.connectFrom && ed.to === id)) {
    snapshotDraw();
    drawState.edges.push({ id: drawId('e'), from: drawState.connectFrom, to: id });
  }
  drawState.connectFrom = null;
  renderDrawCanvas();
}

function duplicateSelected() {
  const sel = drawState.nodes.filter((n) => drawState.selection.has(n.id));
  if (!sel.length) return;
  snapshotDraw();
  const idMap = new Map();
  sel.forEach((n) => {
    const copy = JSON.parse(JSON.stringify(n));
    copy.id = drawId('n');
    copy.x += 24;
    copy.y += 24;
    copy.z = drawState.zTop++;
    idMap.set(n.id, copy.id);
    drawState.nodes.push(copy);
  });
  drawState.edges.filter((e) => idMap.has(e.from) && idMap.has(e.to)).forEach((e) => {
    drawState.edges.push({ id: drawId('e'), from: idMap.get(e.from), to: idMap.get(e.to) });
  });
  drawState.selection = new Set([...idMap.values()]);
  drawState.selected = [...drawState.selection][drawState.selection.length - 1];
  renderDrawCanvas();
  renderDrawProps();
}

function bringSelectionToFront() {
  if (!drawState.selection.size) return;
  snapshotDraw();
  drawState.selection.forEach((id) => { const n = drawState.nodes.find((x) => x.id === id); if (n) n.z = drawState.zTop++; });
  renderDrawCanvas();
}

function sendSelectionToBack() {
  if (!drawState.selection.size) return;
  snapshotDraw();
  drawState.selection.forEach((id) => { const n = drawState.nodes.find((x) => x.id === id); if (n) n.z = drawState.zBottom--; });
  renderDrawCanvas();
}

function startMove(e, id) {
  const ids = drawState.selection.has(id) ? [...drawState.selection] : [id];
  const start = screenToWorld(e.clientX, e.clientY);
  const originals = new Map();
  ids.forEach((i) => { const n = drawState.nodes.find((x) => x.id === i); if (n) originals.set(i, { x: n.x, y: n.y }); });
  let moved = false;
  const move = (ev) => {
    if (!moved) { snapshotDraw(); moved = true; }
    const p = screenToWorld(ev.clientX, ev.clientY);
    const dx = p.x - start.x;
    const dy = p.y - start.y;
    ids.forEach((i) => {
      const n = drawState.nodes.find((x) => x.id === i);
      const o = originals.get(i);
      if (n && o) { n.x = Math.round(o.x + dx); n.y = Math.round(o.y + dy); }
    });
    renderDrawCanvas();
  };
  endDrag(move);
}

function startResize(e, id, corner) {
  const node = drawState.nodes.find((n) => n.id === id);
  if (!node) return;
  const start = screenToWorld(e.clientX, e.clientY);
  const o = { x: node.x, y: node.y, w: node.w, h: node.h };
  let moved = false;
  const move = (ev) => {
    if (!moved) { snapshotDraw(); moved = true; node.autoSize = false; }
    const p = screenToWorld(ev.clientX, ev.clientY);
    const dx = p.x - start.x;
    const dy = p.y - start.y;
    let { x, y, w, h } = o;
    const keepRatio = node.kind === 'image' && node.lockRatio !== false && !ev.altKey;
    if (keepRatio) {
      // Images keep their proportions: follow the larger drag axis, derive the other from the ratio.
      const r = o.w / o.h;
      const sx = corner.includes('e') ? dx : -dx;
      const sy = (corner.includes('s') ? dy : -dy) * r;
      w = Math.max(60, o.w + (Math.abs(sx) >= Math.abs(sy) ? sx : sy));
      h = w / r;
      if (corner.includes('w')) x = o.x + (o.w - w);
      if (corner.includes('n')) y = o.y + (o.h - h);
    } else {
      if (corner.includes('e')) w = Math.max(60, o.w + dx);
      if (corner.includes('s')) h = Math.max(40, o.h + dy);
      if (corner.includes('w')) { w = Math.max(60, o.w - dx); x = o.x + (o.w - w); }
      if (corner.includes('n')) { h = Math.max(40, o.h - dy); y = o.y + (o.h - h); }
    }
    node.x = Math.round(x); node.y = Math.round(y); node.w = Math.round(w); node.h = Math.round(h);
    renderDrawCanvas();
  };
  endDrag(move, () => renderDrawProps());
}

function startPan(e) {
  const start = { x: e.clientX, y: e.clientY, px: drawState.panX, py: drawState.panY };
  endDrag((ev) => {
    drawState.panX = start.px + (ev.clientX - start.x);
    drawState.panY = start.py + (ev.clientY - start.y);
    applyDrawTransform();
  });
}

function startMarquee(e) {
  const canvas = $('#cv-canvas');
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX;
  const sy = e.clientY;
  const box = document.createElement('div');
  box.className = 'cv-marquee';
  canvas.appendChild(box);
  let lastX = sx;
  let lastY = sy;
  const move = (ev) => {
    lastX = ev.clientX;
    lastY = ev.clientY;
    box.style.left = `${Math.min(sx, lastX) - rect.left}px`;
    box.style.top = `${Math.min(sy, lastY) - rect.top}px`;
    box.style.width = `${Math.abs(lastX - sx)}px`;
    box.style.height = `${Math.abs(lastY - sy)}px`;
  };
  endDrag(move, () => {
    box.remove();
    const mx1 = Math.min(sx, lastX);
    const my1 = Math.min(sy, lastY);
    const mx2 = Math.max(sx, lastX);
    const my2 = Math.max(sy, lastY);
    const picked = new Set();
    drawState.nodes.forEach((n) => {
      const x = rect.left + n.x * drawState.zoom + drawState.panX;
      const y = rect.top + n.y * drawState.zoom + drawState.panY;
      const w = n.w * drawState.zoom;
      const h = n.h * drawState.zoom;
      if (x < mx2 && x + w > mx1 && y < my2 && y + h > my1) picked.add(n.id);
    });
    drawState.selection = picked;
    drawState.selected = picked.size ? [...picked][picked.size - 1] : null;
    refreshSelectionDom();
    renderDrawProps();
  });
}

function endDrag(move, onUp) {
  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (onUp) onUp(); };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

function zoomDraw(factor) {
  drawState.zoom = Math.min(3, Math.max(0.15, drawState.zoom * factor));
  applyDrawTransform();
}

function fitDrawView() {
  const canvas = $('#cv-canvas');
  if (!canvas || !drawState.nodes.length) { drawState.zoom = 1; drawState.panX = 0; drawState.panY = 0; applyDrawTransform(); return; }
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  drawState.nodes.forEach((n) => { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h); });
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  const zoom = Math.min(2, Math.max(0.15, Math.min((cw - 80) / Math.max(1, maxX - minX), (ch - 80) / Math.max(1, maxY - minY))));
  drawState.zoom = zoom;
  drawState.panX = 40 - minX * zoom;
  drawState.panY = 40 - minY * zoom;
  applyDrawTransform();
}

function applyDrawTransform() {
  const world = $('#cv-world');
  if (!world) return;
  world.style.transform = `translate(${drawState.panX}px, ${drawState.panY}px) scale(${drawState.zoom})`;
  const label = $('#cv-zoom-level');
  if (label) label.textContent = `${Math.round(drawState.zoom * 100)}%`;
}

function renderDrawCanvas() {
  const nodesBox = $('#cv-nodes');
  const svg = $('#cv-edges');
  if (!nodesBox || !svg) return;
  const ordered = [...drawState.nodes].sort((a, b) => (a.z || 0) - (b.z || 0));
  nodesBox.innerHTML = ordered.map(nodeHtml).join('');
  ordered.forEach((n) => {
    if (n.kind === 'image') return;
    const el = nodesBox.querySelector(`.cv-node[data-node="${cssEscape(n.id)}"]`);
    if (!el || !el.offsetWidth) return;
    const inner = el.querySelector('.cv-inner');
    if (inner && inner.offsetWidth && !n.baseW) { n.baseW = inner.offsetWidth; n.baseH = inner.offsetHeight; }
    if (n.autoSize === false) return;
    n.w = el.offsetWidth; n.h = el.offsetHeight;
  });
  const byId = new Map(drawState.nodes.map((n) => [n.id, n]));
  const defs = `<defs><marker id="cv-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#334155" /></marker></defs>`;
  svg.innerHTML = defs + drawState.edges.map((edge) => {
    const a = byId.get(edge.from);
    const b = byId.get(edge.to);
    if (!a || !b) return '';
    return `<path class="cv-edge" data-edge="${esc(edge.id)}" d="M${a.x + a.w / 2} ${a.y + a.h / 2} L${b.x + b.w / 2} ${b.y + b.h / 2}" />`;
  }).join('');
  applyDrawTransform();
}

function cardInnerStyle(n) {
  if (n.autoSize === false && n.baseW && n.baseH && n.w && n.h) {
    const sw = (n.w - 28) / n.baseW;
    const sh = (n.h - 24) / n.baseH;
    if (Math.abs(sw - 1) > 0.001 || Math.abs(sh - 1) > 0.001) return `transform:scale(${sw.toFixed(3)},${sh.toFixed(3)});transform-origin:top left;`;
  }
  return '';
}

/* Auto-fit font size so a fixed text object fills its box (26 = .cv-text vertical padding).
   Measured in board units, so it stays correct at any canvas zoom. */
let cvMeasureEl = null;
function cvMeasurer() {
  if (!cvMeasureEl) {
    cvMeasureEl = document.createElement('div');
    cvMeasureEl.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3;padding:0;margin:0;top:0;left:0;';
    document.body.appendChild(cvMeasureEl);
  }
  return cvMeasureEl;
}

function fitTextFont(n) {
  if (n.kind !== 'shape' || n.type !== 'text' || n.autoSize !== false || !n.w || !n.h) return null;
  const cw = n.w - 36;
  const ch = n.h - 26;
  if (cw <= 8 || ch <= 8) return null;
  const m = cvMeasurer();
  m.style.width = `${cw}px`;
  m.textContent = n.text || '';
  m.style.fontSize = '8px';
  if (m.scrollHeight > ch || m.scrollWidth > cw + 2) return 8;
  let lo = 8;
  let hi = 160;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    m.style.fontSize = `${mid}px`;
    if (m.scrollHeight <= ch && m.scrollWidth <= cw + 2) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function nodeHtml(n) {
  const single = drawState.selection.size === 1;
  const sel = drawState.selection.has(n.id);
  const showHandles = sel && single;
  const from = drawState.connectFrom === n.id ? ' connect-from' : '';
  const handles = showHandles ? DRAW_CORNERS.map((c) => `<span class="cv-handle c-${c}" data-corner="${c}"></span>`).join('') : '';
  const tools = showHandles ? `<div class="cv-tools"><button data-act="front" title="${t('bringFront')}">${I.up}</button><button data-act="back" title="${t('sendBack')}">${I.down}</button><button data-act="dup" title="${t('duplicate')}">${I.plus}</button><button data-act="del" title="${t('delete')}">${I.trash}</button></div>` : '';
  const base = `left:${n.x}px;top:${n.y}px;` + ((n.kind === 'image' || n.autoSize === false) ? `width:${n.w}px;height:${n.h}px;` : '');
  if (n.kind === 'image') {
    return `<div class="cv-node cv-image${sel ? ' selected' : ''}${from}" data-node="${esc(n.id)}" style="${base}border-radius:${n.radius || 12}px">
      <img src="${esc(n.src || '')}" alt="" draggable="false" style="border-radius:${n.radius || 12}px" />
      ${handles}${tools}
    </div>`;
  }
  if (n.kind === 'shape') {
    const bg = n.type === 'text' ? 'transparent' : (n.fill || '#fff');
    const fs = fitTextFont(n);
    const tStyle = fs ? `font-size:${fs}px;max-width:none;` : `font-size:${n.fontSize || 15}px`;
    return `<div class="cv-node cv-shape type-${esc(n.type)}${sel ? ' selected' : ''}${from}" data-node="${esc(n.id)}" style="${base}">
      <span class="cv-fill" style="background:${esc(bg)};border-color:${esc(n.color)};border-radius:${n.radius || 0}px"></span>
      <span class="cv-text" style="${tStyle}">${esc(n.text || '')}</span>
      ${handles}${tools}
    </div>`;
  }
  const meta = DRAW_KIND[n.kind] || DRAW_KIND.asset;
  const icon = meta.icon && I[meta.icon] ? I[meta.icon] : '';
return `<div class="cv-node cv-card kind-${esc(n.kind)}${sel ? ' selected' : ''}${from}" data-node="${esc(n.id)}" style="${base}background:${esc(n.fill || '#fff')};border-color:${esc(n.color)};border-radius:${n.radius || 10}px">
    <span class="cv-accent" style="background:${esc(n.color)}"></span>
    <span class="cv-inner" style="${cardInnerStyle(n)}">
      <span class="cv-ico" style="color:${esc(n.color)}">${icon}</span>
      <span class="cv-titles">
        <span class="cv-title" style="font-size:${n.fontSize || 13}px">${esc(n.text || '')}</span>
        <span class="cv-sev">${sevDotsHtml(n.counts || {})}</span>
      </span>
    </span>
    ${handles}${tools}
  </div>`;
}

function deleteDrawSelection() {
  const ids = new Set(drawState.selection);
  if (ids.size) {
    snapshotDraw();
    drawState.nodes = drawState.nodes.filter((n) => !ids.has(n.id));
    drawState.edges = drawState.edges.filter((e) => !ids.has(e.from) && !ids.has(e.to));
    drawState.selection = new Set();
    drawState.selected = null;
    renderDrawCanvas();
    renderDrawProps();
  } else if (drawState.connectFrom) {
    drawState.connectFrom = null;
    renderDrawCanvas();
  }
}

/* ---------- Presentation tooling: alignment, nudging, PNG export ---------- */

function selectedNodes() {
  return drawState.nodes.filter((n) => drawState.selection.has(n.id));
}

function distributeNodes(sel, horizontal) {
  if (sel.length < 3) return;
  const key = horizontal ? 'x' : 'y';
  const size = horizontal ? 'w' : 'h';
  const items = [...sel].sort((a, b) => a[key] - b[key]);
  const first = items[0][key];
  const end = Math.max(...items.map((n) => n[key] + n[size]));
  const total = items.reduce((sum, n) => sum + n[size], 0);
  const gap = (end - first - total) / (items.length - 1);
  let cursor = first;
  items.forEach((n) => { n[key] = Math.round(cursor); cursor += n[size] + gap; });
}

function alignSelection(mode) {
  const sel = selectedNodes();
  if (sel.length < 2) return;
  snapshotDraw();
  const minX = Math.min(...sel.map((n) => n.x));
  const maxX = Math.max(...sel.map((n) => n.x + n.w));
  const minY = Math.min(...sel.map((n) => n.y));
  const maxY = Math.max(...sel.map((n) => n.y + n.h));
  if (mode === 'left') sel.forEach((n) => { n.x = minX; });
  else if (mode === 'right') sel.forEach((n) => { n.x = maxX - n.w; });
  else if (mode === 'hcenter') sel.forEach((n) => { n.x = Math.round((minX + maxX) / 2 - n.w / 2); });
  else if (mode === 'top') sel.forEach((n) => { n.y = minY; });
  else if (mode === 'bottom') sel.forEach((n) => { n.y = maxY - n.h; });
  else if (mode === 'vcenter') sel.forEach((n) => { n.y = Math.round((minY + maxY) / 2 - n.h / 2); });
  else if (mode === 'distH') distributeNodes(sel, true);
  else if (mode === 'distV') distributeNodes(sel, false);
  renderDrawCanvas();
  renderDrawProps();
}

function nudgeSelection(dx, dy) {
  const sel = selectedNodes();
  if (!sel.length) return;
  snapshotDraw();
  sel.forEach((n) => { n.x += dx; n.y += dy; });
  renderDrawCanvas();
}

function updateAlignBar() {
  const bar = $('#cv-align');
  if (bar) bar.hidden = drawState.selection.size < 2;
  const enoughForDistribute = drawState.selection.size >= 3;
  $$('#view [data-align^="dist"]').forEach((b) => { b.disabled = !enoughForDistribute; });
}

function alignIconButton(mode, label, path) {
  return `<button class="cv-btn" data-align="${mode}" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></button>`;
}

function alignBarHtml() {
  return `<div class="cv-align" id="cv-align"${drawState.selection.size < 2 ? ' hidden' : ''}>
    ${alignIconButton('left', t('alignLeft'), '<path d="M4 3v18M8 7h12M8 12h8M8 17h10"/>')}
    ${alignIconButton('hcenter', t('alignHCenter'), '<path d="M12 3v18M6 7h12M8 12h8M7 17h10"/>')}
    ${alignIconButton('right', t('alignRight'), '<path d="M20 3v18M4 7h12M8 12h8M6 17h10"/>')}
    <span class="cv-sep"></span>
    ${alignIconButton('top', t('alignTop'), '<path d="M3 4h18M7 8v12M12 8v8M17 8v10"/>')}
    ${alignIconButton('vcenter', t('alignVCenter'), '<path d="M3 12h18M7 6v12M12 8v8M17 7v10"/>')}
    ${alignIconButton('bottom', t('alignBottom'), '<path d="M3 20h18M7 4v12M12 8v8M17 6v10"/>')}
    <span class="cv-sep"></span>
    ${alignIconButton('distH', t('distH'), '<path d="M4 4v16M20 4v16M10 8h4v8h-4z"/>')}
    ${alignIconButton('distV', t('distV'), '<path d="M4 4h16M4 20h16M8 10v4h8v-4z"/>')}
  </div>`;
}

/* Collect the app stylesheet so the exported image matches the on-screen board. */
function collectPageCss() {
  let css = '';
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) css += `${rule.cssText.replace(/:root/g, '.export-root')}\n`;
    } catch {
      /* cross-origin sheet: skip */
    }
  }
  return css.replace(/\]\]>/g, ']]]]><![CDATA[>');
}

async function buildDiagramPng() {
  const nodes = drawState.nodes;
  if (!nodes.length) return null;
  const pad = 48;
  const minX = Math.min(...nodes.map((n) => n.x));
  const minY = Math.min(...nodes.map((n) => n.y));
  const maxX = Math.max(...nodes.map((n) => n.x + n.w));
  const maxY = Math.max(...nodes.map((n) => n.y + n.h));
  const width = Math.ceil(maxX - minX + pad * 2);
  const height = Math.ceil(maxY - minY + pad * 2);

  const serializer = new XMLSerializer();
  const nodesClone = $('#cv-nodes').cloneNode(true);
  nodesClone.querySelectorAll('.cv-handle, .cv-tools').forEach((el) => el.remove());
  nodesClone.querySelectorAll('.selected, .connect-from').forEach((el) => el.classList.remove('selected', 'connect-from'));
  const edgesClone = $('#cv-edges').cloneNode(true);
  const offsetX = pad - minX;
  const offsetY = pad - minY;

  const body = `<div xmlns="http://www.w3.org/1999/xhtml" class="export-root" style="position:relative;width:${width}px;height:${height}px;background:#ffffff;overflow:hidden;">
    <style><![CDATA[${collectPageCss()}]]></style>
    <div style="position:absolute;left:${offsetX}px;top:${offsetY}px;width:0;height:0;">
      ${serializer.serializeToString(edgesClone)}
      ${serializer.serializeToString(nodesClone)}
    </div>
  </div>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><foreignObject width="${width}" height="${height}">${body}</foreignObject></svg>`;

  const scale = 2;
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('render failed'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/png');
}

async function exportDiagramPng() {
  if (!drawState.nodes.length) { toast(t('exportEmpty'), true); return; }
  try {
    const dataUrl = await buildDiagramPng();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${(drawState.name || 'diagram').replace(/[\\/:*?"<>|]+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(t('exportDone'));
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

function drawSnapshotPayload() {
  return JSON.stringify({ nodes: drawState.nodes, edges: drawState.edges, seq: drawState.seq });
}

function snapshotDraw() {
  drawState.history.push(drawSnapshotPayload());
  if (drawState.history.length > 60) drawState.history.shift();
  drawState.future.length = 0;
}

function restoreDrawPayload(json) {
  const data = JSON.parse(json);
  drawState.nodes = data.nodes || [];
  drawState.edges = data.edges || [];
  drawState.seq = data.seq || drawState.seq;
  drawState.selected = null;
  drawState.connectFrom = null;
  renderDrawCanvas();
  renderDrawProps();
}

function drawUndo() {
  if (!drawState.history.length) return;
  drawState.future.push(drawSnapshotPayload());
  restoreDrawPayload(drawState.history.pop());
}

function drawRedo() {
  if (!drawState.future.length) return;
  drawState.history.push(drawSnapshotPayload());
  restoreDrawPayload(drawState.future.pop());
}

async function loadDrawList() {
  const sel = $('#draw-open');
  if (!sel) return;
  try {
    const list = await api('/api/diagrams');
    sel.innerHTML = `<option value="">${t('openDiagram')}…</option>`
      + list.map((d) => `<option value="${d.id}" ${d.id === drawState.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
  } catch { /* keep */ }
}

async function loadDiagram(id) {
  try {
    const d = await api(`/api/diagrams/${id}`);
    drawState.id = d.id;
    drawState.name = d.name;
    drawState.published = Boolean(d.published);
    drawState.publicId = d.publicId || null;
    const data = d.data || {};
    drawState.nodes = data.nodes || [];
    drawState.edges = data.edges || [];
    drawState.history = [];
    drawState.future = [];
    drawState.selected = null;
    drawState.zTop = 1 + drawState.nodes.reduce((m, n) => Math.max(m, n.z || 0), 0);
    drawState.zBottom = 0;
    const nameInput = $('#draw-name');
    if (nameInput) nameInput.value = d.name;
    $('#draw-delete').disabled = false;
    renderDrawCanvas();
    renderDrawProps();
    toast(t('diagramLoaded'));
  } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
}

async function saveDiagram() {
  const body = { name: drawState.name || t('untitled'), data: { nodes: drawState.nodes, edges: drawState.edges } };
  try {
    const saved = drawState.id
      ? await api(`/api/diagrams/${drawState.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      : await api('/api/diagrams', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    drawState.id = saved.id;
    drawState.name = saved.name;
    drawState.published = Boolean(saved.published);
    drawState.publicId = saved.publicId || null;
    const nameInput = $('#draw-name');
    if (nameInput) nameInput.value = saved.name;
    $('#draw-delete').disabled = false;
    toast(t('diagramSaved'));
    loadDrawList();
  } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
}

function newDiagram() {
  drawState.id = null;
  drawState.name = '';
  drawState.published = false;
  drawState.publicId = null;
  drawState.nodes = [];
  drawState.edges = [];
  drawState.history = [];
  drawState.future = [];
  drawState.selected = null;
  drawState.seq = 1;
  drawState.zoom = 1;
  drawState.zTop = 1;
  drawState.zBottom = 0;
  drawState.panX = 0;
  drawState.panY = 0;
  const nameInput = $('#draw-name');
  if (nameInput) nameInput.value = '';
  const del = $('#draw-delete');
  if (del) del.disabled = true;
  renderDrawCanvas();
  renderDrawProps();
  toast(t('diagramNew'));
  loadDrawList();
}

async function deleteDiagram() {
  if (!drawState.id) return;
  if (!window.confirm(t('deleteDiagramConfirm'))) return;
  try {
    await api(`/api/diagrams/${drawState.id}`, { method: 'DELETE' });
    toast(t('deleted'));
    newDiagram();
  } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
}

async function openShareModal() {
  if (!drawState.id) {
    await saveDiagram();
    if (!drawState.id) { toast(t('saveFirst'), true); return; }
  }
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal modal-sm" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${I.linkIcon} ${t('share')}</h3><button class="modal-x" data-close type="button">&times;</button></div>
      <div class="modal-body" id="share-body"></div>
    </div>`;
  document.body.appendChild(overlay);
  const close = () => { document.removeEventListener('keydown', onKey); overlay.remove(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', (e) => { if (e.target === overlay || e.target.closest('[data-close]')) close(); });
  renderShareBody(overlay);
}

function renderShareBody(overlay) {
  const body = overlay.querySelector('#share-body');
  const url = drawState.publicId ? `${location.origin}/#share/${drawState.publicId}` : '';
  if (drawState.published) {
    body.innerHTML = `
      <p class="muted small">${t('publishedHint')}</p>
      <div class="share-url">
        <input readonly value="${esc(url)}" />
        <button class="btn btn-sm" id="share-copy">${t('copy')}</button>
      </div>
      <div class="share-actions">
        <a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${I.external} ${t('open')}</a>
        <button class="btn btn-danger btn-sm" id="share-off">${t('deactivate')}</button>
      </div>`;
    body.querySelector('#share-copy').addEventListener('click', () => {
      navigator.clipboard.writeText(url).then(() => toast(t('copied'))).catch(() => toast(t('copied')));
    });
    body.querySelector('#share-off').addEventListener('click', async () => {
      try {
        const r = await api(`/api/diagrams/${drawState.id}/unpublish`, { method: 'POST' });
        drawState.published = Boolean(r.published);
        toast(t('deactivated'));
        renderShareBody(overlay);
      } catch (e) { toast(`${t('fail')} ${e.message}`, true); }
    });
  } else {
    body.innerHTML = `
      <p class="muted small">${t('unpublishedHint')}</p>
      <button class="btn" id="share-on">${I.linkIcon} ${t('publish')}</button>`;
    body.querySelector('#share-on').addEventListener('click', async () => {
      try {
        const r = await api(`/api/diagrams/${drawState.id}/publish`, { method: 'POST' });
        drawState.published = Boolean(r.published);
        drawState.publicId = r.publicId;
        toast(t('published'));
        renderShareBody(overlay);
      } catch (e) { toast(`${t('fail')} ${e.message}`, true); }
    });
  }
}

/* ---------- public read-only view ---------- */

function viewerToken() {
  let token = localStorage.getItem('cvem-viewer');
  if (!token) {
    token = `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    localStorage.setItem('cvem-viewer', token);
  }
  return token;
}

async function renderShare(publicId) {
  const view = $('#view');
  view.classList.add('share-mode');
  view.innerHTML = `<div class="panel"><p class="muted">${t('loading')}</p></div>`;
  const shareKey = `cvem-share-${publicId}`;
  const savedPass = sessionStorage.getItem(shareKey) || '';
  try {
    const headers = { 'X-Viewer': viewerToken() };
    if (savedPass) headers['X-Share-Password'] = savedPass;
    const d = await api(`/api/diagrams/public/${encodeURIComponent(publicId)}`, { headers });
    const nodes = (d.data.nodes || []).map((n) => {
      const v = d.variables && d.variables[n.id];
      return v ? { ...n, text: v.name, counts: v.counts } : n;
    });
    const edges = d.data.edges || [];
    view.innerHTML = `
      <div class="share-view">
        <div class="share-bar">
          <div class="share-title">${I.network} ${esc(d.name)} <span class="live-badge">● ${t('live')}</span></div>
          <button class="btn btn-ghost btn-sm" id="share-exit">${I.back} ${t('back')}</button>
        </div>
        <div class="share-canvas" id="share-canvas">
          <div class="share-world" id="share-world">
            <svg class="cv-edges" id="share-edges"></svg>
            <div id="share-nodes"></div>
          </div>
        </div>
      </div>`;
    renderShareContent(nodes, edges);
    const exit = $('#share-exit');
    if (exit) exit.addEventListener('click', () => { window.location.hash = '#draw'; });
  } catch (error) {
    if (error.status === 401 && error.body && error.body.protected) {
      view.innerHTML = `
        <div class="panel share-error share-lock">
          <h3>${I.shield} ${t('shareLockedTitle')}</h3>
          <p class="muted small">${t('shareLockedHint')}</p>
          <div class="share-url">
            <input type="password" id="share-pass" placeholder="${t('sharePasswordPh')}" autocomplete="current-password" />
          </div>
          <p class="muted small share-pass-err" id="share-pass-err" hidden></p>
          <button class="btn btn-sm" id="share-unlock" type="button">${t('shareUnlock')}</button>
        </div>`;
      const input = $('#share-pass');
      const err = $('#share-pass-err');
      const unlockBtn = $('#share-unlock');
      const unlock = async () => {
        const value = input.value;
        if (!value) { input.focus(); return; }
        unlockBtn.disabled = true;
        try {
          await api(`/api/diagrams/public/${encodeURIComponent(publicId)}`, {
            headers: { 'X-Viewer': viewerToken(), 'X-Share-Password': value },
          });
          sessionStorage.setItem(shareKey, value);
          renderShare(publicId);
        } catch (e) {
          err.textContent = t('sharePasswordWrong');
          err.hidden = false;
          input.focus();
          input.select();
          unlockBtn.disabled = false;
        }
      };
      unlockBtn.addEventListener('click', unlock);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlock(); });
      input.focus();
      return;
    }
    view.classList.remove('share-mode');
    view.innerHTML = `<div class="panel share-error"><p>${t('shareUnavailable')}</p><p class="muted small">${esc(error.message)}</p></div>`;
  }
}

function renderShareContent(nodes, edges) {
  const nodesBox = $('#share-nodes');
  const svg = $('#share-edges');
  if (!nodesBox || !svg) return;
  const ordered = [...nodes].sort((a, b) => (a.z || 0) - (b.z || 0));
  nodesBox.innerHTML = ordered.map((n, i) => shareNodeHtml(n, i)).join('');
  ordered.forEach((n) => {
    if (n.kind === 'image') return;
    const el = nodesBox.querySelector(`.cv-node[data-node="${cssEscape(n.id)}"]`);
    if (!el || !el.offsetWidth) return;
    const inner = el.querySelector('.cv-inner');
    if (inner && inner.offsetWidth && !n.baseW) { n.baseW = inner.offsetWidth; n.baseH = inner.offsetHeight; }
    if (n.autoSize === false) return;
    n.w = el.offsetWidth; n.h = el.offsetHeight;
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const defs = `<defs><marker id="share-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#334155" /></marker></defs>`;
  svg.innerHTML = defs + edges.map((e, i) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return '';
    return `<path class="cv-edge share-edge" style="animation-delay:${i * 70}ms" d="M${a.x + a.w / 2} ${a.y + a.h / 2} L${b.x + b.w / 2} ${b.y + b.h / 2}" />`;
  }).join('');
  fitShareView(nodes);
}

function fitShareView(nodes) {
  const canvas = $('#share-canvas');
  const world = $('#share-world');
  if (!canvas || !world || !nodes.length) return;
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  nodes.forEach((n) => { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + n.w); maxY = Math.max(maxY, n.y + n.h); });
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  const zoom = Math.min(1.5, Math.max(0.15, Math.min((cw - 100) / Math.max(1, maxX - minX), (ch - 100) / Math.max(1, maxY - minY))));
  const px = (cw - (maxX - minX) * zoom) / 2 - minX * zoom;
  const py = (ch - (maxY - minY) * zoom) / 2 - minY * zoom;
  world.style.transform = `translate(${px}px, ${py}px) scale(${zoom})`;
}

function shareNodeHtml(n, i) {
  const size = (n.kind === 'image' || n.autoSize === false) ? `width:${n.w}px;height:${n.h}px;` : '';
  const base = `left:${n.x}px;top:${n.y}px;${size}animation-delay:${i * 45}ms`;
  if (n.kind === 'image') {
    return `<div class="cv-node cv-image share-node" data-node="${esc(n.id)}" style="${base}border-radius:${n.radius || 12}px"><img src="${esc(n.src || '')}" alt="" style="border-radius:${n.radius || 12}px" /></div>`;
  }
  if (n.kind === 'shape') {
    const fs = fitTextFont(n);
    const tStyle = fs ? `font-size:${fs}px;max-width:none;` : `font-size:${n.fontSize || 15}px`;
    return `<div class="cv-node cv-shape type-${esc(n.type)} share-node" data-node="${esc(n.id)}" style="${base}">
      <span class="cv-fill" style="background:${esc(n.fill || '#fff')};border-color:${esc(n.color)};border-radius:${n.radius || 0}px"></span>
      <span class="cv-text" style="${tStyle}">${esc(n.text || '')}</span>
    </div>`;
  }
  const meta = DRAW_KIND[n.kind] || DRAW_KIND.asset;
  const icon = meta.icon && I[meta.icon] ? I[meta.icon] : '';
  const crit = (n.counts && n.counts.critical) || 0;
  return `<div class="cv-node cv-card kind-${esc(n.kind)} share-node${crit ? ' has-crit' : ''}" data-node="${esc(n.id)}" style="${base}background:${esc(n.fill || '#fff')};border-color:${esc(n.color)};border-radius:${n.radius || 10}px">
    <span class="cv-accent" style="background:${esc(n.color)}"></span>
    <span class="cv-inner" style="${cardInnerStyle(n)}">
      <span class="cv-ico" style="color:${esc(n.color)}">${icon}</span>
      <span class="cv-titles">
        <span class="cv-title" style="font-size:${n.fontSize || 13}px">${esc(n.text || '')}</span>
        <span class="cv-sev">${sevDotsHtml(n.counts || {})}</span>
      </span>
    </span>
  </div>`;
}

async function renderDastCenter() {
  const view = $('#view');
  view.innerHTML = `<div class="page-head"><div><div class="dash-kicker">CVEM / DAST</div><h2 class="page-title">${t('uiTesting')}</h2><p class="page-sub">${t('scanCenterSub')}</p></div><a class="btn btn-ghost btn-sm" href="#exposure">${I.back} ${t('uiFindings')}</a></div><section class="panel smart-testing-panel" id="smart-testing"><div class="skeleton-line"></div><div class="skeleton-line"></div></section><div class="scan-verdict-cards" id="scan-verdict-cards">${kpiSkeletons(3)}</div><section class="panel scan-runs-panel"><div class="panel-head"><div><h3 class="panel-title">${t('smartResults')}</h3><p class="page-sub">${t('dastSub')}</p></div></div><div id="scan-runs-list">${skeleton(5)}</div></section>`;
  renderSmartTestingPanel();
  try {
    const [runs, assets] = await Promise.all([api('/api/dast/scans'), api('/api/assets')]);
    const assetNames = new Map(assets.map((asset) => [asset.id, asset.name]));
    const totals = runs.reduce((result, run) => {
      result.confirmed += run.counts?.confirmed || 0;
      result.falsePositive += run.counts?.not_affected || 0;
      result.review += (run.counts?.candidate || 0) + (run.counts?.version_match || 0) + (run.counts?.inconclusive || 0);
      return result;
    }, { confirmed: 0, falsePositive: 0, review: 0 });
    $('#scan-verdict-cards').innerHTML = [['confirmed', 'confirmedVulns', totals.confirmed, 'verdict-confirmed'], ['false', 'falsePositives', totals.falsePositive, 'verdict-not_affected'], ['review', 'needReview', totals.review, 'verdict-inconclusive']].map(([key, label, value, cls]) => `<div class="scan-verdict-card ${cls}"><span>${key === 'confirmed' ? I.shield : key === 'false' ? I.down : I.alert}</span><small>${t(label)}</small><strong>${fmtNum(value)}</strong></div>`).join('');
    $('#scan-runs-list').innerHTML = runs.length ? `<div class="scan-runs">${runs.map((run) => `<div class="scan-run-card"><div class="scan-run-top"><span class="dast-run-status status-${esc(run.status)}">${esc(dastStatusLabel(run.status))}</span><strong dir="auto">${esc(assetNames.get(run.assetId) || run.targetUrl)}</strong><span class="mono small" dir="ltr">${esc(fmtDateTime(run.createdAt))}</span></div><div class="scan-run-stats"><span>${t('confirmedVulns')}: <b>${fmtNum(run.counts?.confirmed || 0)}</b></span><span>${t('falsePositives')}: <b>${fmtNum(run.counts?.not_affected || 0)}</b></span><span>${t('needReview')}: <b>${fmtNum((run.counts?.candidate || 0) + (run.counts?.version_match || 0) + (run.counts?.inconclusive || 0))}</b></span><span>${t('dastCoverage')}: <b>${fmtNum(run.coverage?.visited?.length || 0)}</b></span><a class="btn btn-ghost btn-sm" href="#asset/${run.assetId}">${t('viewAsset')}</a><a class="btn btn-ghost btn-sm" href="#dast/${run.id}">${t('dastView')}</a></div></div>`).join('')}</div>` : `<div class="overview-empty">${I.shield}<p>${t('noScanRuns')}</p></div>`;
  } catch (error) { $('#scan-runs-list').innerHTML = `<div class="dast-notice">${I.alert} ${esc(error.message)}</div>`; }
}

/* ------------------------------ Router ------------------------------ */

const routes = {
  dashboard: renderDashboard,
  cves: renderCves,
  assets: renderAssets,
  sync: renderSync,
  topology: renderTopology,
  exposure: renderExposure,
  testing: renderDastCenter,
  sources: renderSources,
  reports: renderReports,
  integrations: renderIntegrations,
  settings: renderSettings,
  draw: renderDraw,
};

async function renderDastReport(runId) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" href="#assets">${I.back} ${t('backAssets')}</a><div class="panel"><div class="panel-head"><h2 class="page-title">${t('dastTitle')}</h2></div><div id="dast-report-body">${skeleton(6)}</div></div>`;
  try {
    const [run, engines] = await Promise.all([api(`/api/dast/scans/${encodeURIComponent(runId)}/report`), api(`/api/dast/scans/${encodeURIComponent(runId)}/engines`)]);
    const findings = run.findings || [];
    const engineRows = (engines || []).map((engine) => `<div class="engine-row"><span class="engine-key">${esc(engine.engineKey)}</span><span class="engine-status status-${esc(engine.status)}">${esc(engine.status)}</span><span>${fmtNum(engine.findingsCount)} findings</span><small>${esc(engine.reason || '')}</small></div>`).join('');
    $('#dast-report-body').innerHTML = `<div class="dast-report-summary"><span>${dastStatusLabel(run.status)}</span><span>${t('dastCoverage')}: ${fmtNum(run.coverage?.visited?.length || 0)}</span><span>${t('dastFindings')}: ${fmtNum(findings.length)}</span></div><div class="engine-matrix"><h3 class="panel-title">Engine execution</h3>${engineRows || `<p class="muted">No engine plan recorded.</p>`}</div><p class="page-sub">${esc((run.warnings || []).join(' '))}</p><div class="dast-report-list">${findings.length ? findings.map((finding) => `<article class="dast-finding verdict-${esc(finding.verdict)}"><div class="dast-finding-head"><strong>${esc(finding.title)}</strong><span class="verdict ${esc(finding.verdict)}">${esc(dastVerdictLabel(finding.verdict))}</span></div><p>${esc(finding.reason)}</p><small>${esc((finding.evidence || []).map((item) => item.observed).join(' · '))}</small></article>`).join('') : `<p class="muted">${t('dastNoFindings')}</p>`}</div>`;
  } catch (error) { $('#dast-report-body').innerHTML = `<div class="dast-notice">${I.alert} ${esc(error.message)}</div>`; }
}

function navigate() {
  if (document.body.classList.contains('nav-open')) setMobileNav(false);
  const hash = window.location.hash.replace(/^#\/?/, '') || 'dashboard';
  const [name, ...rest] = hash.split('/');
  const id = rest.join('/');
  const viewEl = $('#view');
  if (viewEl) viewEl.classList.remove('share-mode');
  document.body.classList.toggle('login-mode', name === 'login');
  if (name === 'share') { renderShare(id); return; }
  if (name === 'login') { renderLogin(); return; }
  if (!authToken()) {
    if (window.location.hash !== '#login') window.location.hash = '#login';
    else renderLogin();
    return;
  }
  paintUserChip();
  const activeTab = (
    (name === 'cves' && id === 'new') ? 'cves-new'
    : (name === 'assets' && (id === 'containers' || id.indexOf('containers/') === 0 || id.indexOf('services/') === 0 || id.indexOf('tasks/') === 0)) ? 'asset-containers'
    : name === 'asset' ? 'assets'
    : name === 'cve' ? 'cves'
    : name
  );
  $$('.nav-item').forEach((a) => {
    a.classList.toggle('active', a.dataset.tab === activeTab);
    if (a.dataset.tab === activeTab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const activeItem = $$('.nav-item').find((a) => a.dataset.tab === activeTab);
  $('#workspace-name').textContent = activeItem?.textContent.trim() || t('uiOverview');
  if (activeItem) {
    const group = activeItem.closest('details');
    if (group) group.open = true;
  }
  window.scrollTo(0, 0);

  if (name === 'present' || (name === 'topology' && id === 'present')) {
    topoPresent = true;
    return renderTopology();
  }
  topoPresent = false;

  if (name === 'cve' && id) return renderCveDetail(id);
  if (name === 'dast' && id) return renderDastReport(id);
  if (name === 'cves' && id === 'new') return renderCvesDaily();
  if (name === 'assets' && rest[0] === 'containers') {
    return rest[1] ? renderContainerDetail(Number(rest[1])) : renderAssetContainers();
  }
  if (name === 'assets' && rest[0] === 'services' && rest[1]) return renderServiceDetail(Number(rest[1]));
  if (name === 'assets' && rest[0] === 'tasks' && rest[1]) return renderTaskDetail(Number(rest[1]));
  if (name === 'asset' && id) return renderAssetDetail(id);
  if (name === 'draw' && id) {
    routes.draw();
    setTimeout(() => loadDiagram(Number(id)), 0);
    return;
  }
  (routes[name] || renderDashboard)();
}

window.addEventListener('hashchange', navigate);
window.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  $('#lang-toggle').addEventListener('click', () => setLang(LANG === 'ar' ? 'en' : 'ar'));
  applyStaticTexts();
  wireNavGroups();
  wireSidebar();
  navigate();
  wireTopbar();
  updateSyncChip();
  setInterval(updateSyncChip, 15000);
});

/* ------------------------------ Topbar ------------------------------ */

function wireTopbar() {
  $('#skip-link').addEventListener('click', (event) => { event.preventDefault(); $('#view').focus(); });
  $('#global-search').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const value = event.target.value.trim();
    cvesState.filters.search = value;
    cvesState.page = 1;
    if (window.location.hash.replace(/^#\/?/, '').split('/')[0] === 'cves') {
      renderCves();
    } else {
      window.location.hash = '#cves';
    }
  });
}

/* ------------------------------ Auth (sign in) ------------------------------ */

function roleLabel(role) {
  return role === 'admin' ? t('roleAdmin') : role === 'analyst' ? t('roleAnalyst') : t('roleViewer');
}

function paintUserChip() {
  const chip = $('#user-chip');
  if (!chip) return;
  const u = authUser();
  if (!u) { chip.innerHTML = ''; return; }
  const initial = esc((u.displayName || u.username || '?').trim().charAt(0).toUpperCase());
  chip.innerHTML = `
    <span class="user-avatar">${initial}</span>
    <span class="user-meta"><b>${esc(u.displayName || u.username)}</b><i>${esc(roleLabel(u.role))}${u.role === 'viewer' ? ` · ${esc(t('readOnly'))}` : ''}</i></span>
    <button class="icon-btn" id="chip-logout" type="button" title="${t('logout')}">${I.logoutIcon}</button>`;
  const out = $('#chip-logout');
  if (out) out.addEventListener('click', doLogout);
}

function doLogout() {
  clearAuth();
  window.location.hash = '#login';
}

function renderLogin() {
  if (authToken()) { window.location.hash = '#dashboard'; return; }
  document.body.classList.add('login-mode');
  $('#view').innerHTML = `
    <div class="login-wrap">
      <section class="login-story"><div class="login-brand"><img src="/logo.png" alt="Qi ISC"/><span>Qi ISC / CVEM</span></div><div><span class="dash-kicker">INFORMATION SECURITY / VA·PT</span><h1>${t('uiLoginHeading')}</h1><p>${t('uiLoginSub')}</p><div class="login-journey"><span>01 · ${t('uiStep1')}</span><span>02 · ${t('uiStep2')}</span><span>03 · ${t('uiStep3')}</span></div></div><small>Qi ISC · ${t('uiSecurity')}</small></section>
      <form class="login-card" id="login-form" autocomplete="off">
        <button class="btn btn-ghost btn-sm login-language" id="login-language" type="button">${LANG === 'ar' ? 'English' : 'العربية'}</button>
        <div class="login-logo">
          <img class="login-qi" src="/logo-mark.png" alt="Qi" />
        </div>
        <p class="login-welcome" id="login-welcome" hidden></p>
        <h2>${t('loginTitle')}</h2>
        <p class="muted small">${t('loginSub')}</p>
        <label class="lr-field"><span>${t('loginUser')}</span>
          <input id="login-user" required maxlength="32" autocomplete="username" dir="ltr" />
        </label>
        <label class="lr-field"><span>${t('loginPass')}</span>
          <input id="login-pass" required type="password" maxlength="128" autocomplete="current-password" dir="ltr" />
        </label>
        <p class="login-err" id="login-err" role="alert" hidden></p>
        <button class="btn btn-sm login-btn" type="submit" id="login-go">${t('loginBtn')}</button>
      </form>
    </div>`;
  $('#login-language').addEventListener('click', () => setLang(LANG === 'ar' ? 'en' : 'ar'));
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#login-go');
    const err = $('#login-err');
    const card = document.querySelector('.login-card');
    err.hidden = true;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      const data = await api('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: $('#login-user').value.trim(), password: $('#login-pass').value }),
      });
      try {
        localStorage.setItem('cvem-token', data.accessToken);
        localStorage.setItem('cvem-user', JSON.stringify(data.user));
      } catch { /* storage unavailable */ }
      btn.classList.add('login-ok');
      btn.innerHTML = `✓ ${t('loginWelcome')}`;
      if (card) card.classList.add('login-success');
      const wel = $('#login-welcome');
      if (wel) {
        wel.textContent = `${t('loginWelcome')}، ${data.user.displayName || data.user.username}!`;
        wel.hidden = false;
      }
      const mark = document.querySelector('.login-qi');
      if (mark) {
        mark.classList.remove('qi-spin-once', 'qi-zoom-ok');
        void mark.getBoundingClientRect().width;
        mark.classList.add('qi-zoom-ok');
      }
      setTimeout(() => { window.location.hash = '#dashboard'; }, 1800);
    } catch {
      err.textContent = t('loginErr');
      err.hidden = false;
      btn.disabled = false;
      btn.innerHTML = esc(t('loginBtn'));
      if (card) {
        card.classList.remove('login-error');
        void card.offsetWidth;
        card.classList.add('login-error');
        setTimeout(() => card.classList.remove('login-error'), 500);
      }
    }
  });
  const u = $('#login-user');
  if (u) u.focus();
}

async function updateSyncChip() {
  const chipText = $('#chip-text');
  const chipPulse = $('#chip-pulse');
  const footPulse = $('#foot-pulse');
  const footStatus = $('#foot-status');
  try {
    const status = await api('/api/sync/status');
    // Last-run detail now lives in the run ledger (status.lastRun), not in
    // sync_state, which only holds the sync point and the backfill cursor.
    const lastRun = status.lastRun || {};
    if (status.running) {
      if (chipPulse) chipPulse.className = 'pulse busy';
      if (chipText) chipText.textContent = t('syncing');
      if (footPulse) footPulse.className = 'pulse busy';
      if (footStatus) footStatus.textContent = t('syncRunning');
    } else {
      const last = lastRun.startedAt ? fmtDateTime(lastRun.startedAt) : t('never');
      const ok = lastRun.status === 'succeeded';
      if (chipPulse) chipPulse.className = ok ? 'pulse live' : 'pulse err';
      if (chipText) chipText.textContent = `${t('lastSync')} ${last}`;
      if (footPulse) footPulse.className = 'pulse live';
      if (footStatus) footStatus.textContent = t('uiConnection');
    }
  } catch {
    if (chipPulse) chipPulse.className = 'pulse err';
    if (chipText) chipText.textContent = t('serverDown');
    if (footStatus) footStatus.textContent = t('offline');
  }
}

/* ------------------------------ Dashboard ------------------------------ */

async function renderDashboard() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <div class="dash-kicker">QI ISC / VA·PT</div>
        <h2 class="page-title">${t('uiOverview')}</h2>
        <p class="page-sub">${t('uiDashSub')}</p>
      </div>
      <div class="dash-actions">
        <button class="btn" id="dash-add">${I.plus} ${t('addAsset')}</button>
      </div>
    </div>
    <div class="workflow-strip" aria-label="${t('uiNext')}">
      ${[['1', 'uiStep1', 'uiStep1Sub', '#assets'], ['2', 'uiStep2', 'uiStep2Sub', '#assets'], ['3', 'uiStep3', 'uiStep3Sub', '#exposure']].map(([n, title, sub, href]) => `<a href="${href}" class="workflow-step"><span class="step-number">${n}</span><span><strong>${t(title)}</strong><small>${t(sub)}</small></span>${I.chevron}</a>`).join('')}
    </div>
    <div class="overview-kpis" id="overview-kpis">${kpiSkeletons(4)}</div>
    <div class="overview-grid">
      <section class="panel priority-panel">
        <div class="panel-head"><div><h3 class="panel-title">${t('uiRiskTitle')}</h3><p class="page-sub">${t('uiRiskSub')}</p></div><a class="dash-link" href="#assets">${t('dashViewAll')} ${I.chevron}</a></div>
        <div id="overview-assets">${skeleton(5)}</div>
      </section>
      <section class="panel"><div class="panel-head"><h3 class="panel-title">${t('uiSeverity')}</h3></div><div id="overview-severity">${skeleton(4)}</div><a class="btn btn-ghost overview-panel-link" href="#exposure">${t('uiStep3')} ${I.chevron}</a></section>
      <section class="panel"><div class="panel-head"><h3 class="panel-title">${t('dashTopRisk')}</h3><a class="dash-link" href="#exposure">${t('dashViewAll')}</a></div><div id="overview-top">${skeleton(3)}</div></section>
      <section class="panel intelligence-panel"><div class="panel-head"><h3 class="panel-title">${I.database} ${t('uiDatabase')}</h3></div><p class="page-sub">${t('uiDatabaseSub')}</p><div id="overview-intel">${skeleton(2)}</div><a class="dash-link" href="#cves">${t('cvesTitle')} ${I.chevron}</a></section>
    </div>`;
  $('#dash-add').addEventListener('click', () => openAssetModal());
  const mount = $('#overview-kpis');
  const failed = (sel) => {
    const el = $(sel);
    if (!el || !mount.isConnected) return;
    el.innerHTML = `<div class="inline-error"><p>${t('uiUnavailable')}</p><button class="btn btn-ghost btn-sm" type="button">${I.refresh} ${t('uiRetry')}</button></div>`;
    $('button', el).addEventListener('click', renderDashboard);
  };
  await Promise.allSettled([
    api('/api/exposure/summary').then((s) => {
      if (!mount.isConnected) return;
      const f = s.findings || {}, a = s.assets || {};
      const cards = [
        ['total', 'uiMonitored', a.total ?? 0, t('uiAssets'), '#assets', I.server],
        ['critical', 'uiAtRisk', a.atRisk ?? 0, t('uiRiskSub'), '#assets', I.shield],
        ['high', 'uiOpen', f.byStatus?.open ?? 0, t('uiFindings'), '#exposure', I.bug],
        ['info', 'uiConfirmed', f.confirmed ?? 0, t('uiConfirmHint'), '#exposure', I.activity],
      ];
      mount.innerHTML = cards.map(([cls, label, value, hint, href, icon]) => `<a class="overview-stat sev-${cls}" href="${href}"><div class="overview-stat-head"><span>${t(label)}</span><span class="overview-stat-icon">${icon}</span></div><strong>${fmtNum(value)}</strong><small>${esc(hint)}</small></a>`).join('');
      const severity = f.bySeverity || {};
      const max = Math.max(1, ...['critical', 'high', 'medium', 'low', 'none'].map((key) => severity[key] || 0));
      $('#overview-severity').innerHTML = ['critical', 'high', 'medium', 'low', 'none'].map((key) => `<div class="severity-meter"><div><span>${key === 'none' ? t('uiUnrated') : t(key)}</span><b>${fmtNum(severity[key] ?? 0)}</b></div><span class="meter-track"><span style="width:${(severity[key] || 0) / max * 100}%;background:${key === 'none' ? 'var(--muted)' : `var(--${key === 'critical' ? 'crit' : key === 'medium' ? 'med' : key})`}"></span></span></div>`).join('');
      paintDashAssetRows('#overview-top', (s.topVulnerabilities || []).slice(0, 4));
    }).catch(() => { failed('#overview-kpis'); failed('#overview-severity'); failed('#overview-top'); }),
    api('/api/assets').then((list) => {
      if (!mount.isConnected) return;
      if (!list.length) {
        $('#overview-assets').innerHTML = `<div class="overview-empty">${I.server}<h3>${t('uiEmptyAssets')}</h3><p>${t('uiEmptyAssetsSub')}</p><button class="btn" id="overview-first">${I.plus} ${t('addAsset')}</button></div>`;
        $('#overview-first').addEventListener('click', () => openAssetModal());
        return;
      }
      const ranked = list.map((a) => ({ a, c: assetCounts(a), score: a.assessment?.score ?? 0 })).filter((x) => Object.values(x.c).some((n) => n > 0)).sort((x, y) => y.score - x.score).slice(0, 5);
      $('#overview-assets').innerHTML = ranked.length ? `<div class="attention-list">${ranked.map(({ a, c }) => `<a class="attention-row" href="#asset/${a.id}"><span class="attention-avatar">${I.server}</span><span class="attention-name"><strong dir="auto">${esc(assetDisplayName(a))}</strong><small dir="ltr">${esc(hostOf(a.url) || a.product || '—')}</small></span><span class="attention-severity">${sevDotsHtml(c)}</span><span class="attention-level">${levelPill(a.assessment?.level || 'none', true)}</span>${I.chevron}</a>`).join('')}</div>` : `<div class="overview-empty">${I.shield}<p>${t('uiNoRisk')}</p><a class="btn btn-ghost" href="#assets">${t('uiAssets')}</a></div>`;
    }).catch(() => failed('#overview-assets')),
    Promise.all([api('/api/cves/stats'), api('/api/sync/status')]).then(([stats, sync]) => {
      if (!mount.isConnected) return;
      const last = sync.lastRun || {};
      $('#overview-intel').innerHTML = `<div class="intelligence-total">${fmtNum(stats.total ?? 0)} <small>${t('total')}</small></div><div class="intelligence-sync"><span class="pulse ${sync.running ? 'busy' : last.status === 'succeeded' ? 'live' : 'err'}"></span><span>${sync.running ? t('syncing') : `${t('lastSync')} ${last.startedAt ? fmtDateTime(last.startedAt) : t('never')}`}</span><a href="#sync">${t('manageSync')}</a></div>`;
    }).catch(() => failed('#overview-intel')),
  ]);
}

function paintDashRows(sel, items) {
  const el = $(sel);
  if (!el) return;
  el.innerHTML = items.length ? items.map(dashCveRow).join('') : `<p class="muted small">${t('dashEmpty')}</p>`;
}

function dashCveRow(c) {
  const level = (c.severity || 'NONE').toUpperCase();
  const chips = stackChips(c.cpes, 1);
  const fb = chips ? '' : fallbackStack(c.description);
  return `<a class="dash-row" href="#cve/${esc(c.cveId)}">
    <div class="dash-row-top">
      <span class="badge ${esc(level)}">${esc(level)}</span>
      <span class="dash-cve">${esc(c.cveId)}</span>
      <span class="dash-score mono">${c.cvssScore != null ? c.cvssScore.toFixed(1) : '—'}</span>
    </div>
    <div class="dash-row-sub">${chips || (fb ? `<span class="stack-chip fallback">${esc(fb)}</span>` : '')}<span class="dash-date">${fmtDate(c.published)}</span></div>
  </a>`;
}

function paintDashAssetRows(sel, items) {
  const el = $(sel);
  if (!el) return;
  el.innerHTML = items.length ? items.map(dashAssetCveRow).join('') : `<p class="muted small">${t('dashEmpty')}</p>`;
}

/* Top vulnerabilities actually found on the user's assets (exposure summary). */
function dashAssetCveRow(item) {
  const level = (item.severity || 'NONE').toUpperCase();
  return `<a class="dash-row" href="#cve/${esc(item.cveId)}">
    <div class="dash-row-top">
      <span class="badge ${esc(level)}">${esc(level)}</span>
      <span class="dash-cve">${esc(item.cveId)}</span>
      <span class="dash-score mono">${item.cvssScore != null ? item.cvssScore.toFixed(1) : '—'}</span>
    </div>
    <div class="dash-row-sub"><span class="dash-x mono">×${fmtNum(item.findings ?? 0)}</span><span class="muted">${t('dashOnAssets')}</span><span class="dash-date"><span class="prio ${prioClass(item.priority)}">${item.priority ?? '—'}</span></span></div>
  </a>`;
}

/* Clickable KPI strip: severity cards filter the list, total clears, href navigates. */
function paintKpiStrip(sel, kpis, onPick) {
  const el = $(sel);
  if (!el) return;
  el.innerHTML = kpis.map((k) => {
    const clickable = (k.pick !== undefined && k.pick !== null) || k.href;
    const attrs = k.href
      ? ` data-href="${k.href}"`
      : (k.pick !== undefined && k.pick !== null ? ` data-pick="${esc(k.pick)}"` : '');
    return `<div class="dash-stat sev-${k.cls}${clickable ? ' clickable' : ''}"${attrs}${clickable ? ' tabindex="0" role="button"' : ''}>
      <div class="dash-stat-label">${esc(k.label)}</div>
      <div class="dash-stat-value">${fmtNum(k.value)}</div>
      <div class="dash-stat-sub">${k.sub}</div>
    </div>`;
  }).join('');
  el.querySelectorAll('.dash-stat.clickable').forEach((card) => {
    const go = () => {
      if (card.dataset.href) { window.location.hash = card.dataset.href; return; }
      if (onPick) onPick(card.dataset.pick || '');
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
  });
}

function kpiSkeletons(n) {
  return Array.from({ length: n }, () => '<div class="dash-stat sev-total"><div class="skeleton" style="height:44px"></div></div>').join('');
}

/* ------------------------------ CVEs list ------------------------------ */

const cvesState = { page: 1, pageSize: 20, filters: { search: '', severity: '', year: '', vendor: '', product: '', sort: 'risk' } };
const cvesNewState = { page: 1, pageSize: 20, severity: '' };

function cvesDayStart() {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  return day;
}

async function renderCves() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.search} ${t('cvesTitle')}</h2>
        <p class="page-sub">${t('cvesSub')}</p>
      </div>
    </div>
    <div class="dash-kpis" id="cves-kpis">${kpiSkeletons(6)}</div>
    <div class="panel">
      <div class="filters">
        <div class="field cve-search-field"><label for="f-search">CVE / ${t('thDesc')}</label><input id="f-search" value="${esc(cvesState.filters.search)}" placeholder="CVE-2021-44228…" /></div>
        <div class="field"><label for="f-severity">${t('thSeverity')}</label>
          <select id="f-severity">
            <option value="">${t('severityAll')}</option>
            ${['CRITICAL','HIGH','MEDIUM','LOW'].map((s) => `<option ${cvesState.filters.severity === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <details class="advanced-filters" ${cvesState.filters.year || cvesState.filters.vendor || cvesState.filters.product ? 'open' : ''}><summary>${t('uiAdvancedFilters')}</summary><div class="advanced-fields">
        <div class="field"><label for="f-year">${t('filterYear')}</label><input id="f-year" type="number" min="1990" max="2100" value="${esc(cvesState.filters.year)}" /></div>
        <div class="field"><label for="f-vendor">Vendor</label><input id="f-vendor" value="${esc(cvesState.filters.vendor)}" /></div>
        <div class="field"><label for="f-product">Product</label><input id="f-product" value="${esc(cvesState.filters.product)}" /></div>
        </div></details>
        <div class="field"><label for="f-sort">${t('sort')}</label>
          <select id="f-sort">
            <option value="risk" ${cvesState.filters.sort === 'risk' ? 'selected' : ''}>${t('sortRisk')}</option>
            <option value="modified" ${cvesState.filters.sort === 'modified' ? 'selected' : ''}>${t('sortModified')}</option>
            <option value="published" ${cvesState.filters.sort === 'published' ? 'selected' : ''}>${t('sortPublished')}</option>
          </select>
        </div>
        <button class="btn" id="f-apply">${I.search} ${t('search')}</button>
        <button class="btn btn-ghost" id="f-reset">${I.refresh} ${t('reset')}</button>
      </div>
      <div id="cve-table">${skeleton(8)}</div>
    </div>`;

  $('#f-apply').addEventListener('click', () => {
    cvesState.filters = {
      search: $('#f-search').value.trim(),
      severity: $('#f-severity').value,
      year: $('#f-year').value.trim(),
      vendor: $('#f-vendor').value.trim(),
      product: $('#f-product').value.trim(),
      sort: $('#f-sort').value,
    };
    cvesState.page = 1;
    loadCvesTable();
  });
  $('#f-reset').addEventListener('click', () => {
    cvesState.filters = { search: '', severity: '', year: '', vendor: '', product: '', sort: 'risk' };
    cvesState.page = 1;
    renderCves();
  });
  $('#f-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#f-apply').click(); });

  loadCvesKpis();
  await loadCvesTable();
}

function loadCvesKpis() {
  api('/api/cves/stats').then((stats) => {
    const box = $('#cves-kpis');
    if (!box) return;
    const bySeverity = stats.bySeverity || {};
    const total = stats.total || 0;
    const pct = (value) => (total ? Math.min(100, Math.round((value / total) * 1000) / 10) : 0);
    const sev = {
      critical: bySeverity.CRITICAL ?? 0,
      high: bySeverity.HIGH ?? 0,
      medium: bySeverity.MEDIUM ?? 0,
      low: bySeverity.LOW ?? 0,
    };
    paintKpiStrip('#cves-kpis', [
      { cls: 'total', label: t('total'), value: total, sub: '<span class="mono">NVD FEED</span>', pick: '' },
      { cls: 'critical', label: t('critical'), value: sev.critical, sub: `${fmtNum(pct(sev.critical))}% · ${t('dashOfTotal')}`, pick: 'CRITICAL' },
      { cls: 'high', label: t('high'), value: sev.high, sub: `${fmtNum(pct(sev.high))}% · ${t('dashOfTotal')}`, pick: 'HIGH' },
      { cls: 'medium', label: t('medium'), value: sev.medium, sub: `${fmtNum(pct(sev.medium))}% · ${t('dashOfTotal')}`, pick: 'MEDIUM' },
      { cls: 'low', label: t('low'), value: sev.low, sub: `${fmtNum(pct(sev.low))}% · ${t('dashOfTotal')}`, pick: 'LOW' },
      { cls: 'info', label: t('openOnAssets'), value: stats.openVulns ?? 0, sub: t('vulnUnit'), href: '#exposure' },
    ], (pick) => {
      const sel = $('#f-severity');
      if (!sel) return;
      sel.value = pick;
      $('#f-apply').click();
    });
  }).catch(() => {
    const box = $('#cves-kpis');
    if (box) box.style.display = 'none';
  });
}

async function loadCvesTable() {
  const box = $('#cve-table');
  box.innerHTML = skeleton(8);
  try {
    const params = new URLSearchParams({ page: cvesState.page, pageSize: cvesState.pageSize });
    for (const [key, value] of Object.entries(cvesState.filters)) {
      if (value) params.set(key, value);
    }
    const data = await api(`/api/cves?${params}`);
    box.innerHTML = renderCveCards(data.items || []);
    const totalPages = Math.max(1, Math.ceil((data.total || 0) / cvesState.pageSize));
    const pager = document.createElement('div');
    pager.className = 'pagination';
    pager.innerHTML = `
      <button class="btn btn-ghost btn-sm" id="prev" ${cvesState.page <= 1 ? 'disabled' : ''}>${t('prev')}</button>
      <span class="pager-count">${t('page')} ${fmtNum(cvesState.page)} ${t('of')} ${fmtNum(totalPages)} · ${fmtNum(data.total || 0)}</span>
      <button class="btn btn-ghost btn-sm" id="next" ${cvesState.page >= totalPages ? 'disabled' : ''}>${t('next')}</button>`;
    $('#prev', pager).addEventListener('click', () => { cvesState.page -= 1; loadCvesTable(); });
    $('#next', pager).addEventListener('click', () => { cvesState.page += 1; loadCvesTable(); });
    box.appendChild(pager);
  } catch (error) {
    box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

async function renderCvesDaily() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <div class="dash-kicker">NVD · DAILY FEED</div>
        <h2 class="page-title">${I.calendar} ${t('cvesDaily')}</h2>
        <p class="page-sub">${t('cvesDailySub')} · ${fmtDate(cvesDayStart())}</p>
      </div>
    </div>
    <div class="dash-kpis" id="cves-new-kpis">${kpiSkeletons(5)}</div>
    <div class="panel">
      <div class="filters">
        <div class="field"><label>${t('thSeverity')}</label>
          <select id="n-severity">
            <option value="">${t('severityAll')}</option>
            ${['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((s) => `<option ${cvesNewState.severity === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <button class="btn" id="n-apply">${I.search} ${t('search')}</button>
      </div>
      <div id="cve-new-table">${skeleton(8)}</div>
    </div>`;

  $('#n-apply').addEventListener('click', () => {
    cvesNewState.severity = $('#n-severity').value;
    cvesNewState.page = 1;
    loadCvesDaily();
  });

  loadCvesDailyKpis();
  await loadCvesDaily();
}

function loadCvesDailyKpis() {
  const dayIso = cvesDayStart().toISOString();
  const count = (sev) => {
    const params = new URLSearchParams({ page: 1, pageSize: 1, publishedAfter: dayIso });
    if (sev) params.set('severity', sev);
    return api(`/api/cves?${params}`).then((d) => d.total || 0).catch(() => null);
  };
  Promise.all([count(''), count('CRITICAL'), count('HIGH'), count('MEDIUM'), count('LOW')]).then(([total, critical, high, medium, low]) => {
    const box = $('#cves-new-kpis');
    if (!box || total === null) { if (box) box.style.display = 'none'; return; }
    const pct = (value) => (total ? Math.min(100, Math.round((value / total) * 1000) / 10) : 0);
    paintKpiStrip('#cves-new-kpis', [
      { cls: 'total', label: t('total'), value: total, sub: t('vulnUnit'), pick: '' },
      { cls: 'critical', label: t('critical'), value: critical, sub: `${fmtNum(pct(critical))}% · ${t('dashOfTotal')}`, pick: 'CRITICAL' },
      { cls: 'high', label: t('high'), value: high, sub: `${fmtNum(pct(high))}% · ${t('dashOfTotal')}`, pick: 'HIGH' },
      { cls: 'medium', label: t('medium'), value: medium, sub: `${fmtNum(pct(medium))}% · ${t('dashOfTotal')}`, pick: 'MEDIUM' },
      { cls: 'low', label: t('low'), value: low, sub: `${fmtNum(pct(low))}% · ${t('dashOfTotal')}`, pick: 'LOW' },
    ], (pick) => {
      const sel = $('#n-severity');
      if (!sel) return;
      sel.value = pick;
      $('#n-apply').click();
    });
  }).catch(() => {
    const box = $('#cves-new-kpis');
    if (box) box.style.display = 'none';
  });
}

async function loadCvesDaily() {
  const box = $('#cve-new-table');
  if (!box) return;
  box.innerHTML = skeleton(8);
  try {
    const params = new URLSearchParams({
      page: cvesNewState.page,
      pageSize: cvesNewState.pageSize,
      sort: 'published',
      publishedAfter: cvesDayStart().toISOString(),
    });
    if (cvesNewState.severity) params.set('severity', cvesNewState.severity);
    const data = await api(`/api/cves?${params}`);
    box.innerHTML = (data.items && data.items.length)
      ? renderCveCards(data.items)
      : `<p class="muted">${t('cvesDailyEmpty')}</p>`;
    const totalPages = Math.max(1, Math.ceil((data.total || 0) / cvesNewState.pageSize));
    const pager = document.createElement('div');
    pager.className = 'pagination';
    pager.innerHTML = `
      <button class="btn btn-ghost btn-sm" id="n-prev" ${cvesNewState.page <= 1 ? 'disabled' : ''}>${t('prev')}</button>
      <span class="pager-count">${t('page')} ${fmtNum(cvesNewState.page)} ${t('of')} ${fmtNum(totalPages)} · ${fmtNum(data.total || 0)}</span>
      <button class="btn btn-ghost btn-sm" id="n-next" ${cvesNewState.page >= totalPages ? 'disabled' : ''}>${t('next')}</button>`;
    $('#n-prev', pager).addEventListener('click', () => { cvesNewState.page -= 1; loadCvesDaily(); });
    $('#n-next', pager).addEventListener('click', () => { cvesNewState.page += 1; loadCvesDaily(); });
    box.appendChild(pager);
  } catch (error) {
    box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

function stackChips(cpes, limit = 4) {
  const pairs = [];
  const seen = new Set();
  for (const cpe of cpes || []) {
    if (!cpe.vulnerable) continue;
    const key = `${cpe.vendor}:${cpe.product}`;
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push(key);
  }
  if (!pairs.length) return '';
  const shown = pairs.slice(0, limit);
  const extra = pairs.length - shown.length;
  return `<div class="stack-row" dir="ltr">` +
    shown.map((p) => `<span class="stack-chip">${esc(p)}</span>`).join('') +
    (extra > 0 ? `<span class="stack-chip more">+${extra}</span>` : '') +
    `</div>`;
}

function fallbackStack(description) {
  const first = String(description || '').split(/[.!?]\s+(?=[A-Z])/)[0] || '';
  const match = first.match(
    /\bin\s+([A-Za-z0-9][A-Za-z0-9 ._-]{2,45}?)(?=\s+(?:up to|before|through|prior to|versions?|allows|affects|impacted)|\s+\d|[.!?]|$)/i,
  );
  if (!match) return null;
  const product = match[1].trim().replace(/[.,;:]+$/, '');
  const words = product.split(/\s+/);
  if (words.length < 1 || words.length > 6) return null;
  if (/^(the|a|an|this|that|its|their|video|style|unknown|default)\b/i.test(product)) return null;
  if (/[\/()]/.test(product)) return null;
  if (/(^|\s)(in|due|because|allows|function|component|endpoint|file|client|request|token|handler|action|titles?)(\s|$)/i.test(product)) {
    return null;
  }
  if (product.length < 3) return null;
  return product;
}

function rankBox(cve) {
  const level = cve.severity ? cve.severity.toUpperCase() : 'NONE';
  const score = cve.cvssScore != null ? cve.cvssScore.toFixed(1) : '—';
  return `<span class="cve-label ${esc(level)}">${esc(level)}<span class="lbl-score">${esc(score)}</span></span>`;
}

function renderCveCards(items) {
  if (!items.length) return `<p class="muted">${t('noResults')}</p>`;
  return `<div class="cve-cards">${items.map((cve) => {
    const realStack = stackChips(cve.cpes, 3);
    const fallback = realStack ? '' : fallbackStack(cve.description);
    return `
    <a class="cve-card" href="#cve/${esc(cve.cveId)}">
      <div class="cve-card-head">
        <span class="cve-id">${esc(cve.cveId)}</span>
      </div>
      <div class="cve-card-mid">
        ${rankBox(cve)}
        <div class="cve-desc">${esc(cve.description)}</div>
      </div>
      <div class="cve-card-foot">
        <span class="cve-date">${I.calendar} ${fmtDate(cve.published)}</span>
        ${cve.cwe ? `<span class="cwe-chip" dir="ltr">${esc(cve.cwe)}</span>` : ''}
        ${realStack
          ? `<div class="stack-line"><span class="stack-label">${t('affectedStack')}:</span>${realStack}</div>`
          : (fallback ? `<div class="stack-line"><span class="stack-label">${t('affectedStack')}:</span><div class="stack-row" dir="ltr"><span class="stack-chip fallback" title="${esc(cve.description || '')}">${esc(fallback)}</span></div></div>` : '')}
      </div>
    </a>`;
  }).join('')}</div>`;
}

/* ------------------------------ CVE detail ------------------------------ */

/* ------------------------------ CVE AI copilot ------------------------------ */

const cveAiCache = new Map();

function ensureMermaid() {
  if (!window.mermaid) return false;
  if (!window.__mermaidReady) {
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: { fontFamily: 'inherit', fontSize: '13px' },
      flowchart: { htmlLabels: true, curve: 'basis' },
    });
    window.__mermaidReady = true;
  }
  return true;
}

function renderMarkdownSafe(md) {
  const src = String(md || '');
  const html = window.marked ? window.marked.parse(src) : esc(src);
  return window.DOMPurify ? window.DOMPurify.sanitize(html) : html;
}

async function drawMermaid(el, code) {
  if (!code) {
    el.innerHTML = `<p class="muted small">—</p>`;
    return;
  }
  if (!ensureMermaid()) {
    el.innerHTML = `<pre class="code-block" dir="ltr">${esc(code)}</pre>`;
    return;
  }
  try {
    const id = `mmd-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    const { svg } = await window.mermaid.render(id, code);
    el.innerHTML = svg;
  } catch {
    el.innerHTML = `<pre class="code-block" dir="ltr">${esc(code)}</pre>`;
  }
}

function aiPocHtml(poc) {
  if (!poc || !poc.code) return `<p class="muted small">—</p>`;
  return `
    <div class="ai-poc-head">
      <span class="chip" dir="ltr">${esc(poc.language || 'text')}</span>
      <button class="btn btn-ghost btn-sm" id="ai-copy-poc">${t('aiCopy')}</button>
    </div>
    ${poc.description ? `<p class="ai-poc-desc">${esc(poc.description)}</p>` : ''}
    <pre class="code-block" dir="ltr" id="ai-poc-code">${esc(poc.code)}</pre>
    ${poc.safety ? `<div class="ai-safety"><b>${t('aiSafety')}:</b> ${esc(poc.safety)}</div>` : ''}`;
}

function aiResultHtml(result) {
  return `
    <div class="ai-grid">
      <div class="ai-block">
        <h4 class="ai-block-title">${I.list} ${t('aiSummary')}</h4>
        <p class="ai-summary">${esc(result.summary || '—')}</p>
      </div>
      <div class="ai-block">
        <h4 class="ai-block-title">${I.network} ${t('aiFlowchart')}</h4>
        <div class="ai-mermaid" id="ai-mermaid"></div>
      </div>
      <div class="ai-block">
        <h4 class="ai-block-title">${I.bug} ${t('aiPoc')}</h4>
        ${aiPocHtml(result.poc)}
      </div>
      <div class="ai-block">
        <h4 class="ai-block-title">${I.search} ${t('aiDeepsearch')}</h4>
        <div class="ai-markdown">${renderMarkdownSafe(result.deepsearch)}</div>
      </div>
    </div>
    <div class="ai-meta muted small">${esc(result.model || '')} · ${esc(fmtDateTime(result.generatedAt))}</div>`;
}

function renderCveAiResult(cveId, result) {
  const body = $('#ai-body');
  if (!body) return;
  body.innerHTML = aiResultHtml(result);
  const mmd = $('#ai-mermaid');
  if (mmd) drawMermaid(mmd, result.flowchart);
  const copyBtn = $('#ai-copy-poc');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const code = (result.poc && result.poc.code) || '';
      try {
        await navigator.clipboard.writeText(code);
        toast(t('aiCopied'));
      } catch {
        const pre = $('#ai-poc-code');
        if (pre) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          document.execCommand('copy');
          toast(t('aiCopied'));
        }
      }
    });
  }
  const runBtn = $('#ai-run');
  if (runBtn) {
    runBtn.disabled = false;
    runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`;
  }
}

async function runCveAi(cveId) {
  const body = $('#ai-body');
  const runBtn = $('#ai-run');
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.innerHTML = `${t('aiRunning')}`;
  }
  body.innerHTML = `<div class="ai-loading"><span class="pulse busy"></span> ${t('aiRunning')}</div>`;
  try {
    const result = await api(`/api/ai/cve/${encodeURIComponent(cveId)}`, { method: 'POST' });
    cveAiCache.set(cveId, result);
    renderCveAiResult(cveId, result);
  } catch (error) {
    body.innerHTML = `<div class="ai-error">${t('aiFailed')}: ${esc(error.message)}</div>`;
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`;
    }
  }
}

async function wireCveAi(cveId) {
  const runBtn = $('#ai-run');
  if (!runBtn) return;
  if (cveAiCache.has(cveId)) {
    renderCveAiResult(cveId, cveAiCache.get(cveId));
  }
  runBtn.addEventListener('click', () => runCveAi(cveId));
  try {
    const status = await api('/api/ai/status');
    if (!status.configured) {
      runBtn.disabled = true;
      const body = $('#ai-body');
      if (body && !cveAiCache.has(cveId)) {
        body.innerHTML = `<div class="ai-note">${t('aiNotConfigured')}</div>`;
      }
    }
  } catch {
    /* status is best-effort; the run button still works if the endpoint exists */
  }
}

function verdictLabel(v) {
  return v === 'affected' ? t('verdictAffected') : v === 'not_affected' ? t('verdictNotAffected') : t('verdictInconclusive');
}

function confidenceLabel(c) {
  return c === 'high' ? t('confHigh') : c === 'medium' ? t('confMedium') : t('confLow');
}

function verdictSummary(v) {
  return v === 'affected' ? t('sumAffected') : v === 'not_affected' ? t('sumNotAffected') : t('sumInconclusive');
}

function renderCveVerifyResults(data) {
  const body = $('#verify-body');
  if (!body) return;
  const results = data.results || [];
  if (!results.length) {
    body.innerHTML = `<p class="muted small">${t('verifyNoAssets')}</p>`;
    return;
  }
  body.innerHTML = `
    <div class="verify-list">${results.map((r) => `
      <div class="verify-row verdict-${esc(r.verdict)}">
        <div class="verify-row-head">
          <div class="verify-row-id">
            <a class="asset-name" href="#asset/${r.assetId}">${esc(r.assetName)}</a>
            <span class="mono muted small" dir="ltr">${esc(r.url || '—')}</span>
          </div>
          <span class="verdict ${esc(r.verdict)}">${verdictLabel(r.verdict)}</span>
        </div>
        <p class="verify-summary">${verdictSummary(r.verdict)} <span class="muted small">· ${t('verifyConfidence')}: ${confidenceLabel(r.confidence)}</span></p>
        ${r.evidence && r.evidence.length ? `<ul class="verify-evidence">${r.evidence.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
        ${r.error ? `<p class="muted small">${esc(r.error)}</p>` : ''}
        ${r.checks && r.checks.length ? `<div class="verify-checks">${r.checks.map((c) => `<span class="vcheck ${c.passed ? 'ok' : 'no'}" title="${esc(c.detail)}">${c.passed ? '✓' : '✗'} ${esc(c.signal)}</span>`).join('')}</div>` : ''}
      </div>`).join('')}</div>
    <div class="ai-meta muted small">${esc((data.plan && data.plan.notes) || '')} · ${esc(fmtDateTime(data.generatedAt))}</div>`;
}

async function runCveVerify(cveId) {
  const body = $('#verify-body');
  const runBtn = $('#verify-run');
  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = `${t('verifyRunning')}`; }
  if (body) body.innerHTML = `<div class="ai-loading"><span class="pulse busy"></span> ${t('verifyRunning')}</div>`;
  try {
    const data = await api(`/api/ai/cve/${encodeURIComponent(cveId)}/verify`, { method: 'POST' });
    renderCveVerifyResults(data);
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.refresh} ${t('verifyRun')}`; }
  } catch (error) {
    if (body) body.innerHTML = `<div class="ai-error">${t('verifyFailed')}: ${esc(error.message)}</div>`;
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.search} ${t('verifyRun')}`; }
  }
}

async function wireCveVerify(cveId) {
  const runBtn = $('#verify-run');
  if (!runBtn) return;
  runBtn.addEventListener('click', () => runCveVerify(cveId));
  try {
    const status = await api('/api/ai/status');
    if (!status.configured) {
      runBtn.disabled = true;
      const body = $('#verify-body');
      if (body) body.innerHTML = `<div class="ai-note">${t('aiNotConfigured')}</div>`;
    }
  } catch {
    /* keep enabled */
  }
}

/* Shared AI analysis promise so the flowchart + full analysis never pay twice. */
const cveAiPending = new Map();
const cvePocCache = new Map();

function getCveAnalysis(cveId) {
  if (cveAiCache.has(cveId)) return Promise.resolve(cveAiCache.get(cveId));
  if (!cveAiPending.has(cveId)) {
    cveAiPending.set(cveId, api(`/api/ai/cve/${encodeURIComponent(cveId)}`, { method: 'POST' })
      .then((result) => { cveAiCache.set(cveId, result); return result; })
      .finally(() => { cveAiPending.delete(cveId); }));
  }
  return cveAiPending.get(cveId);
}

function downloadTextFile(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function runCveFlow(cveId) {
  const body = $('#flow-body');
  const runBtn = $('#flow-run');
  if (!body) return;
  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = `${t('aiRunning')}`; }
  body.innerHTML = `<div class="ai-loading"><span class="pulse busy"></span> ${t('aiRunning')}</div>`;
  try {
    const result = await getCveAnalysis(cveId);
    const code = result.flowchart || '';
    body.innerHTML = `
      <div class="ai-mermaid" id="flow-mmd"></div>
      <div class="flow-actions"><button class="btn btn-ghost btn-sm" id="flow-dl" type="button">${t('cveDownloadMmd')}</button></div>`;
    drawMermaid($('#flow-mmd'), code);
    const dl = $('#flow-dl');
    if (dl) dl.addEventListener('click', () => downloadTextFile(`flowchart-${cveId}.mmd`, code));
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`; }
  } catch (error) {
    body.innerHTML = `<div class="ai-error">${t('aiFailed')}: ${esc(error.message)}</div>`;
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.plus} ${t('cveMakeFlow')}`; }
  }
}

function wireCveFlow(cveId) {
  const runBtn = $('#flow-run');
  if (!runBtn) return;
  runBtn.addEventListener('click', () => runCveFlow(cveId));
  api('/api/ai/status').then((status) => {
    if (!status.configured) {
      runBtn.disabled = true;
      const body = $('#flow-body');
      if (body) body.innerHTML = `<div class="ai-note">${t('aiNotConfigured')}</div>`;
    }
  }).catch(() => { /* keep enabled, request will report */ });
}

function paintCvePoc(cveId, poc, meta) {
  const body = $('#poc-body');
  if (!body) return;
  body.innerHTML = `
    <div class="ai-poc-head">
      <span class="chip" dir="ltr">${esc(poc.language || 'python')}</span>
      <button class="btn btn-ghost btn-sm" id="poc-copy" type="button">${t('aiCopy')}</button>
      <button class="btn btn-ghost btn-sm" id="poc-dl" type="button">${t('cveDownloadPy')}</button>
    </div>
    ${poc.description ? `<p class="ai-poc-desc">${esc(poc.description)}</p>` : ''}
    <pre class="code-block" dir="ltr" id="poc-code">${esc(poc.code || '')}</pre>
    ${poc.safety ? `<div class="ai-safety"><b>${t('aiSafety')}:</b> ${esc(poc.safety)}</div>` : ''}
    ${meta ? `<div class="ai-meta muted small">${esc(meta)}</div>` : ''}`;
  const copyBtn = $('#poc-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(poc.code || '');
        toast(t('aiCopied'));
      } catch {
        const pre = $('#poc-code');
        if (pre) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          document.execCommand('copy');
          toast(t('aiCopied'));
        }
      }
    });
  }
  const dl = $('#poc-dl');
  if (dl) dl.addEventListener('click', () => downloadTextFile(`poc-${cveId}.py`, poc.code || ''));
}

async function runCvePoc(cveId, force) {
  const body = $('#poc-body');
  const runBtn = $('#poc-run');
  if (!body) return;
  if (!force && cvePocCache.has(cveId)) {
    const cached = cvePocCache.get(cveId);
    paintCvePoc(cveId, cached, `${cached.model || ''} · ${fmtDateTime(cached.generatedAt)}`);
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`; runBtn.dataset.done = '1'; }
    return;
  }
  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = `${t('aiRunning')}`; }
  body.innerHTML = `<div class="ai-loading"><span class="pulse busy"></span> ${t('aiRunning')}</div>`;
  try {
    const data = await api(`/api/ai/cve/${encodeURIComponent(cveId)}/poc`, { method: 'POST' });
    cvePocCache.set(cveId, data);
    paintCvePoc(cveId, data, `${data.model || ''} · ${fmtDateTime(data.generatedAt)}`);
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`; runBtn.dataset.done = '1'; }
  } catch (error) {
    body.innerHTML = `<div class="ai-error">${t('aiFailed')}: ${esc(error.message)}</div>`;
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.plus} ${t('cveMakePoc')}`; }
  }
}

function wireCvePoc(cveId) {
  const runBtn = $('#poc-run');
  if (!runBtn) return;
  runBtn.addEventListener('click', () => runCvePoc(cveId, runBtn.dataset.done === '1'));
  api('/api/ai/status').then((status) => {
    if (!status.configured) {
      runBtn.disabled = true;
      const body = $('#poc-body');
      if (body) body.innerHTML = `<div class="ai-note">${t('aiNotConfigured')}</div>`;
    }
  }).catch(() => { /* keep enabled, request will report */ });
}

async function runCveReport(cveId) {
  const body = $('#report-body');
  const runBtn = $('#report-run');
  if (runBtn) { runBtn.disabled = true; runBtn.innerHTML = `${t('aiRunning')}`; }
  if (body) body.innerHTML = `<div class="ai-loading"><span class="pulse busy"></span> ${t('aiRunning')}</div>`;
  try {
    const res = await fetch(`/api/ai/cve/${encodeURIComponent(cveId)}/report?lang=${LANG === 'ar' ? 'ar' : 'en'}`, { method: 'POST' });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      const message = err && err.message
        ? (Array.isArray(err.message) ? err.message.join('؛ ') : err.message)
        : `HTTP ${res.status}`;
      throw new Error(message);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${cveId}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    if (body) body.innerHTML = '';
    toast(t('cveReportDone'));
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.refresh} ${t('aiRegenerate')}`; }
  } catch (error) {
    if (body) body.innerHTML = `<div class="ai-error">${t('aiFailed')}: ${esc(error.message)}</div>`;
    if (runBtn) { runBtn.disabled = false; runBtn.innerHTML = `${I.plus} ${t('cveMakeReport')}`; }
  }
}

function wireCveReport(cveId) {
  const runBtn = $('#report-run');
  if (!runBtn) return;
  runBtn.addEventListener('click', () => runCveReport(cveId));
  api('/api/ai/status').then((status) => {
    if (!status.configured) {
      runBtn.disabled = true;
      const body = $('#report-body');
      if (body) body.innerHTML = `<div class="ai-note">${t('aiNotConfigured')}</div>`;
    }
  }).catch(() => { /* keep enabled, request will report */ });
}

function switchAnnexTab(name) {
  $$('#detail [data-atab]').forEach((b) => b.classList.toggle('active', b.dataset.atab === name));
  $$('#detail .annex-pane').forEach((p) => p.classList.toggle('active', p.id === `annex-${name}`));
}

function wireCveAnnex() {
  $$('#detail [data-atab]').forEach((b) => {
    b.addEventListener('click', () => switchAnnexTab(b.dataset.atab));
  });
}

async function renderCveDetail(cveId) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" href="#cves">${I.back} ${t('backList')}</a><div id="detail" class="cve-page">${skeleton(6)}</div>`;
  try {
    const cve = await api(`/api/cves/${encodeURIComponent(cveId)}`);
    const box = $('#detail');
    if (!box) return;
    const level = (cve.severity || 'NONE').toUpperCase();
    const cpes = cve.cpes || [];
    const refs = cve.references || [];
        const cvssNum = cve.cvssScore != null ? cve.cvssScore.toFixed(1) : '—';
    const sevKey = ['critical', 'high', 'medium', 'low'].includes(level.toLowerCase()) ? level.toLowerCase() : 'none';
    box.innerHTML = `
      <section class="cve2-hero cve2-sev-${sevKey} panel">
        <div class="cve2-hero-main">
          <div class="cve2-id-block">
            <span class="cve2-eyebrow">${t('cveRecordEyebrow')}</span>
            <h2 class="cve2-id mono" dir="ltr">${esc(cve.cveId)}</h2>
            <div class="cve2-chips">
              ${severityBadge(cve.severity)}
              ${cve.cwe ? `<span class="cwe-chip" dir="ltr">${esc(cve.cwe)}</span>` : ''}
              <span class="cve2-date">${t('published')} · ${fmtDate(cve.published)}</span>
            </div>
          </div>
          <div class="cve2-score cve2-sev-${sevKey}">
            <span class="cve2-score-val mono" dir="ltr">${cvssNum}</span>
            <span class="cve2-score-lbl">CVSS</span>
          </div>
        </div>
        <div class="cve2-hero-actions">
          <button class="btn btn-ghost btn-sm" id="cve-copy" type="button">${t('cveCopyId')}</button>
          <a class="btn btn-ghost btn-sm" href="https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cve.cveId)}" target="_blank" rel="noopener noreferrer">${I.external} ${t('cveOpenNvd')}</a>
        </div>
      </section>

      <div class="cve2-stats">
        <div class="cve2-tile cve2-sev-${sevKey}">
          <span class="cve2-tile-lbl">${t('cveStatSeverity')}</span>
          <span class="cve2-tile-val cve2-sev-text">${esc(level)}</span>
        </div>
        <div class="cve2-tile">
          <span class="cve2-tile-lbl">${t('cpesTitle')}</span>
          <span class="cve2-tile-val mono" dir="ltr">${cpes.length}</span>
        </div>
        <div class="cve2-tile">
          <span class="cve2-tile-lbl">${t('refsTitle')}</span>
          <span class="cve2-tile-val mono" dir="ltr">${refs.length}</span>
        </div>
        <div class="cve2-tile">
          <span class="cve2-tile-lbl">CWE</span>
          <span class="cve2-tile-val mono" dir="ltr">${esc(cve.cwe || '—')}</span>
        </div>
      </div>

      <div class="cve2-layout">
        <div class="cve2-main">
          <section class="panel">
            <div class="panel-head"><h3 class="panel-title">${t('cveOverview')}</h3></div>
            <p class="cve2-desc">${esc(cve.description || '—')}</p>
            <dl class="cve2-facts">
              <div><dt>${t('cvssVector')}</dt><dd class="mono" dir="ltr">${esc(cve.vector || '—')}</dd></div>
              <div><dt>${t('published')}</dt><dd>${fmtDate(cve.published)}</dd></div>
              <div><dt>${t('modified')}</dt><dd>${fmtDate(cve.modified)}</dd></div>
            </dl>
          </section>

          <section class="panel">
            <div class="panel-head"><h3 class="panel-title">${I.list} ${t('cpesTitle')}<span class="count-badge">${cpes.length}</span></h3></div>
            ${cpes.length ? `<div class="table-wrap dash-scroll"><table>
              <thead><tr><th dir="ltr">Part</th><th dir="ltr">Vendor</th><th dir="ltr">Product</th><th dir="ltr">Version</th><th></th></tr></thead>
              <tbody>${cpes.map((cpe) => `<tr>
                <td class="mono" dir="ltr">${esc(cpe.part || '—')}</td>
                <td class="mono" dir="ltr">${esc(cpe.vendor || '—')}</td>
                <td class="mono" dir="ltr">${esc(cpe.product || '—')}</td>
                <td class="mono" dir="ltr">${esc(cpe.version || '*')}</td>
                <td>${cpe.vulnerable ? '<span class="cpe-vuln">✓</span>' : '<span class="muted">—</span>'}</td>
              </tr>`).join('')}</tbody>
            </table></div>` : `<span class="muted">${t('none')}</span>`}
          </section>

          <section class="panel">
            <div class="panel-head"><h3 class="panel-title">${I.external} ${t('refsTitle')}<span class="count-badge">${refs.length}</span></h3></div>
            <ol class="cve2-refs">${refs.map((r, i) => `<li>
                <span class="cve2-ref-n mono">${i + 1}</span>
                <div class="cve2-ref-body">
                  <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(r.url)}</a>
                  ${r.source ? `<span class="cve2-ref-src" dir="ltr">${esc(r.source)}</span>` : ''}
                </div>
              </li>`).join('') || `<li class="muted">${t('none')}</li>`}</ol>
          </section>
        </div>

        <aside class="cve2-side">
          <section class="panel cve2-annex">
            <div class="panel-head"><h3 class="panel-title">${t('cveAnnex')}</h3></div>
            <div class="annex-tabs" role="tablist">
              <button class="annex-tab active" data-atab="lab" role="tab" type="button">${t('cveLab')}</button>
              <button class="annex-tab" data-atab="ai" role="tab" type="button">${t('aiTitle')}</button>
              <button class="annex-tab" data-atab="verify" role="tab" type="button">${t('cveTabVerify')}</button>
            </div>
            <div class="annex-pane active" id="annex-lab" role="tabpanel">
              <div class="lab-block">
                <div class="lab-row">
                  <span class="lab-num">1</span>
                  <div class="lab-meta">
                    <div class="lab-title">${t('cvePlaybook')}</div>
                    <div class="muted small">${t('cvePlaybookDesc')}</div>
                  </div>
                </div>
                <button class="btn btn-sm lab-cta" id="flow-run">${I.plus} ${t('cveMakeFlow')}</button>
                <div id="flow-body"><div class="lab-empty"><span class="lab-empty-ico">${I.network}</span><span>${t('cveFlowEmpty')}</span></div></div>
              </div>
              <div class="lab-block">
                <div class="lab-row">
                  <span class="lab-num">2</span>
                  <div class="lab-meta">
                    <div class="lab-title">${t('cvePocPy')}</div>
                    <div class="muted small">${t('cvePocPyDesc')}</div>
                  </div>
                </div>
                <button class="btn btn-sm lab-cta" id="poc-run">${I.plus} ${t('cveMakePoc')}</button>
                <div id="poc-body"><div class="lab-empty"><span class="lab-empty-ico">${I.bug}</span><span>${t('cvePocEmpty')}</span></div></div>
              </div>
              <div class="lab-block">
                <div class="lab-row">
                  <span class="lab-num">3</span>
                  <div class="lab-meta">
                    <div class="lab-title">${t('cveReport')}</div>
                    <div class="muted small">${t('cveReportDesc')}</div>
                  </div>
                </div>
                <button class="btn btn-sm lab-cta" id="report-run">${I.plus} ${t('cveMakeReport')}</button>
                <div id="report-body"></div>
              </div>
            </div>
            <div class="annex-pane" id="annex-ai" role="tabpanel">
              <div class="annex-bar">
                <button class="btn btn-sm" id="ai-run">${I.plus} ${t('aiRun')}</button>
              </div>
              <div id="ai-body"><p class="muted small">${t('aiEmpty')}</p></div>
            </div>
            <div class="annex-pane" id="annex-verify" role="tabpanel">
              <div class="annex-bar">
                <button class="btn btn-sm" id="verify-run">${I.search} ${t('verifyRun')}</button>
              </div>
              <div id="verify-body"><p class="muted small">${t('verifyEmpty')}</p></div>
            </div>
          </section>
        </aside>
      </div>`;
    $('#cve-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(cve.cveId);
        toast(t('cveCopied'));
      } catch {
        toast(t('fail'), true);
      }
    });
    wireCveAi(cve.cveId);
    wireCveVerify(cve.cveId);
    wireCveFlow(cve.cveId);
    wireCvePoc(cve.cveId);
    wireCveReport(cve.cveId);
    wireCveAnnex();
  } catch (error) {
    const box = $('#detail');
    if (box) box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

/* ------------------------------ Assets ------------------------------ */

const assetsState = { list: [], q: '', level: '', status: '', sort: 'score', view: 'list', grouped: false, selected: new Set(), topo: null, collapsedGroups: new Set(), loc: new Map() };

const CRIT_KEYS = { low: 'critLow', medium: 'critMedium', high: 'critHigh', critical: 'critCritical' };

function hostOf(url) {
  if (!url) return '—';
  try { return new URL(url).hostname; } catch { return url; }
}

function criticalityLabel(criticality) {
  return t(CRIT_KEYS[criticality] || CRIT_KEYS.medium);
}

function sevDotsHtml(sev) {
  const parts = [
    ['C', sev.critical, 'crit'],
    ['H', sev.high, 'high'],
    ['M', sev.medium, 'med'],
    ['L', sev.low, 'low'],
  ];
  const shown = parts.filter(([, n]) => n > 0);
  if (!shown.length) return '<span class="sev-none">—</span>';
  return `<span class="sev-dots" dir="ltr">${shown.map(([k, n, cls]) => `<span class="sev-seg ${cls}">${k}${n}</span>`).join('')}</span>`;
}

function assetCardHtml(a) {
  const assessment = a.assessment || { level: 'none', score: 0, certainOpen: 0, possibleOpen: 0, bySeverity: {} };
  const suspended = a.status === 'suspended';
  const vp = [a.vendor, a.product].filter(Boolean).join(':') || '—';
  return `
  <div class="asset-card ${suspended ? 'suspended' : ''}" data-id="${a.id}">
    <div class="asset-card-head">
      <div class="asset-ident">
        <span class="favicon" aria-hidden="true">${esc((a.name || 'A').trim().charAt(0).toUpperCase())}</span>
        <div class="asset-titles">
          <a class="asset-name" dir="auto" href="#asset/${a.id}">${esc(a.name)}</a>
          <span class="asset-host mono" dir="ltr">${esc(hostOf(a.url))}</span>
        </div>
      </div>
      <span class="asset-status ${suspended ? 'sus' : 'act'}">${suspended ? t('assetsSuspended') : t('assetsActive')}</span>
    </div>
    <div class="asset-card-meta">
      <span class="asset-crit crit-${esc(a.criticality || 'medium')}">${esc(criticalityLabel(a.criticality))}</span>
      <span class="asset-vp mono" dir="ltr">${esc(vp)}${a.version ? ` <b class="asset-ver">v${esc(a.version)}</b>` : ''}</span>
    </div>
    <div class="asset-card-risk">
      ${levelPill(assessment.level, true)}
      <span class="asset-score">${assessment.score ?? 0}</span>
      <span class="asset-score-label">${t('score')}</span>
    </div>
    <div class="asset-card-open">
      <span class="aoc certain"><b>${assessment.certainOpen ?? 0}</b> ${t('certainVulns')}</span>
      <span class="aoc possible"><b>${assessment.possibleOpen ?? 0}</b> ${t('possibleVulns')}</span>
      ${sevDotsHtml(assessment.bySeverity || {})}
    </div>
    <div class="asset-card-actions">
      <a class="btn btn-ghost btn-sm" href="#asset/${a.id}">${t('view')} ${I.external}</a>
    </div>
  </div>`;
}

function statTile(label, value, cls, attrs) {
  return `<button type="button" class="stat-tile ${cls}" ${attrs}>
    <span class="stat-num">${value}</span>
    <span class="stat-lbl">${esc(label)}</span>
  </button>`;
}

function renderAssetStats(list) {
  const by = { total: list.length, active: 0, suspended: 0, critical: 0, high: 0, medium: 0, low: 0, none: 0 };
  list.forEach((a) => {
    const sev = (a.assessment && a.assessment.bySeverity) || {};
    const findings = (sev.critical || 0) + (sev.high || 0) + (sev.medium || 0) + (sev.low || 0);
    by.critical += sev.critical > 0 ? 1 : 0;
    by.high += sev.high > 0 ? 1 : 0;
    by.medium += sev.medium > 0 ? 1 : 0;
    by.low += sev.low > 0 ? 1 : 0;
    if (!findings) by.none += 1;
    if (a.status === 'suspended') by.suspended += 1; else by.active += 1;
  });
  $('#asset-stats').innerHTML = `
    <div class="asset-summary">
      ${statTile(t('assetsTotal'), by.total, 'total', 'data-stat="total"')}
      <span class="stat-sep"></span>
      ${statTile(t('uiCriticalAssets'), by.critical, 'sev-critical', 'data-stat="level" data-value="critical"')}
      ${statTile(t('uiHighAssets'), by.high, 'sev-high', 'data-stat="level" data-value="high"')}
      ${statTile(t('uiNoFindings'), by.none, 'sev-none', 'data-stat="level" data-value="none"')}
      <span class="stat-sep"></span>
      ${statTile(t('assetsSuspended'), by.suspended, 'status-suspended', 'data-stat="status" data-value="suspended"')}
    </div>`;
  updateStatActive();
}

function updateStatActive() {
  $$('#asset-stats .stat-tile').forEach((tile) => {
    let on = false;
    if (tile.dataset.stat === 'level') on = assetsState.level === tile.dataset.value;
    else if (tile.dataset.stat === 'status') on = assetsState.status === tile.dataset.value;
    tile.classList.toggle('active', on);
  });
}

function onStatClick(event) {
  const tile = event.target.closest('.stat-tile');
  if (!tile) return;
  if (tile.dataset.stat === 'total') {
    assetsState.level = '';
    assetsState.status = '';
    const l = $('#a-level'); if (l) l.value = '';
    const s = $('#a-status'); if (s) s.value = '';
  } else if (tile.dataset.stat === 'level') {
    assetsState.level = assetsState.level === tile.dataset.value ? '' : tile.dataset.value;
    const l = $('#a-level'); if (l) l.value = assetsState.level;
  } else if (tile.dataset.stat === 'status') {
    assetsState.status = assetsState.status === tile.dataset.value ? '' : tile.dataset.value;
    const s = $('#a-status'); if (s) s.value = assetsState.status;
  }
  updateStatActive();
  renderAssetGrid();
}

function filteredAssets() {
  const q = assetsState.q.trim().toLowerCase();
  let out = assetsState.list.filter((a) => {
    if (assetsState.level) {
      const sev = (a.assessment && a.assessment.bySeverity) || {};
      if (assetsState.level === 'none') {
        const findings = (sev.critical || 0) + (sev.high || 0) + (sev.medium || 0) + (sev.low || 0);
        if (findings > 0) return false;
      } else if (!(sev[assetsState.level] > 0)) {
        return false;
      }
    }
    if (assetsState.status && a.status !== assetsState.status) return false;
    if (!q) return true;
    return [a.name, a.url, a.vendor, a.product, a.version].some((v) => v && String(v).toLowerCase().includes(q));
  });
  if (assetsState.sort === 'name') {
    out = out.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  } else if (assetsState.sort === 'updated') {
    out = out.slice().sort((a, b) => (new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)));
  } else {
    out = out.slice().sort((a, b) => ((b.assessment ? b.assessment.score : 0) - (a.assessment ? a.assessment.score : 0)));
  }
  return out;
}

function assetSevBar(level) {
  return `<span class="sev-bar ${esc(level || 'none')}" aria-hidden="true"></span>`;
}

function assetRowHtml(a, nodeKey, ancestors) {
  const assessment = a.assessment || { level: 'none', score: 0, certainOpen: 0, possibleOpen: 0, bySeverity: {} };
  const level = assessment.level || 'none';
  const suspended = a.status === 'suspended';
  const checked = assetsState.selected.has(a.id);
  const total = (assessment.certainOpen ?? 0) + (assessment.possibleOpen ?? 0);
  const hidden = ancestors.some((k) => assetsState.collapsedGroups.has(k));
  return `<tr class="asset-row sev-${esc(level)}${suspended ? ' suspended' : ''}${checked ? ' selected' : ''}" data-id="${a.id}" data-group="${esc(nodeKey)}" data-ancestors="${esc(ancestors.join(' '))}"${hidden ? ' hidden' : ''}>
    <td class="col-check"><input type="checkbox" data-select="${a.id}" ${checked ? 'checked' : ''} aria-label="${t('selectAll')}"></td>
    <td class="col-name"><div class="cell-name">
      <span class="asset-favicon" aria-hidden="true">${esc((a.name || 'A').trim().charAt(0).toUpperCase())}</span>
      <span class="asset-titles">
        <a class="asset-name" dir="auto" href="#asset/${a.id}">${esc(a.name)}</a>
        <span class="asset-host mono" dir="ltr">${esc(hostOf(a.url))}</span>
      </span>
    </div></td>
    <td class="col-sev"><div class="cell-inline">${assetSevBar(level)}${levelPill(level, true)}</div></td>
    <td class="col-vulns"><div class="cell-inline"><span class="vuln-total">${total}</span>${sevDotsHtml(assessment.bySeverity || {})}</div></td>
    <td><span class="asset-status ${suspended ? 'sus' : 'act'}">${suspended ? t('assetsSuspended') : t('assetsActive')}</span></td>
    <td class="col-actions">
      <a class="btn btn-ghost btn-sm" href="#asset/${a.id}" aria-label="${t('view')} ${esc(a.name)}">${t('view')} ${I.external}</a>
    </td>
  </tr>`;
}

function groupAggSeverity(assets) {
  const agg = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const a of assets) {
    const by = (a.assessment && a.assessment.bySeverity) || {};
    agg.critical += by.critical || 0;
    agg.high += by.high || 0;
    agg.medium += by.medium || 0;
    agg.low += by.low || 0;
  }
  return agg;
}

/** Build a container → service → task tree of the visible assets. */
function buildAssetTree(shown) {
  const topo = assetsState.topo;
  const byId = new Map(shown.map((a) => [a.id, a]));
  const used = new Set();
  const nodes = [];
  if (topo && Array.isArray(topo.containers)) {
    for (const container of topo.containers) {
      const cNode = { key: `c-${container.id}`, kind: 'container', label: container.name, icon: I.database, services: [] };
      for (const service of container.services || []) {
        const sNode = { key: `s-${service.id}`, kind: 'service', label: service.name, icon: I.server, tasks: [], assets: [] };
        for (const a of service.assets || []) {
          if (byId.has(a.id)) { sNode.assets.push(byId.get(a.id)); used.add(a.id); }
        }
        for (const task of service.tasks || []) {
          const tNode = { key: `t-${task.id}`, kind: 'task', label: task.name, icon: I.folder, assets: [] };
          for (const a of task.assets || []) {
            if (byId.has(a.id)) { tNode.assets.push(byId.get(a.id)); used.add(a.id); }
          }
          if (tNode.assets.length) sNode.tasks.push(tNode);
        }
        if (sNode.assets.length || sNode.tasks.length) cNode.services.push(sNode);
      }
      if (cNode.services.length) nodes.push(cNode);
    }
  }
  const rest = shown.filter((a) => !used.has(a.id));
  if (rest.length) {
    nodes.push({ key: 'unassigned', kind: 'container', label: t('unassignedGroup'), icon: I.alert, services: [], assets: rest });
  }
  const allAssets = [];
  for (const node of nodes) allAssets.push(...fillCounts(node));
  return { nodes, allAssets };
}

function fillCounts(node) {
  if (node.kind === 'task') {
    node.count = node.assets.length;
    node.sev = groupAggSeverity(node.assets);
    return node.assets;
  }
  let all = [...(node.assets || [])];
  const children = node.kind === 'service' ? node.tasks : node.services;
  for (const child of children) all = all.concat(fillCounts(child));
  node.count = all.length;
  node.sev = groupAggSeverity(all);
  return all;
}

function groupNodeRow(node, ancestors) {
  const collapsed = assetsState.collapsedGroups.has(node.key);
  const hidden = ancestors.some((k) => assetsState.collapsedGroups.has(k));
  const level = node.kind === 'container' ? '1' : node.kind === 'service' ? '2' : '3';
  return `<tr class="group-row lvl-${level}${collapsed ? ' collapsed' : ''}" data-node="${esc(node.key)}" data-ancestors="${esc(ancestors.join(' '))}"${hidden ? ' hidden' : ''}>
    <td colspan="6"><div class="group-inner">
      <button type="button" class="group-toggle" data-toggle-group="${esc(node.key)}" aria-expanded="${!collapsed}">${I.chevron}</button>
      <span class="group-ico">${node.icon}</span>
      <span class="group-name">${esc(node.label)}</span>
      <span class="group-count">${node.count ?? 0}</span>
      <span class="group-sev">${sevDotsHtml(node.sev || {})}</span>
    </div></td>
  </tr>`;
}

function renderGroupNodes(nodes, ancestors) {
  let html = '';
  for (const node of nodes) {
    html += groupNodeRow(node, ancestors);
    const chain = ancestors.concat(node.key);
    if (node.kind === 'service') {
      for (const a of node.assets) html += assetRowHtml(a, node.key, chain);
      for (const task of node.tasks) html += renderGroupNodes([task], chain);
    } else if (node.assets) {
      for (const a of node.assets) html += assetRowHtml(a, node.key, chain);
    } else {
      html += renderGroupNodes(node.services, chain);
    }
  }
  return html;
}

function assetTableHtml(tree) {
  const allSelected = tree.allAssets.length > 0 && tree.allAssets.every((a) => assetsState.selected.has(a.id));
  return `<div class="table-wrap asset-table-wrap" tabindex="0" role="region" aria-label="${t('assetsList')}">
    <table class="asset-table">
      <thead><tr>
        <th class="col-check"><input type="checkbox" id="a-select-all" ${allSelected ? 'checked' : ''} aria-label="${t('selectAll')}"></th>
        <th>${t('colName')}</th>
        <th>${t('colSeverity')}</th>
        <th>${t('colVulns')}</th>
        <th>${t('colStatus')}</th>
        <th class="col-actions">${t('lrActions')}</th>
      </tr></thead>
      <tbody>${tree.nodes ? renderGroupNodes(tree.nodes, []) : tree.allAssets.map((a) => assetRowHtml(a, '', [])).join('')}</tbody>
    </table>
  </div>`;
}

function applyGroupVisibility() {
  $$('#asset-grid tr[data-ancestors]').forEach((row) => {
    const anc = (row.dataset.ancestors || '').split(' ').filter(Boolean);
    row.hidden = anc.some((k) => assetsState.collapsedGroups.has(k));
  });
  $$('#asset-grid .group-row').forEach((row) => {
    const key = row.dataset.node;
    if (key) row.classList.toggle('collapsed', assetsState.collapsedGroups.has(key));
  });
}

function bulkBarHtml() {
  const n = assetsState.selected.size;
  if (!n) return '';
  return `<div class="bulk-bar">
    <span class="bulk-count">${t('selectedCount')}: <b>${n}</b></span>
    <button class="btn btn-sm" id="a-bulk-rematch">${I.refresh} ${t('rematchSelected')}</button>
    <button class="btn btn-ghost btn-sm" id="a-bulk-clear">${t('clearSelection')}</button>
  </div>`;
}

function renderAssetGrid() {
  const grid = $('#asset-grid');
  const shown = filteredAssets();
  $('#a-count').textContent = `${shown.length} / ${assetsState.list.length}`;
  const bulk = $('#asset-bulk');
  if (bulk) bulk.innerHTML = bulkBarHtml();
  if (!assetsState.list.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">${I.server}</span>
        <p class="empty-title">${t('noAssets')}</p>
        <button class="btn btn-sm" id="a-empty-add">${I.plus} ${t('addAsset')}</button>
      </div>`;
    $('#a-empty-add').addEventListener('click', () => openAssetModal());
    return;
  }
  if (!shown.length) {
    grid.innerHTML = `<div class="empty-state"><span class="empty-icon">${I.search}</span><p class="empty-title">${t('noResults')}</p></div>`;
    return;
  }
  grid.innerHTML = assetsState.view === 'cards'
    ? `<div class="asset-grid">${shown.map(assetCardHtml).join('')}</div>`
    : assetTableHtml(assetsState.grouped ? buildAssetTree(shown) : { allAssets: shown });
}

async function bulkRematch() {
  const ids = [...assetsState.selected];
  if (!ids.length) return;
  try {
    for (const id of ids) {
      await api(`/api/assets/${id}/match`, { method: 'POST' });
    }
    toast(t('bulkRematched'));
    assetsState.selected.clear();
    await loadAssets();
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

async function toggleAsset(asset) {
  const suspending = asset.status !== 'suspended';
  if (!window.confirm(t(suspending ? 'suspendConfirm' : 'resumeConfirm'))) return;
  try {
    await api(`/api/assets/${asset.id}/${suspending ? 'suspend' : 'resume'}`, { method: 'POST' });
    toast(t(suspending ? 'toggledSuspended' : 'toggledResumed'));
    await loadAssets();
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

async function rematchAsset(asset) {
  try {
    const result = await api(`/api/assets/${asset.id}/match`, { method: 'POST' });
    toast(`${t('rematched')} ${result.matched}`);
    await loadAssets();
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

async function deleteAsset(asset) {
  if (!window.confirm(t('deleteConfirm'))) return;
  try {
    await api(`/api/assets/${asset.id}`, { method: 'DELETE' });
    toast(t('deleted'));
    await loadAssets();
  } catch (error) {
    toast(`${t('fail')} ${error.message}`, true);
  }
}

function topoServices(topo) {
  const out = [];
  ((topo && topo.containers) || []).forEach((c) => {
    (c.services || []).forEach((s) => out.push({ id: s.id, name: s.name, containerId: c.id, containerName: c.name, tasks: s.tasks || [] }));
  });
  return out;
}

function openAssetModal(asset) {
  const editing = Boolean(asset && asset.id);
  const a = asset || { name: '', vendor: '', product: '', version: '', url: '', criticality: 'medium' };
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="am-title">
      <div class="modal-head">
        <h3 id="am-title">${editing ? I.edit : I.plus} ${t(editing ? 'editAsset' : 'addAsset')}</h3>
        <button class="modal-x" data-close type="button" aria-label="${t('cancel')}">&times;</button>
      </div>
      <div class="modal-body">
        ${!editing ? `<p class="form-intro">${t('uiAddHint')}</p>` : ''}
        <div class="field"><label for="am-name">${t('name')} *</label><input id="am-name" required value="${esc(a.name || '')}" placeholder="${LANG === 'ar' ? 'الموقع الرئيسي' : 'Company website'}" /></div>
        <div class="field"><label for="am-url">${t('url')}</label><input id="am-url" type="url" dir="ltr" value="${esc(a.url || '')}" placeholder="https://example.com" /><small class="muted">${t('uiScanHint')}</small></div>
        ${editing ? `<div class="form-row">
          <div class="field"><label for="am-vendor">Vendor</label><input id="am-vendor" value="${esc(a.vendor || '')}" placeholder="apache" /></div>
          <div class="field"><label for="am-product">Product</label><input id="am-product" value="${esc(a.product || '')}" placeholder="http_server" /></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="am-version">${t('version')}</label><input id="am-version" value="${esc(a.version || '')}" placeholder="2.4.49" /></div>
          <div class="field"><label for="am-criticality">${t('criticality')}</label>
            <select id="am-criticality">
              ${['low', 'medium', 'high', 'critical'].map((c) => `<option value="${c}" ${a.criticality === c ? 'selected' : ''}>${t(CRIT_KEYS[c])}</option>`).join('')}
            </select>
          </div>
        </div>` : ''}
        <details class="optional-placement" ${editing && (a.serviceId || a.taskId) ? 'open' : ''}><summary>${t('uiOptionalPlacement')}</summary>
        <div class="field">
          <div class="placement-row">
            <select id="am-container" aria-label="${t('navContainers')}"><option value="">…</option></select>
            <select id="am-service" aria-label="${t('noService')}" disabled><option value="">…</option></select>
            <select id="am-task" aria-label="${t('noTask')}" disabled><option value="">…</option></select>
          </div>
        </div></details>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-close>${t('cancel')}</button>
        <button type="button" class="btn" id="am-save">${t(editing ? 'save' : 'uiAddScan')}</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const previousFocus = document.activeElement;
  const shell = $('.shell');
  shell.inert = true;
  const close = () => {
    document.removeEventListener('keydown', escHandler);
    overlay.remove();
    shell.inert = false;
    if (previousFocus?.isConnected) previousFocus.focus();
  };
  const escHandler = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const inputs = $$('button, input, select, summary', overlay).filter((el) => !el.disabled && el.getClientRects().length);
      const first = inputs[0], last = inputs[inputs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', escHandler);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-close]')) close();
  });

  const cSel = overlay.querySelector('#am-container');
  const sSel = overlay.querySelector('#am-service');
  const tSel = overlay.querySelector('#am-task');
  const origService = asset && asset.serviceId ? String(asset.serviceId) : '';
  const origTask = asset && asset.taskId ? String(asset.taskId) : '';
  overlay.querySelector('#am-name').focus();

  (async () => {
    let topo = assetsState.topo;
    if (!topo) {
      try { topo = await api('/api/topology'); assetsState.topo = topo; } catch { topo = null; }
    }
    const containers = (topo && topo.containers) || [];
    const services = topoServices(topo);
    cSel.innerHTML = `<option value="">${esc(t('noContainer'))}</option>`
      + containers.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    const fillServices = (containerId) => {
      const list = containerId ? services.filter((s) => String(s.containerId) === String(containerId)) : services;
      sSel.innerHTML = `<option value="">${esc(t('noService'))}</option>`
        + list.map((s) => `<option value="${s.id}">${esc(containerId ? s.name : `${s.containerName} › ${s.name}`)}</option>`).join('');
      sSel.disabled = false;
    };
    const fillTasks = (serviceId) => {
      const svc = services.find((s) => String(s.id) === String(serviceId));
      const tasks = svc ? svc.tasks : [];
      tSel.innerHTML = `<option value="">${esc(t('noTask'))}</option>`
        + tasks.map((tk) => `<option value="${tk.id}">${esc(tk.name)}</option>`).join('');
      tSel.disabled = !tasks.length;
    };
    let curService = origService;
    if (!curService && origTask) {
      const owner = services.find((s) => s.tasks.some((tk) => String(tk.id) === origTask));
      if (owner) curService = String(owner.id);
    }
    const curContainer = curService ? (services.find((s) => String(s.id) === curService) || {}).containerId : '';
    if (curContainer) cSel.value = String(curContainer);
    fillServices(cSel.value);
    if (curService) sSel.value = curService;
    fillTasks(sSel.value);
    if (origTask) tSel.value = origTask;
    cSel.addEventListener('change', () => { fillServices(cSel.value); sSel.value = ''; fillTasks(''); tSel.value = ''; });
    sSel.addEventListener('change', () => { fillTasks(sSel.value); tSel.value = ''; });
  })();

  overlay.querySelector('#am-save').addEventListener('click', async () => {
    const name = overlay.querySelector('#am-name').value.trim();
    if (!name) { overlay.querySelector('#am-name').focus(); return toast(t('nameRequired'), true); }
    if (!overlay.querySelector('#am-url').reportValidity()) return;
    const serviceVal = sSel.value;
    const taskVal = tSel.value;
    const body = {
      name,
      url: overlay.querySelector('#am-url').value.trim() || undefined,
    };
    if (editing) {
      body.vendor = overlay.querySelector('#am-vendor').value.trim();
      body.product = overlay.querySelector('#am-product').value.trim();
      body.version = overlay.querySelector('#am-version').value.trim();
      body.criticality = overlay.querySelector('#am-criticality').value;
    } else if (taskVal) {
      body.taskId = Number(taskVal);
    } else if (serviceVal) {
      body.serviceId = Number(serviceVal);
    }
    const btn = overlay.querySelector('#am-save');
    btn.disabled = true;
    btn.innerHTML = editing ? t('save') : t('detecting');
    try {
      await api(editing ? `/api/assets/${a.id}` : '/api/assets', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (editing && (serviceVal !== origService || taskVal !== origTask)) {
        await api(`/api/assets/${a.id}/assign`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ serviceId: serviceVal ? Number(serviceVal) : null, taskId: taskVal ? Number(taskVal) : null }),
        });
      }
      toast(t(editing ? 'saved' : 'added'));
      close();
      if (document.getElementById('asset-grid')) {
        await loadAssets();
      } else if (editing) {
        renderAssetDetail(a.id);
      } else {
        location.hash = '#assets';
      }
    } catch (error) {
      toast(`${t('fail')} ${error.message}`, true);
      btn.disabled = false;
      btn.innerHTML = t(editing ? 'save' : 'uiAddScan');
    }
  });
}

async function loadAssets() {
  const grid = $('#asset-grid');
  const stats = $('#asset-stats');
  grid.innerHTML = skeleton(4);
  stats.innerHTML = skeleton(2);
  try {
    const list = await api('/api/assets');
    assetsState.list = list;
    assetsState.topo = await api('/api/topology').catch(() => null);
    const liveIds = new Set(list.map((a) => a.id));
    assetsState.selected = new Set([...assetsState.selected].filter((id) => liveIds.has(id)));
    renderAssetStats(list);
    renderAssetGrid();
  } catch (error) {
    grid.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
    stats.innerHTML = '';
  }
}

/* ------------------------------ Master containers ------------------------------ */

async function renderAssetContainers() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <div class="dash-kicker">ASSETS · CONTAINERS</div>
        <h2 class="page-title">${I.database} ${t('containersTitle')}</h2>
        <p class="page-sub">${t('contSub')}</p>
      </div>
    </div>
    <div class="dash-kpis" id="cont-kpis">${kpiSkeletons(3)}</div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">${I.list} ${t('containersTitle')} <span class="count-badge" id="cont-count"></span></h3>
      </div>
      <div class="cont-addrow">
        <input id="cont-name" maxlength="200" placeholder="${t('containerPh')}" />
        <button class="btn btn-sm" id="cont-add">${I.plus} ${t('addContainer')}</button>
      </div>
      <div id="cont-list">${skeleton(4)}</div>
    </div>`;

  $('#cont-add').addEventListener('click', createContainer);
  $('#cont-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') createContainer(); });
  await loadContainers();
}

async function createContainer() {
  const input = $('#cont-name');
  if (!input) return;
  const name = input.value.trim();
  if (!name) { toast(t('nameRequired'), true); input.focus(); return; }
  try {
    await api('/api/containers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    input.value = '';
    toast(t('created'));
    await loadContainers();
  } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
}

async function loadContainers() {
  const box = $('#cont-list');
  if (!box) return;
  box.innerHTML = skeleton(4);
  try {
    const tree = await api('/api/topology');
    const containers = (tree && tree.containers) || [];
    const kpis = $('#cont-kpis');
    if (kpis) {
      const services = containers.flatMap((c) => c.services || []);
      const assetCount = services.reduce((n, s) => n
        + (s.assets || []).length
        + (s.tasks || []).reduce((m, tk) => m + ((tk.assets || []).length), 0), 0);
      kpis.innerHTML = [
        { cls: 'total', label: t('containersTitle'), value: containers.length },
        { cls: 'info', label: t('contServices'), value: services.length },
        { cls: 'info', label: t('contAssets'), value: assetCount },
      ].map((k) => `
        <div class="dash-stat sev-${k.cls}">
          <div class="dash-stat-label">${esc(k.label)}</div>
          <div class="dash-stat-value">${fmtNum(k.value)}</div>
        </div>`).join('');
    }
    const cc = $('#cont-count');
    if (cc) cc.textContent = fmtNum(containers.length);
    if (!containers.length) { box.innerHTML = `<p class="muted">${t('contNoContainers')}</p>`; return; }
    box.innerHTML = containers.map(contCardHtml).join('');
    wireContainerCards(box);
  } catch (error) {
    box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

function contCardHtml(c) {
  const services = c.services || [];
  const tasks = services.flatMap((s) => s.tasks || []);
  const assets = services.flatMap((s) => [...(s.assets || []), ...((s.tasks || []).flatMap((tk) => tk.assets || []))]);
  const counts = mergeCounts(assets.map((a) => ({ counts: assetCounts(a) })));
  return `<div class="cont-card" data-id="${c.id}">
    <div class="cont-head">
      <span class="cont-ico">${I.database}</span>
      <div class="cont-titles">
        <span class="cont-name" data-name>${esc(c.name)}</span>
        <span class="muted small">${fmtNum(services.length)} ${t('contServices')} · ${fmtNum(tasks.length)} ${t('contTasks')} · ${fmtNum(assets.length)} ${t('contAssets')}</span>
      </div>
      <span class="cont-sev">${sevDotsHtml(counts)}</span>
      <div class="cont-actions">
        <button class="btn btn-ghost btn-sm" data-act="rename" type="button">${I.edit} ${t('rename')}</button>
        <button class="btn btn-danger btn-sm" data-act="delete" type="button">${I.trash} ${t('delete')}</button>
      </div>
    </div>
    <div class="cont-edit" hidden>
      <input maxlength="200" value="${esc(c.name)}" />
      <button class="btn btn-sm" data-act="save" type="button">${t('save')}</button>
      <button class="btn btn-ghost btn-sm" data-act="cancel" type="button">${t('cancel')}</button>
    </div>
  </div>`;
}

function wireContainerCards(box) {
  box.querySelectorAll('.cont-card').forEach((card) => {
    const id = Number(card.dataset.id);
    const nameEl = card.querySelector('[data-name]');
    const editBox = card.querySelector('.cont-edit');
    const input = editBox.querySelector('input');
    card.addEventListener('click', async (e) => {
      if (e.target.closest('input, a')) return;
      const btn = e.target.closest('[data-act]');
      if (!btn) { window.location.hash = `#assets/containers/${id}`; return; }
      const act = btn.dataset.act;
      if (act === 'rename') { editBox.hidden = false; input.focus(); input.select(); }
      else if (act === 'cancel') { editBox.hidden = true; input.value = nameEl.textContent; }
      else if (act === 'save') {
        const name = input.value.trim();
        if (!name) { toast(t('nameRequired'), true); input.focus(); return; }
        btn.disabled = true;
        try {
          await api(`/api/containers/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
          toast(t('saved'));
          await loadContainers();
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
      } else if (act === 'delete') {
        if (!window.confirm(t('deleteContainerC'))) return;
        btn.disabled = true;
        try {
          await api(`/api/containers/${id}`, { method: 'DELETE' });
          toast(t('deleted'));
          await loadContainers();
        } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
      }
    });
  });
}

async function renderContainerDetail(id) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" href="#assets/containers">${I.back} ${t('navContainers')}</a><div id="cont-detail" data-page="container" data-nid="${id}" data-pid="0">${skeleton(6)}</div>`;
  const box = $('#cont-detail');
  try {
    const tree = await api('/api/topology');
    const c = ((tree && tree.containers) || []).find((x) => x.id === id);
    if (!box) return;
    if (!c) { box.innerHTML = `<p class="muted">${t('dashEmpty')}</p>`; return; }
    const services = c.services || [];
    const tasks = services.flatMap((s) => s.tasks || []);
    const assets = services.flatMap((s) => [...(s.assets || []), ...((s.tasks || []).flatMap((tk) => tk.assets || []))]);
    const counts = mergeCounts(assets.map((a) => ({ counts: assetCounts(a) })));
    box.innerHTML = `
      <div class="page-head">
        <div>
          <div class="dash-kicker">ASSETS · CONTAINER</div>
          <h2 class="page-title">${I.database} <span data-name>${esc(c.name)}</span></h2>
          <p class="page-sub">${fmtNum(services.length)} ${t('contServices')} · ${fmtNum(tasks.length)} ${t('contTasks')} · ${fmtNum(assets.length)} ${t('contAssets')}</p>
        </div>
        <div class="dash-actions" data-kind="container" data-id="${c.id}">
          <button class="btn btn-ghost btn-sm" data-act="rename" type="button">${I.edit} ${t('rename')}</button>
          <button class="btn btn-danger btn-sm" data-act="delete" type="button">${I.trash} ${t('delete')}</button>
        </div>
      </div>
      <div class="cont-edit" id="cont-rename-box" hidden>
        <input maxlength="200" value="${esc(c.name)}" />
        <button class="btn btn-sm" data-act="save" type="button" data-kind="container" data-id="${c.id}">${t('save')}</button>
        <button class="btn btn-ghost btn-sm" data-act="cancel" type="button" data-kind="container" data-id="${c.id}">${t('cancel')}</button>
      </div>
      <div class="dash-kpis" id="cont-d-kpis"></div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">${I.list} ${t('contServices')} <span class="count-badge">${fmtNum(services.length)}</span></h3>
        </div>
        <div id="cont-svcs">${services.map(svcRowHtml).join('') || `<p class="muted">${t('noServices')}</p>`}</div>
        <div class="cont-addsvc" data-kind="container" data-id="${c.id}">
          <input maxlength="200" placeholder="${t('servicePh')}" />
          <button class="btn btn-sm" data-act="addsvc" type="button">${I.plus} ${t('addService')}</button>
        </div>
      </div>`;
    paintKpiStrip('#cont-d-kpis', [
      { cls: 'total', label: t('contServices'), value: services.length, sub: t('contTasks') + ' ' + fmtNum(tasks.length) },
      { cls: 'info', label: t('contTasks'), value: tasks.length, sub: t('contAssets') + ' ' + fmtNum(assets.length) },
      { cls: 'info', label: t('contAssets'), value: assets.length, sub: sevDotsHtml(counts) },
    ]);
    box.addEventListener('click', onDetailAction);
    wireAddInputs(box);
  } catch (error) {
    if (box) box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

function wireAddInputs(box) {
  box.querySelectorAll('.cont-addsvc input').forEach((inp) => {
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const b = inp.closest('.cont-addsvc').querySelector('[data-act]');
        if (b) b.click();
      }
    });
  });
}

function svcAssignRowHtml(kind, id, sid, unassigned, hasAssets) {
  if (!unassigned.length && !hasAssets) return '';
  return `<div class="cont-assign" data-kind="${kind}" data-id="${id}"${kind === 'task' ? ` data-sid="${sid}"` : ''}>
    ${unassigned.length ? `<select><option value="">${t('asSelectAsset')}</option>${unassigned.map((a) => `<option value="${a.id}">${esc(assetDisplayName(a))}</option>`).join('')}</select>
    <button class="btn btn-ghost btn-sm" data-act="assign" type="button">${I.plus} ${t('assign')}</button>` : ''}
    ${hasAssets ? `<button class="btn btn-ghost btn-sm" data-act="unassign-all" type="button">${I.minus} ${t('asUnassignAll')}</button>` : ''}
  </div>`;
}

function techIcon(name) {
  const n = (name || '').toLowerCase();
  if (n.includes('nginx') || n.includes('apache') || n.includes('iis') || n.includes('caddy') || n.includes('traefik')) return I.server;
  if (n.includes('next') || n.includes('react') || n.includes('vue') || n.includes('angular') || n.includes('svelte') || n.includes('nuxt') || n.includes('gatsby')) return I.flame;
  if (n.includes('react') || n.includes('webpack') || n.includes('vite') || n.includes('esbuild') || n.includes('rollup')) return I.flame;
  if (n.includes('node') || n.includes('express') || n.includes('nestjs') || n.includes('fastify') || n.includes('koa')) return I.server;
  if (n.includes('python') || n.includes('django') || n.includes('flask') || n.includes('fastapi') || n.includes('uvicorn') || n.includes('gunicorn')) return I.database;
  if (n.includes('postgres') || n.includes('postgresql') || n.includes('mysql') || n.includes('mariadb') || n.includes('redis') || n.includes('mongo') || n.includes('elasticsearch') || n.includes('sqlite')) return I.database;
  if (n.includes('docker') || n.includes('kubernetes') || n.includes('k8s') || n.includes('helm')) return I.grid;
  if (n.includes('aws') || n.includes('azure') || n.includes('gcp') || n.includes('cloudflare')) return I.cloud;
  if (n.includes('linux') || n.includes('ubuntu') || n.includes('debian') || n.includes('centos') || n.includes('alpine')) return I.server;
  if (n.includes('windows')) return I.grid;
  if (n.includes('git') || n.includes('github') || n.includes('gitlab') || n.includes('bitbucket')) return I.linkIcon;
  if (n.includes('java') || n.includes('spring') || n.includes('maven') || n.includes('gradle')) return I.database;
  if (n.includes('go') || n.includes('golang')) return I.server;
  if (n.includes('rust') || n.includes('cargo')) return I.bug;
  if (n.includes('php') || n.includes('laravel') || n.includes('symfony') || n.includes('wordpress') || n.includes('drupal')) return I.database;
  return I.bug;
}

/* Reachability probe results, keyed by URL. Filled by probeUrls(). */
const reachCache = new Map();

async function probeUrls(urls) {
  const todo = [...new Set(urls.filter(Boolean))].filter((u) => !reachCache.has(u));
  await Promise.all(todo.map(async (u) => {
    try {
      reachCache.set(u, await api(`/api/assets/probe?url=${encodeURIComponent(u)}`));
    } catch (error) {
      reachCache.set(u, { url: u, reachable: false, ip: null, status: null, color: 'red', error: error.message });
    }
  }));
}

function reachBadgeHtml(url) {
  if (!url) return '';
  const r = reachCache.get(url);
  if (!r) return `<span class="reach reach-pending" title="${t('reachChecking')}">…</span>`;
  const label = r.status != null ? String(r.status) : t('reachDown');
  const flag = r.countryCode
    ? `<img class="reach-flag" src="https://flagcdn.com/w20/${esc(r.countryCode.toLowerCase())}.png" width="16" height="12" alt="${esc(r.countryCode)}" title="${esc(r.country || r.countryCode)}" />`
    : '';
  const ip = r.ip ? `<span class="reach-ip">${flag}${esc(r.ip)}</span>` : '';
  return `<span class="reach reach-${r.color}" title="${esc(r.error || label)}"><span class="reach-dot"></span>${esc(label)}${ip}</span>`;
}

/* Fill every reach slot in the box, probing any URL not checked yet. */
async function paintReach(box) {
  const slots = [...box.querySelectorAll('.reach-slot[data-url]')];
  const paint = () => slots.forEach((el) => { el.innerHTML = reachBadgeHtml(el.dataset.url); });
  paint();
  const missing = slots.map((el) => el.dataset.url).filter((u) => u && !reachCache.has(u));
  if (!missing.length) return;
  await probeUrls(missing);
  paint();
}

function assetRow2Html(a) {
  const techs = a.techs || [];
  const techHtml = techs.length
    ? `<span class="asset-techs">${techs.slice(0, 4).map(t => `<span class="tech-chip" title="${esc(t.name)}${t.version ? ' ' + esc(t.version) : ''}">${esc(t.name)}${t.version ? ' <b>' + esc(t.version) + '</b>' : ''}</span>`).join('')}${techs.length > 4 ? ' <span class="tech-more">+' + (techs.length - 4) + '</span>' : ''}</span>`
    : `<span class="muted small">${t('noTechDetected')}</span>`;
  return `<div class="cont-assetrow" data-kind="asset" data-id="${a.id}">
    <a href="#asset/${a.id}">${esc(assetDisplayName(a))}</a>
    <span class="reach-slot" data-url="${esc(a.url || '')}">${reachBadgeHtml(a.url)}</span>
    ${techHtml}
    <button class="icon-btn" data-act="unassign" type="button" title="${t('asUnassign')}">${I.minus}</button>
  </div>`;
}

/* Slim clickable service rows for the container page. */
function svcRowHtml(s) {
  const tasks = s.tasks || [];
  const assetCount = (s.assets || []).length + tasks.reduce((n, tk) => n + ((tk.assets || []).length), 0);
  const counts = mergeCounts([...(s.assets || []), ...tasks.flatMap((tk) => tk.assets || [])].map((a) => ({ counts: assetCounts(a) })));
  return `<a class="cont-card cont-link" href="#assets/services/${s.id}" data-nav="service">
    <div class="cont-head">
      <span class="cont-ico">${I.server}</span>
      <div class="cont-titles">
        <span class="cont-name">${esc(s.name)}</span>
        <span class="muted small">${fmtNum(tasks.length)} ${t('contTasks')} · ${fmtNum(assetCount)} ${t('contAssets')}</span>
      </div>
      <span class="cont-sev">${sevDotsHtml(counts)}</span>
    </div>
  </a>`;
}

/* Clickable task rows for the service page. */
function svcTaskRowHtml(tk) {
  const counts = mergeCounts((tk.assets || []).map((a) => ({ counts: assetCounts(a) })));
  return `<a class="cont-svc" href="#assets/tasks/${tk.id}" data-kind="task" data-id="${tk.id}">
    ${I.folder}<span data-name>${esc(tk.name)}</span>
    <span class="muted small">${fmtNum((tk.assets || []).length)}</span>
    ${sevDotsHtml(counts)}
    <button class="icon-btn" data-act="rename" type="button" title="${t('rename')}">${I.edit}</button>
    <button class="icon-btn" data-act="delete" type="button" title="${t('delete')}">${I.trash}</button>
  </a>
  <div class="cont-edit" data-kind="task" data-id="${tk.id}" hidden>
    <input maxlength="200" value="${esc(tk.name)}" />
    <button class="btn btn-sm" data-act="save" type="button">${t('save')}</button>
    <button class="btn btn-ghost btn-sm" data-act="cancel" type="button">${t('cancel')}</button>
  </div>`;
}

function findService(tree, sid) {
  for (const c of (tree && tree.containers) || []) {
    const s = (c.services || []).find((x) => x.id === sid);
    if (s) return { c, s };
  }
  return {};
}

function findTask(tree, tid) {
  for (const c of (tree && tree.containers) || []) {
    for (const s of c.services || []) {
      const tk = (s.tasks || []).find((x) => x.id === tid);
      if (tk) return { c, s, tk };
    }
  }
  return {};
}

function unassignedAssets(allAssets) {
  return (allAssets || [])
    .filter((a) => a.serviceId == null && a.taskId == null)
    .sort((x, y) => assetDisplayName(x).localeCompare(assetDisplayName(y)));
}

function rerenderDetail() {
  const box = $('#cont-detail');
  if (!box) return Promise.resolve();
  const nid = Number(box.dataset.nid);
  if (box.dataset.page === 'service') return renderServiceDetail(nid);
  if (box.dataset.page === 'task') return renderTaskDetail(nid);
  return renderContainerDetail(nid);
}

async function renderServiceDetail(sid) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" id="cont-back" href="#assets/containers">${I.back}</a><div id="cont-detail" data-page="service" data-nid="${sid}" data-pid="0">${skeleton(6)}</div>`;
  const box = $('#cont-detail');
  try {
    const [tree, allAssets] = await Promise.all([
      api('/api/topology'),
      api('/api/assets').catch(() => []),
    ]);
    const found = findService(tree, sid);
    if (!box) return;
    if (!found.s) { box.innerHTML = `<p class="muted">${t('dashEmpty')}</p>`; return; }
    const { c, s } = found;
    box.dataset.pid = String(c.id);
    const back = $('#cont-back');
    if (back) back.innerHTML = `${I.back} ${esc(c.name)}`;
    const tasks = s.tasks || [];
    const directAssets = s.assets || [];
    const assetCount = directAssets.length + tasks.reduce((n, tk) => n + ((tk.assets || []).length), 0);
    const counts = mergeCounts([...directAssets, ...tasks.flatMap((tk) => tk.assets || [])].map((a) => ({ counts: assetCounts(a) })));
    const unassigned = unassignedAssets(allAssets);
    box.innerHTML = `
      <div class="page-head">
        <div>
          <div class="dash-kicker">ASSETS · SERVICE</div>
          <h2 class="page-title">${I.server} <span data-name>${esc(s.name)}</span></h2>
          <p class="page-sub">${esc(c.name)} · ${fmtNum(tasks.length)} ${t('contTasks')} · ${fmtNum(assetCount)} ${t('contAssets')}</p>
        </div>
        <div class="dash-actions" data-kind="service" data-id="${s.id}">
          <button class="btn btn-ghost btn-sm" data-act="rename" type="button">${I.edit} ${t('rename')}</button>
          <button class="btn btn-danger btn-sm" data-act="delete" type="button">${I.trash} ${t('delete')}</button>
        </div>
      </div>
      <div class="cont-edit" id="cont-rename-box" hidden>
        <input maxlength="200" value="${esc(s.name)}" />
        <button class="btn btn-sm" data-act="save" type="button" data-kind="service" data-id="${s.id}">${t('save')}</button>
        <button class="btn btn-ghost btn-sm" data-act="cancel" type="button" data-kind="service" data-id="${s.id}">${t('cancel')}</button>
      </div>
      <div class="dash-kpis" id="cont-d-kpis"></div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">${I.list} ${t('contTasks')} <span class="count-badge">${fmtNum(tasks.length)}</span></h3>
        </div>
        <div>${tasks.map(svcTaskRowHtml).join('') || `<p class="muted">${t('dashEmpty')}</p>`}</div>
        <div class="cont-addsvc" data-kind="service" data-id="${s.id}">
          <input maxlength="200" placeholder="${t('taskPh')}" />
          <button class="btn btn-sm" data-act="addtask" type="button">${I.plus} ${t('addTask')}</button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3 class="panel-title">${t('assign')}</h3></div>
        ${svcAssignRowHtml('service', s.id, 0, unassigned, assetCount > 0)}
      </div>`;
    paintKpiStrip('#cont-d-kpis', [
      { cls: 'total', label: t('contTasks'), value: tasks.length, sub: t('contAssets') + ' ' + fmtNum(assetCount) },
      { cls: 'info', label: t('contAssets'), value: assetCount, sub: sevDotsHtml(counts) },
    ]);
    box.addEventListener('click', onDetailAction);
    wireAddInputs(box);
  } catch (error) {
    if (box) box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

async function renderTaskDetail(tid) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" id="cont-back" href="#assets/containers">${I.back}</a><div id="cont-detail" data-page="task" data-nid="${tid}" data-pid="0">${skeleton(6)}</div>`;
  const box = $('#cont-detail');
  try {
    const [tree, allAssets] = await Promise.all([
      api('/api/topology'),
      api('/api/assets').catch(() => []),
    ]);
    const found = findTask(tree, tid);
    if (!box) return;
    if (!found.tk) { box.innerHTML = `<p class="muted">${t('dashEmpty')}</p>`; return; }
    const { c, s, tk } = found;
    box.dataset.pid = String(c.id);
    const back = $('#cont-back');
    if (back) back.innerHTML = `${I.back} ${esc(s.name)}`;
    const assets = tk.assets || [];
    const counts = mergeCounts(assets.map((a) => ({ counts: assetCounts(a) })));
    const unassigned = unassignedAssets(allAssets);
    box.innerHTML = `
      <div class="page-head">
        <div>
          <div class="dash-kicker">ASSETS · TASK</div>
          <h2 class="page-title">${I.folder} <span data-name>${esc(tk.name)}</span></h2>
          <p class="page-sub">${esc(s.name)} · ${fmtNum(assets.length)} ${t('contAssets')}</p>
        </div>
        <div class="dash-actions" data-kind="task" data-id="${tk.id}">
          <button class="btn btn-ghost btn-sm" data-act="rename" type="button">${I.edit} ${t('rename')}</button>
          <button class="btn btn-danger btn-sm" data-act="delete" type="button">${I.trash} ${t('delete')}</button>
        </div>
      </div>
      <div class="cont-edit" id="cont-rename-box" hidden>
        <input maxlength="200" value="${esc(tk.name)}" />
        <button class="btn btn-sm" data-act="save" type="button" data-kind="task" data-id="${tk.id}">${t('save')}</button>
        <button class="btn btn-ghost btn-sm" data-act="cancel" type="button" data-kind="task" data-id="${tk.id}">${t('cancel')}</button>
      </div>
      <div class="dash-kpis" id="cont-d-kpis"></div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">${I.list} ${t('contAssets')} <span class="count-badge">${fmtNum(assets.length)}</span></h3>
          <button class="btn btn-ghost btn-sm" data-act="bulk-url" type="button">${I.plus} ${t('bulkAppendUrls')}</button>
        </div>
        <div>${assets.map(assetRow2Html).join('') || `<p class="muted">${t('dashEmpty')}</p>`}</div>
        ${svcAssignRowHtml('task', tk.id, s.id, unassigned, assets.length > 0)}
      </div>`;
    paintKpiStrip('#cont-d-kpis', [
      { cls: 'info', label: t('contAssets'), value: assets.length, sub: sevDotsHtml(counts) },
    ]);
    box.addEventListener('click', onDetailAction);
    paintReach(box);
  } catch (error) {
    if (box) box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

async function onDetailAction(e) {
  if (e.target.closest('input, select, textarea')) return;
  if (e.target.closest('[data-nav="service"]')) return; // allow navigation
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  if (btn.closest('a')) e.preventDefault();
  const box = $('#cont-detail');
  let scope = btn.closest('[data-kind]');
  // For bulk-url and other actions in panel-head, scope is on .dash-actions (sibling)
  if (!scope) scope = box?.querySelector('.dash-actions[data-kind]');
  if (!scope) return;
  const kind = scope.dataset.kind;
  const id = Number(scope.dataset.id);
  const act = btn.dataset.act;
  const pid = box ? Number(box.dataset.pid) : 0;
  const base = kind === 'container' ? 'containers' : kind === 'service' ? 'services' : kind === 'task' ? 'tasks' : 'assets';
  const resolveBox = () => scope.querySelector('.cont-edit') || $('#cont-rename-box');
  const resolveName = () => {
    if (kind === 'container') {
      const h = box ? box.querySelector('h2 [data-name]') : null;
      return h ? h.textContent : '';
    }
    const n = scope.querySelector('[data-name]');
    return n ? n.textContent : '';
  };
  if (act === 'rename') {
    const eb = resolveBox();
    if (!eb) return;
    eb.hidden = false;
    const input = eb.querySelector('input');
    if (input) { input.focus(); input.select(); }
  } else if (act === 'cancel') {
    const eb = resolveBox();
    if (eb) {
      eb.hidden = true;
      const input = eb.querySelector('input');
      if (input) input.value = resolveName();
    }
  } else if (act === 'save') {
    const eb = resolveBox();
    const input = eb ? eb.querySelector('input') : null;
    const name = input ? input.value.trim() : '';
    if (!name) { toast(t('nameRequired'), true); if (input) input.focus(); return; }
    btn.disabled = true;
    try {
      await api(`/api/${base}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
      toast(t('saved'));
      await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'delete') {
    const confirmMsg = kind === 'container' ? t('deleteContainerC') : kind === 'service' ? t('deleteServiceC') : t('deleteTaskC');
    if (!window.confirm(confirmMsg)) return;
    btn.disabled = true;
    try {
      await api(`/api/${base}/${id}`, { method: 'DELETE' });
      toast(t('deleted'));
      if (kind === 'container') window.location.hash = '#assets/containers';
      else if (kind === 'service') window.location.hash = `#assets/containers/${pid}`;
      else if (kind === 'task') window.location.hash = `#assets/services/${pid}`;
      else await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'addsvc' || act === 'addtask') {
    const input = scope.querySelector('input');
    const name = input ? input.value.trim() : '';
    if (!name) { toast(t('nameRequired'), true); if (input) input.focus(); return; }
    const url = act === 'addsvc' ? `/api/containers/${id}/services` : `/api/services/${id}/tasks`;
    btn.disabled = true;
    try {
      await api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
      toast(t('created'));
      await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'assign') {
    const sel = scope.querySelector('select');
    const aid = sel ? Number(sel.value) : 0;
    if (!aid) { if (sel) sel.focus(); return; }
    const body = kind === 'service' ? { serviceId: id, taskId: null } : { serviceId: Number(scope.dataset.sid), taskId: id };
    btn.disabled = true;
    try {
      await api(`/api/assets/${aid}/assign`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      toast(t('asAssigned'));
      await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'unassign') {
    if (!window.confirm(t('asUnassignC'))) return;
    btn.disabled = true;
    try {
      await api(`/api/assets/${id}/assign`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceId: null, taskId: null }) });
      toast(t('asUnassigned'));
      await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'unassign-all') {
    if (!window.confirm(kind === 'task' ? t('asUnassignAllT') : t('asUnassignAllC'))) return;
    btn.disabled = true;
    try {
      const tree = await api('/api/topology');
      let aids = [];
      if (kind === 'service') {
        const svc = ((tree.containers || []).flatMap((c) => c.services || [])).find((s) => s.id === id);
        if (svc) aids = [...(svc.assets || []), ...((svc.tasks || []).flatMap((tk) => tk.assets || []))].map((a) => a.id);
      } else {
        let found = null;
        for (const c of tree.containers || []) {
          for (const s of c.services || []) {
            const tk = (s.tasks || []).find((x) => x.id === id);
            if (tk) { found = tk; break; }
          }
          if (found) break;
        }
        if (found) aids = (found.assets || []).map((a) => a.id);
      }
      for (const aid of aids) {
        await api(`/api/assets/${aid}/assign`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceId: null, taskId: null }) });
      }
      toast(t('asAllUnassigned'));
      await rerenderDetail();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); btn.disabled = false; }
  } else if (act === 'bulk-url') {
    const box = $('#cont-detail');
    if (!box) return;
    const pid = Number(box.dataset.pid) || 0;
    const dashActions = box.querySelector('.dash-actions[data-kind]');
    const taskId = dashActions ? Number(dashActions.dataset.id) : 0;
    if (!taskId) return;
    box.innerHTML = `
      <a class="back-link" href="#assets/containers/${pid}">${I.back} ${t('back')}</a>
      <div class="bulk-url-modal">
        <div class="modal-overlay">
          <div class="modal modal-lg" role="dialog" aria-modal="true">
            <div class="modal-head"><h3>${I.plus} ${t('bulkAppendUrls')}</h3><button class="modal-x" data-act="close-bulk-url" type="button">&times;</button></div>
            <div class="modal-body">
              <p class="muted small">${t('bulkUrlDesc')}</p>
              <label class="lr-field"><span>${t('urlsInput')}</span>
                <textarea id="bulk-url-input" rows="8" placeholder="${t('urlsPlaceholder')}"></textarea>
              </label>
              <p class="muted small">${t('bulkUrlNote')}</p>
              <div class="lr-form-actions">
                <button class="btn btn-sm" id="bulk-url-save" type="button">${t('apply')}</button>
                <button class="btn btn-ghost btn-sm" id="bulk-url-cancel" type="button">${t('cancel')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    const cancelBtn = $('#bulk-url-cancel');
    const saveBtn = $('#bulk-url-save');
    const overlay = box.querySelector('.modal-overlay');
    const close = () => {
      if (box) box.innerHTML = box.innerHTML.replace(/<div class="bulk-url-modal">[\s\S]*<\/div>/, '');
      rerenderDetail();
    };
    const xBtn = box.querySelector('[data-act="close-bulk-url"]');
    if (cancelBtn) cancelBtn.addEventListener('click', close);
    if (xBtn) xBtn.addEventListener('click', close);
    if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    const saveHandler = async () => {
      const input = $('#bulk-url-input');
      if (!input) return;
      const urls = input.value.trim().split(/\s+/).filter(Boolean);
      if (!urls.length) { toast(t('urlsRequired'), true); return; }
      saveBtn.disabled = true;
      try {
        const [allAssets2, tree] = await Promise.all([api('/api/assets'), api('/api/topology')]);
        const serviceId = findTask(tree, taskId).s ? findTask(tree, taskId).s.id : null;
        const existingUrls = new Set(allAssets2.filter((a) => a.taskId === taskId).map((a) => (a.url || '').trim()));
        const fresh = [...new Set(urls)].filter((u) => !existingUrls.has(u));
        if (!fresh.length) { toast(t('urlsRequired'), true); saveBtn.disabled = false; return; }
        const creates = fresh.map((u) => api('/api/assets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: u, url: u, serviceId, taskId }) }));
        await Promise.all(creates);
        toast(t('urlsApplied'));
        await rerenderDetail();
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
        saveBtn.disabled = false;
      }
    };
    if (saveBtn) saveBtn.addEventListener('click', saveHandler);
  }
}

async function renderAssets() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.server} ${t('uiAssets')}</h2>
        <p class="page-sub">${t('uiAssetSub')}</p>
      </div>
      <button class="btn" id="a-open-add">${I.plus} ${t('addAsset')}</button>
    </div>
    <div id="asset-stats"></div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">${I.list} ${t('assetsList')}</h3>
        <span class="asset-count mono" id="a-count"></span>
      </div>
      <div class="asset-toolbar">
        <div class="asset-search">${I.search}<input id="a-q" type="search" aria-label="${t('searchAssets')}" placeholder="${t('searchAssets')}" value="${esc(assetsState.q)}" /></div>
        <select id="a-level" aria-label="${t('allLevels')}">
          <option value="">${t('allLevels')}</option>
          <option value="critical">${t('levelCritical')}</option>
          <option value="high">${t('levelHigh')}</option>
          <option value="medium">${t('levelMedium')}</option>
          <option value="low">${t('levelLow')}</option>
          <option value="none">${t('levelNone')}</option>
        </select>
        <select id="a-status" aria-label="${t('statusAll')}">
          <option value="">${t('statusAll')}</option>
          <option value="active">${t('assetsActive')}</option>
          <option value="suspended">${t('assetsSuspended')}</option>
        </select>
        <select id="a-sort" aria-label="${t('sortScore')}">
          <option value="score">${t('sortScore')}</option>
          <option value="name">${t('sortName')}</option>
          <option value="updated">${t('sortUpdated')}</option>
        </select>
        <div class="view-toggle" role="group">
          <button class="icon-btn ${assetsState.view === 'list' ? 'active' : ''}" id="a-view-list" title="${t('viewList')}">${I.list}</button>
          <button class="icon-btn ${assetsState.view === 'cards' ? 'active' : ''}" id="a-view-cards" title="${t('viewCards')}">${I.grid}</button>
        </div>
        <button class="btn btn-ghost btn-sm" id="a-refresh" title="${t('refresh')}">${I.refresh} ${t('refresh')}</button>
        <button class="btn btn-ghost btn-sm asset-group-toggle" id="a-group" type="button" aria-pressed="${assetsState.grouped}">${I.folder} ${t('uiGroupAssets')}</button>
      </div>
      <div id="asset-bulk"></div>
      <div id="asset-grid">${skeleton(4)}</div>
    </div>`;

  $('#a-open-add').addEventListener('click', () => openAssetModal());
  $('#a-group').addEventListener('click', (event) => {
    assetsState.grouped = !assetsState.grouped;
    event.currentTarget.setAttribute('aria-pressed', String(assetsState.grouped));
    renderAssetGrid();
  });
  $('#a-level').value = assetsState.level;
  $('#a-status').value = assetsState.status;
  $('#a-sort').value = assetsState.sort;
  $('#a-refresh').addEventListener('click', loadAssets);
  $('#asset-stats').addEventListener('click', onStatClick);
  $('#a-q').addEventListener('input', (e) => { assetsState.q = e.target.value; renderAssetGrid(); });
  $('#a-level').addEventListener('change', (e) => { assetsState.level = e.target.value; updateStatActive(); renderAssetGrid(); });
  $('#a-status').addEventListener('change', (e) => { assetsState.status = e.target.value; updateStatActive(); renderAssetGrid(); });
  $('#a-sort').addEventListener('change', (e) => { assetsState.sort = e.target.value; renderAssetGrid(); });
  const setView = (v) => {
    assetsState.view = v;
    $('#a-view-list').classList.toggle('active', v === 'list');
    $('#a-view-cards').classList.toggle('active', v === 'cards');
    renderAssetGrid();
  };
  $('#a-view-list').addEventListener('click', () => setView('list'));
  $('#a-view-cards').addEventListener('click', () => setView('cards'));

  $('#asset-bulk').addEventListener('click', (event) => {
    if (event.target.closest('#a-bulk-rematch')) bulkRematch();
    else if (event.target.closest('#a-bulk-clear')) { assetsState.selected.clear(); renderAssetGrid(); }
  });

  $('#asset-grid').addEventListener('change', (event) => {
    const master = event.target.closest('#a-select-all');
    if (master) {
      const shown = filteredAssets();
      if (master.checked) shown.forEach((a) => assetsState.selected.add(a.id));
      else shown.forEach((a) => assetsState.selected.delete(a.id));
      renderAssetGrid();
      return;
    }
    const cb = event.target.closest('[data-select]');
    if (cb) {
      const id = Number(cb.dataset.select);
      if (cb.checked) assetsState.selected.add(id); else assetsState.selected.delete(id);
      const row = cb.closest('tr');
      if (row) row.classList.toggle('selected', cb.checked);
      const bulk = $('#asset-bulk');
      if (bulk) bulk.innerHTML = bulkBarHtml();
    }
  });

  $('#asset-grid').addEventListener('click', (event) => {
    const tog = event.target.closest('[data-toggle-group]');
    if (tog) {
      const key = tog.dataset.toggleGroup;
      if (assetsState.collapsedGroups.has(key)) assetsState.collapsedGroups.delete(key);
      else assetsState.collapsedGroups.add(key);
      applyGroupVisibility();
      return;
    }
    const btn = event.target.closest('[data-del],[data-edit],[data-toggle],[data-match]');
    if (!btn) return;
    const row = btn.closest('tr.asset-row, .asset-card');
    if (!row) return;
    const id = Number(row.dataset.id);
    const asset = assetsState.list.find((a) => a.id === id);
    if (!asset) return;
    if (btn.matches('[data-del]')) deleteAsset(asset);
    else if (btn.matches('[data-edit]')) openAssetModal(asset);
    else if (btn.matches('[data-toggle]')) toggleAsset(asset);
    else if (btn.matches('[data-match]')) rematchAsset(asset);
  });

  await loadAssets();
}

/* ------------------------------ Asset detail ------------------------------ */

function detailStat(icon, value, label, variant, sub) {
  return `
    <div class="kpi-card ${variant}">
      <div class="kpi-top"><span class="kpi-icon">${icon}</span></div>
      <div class="kpi-value">${value}</div>
      <div class="kpi-label">${esc(label)}</div>
      ${sub ? `<div class="detail-stat-sub">${sub}</div>` : ''}
    </div>`;
}

function techCardHtml(tech) {
  const ver = tech.version ? `v${esc(tech.version)}` : esc(t('noVersion'));
  const icon = techIcon(tech);
  const fallbackIcon = techIconFallback(tech);
  const initials = esc((tech.name || '?').trim().slice(0, 2).toUpperCase());
  return `<button type="button" class="tech-card tech-chip" data-tech-id="${tech.id}" data-version="${esc(tech.version || '')}" data-name="${esc(tech.name)}" title="${t('editVersion')}">
    <span class="tech-logo"><img src="${icon}" data-fallback="${fallbackIcon}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="if(this.dataset.fallback){const next=this.dataset.fallback;this.dataset.fallback='';this.src=next}else{this.hidden=true;this.nextElementSibling.hidden=false}"><span hidden>${initials}</span></span>
    <span class="tech-card-name" dir="ltr">${esc(tech.name)}</span>
    <span class="tech-card-ver" dir="auto">${ver}</span>
    <span class="tech-card-confidence"><span class="conf-dot ${esc(tech.confidence)}"></span>${tech.confidence === 'certain' ? t('certain') : t('tentative')} ${I.edit}</span>
  </button>`;
}

function techIcon(tech) {
  if (tech.icon) return `/api/tech-icons/${encodeURIComponent(tech.icon)}`;
  const localNameIcon = `/api/tech-icons/name/${encodeURIComponent(tech.name || '')}`;
  const key = `${tech.vendor || ''} ${tech.product || ''} ${tech.name || ''}`.toLowerCase();
  const known = key.includes('node') ? 'nodedotjs' : key.includes('express') ? 'express' : key.includes('wordpress') ? 'wordpress' : key.includes('nginx') ? 'nginx' : key.includes('apache') ? 'apache' : key.includes('react') ? 'react' : key.includes('vue') ? 'vuedotjs' : key.includes('angular') ? 'angular' : key.includes('jquery') ? 'jquery' : key.includes('bootstrap') ? 'bootstrap' : key.includes('docker') ? 'docker' : key.includes('php') ? 'php' : key.includes('python') ? 'python' : key.replace(/[^a-z0-9]+/g, '');
  return localNameIcon;
}

function techIconFallback(tech) {
  const key = `${tech.vendor || ''} ${tech.product || ''} ${tech.name || ''}`.toLowerCase();
  const slug = key.includes('node') ? 'nodedotjs' : key.includes('express') ? 'express' : key.includes('wordpress') ? 'wordpress' : key.includes('nginx') ? 'nginx' : key.includes('apache') ? 'apache' : key.includes('react') ? 'react' : key.includes('vue') ? 'vuedotjs' : key.includes('angular') ? 'angular' : key.includes('jquery') ? 'jquery' : key.includes('bootstrap') ? 'bootstrap' : key.includes('docker') ? 'docker' : key.includes('php') ? 'php' : key.includes('python') ? 'python' : key.replace(/[^a-z0-9]+/g, '') || 'code';
  return `https://cdn.simpleicons.org/${encodeURIComponent(slug)}`;
}

function groupSeverityCounts(vulns) {
  const c = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const v of vulns) {
    const s = ((v.cve && v.cve.severity) || '').toUpperCase();
    if (s === 'CRITICAL') c.critical += 1;
    else if (s === 'HIGH') c.high += 1;
    else if (s === 'MEDIUM') c.medium += 1;
    else if (s === 'LOW') c.low += 1;
  }
  return c;
}

function dastVerdictLabel(verdict) {
  return verdict === 'confirmed' ? t('dastConfirmed') : verdict === 'version_match' ? t('dastVersionMatch') : verdict === 'partial' ? t('dastPartial') : t('dastCandidate');
}

function dastStatusLabel(status) {
  return ['queued', 'discovering', 'passive', 'active', 'evaluating'].includes(status) ? t('dastRunning') : status === 'partial' ? t('dastPartial') : status;
}

function renderDastHistory(history) {
  if (!history.length) return `<p class="muted small">${t('dastNoScans')}</p>`;
  return `<div class="dast-history">${history.slice(0, 5).map((run) => {
    const coverage = run.coverage || {};
    return `<div class="dast-run"><div class="dast-run-main"><span class="dast-run-status status-${esc(run.status)}">${esc(dastStatusLabel(run.status))}</span><span class="mono small" dir="ltr">${esc(fmtDateTime(run.createdAt))}</span><span class="muted small">${esc(run.profile?.mode || 'passive')}</span></div><div class="dast-run-meta"><span>${t('dastCoverage')}: ${fmtNum((coverage.visited || []).length)} ${t('pages')}</span><span>${t('dastFindings')}: ${fmtNum(run.findings?.length || 0)}</span>${['queued','discovering','passive','active','evaluating'].includes(run.status) ? `<button class="btn btn-ghost btn-sm" data-dast-cancel="${esc(run.id)}">${t('dastCancel')}</button>` : `<a class="btn btn-ghost btn-sm" href="#dast/${esc(run.id)}">${t('dastView')}</a>`}</div></div>`;
  }).join('')}</div>`;
}

async function loadDastPanel(assetId) {
  const box = $('#dast-body');
  if (!box) return;
  try {
    const [status, history, authProfiles, vaultSecrets] = await Promise.all([api('/api/dast/status'), api(`/api/assets/${assetId}/dast/scans`), api(`/api/assets/${assetId}/dast/auth-profiles`), api(`/api/assets/${assetId}/dast/vault`)]);
    if (!box.isConnected) return;
    box.innerHTML = `${!status.available ? `<div class="dast-notice">${I.alert} ${t('dastNotConfigured')}</div>` : ''}<div class="dast-actions"><label class="dast-auth-select"><span>Auth profile</span><select id="dast-auth"><option value="">Anonymous</option>${authProfiles.map((profile) => `<option value="${profile.id}">${esc(profile.name)}</option>`).join('')}</select></label><label class="dast-auth-select"><span>Vault method</span><select id="dast-vault"><option value="">None</option>${vaultSecrets.map((secret) => `<option value="${secret.id}">${esc(secret.name)} · ${esc(secret.type)}</option>`).join('')}</select></label><button class="btn btn-ghost btn-sm" id="dast-auth-add" type="button">${I.plus} Add profile</button><button class="btn btn-ghost btn-sm" id="dast-passive" ${status.available ? '' : 'disabled'}>${I.shield} ${t('dastPassive')}</button><button class="btn btn-danger btn-sm" id="dast-active" ${status.available && status.activeEnabled ? '' : 'disabled'}>${I.bug} ${t('dastActive')}</button><span class="muted small">${t('dastScope')}</span></div>${renderDastHistory(history)}`;
    $('#dast-auth-add').addEventListener('click', () => openAuthProfileModal(assetId));
    $('#dast-auth').addEventListener('change', () => { if ($('#dast-auth').value) $('#dast-vault').value = ''; });
    $('#dast-vault').addEventListener('change', () => { if ($('#dast-vault').value) $('#dast-auth').value = ''; });
    const start = async (mode) => {
      const button = mode === 'active' ? $('#dast-active') : $('#dast-passive');
      button.disabled = true;
      try {
        const run = await api(`/api/assets/${assetId}/dast/scans`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, authProfileId: $('#dast-auth').value || undefined, vaultSecretId: $('#dast-vault').value || undefined, scopePath: '/', maxPages: 15, maxDurationSeconds: 300, activeRules: mode === 'active' ? ['40012'] : [] }) });
        toast(t('dastRunning'));
        await loadDastPanel(assetId);
        pollDastPanel(assetId, run.id);
      } catch (error) { toast(`${t('fail')} ${error.message}`, true); button.disabled = false; }
    };
    $('#dast-passive').addEventListener('click', () => start('passive'));
    $('#dast-active').addEventListener('click', () => start('active'));
    $$('#dast-body [data-dast-cancel]').forEach((button) => button.addEventListener('click', async () => {
      button.disabled = true;
      try { await api(`/api/dast/scans/${button.dataset.dastCancel}/cancel`, { method: 'POST' }); await loadDastPanel(assetId); } catch (error) { toast(`${t('fail')} ${error.message}`, true); button.disabled = false; }
    }));
  } catch (error) { box.innerHTML = `<div class="dast-notice">${I.alert} ${esc(error.message)}</div>`; }
}

function openAuthProfileModal(assetId) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay'; overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="auth-profile-title"><div class="modal-head"><h3 id="auth-profile-title">Create authenticated test profile</h3><button class="modal-x icon-btn" type="button" aria-label="Close">×</button></div><div class="modal-body"><p class="form-intro">Credentials are encrypted and are never returned in scan results.</p><div class="field"><label for="auth-name">Name</label><input id="auth-name" required placeholder="QA user"></div><div class="field"><label for="auth-login-url">Login URL</label><input id="auth-login-url" required type="url" dir="ltr" placeholder="http://host.docker.internal:8099/login"></div><div class="form-row"><div class="field"><label for="auth-user-selector">Username selector</label><input id="auth-user-selector" required dir="ltr" value="input[name=username]"></div><div class="field"><label for="auth-pass-selector">Password selector</label><input id="auth-pass-selector" required dir="ltr" value="input[name=password]"></div></div><div class="form-row"><div class="field"><label for="auth-submit-selector">Submit selector</label><input id="auth-submit-selector" dir="ltr" value="button[type=submit]"></div><div class="field"><label for="auth-success-selector">Success selector</label><input id="auth-success-selector" dir="ltr" placeholder="h1"></div></div><div class="form-row"><div class="field"><label for="auth-username">Username</label><input id="auth-username" required autocomplete="off"></div><div class="field"><label for="auth-password">Password</label><input id="auth-password" required type="password" autocomplete="off"></div></div></div><div class="modal-foot"><button class="btn btn-ghost modal-cancel" type="button">Cancel</button><button class="btn modal-save" type="button">Save encrypted profile</button></div></div>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  $('.modal-x', overlay).addEventListener('click', close); $('.modal-cancel', overlay).addEventListener('click', close);
  $('.modal-save', overlay).addEventListener('click', async () => {
    const required = ['auth-name', 'auth-login-url', 'auth-user-selector', 'auth-pass-selector', 'auth-username', 'auth-password'];
    if (required.some((id) => !$('#' + id, overlay).value.trim())) { toast('Complete all required profile fields', true); return; }
    const button = $('.modal-save', overlay); button.disabled = true;
    try {
      await api(`/api/assets/${assetId}/dast/auth-profiles`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: $('#auth-name', overlay).value.trim(), loginUrl: $('#auth-login-url', overlay).value.trim(), usernameSelector: $('#auth-user-selector', overlay).value.trim(), passwordSelector: $('#auth-pass-selector', overlay).value.trim(), submitSelector: $('#auth-submit-selector', overlay).value.trim() || undefined, successSelector: $('#auth-success-selector', overlay).value.trim() || undefined, username: $('#auth-username', overlay).value, password: $('#auth-password', overlay).value }) });
      close(); toast('Authenticated profile saved'); await loadDastPanel(assetId);
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); button.disabled = false; }
  });
  $('#auth-name', overlay).focus();
}

function pollDastPanel(assetId, runId) {
  const timer = setInterval(async () => {
    try {
      const run = await api(`/api/dast/scans/${runId}`);
      await loadDastPanel(assetId);
      if (!['queued', 'discovering', 'passive', 'active', 'evaluating'].includes(run.status)) clearInterval(timer);
    } catch { clearInterval(timer); }
  }, 2500);
}

async function renderAssetDetail(assetId) {
  const view = $('#view');
  view.innerHTML = `<a class="back-link" href="#assets">${I.back} ${t('backAssets')}</a><div id="asset-detail">${skeleton(6)}</div>`;
  try {
    const asset = await api(`/api/assets/${assetId}`);
    const techs = asset.techs || [];
    const vulns = asset.vulns || [];
    const assessment = asset.assessment || { level: 'none', score: 0, certainOpen: 0, possibleOpen: 0, bySeverity: {} };
    const suspended = asset.status === 'suspended';
    const vp = [asset.vendor, asset.product].filter(Boolean).join(':') || '—';
    const host = hostOf(asset.url);

    const groups = (asset.groups && asset.groups.length)
      ? asset.groups
      : (vulns.length ? [{ label: '', version: null, confidence: null, techId: null, vulns }] : []);
    const confirmGroups = groups.filter((g) => g.version);
    const generalGroups = groups.filter((g) => !g.version);
    const confirmCount = confirmGroups.reduce((n, g) => n + g.vulns.length, 0);
    const generalCount = generalGroups.reduce((n, g) => n + g.vulns.length, 0);

    $('#asset-detail').innerHTML = `
      <div class="asset-hero panel">
        <div class="asset-hero-main">
          <span class="favicon favicon-lg" aria-hidden="true">${esc((asset.name || 'A').trim().charAt(0).toUpperCase())}</span>
          <div class="asset-hero-text">
            <div class="asset-hero-title-row">
              <h3 class="asset-hero-name">${esc(asset.name)}</h3>
              <span class="asset-status ${suspended ? 'sus' : 'act'}">${suspended ? t('assetsSuspended') : t('assetsActive')}</span>
            </div>
            <div class="asset-hero-meta">
              <span class="asset-crit crit-${esc(asset.criticality || 'medium')}">${esc(criticalityLabel(asset.criticality))}</span>
              <span class="asset-vp mono" dir="ltr">${esc(vp)}${asset.version ? ` <b class="asset-ver">v${esc(asset.version)}</b>` : ''}</span>
              ${asset.url ? `<a class="link asset-hero-url" href="${esc(asset.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${I.external} ${esc(host)}</a>` : ''}
            </div>
          </div>
        </div>
        <div class="asset-hero-actions">
          <button class="btn" id="redetect" ${asset.url ? '' : 'disabled'}>${I.search} ${t('uiStep2')}</button>
          <button class="btn btn-ghost btn-sm" id="rematch">${I.refresh} ${t('rematch')}</button>
          <details class="asset-options"><summary class="btn btn-ghost btn-sm">${t('uiAssetOptions')}</summary><div class="asset-options-menu">
          <button class="btn btn-ghost btn-sm" id="a-detail-toggle">${suspended ? I.up : I.down} ${suspended ? t('resume') : t('suspend')}</button>
          <button class="btn btn-ghost btn-sm" id="a-detail-edit">${I.edit} ${t('editAsset')}</button>
          <button class="btn btn-danger btn-sm" id="a-detail-del">${I.trash} ${t('delete')}</button>
          </div></details>
        </div>
      </div>

      <nav class="asset-tabs" role="tablist" aria-label="Asset workspace">
        ${[['overview','Overview'],['history','History'],['tech','Tech Stack'],['dast','DAST'],['scans','Scans'],['reports','Reports'],['vault','Vault']].map(([key,label], index) => `<button type="button" class="asset-tab ${index === 0 ? 'active' : ''}" role="tab" aria-selected="${index === 0}" data-asset-tab="${key}">${label}</button>`).join('')}
      </nav>

      <div class="kpi-grid detail-stats">
        ${detailStat(I.activity, assessment.score, t('riskLevel'), 'ds-score', levelPill(assessment.level, true))}
        ${detailStat(I.shield, confirmCount, t('confirmVulnsTitle'), 'ds-confirm', sevDotsHtml(assessment.bySeverity || {}))}
        ${detailStat(I.bug, generalCount, t('generalVulnsTitle'), 'ds-general')}
        ${detailStat(I.list, vulns.length, t('totalFindings'), 'ds-total')}
        ${detailStat(I.server, techs.length, t('servicesDetected'), 'ds-services')}
      </div>


      <div class="detail-grid">
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">${I.server} ${t('servicesDetected')}<span class="count-badge">${techs.length}</span></h3></div>
          <p class="page-sub tech-help">${t('uiScanHint')}</p>
          <div class="tech-cards">${techs.length ? techs.map(techCardHtml).join('') : `<span class="muted">${t('noTechs')}</span>`}</div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">${I.database} ${t('assetInfo')}</h3></div>
          <dl class="kv">
            <dt>Vendor / Product</dt><dd class="mono" style="direction:ltr;text-align:left">${esc(vp)}</dd>
            <dt>${t('version')}</dt><dd class="mono">${esc(asset.version || '—')}</dd>
            <dt>${t('url')}</dt><dd class="mono" style="direction:ltr;text-align:left">${asset.url ? `<a class="link" href="${esc(asset.url)}" target="_blank" rel="noopener noreferrer">${esc(asset.url)}</a>` : '—'}</dd>
            <dt>${t('criticality')}</dt><dd>${esc(criticalityLabel(asset.criticality))}</dd>
            <dt>${t('createdLabel')}</dt><dd>${fmtDateTime(asset.createdAt)}</dd>
            <dt>${t('updatedLabel')}</dt><dd>${fmtDateTime(asset.updatedAt)}</dd>
          </dl>
        </div>
      </div>

      <div class="panel dast-panel">
        <div class="panel-head"><div><h3 class="panel-title">${I.shield} ${t('dastTitle')}</h3><p class="page-sub">${t('dastSub')}</p></div><span class="ai-badge verify">Evidence first</span></div>
        <div id="dast-body"><div class="skeleton-line"></div><div class="skeleton-line"></div></div>
      </div>

      <div class="panel vuln-section confirm-section">
        <div class="panel-head">
          <h3 class="panel-title">${I.shield} ${t('confirmVulnsTitle')}<span class="count-badge confirm">${confirmCount}</span></h3>
        </div>
        <p class="section-sub muted small">${t('confirmVulnsSub')}</p>
        <div id="confirm-vulns"></div>
      </div>

      <div class="panel vuln-section general-section">
        <div class="panel-head">
          <h3 class="panel-title">${I.bug} ${t('generalVulnsTitle')}<span class="count-badge general">${generalCount}</span></h3>
        </div>
        <p class="section-sub muted small">${t('generalVulnsSub')}</p>
        <div id="general-vulns"></div>
      </div>`;

    buildAssetWorkspace(assetId, asset);
    $('#rematch').addEventListener('click', async () => {
      try {
        const result = await api(`/api/assets/${assetId}/match`, { method: 'POST' });
        toast(`${t('rematched')} ${result.matched}`);
        renderAssetDetail(assetId);
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
      }
    });
    $('#redetect').addEventListener('click', async () => {
      const btn = $('#redetect');
      btn.disabled = true;
      btn.innerHTML = `${t('detecting')}`;
      try {
        const result = await api(`/api/assets/${assetId}/detect`, { method: 'POST' });
        toast(`${t('detectedOk')} ${result.techs.length} ${t('techUnit')}`);
        renderAssetDetail(assetId);
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
        btn.disabled = false;
        btn.innerHTML = `${I.search} ${t('uiStep2')}`;
      }
    });
    $('#a-detail-toggle').addEventListener('click', async () => {
      const suspending = asset.status !== 'suspended';
      if (!window.confirm(t(suspending ? 'suspendConfirm' : 'resumeConfirm'))) return;
      try {
        await api(`/api/assets/${assetId}/${suspending ? 'suspend' : 'resume'}`, { method: 'POST' });
        toast(t(suspending ? 'toggledSuspended' : 'toggledResumed'));
        renderAssetDetail(assetId);
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
      }
    });
    $('#a-detail-edit').addEventListener('click', () => openAssetModal(asset));
    $('#a-detail-del').addEventListener('click', async () => {
      if (!window.confirm(t('deleteConfirm'))) return;
      try {
        await api(`/api/assets/${assetId}`, { method: 'DELETE' });
        toast(t('deleted'));
        location.hash = '#assets';
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
      }
    });
    $$('.tech-chip').forEach((chip) => chip.addEventListener('click', async () => {
      const techId = chip.dataset.techId;
      const current = chip.dataset.version || '';
      const name = chip.dataset.name;
      const input = window.prompt(`${name} — ${t('editVersion')}`, current);
      if (input === null) return;
      try {
        const result = await api(`/api/assets/${assetId}/techs/${techId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version: input.trim() }),
        });
        toast(`${t('versionSaved')} (${result.matched})`);
        renderAssetDetail(assetId);
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
      }
    }));
    renderVulnGroupsInto('#confirm-vulns', confirmGroups, asset.id, t('noConfirmVulns'));
    renderVulnGroupsInto('#general-vulns', generalGroups, asset.id, t('noGeneralVulns'));
    loadDastPanel(assetId);
  } catch (error) {
    const el = $('#asset-detail');
    if (el) el.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}

function buildAssetWorkspace(assetId, asset) {
  const root = $('#asset-detail');
  const tabs = $('.asset-tabs', root);
  const stats = $('.detail-stats', root);
  const grid = $('.detail-grid', root);
  const dast = $('.dast-panel', root);
  const vulnPanels = $$('.vuln-section', root);
  if (!tabs || !stats || !grid || !dast) return;
  const content = document.createElement('div'); content.className = 'asset-tab-content';
  const panes = {};
  for (const key of ['overview', 'history', 'tech', 'dast', 'scans', 'reports', 'vault', 'findings']) {
    const pane = document.createElement('section'); pane.className = `asset-tab-pane ${key === 'overview' ? 'active' : ''}`; pane.dataset.assetPane = key; pane.setAttribute('role', 'tabpanel'); panes[key] = pane; content.appendChild(pane);
  }
  root.insertBefore(content, tabs.nextSibling);
  panes.overview.append(stats, grid.querySelector('.panel:last-child'));
  panes.tech.append(grid.querySelector('.panel:first-child'));
  grid.remove();
  panes.dast.append(dast);
  vulnPanels.forEach((panel) => panes.findings.append(panel));
  panes.history.innerHTML = `<div class="panel workspace-placeholder"><h3 class="panel-title">Audit history</h3><p class="page-sub">Discovery, rematch, scan and change events for this asset will appear here.</p><div class="muted small">Audit ledger is ready for the next event-ingestion step.</div></div>`;
  panes.reports.innerHTML = `<div class="panel workspace-placeholder"><h3 class="panel-title">Asset reports</h3><p class="page-sub">Export DAST, technology-change and verification reports from completed scans.</p><a class="btn btn-ghost btn-sm" href="#reports">Open reports center</a></div>`;
  panes.vault.innerHTML = `<div class="panel workspace-placeholder"><div class="panel-head"><div><h3 class="panel-title">Asset Vault</h3><p class="page-sub">Credentials, cookies, headers and token recipes are encrypted at rest.</p></div><div class="vault-actions"><button class="btn btn-ghost btn-sm" id="asset-vault-record" type="button">${I.activity} Record browser flow</button><button class="btn btn-ghost btn-sm" id="asset-vault-add" type="button">${I.plus} Add secret</button></div></div><div id="asset-vault-profiles"><div class="skeleton-line"></div></div></div>`;
  panes.scans.innerHTML = `<div class="panel workspace-placeholder"><h3 class="panel-title">Scan history</h3><div id="asset-scan-history"><div class="skeleton-line"></div></div></div>`;
  const activate = (key) => {
    $$('.asset-tab', tabs).forEach((tab) => { const active = tab.dataset.assetTab === key; tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active)); });
    Object.entries(panes).forEach(([name, pane]) => pane.classList.toggle('active', name === key));
    if (key === 'scans') loadAssetScanHistory(assetId);
    if (key === 'vault') loadAssetVault(assetId);
  };
  $$('.asset-tab', tabs).forEach((tab) => tab.addEventListener('click', () => activate(tab.dataset.assetTab)));
  $('#asset-vault-add').addEventListener('click', () => openVaultSecretModal(assetId));
  $('#asset-vault-record').addEventListener('click', () => toggleBrowserRecorder(assetId));
}

async function loadAssetScanHistory(assetId) {
  const box = $('#asset-scan-history'); if (!box) return;
  try { const runs = await api(`/api/assets/${assetId}/dast/scans`); box.innerHTML = renderDastHistory(runs); }
  catch (error) { box.innerHTML = `<p class="dast-notice">${esc(error.message)}</p>`; }
}

async function loadAssetVault(assetId) {
  const box = $('#asset-vault-profiles'); if (!box) return;
  try { const secrets = await api(`/api/assets/${assetId}/dast/vault`); box.innerHTML = secrets.length ? secrets.map((secret) => `<div class="vault-row"><span>${I.shield}</span><strong>${esc(secret.name)}</strong><small>${esc(secret.type)}</small><span class="status-${secret.enabled ? 'completed' : 'skipped'}">${secret.enabled ? 'enabled' : 'disabled'}</span>${secret.type === 'browser_script' ? `<button class="btn btn-ghost btn-sm vault-preview" data-secret-id="${secret.id}" type="button">Preview</button>` : ''}</div>`).join('') : '<p class="muted small">No encrypted secrets yet.</p>'; $$('.vault-preview', box).forEach((button) => button.addEventListener('click', async () => { button.disabled = true; try { const result = await api(`/api/assets/${assetId}/dast/vault/${button.dataset.secretId}/preview`, { method: 'POST' }); const failed = (result.results || []).filter((item) => item.status === 'failed').length; toast(failed ? `Preview completed with ${failed} failed steps` : 'Preview completed; browser is open'); } catch (error) { toast(`${t('fail')} ${error.message}`, true); } finally { button.disabled = false; } })); }
  catch (error) { box.innerHTML = `<p class="dast-notice">${esc(error.message)}</p>`; }
}

async function toggleBrowserRecorder(assetId) {
  const button = $('#asset-vault-record');
  if (!button) return;
  try {
    if (button.dataset.recordingId) {
      const result = await api(`/api/dast/recorder/${button.dataset.recordingId}/stop`, { method: 'POST' });
      delete button.dataset.recordingId; button.innerHTML = `${I.activity} Record browser flow`;
      toast(`Recorded flow saved: ${result.vault.name}`); await loadAssetVault(assetId); return;
    }
    const session = await api(`/api/assets/${assetId}/dast/recorder/start`, { method: 'POST' });
    button.dataset.recordingId = session.id; button.innerHTML = `${I.refresh} Stop recording`;
    toast('Browser opened. Enter the URL and complete the flow, then return here and stop recording.');
  } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
}

function openVaultSecretModal(assetId) {
  const overlay = document.createElement('div'); overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3>Vault secret</h3><button class="modal-x icon-btn" type="button" aria-label="Close">×</button></div><div class="modal-body"><p class="form-intro">Values are encrypted before storage and are never returned by the Vault API.</p><div class="field"><label for="vault-name">Name</label><input id="vault-name" required placeholder="QA login or API token"></div><div class="field"><label for="vault-type">Method</label><select id="vault-type"><option value="browser_login">Browser login</option><option value="cookies">Cookies</option><option value="headers">Headers</option><option value="endpoint">Endpoint token</option></select></div><div id="vault-fields"></div></div><div class="modal-foot"><button class="btn btn-ghost vault-cancel" type="button">Cancel</button><button class="btn vault-save" type="button">Save encrypted secret</button></div></div>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove(); $('.modal-x', overlay).addEventListener('click', close); $('.vault-cancel', overlay).addEventListener('click', close);
  const examples = {
    browser_login: `<div class="form-row"><div class="field"><label>Login URL</label><input data-vault="loginUrl" dir="ltr" value="http://host.docker.internal:8099/login"></div><div class="field"><label>Submit selector</label><input data-vault="submitSelector" dir="ltr" value="button"></div></div><div class="form-row"><div class="field"><label>Username selector</label><input data-vault="usernameSelector" dir="ltr" value="input[name=username]"></div><div class="field"><label>Password selector</label><input data-vault="passwordSelector" dir="ltr" value="input[name=password]"></div></div><div class="form-row"><div class="field"><label>Username</label><input data-vault="username" autocomplete="off"></div><div class="field"><label>Password</label><input data-vault="password" type="password" autocomplete="off"></div></div><div class="field"><label>Success selector (optional)</label><input data-vault="successSelector" dir="ltr" placeholder="[data-authenticated]"></div><div class="vault-recorder-note">Record flow will be added through the Browser Automation adapter; scripted flows use the same encrypted Vault.</div>`,
    cookies: `<div class="field"><label>Cookie input</label><select data-vault-mode><option value="raw">Raw Cookie header</option><option value="json">JSON array</option></select><textarea data-vault="raw" rows="5" dir="ltr" placeholder="session=...; csrf=..."></textarea><p class="muted small">Raw: name=value; name2=value2</p></div>`,
    headers: `<div class="field"><label>Raw headers</label><textarea data-vault="raw" rows="7" dir="ltr" placeholder="Authorization: Bearer ...\nX-Tenant: qa"></textarea><p class="muted small">One header per line: Name: value</p></div>`,
    endpoint: `<div class="form-row"><div class="field"><label>Token URL</label><input data-vault="url" dir="ltr" placeholder="https://asset.local/api/token"></div><div class="field"><label>Method</label><select data-vault="method"><option>POST</option><option>GET</option></select></div></div><div class="field"><label>Request headers (raw)</label><textarea data-vault="headersRaw" rows="3" dir="ltr" placeholder="Content-Type: application/json"></textarea></div><div class="field"><label>Request body JSON</label><textarea data-vault="body" rows="4" dir="ltr">{}</textarea></div><div class="form-row"><div class="field"><label>Extract path</label><input data-vault="extract" value="access_token" dir="ltr"></div><div class="field"><label>Output header</label><input data-vault="header" value="Authorization" dir="ltr"></div></div><div class="field"><label>Prefix</label><input data-vault="prefix" value="Bearer " dir="ltr"></div>`,
  };
  const parseHeaders = (raw) => Object.fromEntries(raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => { const i = line.indexOf(':'); return i > 0 ? [line.slice(0, i).trim(), line.slice(i + 1).trim()] : [line, '']; }));
  const renderFields = () => { const type = $('#vault-type', overlay).value; $('#vault-fields', overlay).innerHTML = examples[type]; };
  renderFields(); $('#vault-type', overlay).addEventListener('change', renderFields);
  overlay.addEventListener('change', (event) => { if (event.target.matches('[data-vault-mode]')) { const input = $('[data-vault="raw"]', overlay); input.value = event.target.value === 'json' ? '[{\"name\":\"session\",\"value\":\"...\",\"domain\":\"example.com\",\"path\":\"/\"}]' : ''; } });
  $('.vault-save', overlay).addEventListener('click', async () => {
    const button = $('.vault-save', overlay); const type = $('#vault-type', overlay).value; const value = {};
    $$('[data-vault]', overlay).forEach((input) => { value[input.dataset.vault] = input.value; });
    if (type === 'headers') value.headers = parseHeaders(value.raw || '');
    if (type === 'cookies') { const mode = $('[data-vault-mode]', overlay)?.value; try { value.cookies = mode === 'json' ? JSON.parse(value.raw || '[]') : (value.raw || '').split(';').map((part) => part.trim()).filter(Boolean).map((part) => { const i = part.indexOf('='); return { name: part.slice(0, i), value: part.slice(i + 1), domain: location.hostname, path: '/' }; }); } catch { toast('Cookie JSON must be valid JSON', true); return; } delete value.raw; }
    if (type === 'endpoint') { try { value.body = JSON.parse(value.body || '{}'); } catch { toast('Endpoint body must be valid JSON', true); return; } value.headers = parseHeaders(value.headersRaw || ''); delete value.headersRaw; }
    if (!$('#vault-name', overlay).value.trim()) { toast('Secret name is required', true); return; }
    button.disabled = true;
    try { await api(`/api/assets/${assetId}/dast/vault`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: $('#vault-name', overlay).value.trim(), type: $('#vault-type', overlay).value, value }) }); close(); toast('Vault secret saved'); loadAssetVault(assetId); }
    catch (error) { toast(`${t('fail')} ${error.message}`, true); button.disabled = false; }
  });
}

function renderVulnGroupsInto(selector, groups, assetId, emptyText) {
  const box = $(selector);
  if (!box) return;
  if (!groups.length) {
    box.innerHTML = `<p class="muted small empty-note">${emptyText}</p>`;
    return;
  }
  box.innerHTML = groups.map((group) => {
    const label = group.label || t('otherFindings');
    const version = group.version ? ` <span class="tech-ver">v${esc(group.version)}</span>` : '';
    const conf = group.confidence
      ? `<span class="conf-dot ${esc(group.confidence)}" title="${group.confidence === 'certain' ? t('certain') : t('tentative')}"></span>`
      : '';
    return `
      <div class="vuln-group">
        <div class="vuln-group-head">
          <span class="vuln-group-title" dir="auto">${esc(label)}${version}${conf}</span>
          <span class="vuln-group-meta">${sevDotsHtml(groupSeverityCounts(group.vulns))}<span class="vuln-group-count">${group.vulns.length}</span></span>
        </div>
        ${renderVulnRows(group.vulns)}
      </div>`;
  }).join('');
  wireStatusSelects(box, assetId);
}

function renderVulnRows(vulns) {
  return `<div class="table-wrap"><table>
    <thead><tr><th>CVE</th><th>${t('thSeverity')}</th><th>CVSS</th><th>${t('status')}</th><th>${t('changeStatus')}</th></tr></thead>
    <tbody>${vulns.map((v) => `
      <tr>
        <td class="mono"><a class="link" href="#cve/${esc(v.cve.cveId)}">${esc(v.cve.cveId)}</a></td>
        <td>${severityBadge(v.cve.severity)}</td>
        <td class="cvss ${cvssClass(v.cve.cvssScore)}">${v.cve.cvssScore != null ? v.cve.cvssScore.toFixed(1) : '—'}</td>
        <td>${statusBadge(v.status)}</td>
        <td><select class="status-select" data-vuln="${v.id}">
          ${['open','triaged','mitigated','closed'].map((s) => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('')}
        </select></td>
      </tr>`).join('')}</tbody>
  </table></div>`;
}

function wireStatusSelects(box, assetId) {
  $$('.status-select', box).forEach((select) => select.addEventListener('change', async () => {
    const row = select.dataset.vuln;
    try {
      await api(`/api/asset-vulns/${row}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: select.value }),
      });
      toast(t('statusUpdated'));
      renderAssetDetail(assetId);
    } catch (error) {
      toast(`${t('fail')} ${error.message}`, true);
    }
  }));
}

/* ------------------------------ Topology (canvas + editor) ------------------------------ */

let topoCam = { x: 40, y: 20, scale: 1 };
let topoData = null;
let topoSelection = null;
let topoPresent = false;
let topoEditable = false;

function topoNodeMarkup(kind, item, assetsHtml, sevHtml) {
  const title = `<span class="node-title">${esc(item.name)}</span>`;
  return `
    <div class="canvas-node node-${kind}" data-node-${kind}="${item.id}" data-x="${item.x}" data-y="${item.y}" style="left:${item.x}px;top:${item.y}px">
      <div class="node-head">
        <span class="node-icon ${kind === 'container' ? 'c' : kind === 'service' ? 's' : 't'}">${kind === 'container' ? I.database : kind === 'service' ? I.server : I.folder}</span>
        ${title}
        ${sevHtml || ''}
      </div>
      <div class="node-assets">${assetsHtml}</div>
      <span class="node-port" data-port-kind="${kind}" data-port-id="${item.id}" title="${t('dragToConnect')}"></span>
    </div>`;
}

function sumSeverities(assets) {
  const s = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const asset of assets) {
    const by = (asset.assessment && asset.assessment.bySeverity) || {};
    s.critical += by.critical || 0;
    s.high += by.high || 0;
    s.medium += by.medium || 0;
    s.low += by.low || 0;
  }
  return s;
}

function sevCountsHtml(counts) {
  const parts = [];
  if (counts.critical > 0) parts.push(`<span class="sev-count sc-crit">${counts.critical}</span>`);
  if (counts.high > 0) parts.push(`<span class="sev-count sc-high">${counts.high}</span>`);
  if (counts.medium > 0) parts.push(`<span class="sev-count sc-med">${counts.medium}</span>`);
  if (counts.low > 0) parts.push(`<span class="sev-count sc-low">${counts.low}</span>`);
  return parts.length ? `<span class="node-sevcounts" title="${t('sevCountsTitle')}">${parts.join('')}</span>` : '';
}

function assetHostname(asset) {
  try {
    if (asset.url) return new URL(asset.url).hostname.replace(/^www\./, '');
  } catch { /* noop */ }
  return asset.name || '';
}

function assetDisplayName(asset) {
  return assetHostname(asset) || asset.name || '—';
}

function assetFaviconHtml(asset) {
  if (!asset.url) return '';
  const host = assetHostname(asset);
  return host
    ? `<img class="asset-favicon" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64" alt="" loading="lazy" onerror="this.remove()" />`
    : '';
}

function topoAssetsHtml(assets) {
  if (!assets.length) {
    return `<span class="node-assets-empty muted small">—</span>`;
  }
  return assets.map((asset) => {
    const assessment = asset.assessment || { level: 'none', certainOpen: 0, possibleOpen: 0 };
    return `<a class="node-asset-chip" draggable="true" data-drag-asset="${asset.id}" href="#asset/${asset.id}" title="${esc(asset.url || asset.name)}">
      ${assetFaviconHtml(asset)}
      <span class="dot ${esc(assessment.level || 'none')}"></span>
      <span class="node-asset-name">${esc(assetDisplayName(asset))}</span>
      <span class="node-asset-count">${assessment.certainOpen + assessment.possibleOpen}</span>
    </a>`;
  }).join('');
}

function topoEditorMarkup() {
  return `
    <aside class="topo-editor" id="topo-editor">
      <div class="editor-section">
        <h4 class="editor-title">${I.plus} ${t('editPanel')}</h4>
        <div class="editor-field">
          <label>${t('newContainer')}</label>
          <div class="editor-row"><input id="ed-c-name" placeholder="${t('containerPh')}" /><button class="btn btn-sm" id="ed-c-add" title="${t('addContainer')}">${I.plus}</button></div>
        </div>
        <div class="editor-field">
          <label>${t('inContainer')}</label>
          <select id="ed-c-select"><option value="">${t('selectContainer')}…</option></select>
          <div class="editor-row"><input id="ed-s-name" placeholder="${t('servicePh')}" /><button class="btn btn-sm" id="ed-s-add" title="${t('addService')}">${I.plus}</button></div>
        </div>
        <div class="editor-field">
          <label>${t('inService')}</label>
          <select id="ed-s-select"><option value="">${t('selectService')}…</option></select>
          <div class="editor-row"><input id="ed-t-name" placeholder="${t('taskPh')}" /><button class="btn btn-ghost btn-sm" id="ed-t-add" title="${t('addTask')}">${I.folder}</button></div>
        </div>
        <div class="editor-field">
          <label>${t('webTarget')}</label>
          <select id="ed-w-target"><option value="">${t('webTargetPh')}…</option></select>
          <div class="editor-row"><input id="ed-w-url" type="url" placeholder="${t('webPh')}" /><button class="btn btn-ghost btn-sm" id="ed-w-add" title="${t('addWeb')}">${I.plus}</button></div>
        </div>
      </div>
      <div class="editor-section" id="ed-detail" hidden>
        <h4 class="editor-title">${I.edit} ${t('editorEdit')}</h4>
        <div class="editor-field"><label id="ed-detail-label">—</label>
          <input id="ed-name" />
        </div>
        <div class="editor-row">
          <button class="btn btn-sm" id="ed-save">${t('save')}</button>
          <button class="btn btn-danger btn-sm" id="ed-del">${t('delete')}</button>
        </div>
      </div>
      <div class="editor-section">
        <h4 class="editor-title">${I.bug} ${t('unassigned')}</h4>
        <div id="ed-unassigned"><p class="muted small">—</p></div>
      </div>
    </aside>`;
}

async function renderTopology() {
  const view = $('#view');
  if (topoPresent) {
    view.classList.add('present-view');
    view.innerHTML = `
      <div class="present-bar">
        <div class="present-title">${I.network} ${esc(t('presentTitle'))}</div>
        <button class="btn btn-ghost btn-sm" id="present-exit">${I.back} ${t('exitPresent')} <span class="present-esc">Esc</span></button>
      </div>
      ${topoCanvasMarkup('present-canvas')}`;
    setupCanvasControls();
    wirePresentExit();
    await loadTopology();
    requestAnimationFrame(() => requestAnimationFrame(fitTopoView));
    return;
  }
  topoEditable = false;
  view.classList.remove('present-view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.network} ${t('topoTitle')}</h2>
        <p class="page-sub">${t('topoSub')}</p>
      </div>
      ${topoToolbarMarkup()}
    </div>
    <div class="topo-split">
      ${topoCanvasMarkup()}
    </div>`;
  $('#topo-present').addEventListener('click', () => {
    window.location.hash = '#topology/present';
  });
  setupCanvasControls();
  await loadTopology();
}

function topoToolbarMarkup() {
  return `<div class="topo-toolbar">
    <button class="btn btn-ghost btn-sm icon-btn" id="topo-zoom-out" title="${t('zoomOut')}">${I.minus}</button>
    <span class="zoom-level mono" id="topo-zoom-level">100%</span>
    <button class="btn btn-ghost btn-sm icon-btn" id="topo-zoom-in" title="${t('zoomIn')}">${I.plus}</button>
    <button class="btn btn-ghost btn-sm" id="topo-reset">${t('resetView')}</button>
    <button class="btn" id="topo-present">${I.shield} ${t('presentMode')}</button>
  </div>`;
}

function topoCanvasMarkup(extraClass = '') {
  return `<div class="topo-canvas ${extraClass}" id="topo-canvas">
    <div class="topo-world" id="topo-world">
      <svg class="topo-edges" id="topo-edges"></svg>
      <div id="topo-nodes"></div>
    </div>
  </div>`;
}

function wirePresentExit() {
  const exit = () => {
    topoPresent = false;
    window.location.hash = '#topology';
  };
  const btn = $('#present-exit');
  if (btn) btn.addEventListener('click', exit);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && topoPresent) exit();
  });
}

function fitTopoView() {
  const canvas = $('#topo-canvas');
  const nodes = $$('.canvas-node');
  if (!canvas || !nodes.length) return;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  nodes.forEach((node) => {
    const x = parseFloat(node.style.left) || 0;
    const y = parseFloat(node.style.top) || 0;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + node.offsetWidth);
    maxY = Math.max(maxY, y + node.offsetHeight);
  });
  const w = maxX - minX + 120;
  const h = maxY - minY + 120;
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(2, Math.max(0.2, Math.min(rect.width / w, rect.height / h)));
  topoCam.scale = scale;
  topoCam.x = (rect.width - w * scale) / 2 - minX * scale + 60 * scale;
  topoCam.y = (rect.height - h * scale) / 2 - minY * scale + 60 * scale;
  if (window.topoApplyCam) window.topoApplyCam();
}

function setupCanvasControls() {
  const canvas = $('#topo-canvas');
  const world = $('#topo-world');

  const applyCam = () => {
    world.style.transform = `translate(${topoCam.x}px, ${topoCam.y}px) scale(${topoCam.scale})`;
    const level = $('#topo-zoom-level');
    if (level) level.textContent = `${Math.round(topoCam.scale * 100)}%`;
  };
  window.topoApplyCam = applyCam;

  const zoomInBtn = $('#topo-zoom-in');
  const zoomOutBtn = $('#topo-zoom-out');
  const resetBtn = $('#topo-reset');
  if (zoomInBtn) zoomInBtn.addEventListener('click', () => zoomCanvas(1.25));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => zoomCanvas(1 / 1.25));
  if (resetBtn) resetBtn.addEventListener('click', () => {
    topoCam = { x: 40, y: 20, scale: 1 };
    applyCam();
  });

  const zoomCanvas = (factor) => {
    const rect = canvas.getBoundingClientRect();
    const mx = rect.width / 2;
    const my = rect.height / 2;
    const scale = Math.min(2.5, Math.max(0.25, topoCam.scale * factor));
    const k = scale / topoCam.scale;
    topoCam.x = mx - (mx - topoCam.x) * k;
    topoCam.y = my - (my - topoCam.y) * k;
    topoCam.scale = scale;
    applyCam();
  };
  window.zoomCanvas = zoomCanvas;

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
    const scale = Math.min(2.5, Math.max(0.25, topoCam.scale * factor));
    const k = scale / topoCam.scale;
    topoCam.x = mx - (mx - topoCam.x) * k;
    topoCam.y = my - (my - topoCam.y) * k;
    topoCam.scale = scale;
    applyCam();
  }, { passive: false });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.target !== canvas && event.target !== world && event.target.id !== 'topo-edges') return;
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const origX = topoCam.x;
    const origY = topoCam.y;
    const move = (ev) => {
      topoCam.x = origX + (ev.clientX - startX);
      topoCam.y = origY + (ev.clientY - startY);
      applyCam();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });

  applyCam();
}

function selectTopoNode(kind, id) {
  topoSelection = { kind, id };
  $$('.canvas-node').forEach((node) => node.classList.remove('selected'));
  const el = $(`[data-node-${kind}="${id}"]`);
  if (el) el.classList.add('selected');
  const detail = $('#ed-detail');
  const label = $('#ed-detail-label');
  const nameInput = $('#ed-name');
  if (detail && label && nameInput) {
    detail.hidden = false;
    label.textContent = kind === 'container' ? t('masterContainer') : kind === 'service' ? t('nodeServiceLbl') : t('nodeTaskLbl');
    nameInput.value = el ? $('.node-title', el).textContent : '';
  }
}

function enableNodeDrag(node, kind, id, patchFn) {
  const header = $('.node-head', node) || node;
  header.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (event.target.closest('button, a, select, input')) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const origX = parseFloat(node.dataset.x) || 0;
    const origY = parseFloat(node.dataset.y) || 0;
    let moved = false;
    const move = (ev) => {
      const dx = (ev.clientX - startX) / topoCam.scale;
      const dy = (ev.clientY - startY) / topoCam.scale;
      if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) > 3) moved = true;
      node.style.left = `${origX + dx}px`;
      node.style.top = `${origY + dy}px`;
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!moved) {
        selectTopoNode(kind, id);
        return;
      }
      const nx = Math.round(origX + (ev.clientX - startX) / topoCam.scale);
      const ny = Math.round(origY + (ev.clientY - startY) / topoCam.scale);
      if (nx !== origX || ny !== origY) {
        node.dataset.x = String(nx);
        node.dataset.y = String(ny);
        patchFn(nx, ny);
        drawTopoEdges();
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
  node.addEventListener('click', (event) => {
    if (event.target.closest('button, a, select, input')) return;
    selectTopoNode(kind, id);
  });
}

function topoCollapsed(kind, id) {
  return localStorage.getItem(`cvem-collapsed-${kind}:${id}`) === '1';
}

async function loadTopology() {
  const nodesBox = $('#topo-nodes');
  try {
    const tree = await api('/api/topology');
    topoData = tree;

    let changed = 0;
    tree.containers.forEach((container, ci) => {
      if (!container.x && !container.y) {
        container.x = 60 + ci * 500;
        container.y = 60;
        changed += 1;
      }
      container.services.forEach((service, si) => {
        if (!service.x && !service.y) {
          service.x = container.x + 40 + si * 380;
          service.y = container.y + 260;
          changed += 1;
        }
        service.tasks.forEach((task, ti) => {
          if (!task.x && !task.y) {
            task.x = service.x - 100 + ti * 300;
            task.y = service.y + 240;
            changed += 1;
          }
        });
      });
    });
    if (changed > 0) {
      const updates = [];
      tree.containers.forEach((container) => updates.push(api(`/api/containers/${container.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x: container.x, y: container.y }),
      }).catch(() => null)));
      tree.containers.forEach((container) => container.services.forEach((service) => updates.push(api(`/api/services/${service.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x: service.x, y: service.y }),
      }).catch(() => null))));
      tree.containers.forEach((container) => container.services.forEach((service) => service.tasks.forEach((task) => updates.push(api(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x: task.x, y: task.y }),
      }).catch(() => null)))));
      Promise.all(updates);
    }

    const parts = [];
    tree.containers.forEach((container) => {
      const cHidden = topoCollapsed('c', container.id);
      const cAssets = container.services.flatMap((s) => [...s.assets, ...s.tasks.flatMap((t) => t.assets)]);
      parts.push(topoNodeMarkup('container', container, '', sevCountsHtml(sumSeverities(cAssets))));
      if (!cHidden) {
        container.services.forEach((service) => {
          const sHidden = topoCollapsed('s', service.id);
          const sAssets = [...service.assets, ...service.tasks.flatMap((t) => t.assets)];
          parts.push(topoNodeMarkup('service', service, topoAssetsHtml(service.assets), sevCountsHtml(sumSeverities(sAssets))));
          if (!sHidden) {
            service.tasks.forEach((task) => {
              parts.push(topoNodeMarkup('task', task, topoAssetsHtml(task.assets), sevCountsHtml(sumSeverities(task.assets))));
            });
          }
        });
      }
    });
    nodesBox.innerHTML = parts.join('');

    if (topoPresent || !topoEditable) {
      $$('.canvas-node', nodesBox).forEach((node) => node.classList.add('readonly'));
    } else {
      $$('.canvas-node', nodesBox).forEach((node) => {
        const kind = node.dataset.nodeContainer !== undefined ? 'container'
          : node.dataset.nodeService !== undefined ? 'service' : 'task';
        const id = Number(node.dataset[`node${kind[0].toUpperCase()}${kind.slice(1)}`]);
        const patch = (x, y) => {
          const url = kind === 'container' ? `/api/containers/${id}` : kind === 'service' ? `/api/services/${id}` : `/api/tasks/${id}`;
          api(url, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ x, y }),
          }).catch((error) => toast(`${t('fail')} ${error.message}`, true));
        };
        enableNodeDrag(node, kind, id, patch);
      });

      wireTopologyActions(tree);
      populateEditor(tree);
      wirePorts();
    }
    requestAnimationFrame(() => requestAnimationFrame(drawTopoEdges));
  } catch (error) {
    nodesBox.innerHTML = `<div class="panel"><p class="muted">${t('loadErr')} ${esc(error.message)}</p></div>`;
  }
}

function populateEditor(tree) {
  const cSel = $('#ed-c-select');
  const sSel = $('#ed-s-select');
  const wTarget = $('#ed-w-target');

  if (cSel) {
    cSel.innerHTML = '<option value="">' + t('selectContainer') + '…</option>' +
      tree.containers.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    if (tree.containers.length === 1) {
      cSel.value = String(tree.containers[0].id);
    }
  }
  const services = tree.containers.flatMap((c) => c.services.map((s) => ({ ...s, cname: c.name })));
  if (sSel) {
    sSel.innerHTML = '<option value="">' + t('selectService') + '…</option>' +
      services.map((s) => `<option value="${s.id}">${esc(s.cname)} / ${esc(s.name)}</option>`).join('');
    if (services.length === 1) {
      sSel.value = String(services[0].id);
    }
  }
  if (wTarget) {
    const svcOptions = services.map((s) => `<option value="s:${s.id}">${I.server} ${esc(s.name)}</option>`).join('');
    const taskOptions = services.flatMap((s) => (s.tasks || []).map((task) => ({
      ...task, sname: s.name,
    }))).map((task) => `<option value="t:${task.id}">${I.folder} ${esc(task.sname)} / ${esc(task.name)}</option>`).join('');
    wTarget.innerHTML = '<option value="">' + t('webTargetPh') + '…</option>' + svcOptions + taskOptions;
  }

  // Unassigned list inside editor
  const box = $('#ed-unassigned');
  if (!box) return;
  const svcList = tree.containers.flatMap((c) => c.services);
  if (!tree.unassigned.length) {
    box.innerHTML = '<p class="muted small">—</p>';
    return;
  }
  box.innerHTML = tree.unassigned.map((asset) => {
    const assessment = asset.assessment || { level: 'none' };
    return `
    <div class="ed-ua-row" data-asset-id="${asset.id}">
      <a class="ed-ua-name" href="#asset/${asset.id}" title="${esc(asset.url || asset.name)}">${assetFaviconHtml(asset)}<span class="dot ${esc(assessment.level || 'none')}"></span>${esc(assetDisplayName(asset))}</a>
      <select class="assign-select"><option value="">${t('assign')}…</option>${svcList.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
    </div>`;
  }).join('');
  $$('.ed-ua-row select', box).forEach((select) => select.addEventListener('change', () => {
    if (!select.value) return;
    const row = select.closest('.ed-ua-row');
    api(`/api/assets/${row.dataset.assetId}/assign`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: Number(select.value) }),
    }).then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));

  // Add forms
  // NOTE: wired once by wireTopologyEditor(), not here (populateEditor runs
  // after every mutation; re-binding here would stack duplicate handlers).
}

function wireTopologyEditor() {
  $('#ed-c-add').addEventListener('click', async () => {
    const input = $('#ed-c-name');
    const name = input.value.trim();
    if (!name) return toast(t('nameRequired'), true);
    try {
      await api('/api/containers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      input.value = '';
      toast(t('created'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  $('#ed-s-add').addEventListener('click', async () => {
    const containerId = Number($('#ed-c-select').value);
    const name = $('#ed-s-name').value.trim();
    if (!containerId) return toast(t('selectContainer'), true);
    if (!name) return toast(t('nameRequired'), true);
    try {
      await api(`/api/containers/${containerId}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      $('#ed-s-name').value = '';
      toast(t('created'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  $('#ed-t-add').addEventListener('click', async () => {
    const serviceId = Number($('#ed-s-select').value);
    const name = $('#ed-t-name').value.trim();
    if (!serviceId) return toast(t('selectService'), true);
    if (!name) return toast(t('nameRequired'), true);
    try {
      await api(`/api/services/${serviceId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      $('#ed-t-name').value = '';
      toast(t('created'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  $('#ed-w-add').addEventListener('click', async () => {
    const target = $('#ed-w-target').value;
    const url = $('#ed-w-url').value.trim();
    if (!target) return toast(t('webTargetPh'), true);
    if (!url) return toast(t('nameRequired'), true);
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const hostname = new URL(normalized).hostname.replace(/^www\./, '');
    const targetBody = target.startsWith('t:')
      ? { taskId: Number(target.slice(2)) }
      : { serviceId: Number(target.slice(2)) };
    try {
      await api('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: hostname, url: normalized, ...targetBody }),
      });
      $('#ed-w-url').value = '';
      toast(t('added'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  // Edit selected node
  $('#ed-save').addEventListener('click', async () => {
    if (!topoSelection) return;
    const { kind, id } = topoSelection;
    const name = $('#ed-name').value.trim();
    if (!name) return toast(t('nameRequired'), true);
    const url = kind === 'container' ? `/api/containers/${id}` : kind === 'service' ? `/api/services/${id}` : `/api/tasks/${id}`;
    try {
      await api(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      toast(t('saved'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  $('#ed-del').addEventListener('click', async () => {
    if (!topoSelection) return;
    const { kind, id } = topoSelection;
    const confirmMsg = kind === 'container' ? t('deleteContainerC') : kind === 'service' ? t('deleteServiceC') : t('deleteTaskC');
    if (!window.confirm(confirmMsg)) return;
    const url = kind === 'container' ? `/api/containers/${id}` : kind === 'service' ? `/api/services/${id}` : `/api/tasks/${id}`;
    try {
      await api(url, { method: 'DELETE' });
      topoSelection = null;
      $('#ed-detail').hidden = true;
      toast(t('deleted'));
      loadTopology();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });
}

function wirePorts() {
  const svg = $('#topo-edges');
  const canvas = $('#topo-canvas');
  if (!svg || !canvas) return;
  $$('.node-port').forEach((port) => {
    port.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const srcKind = port.dataset.portKind;
      const srcId = Number(port.dataset.portId);
      const node = port.closest('.canvas-node');
      const startX = parseFloat(node.style.left) + node.offsetWidth / 2;
      const startY = parseFloat(node.style.top) + node.offsetHeight;

      const temp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      temp.setAttribute('class', 'temp-edge');
      svg.appendChild(temp);

      const toWorld = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (clientX - rect.left - topoCam.x) / topoCam.scale,
          y: (clientY - rect.top - topoCam.y) / topoCam.scale,
        };
      };
      const move = (ev) => {
        const p = toWorld(ev.clientX, ev.clientY);
        temp.setAttribute('d', `M ${startX} ${startY} C ${startX} ${startY + 40}, ${p.x} ${p.y - 40} ${p.x} ${p.y}`);
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        temp.remove();
        const target = document.elementFromPoint(ev.clientX, ev.clientY);
        const targetNode = target && target.closest('.canvas-node');
        if (targetNode) {
          const dstKind = targetNode.dataset.nodeContainer !== undefined ? 'container'
            : targetNode.dataset.nodeService !== undefined ? 'service' : 'task';
          const dstId = Number(targetNode.dataset[`node${dstKind[0].toUpperCase()}${dstKind.slice(1)}`]);
          if (dstKind === srcKind && dstId === srcId) return;
          api('/api/topology/edges', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ srcKind, srcId, dstKind, dstId }),
          }).then(() => {
            toast(t('edgeCreated'));
            loadTopology();
          }).catch((error) => toast(`${t('fail')} ${error.message}`, true));
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  });
}

function drawTopoEdges() {
  const svg = $('#topo-edges');
  if (!svg || !topoData) return;
  const paths = [];
  const cPoint = (el, bottom) => {
    if (!el || el.offsetParent === null) return null;
    const left = parseFloat(el.style.left) || 0;
    const top = parseFloat(el.style.top) || 0;
    return { x: left + el.offsetWidth / 2, y: top + (bottom ? el.offsetHeight : 0) };
  };

  topoData.containers.forEach((container) => {
    const cEl = $(`[data-node-container="${container.id}"]`);
    if (!cEl) return;
    const cFrom = cPoint(cEl, true);
    if (!cFrom) return;
    if (!topoCollapsed('c', container.id)) {
      container.services.forEach((service) => {
        const sEl = $(`[data-node-service="${service.id}"]`);
        const sTo = cPoint(sEl, false);
        if (sTo) paths.push(`<path d="M ${cFrom.x} ${cFrom.y} C ${cFrom.x} ${cFrom.y + 40}, ${sTo.x} ${sTo.y - 40} ${sTo.x} ${sTo.y}" />`);
        if (!topoCollapsed('s', service.id)) {
          const sFrom = cPoint(sEl, true);
          service.tasks.forEach((task) => {
            const tEl = $(`[data-node-task="${task.id}"]`);
            const tTo = cPoint(tEl, false);
            if (sFrom && tTo) paths.push(`<path d="M ${sFrom.x} ${sFrom.y} C ${sFrom.x} ${sFrom.y + 36}, ${tTo.x} ${tTo.y - 36} ${tTo.x} ${tTo.y}" />`);
          });
        }
      });
    }
  });

  // Manual (user-drawn) edges
  (topoData.edges || []).forEach((edge) => {
    const sEl = $(`[data-node-${edge.srcKind}="${edge.srcId}"]`);
    const dEl = $(`[data-node-${edge.dstKind}="${edge.dstId}"]`);
    const s = cPoint(sEl, true);
    const d = cPoint(dEl, false);
    if (s && d) {
      paths.push(`<path class="manual-edge" data-edge-id="${edge.id}" d="M ${s.x} ${s.y} C ${s.x} ${s.y + 44}, ${d.x} ${d.y - 44} ${d.x} ${d.y}" />`);
    }
  });

  svg.innerHTML = paths.join('');

  $$('path.manual-edge', svg).forEach((path) => {
    path.addEventListener('click', () => {
      if (!window.confirm(t('edgeDeleteC'))) return;
      api(`/api/topology/edges/${path.dataset.edgeId}`, { method: 'DELETE' })
        .then(() => loadTopology())
        .catch((error) => toast(`${t('fail')} ${error.message}`, true));
    });
  });
}

function wireTopologyActions(tree) {
  let dragPayload = null;
  const clearDrag = () => {
    dragPayload = null;
    $$('.dragging').forEach((el) => el.classList.remove('dragging'));
    $$('.drag-over').forEach((el) => el.classList.remove('drag-over'));
  };

  $$('[data-drag-asset]').forEach((handle) => {
    handle.addEventListener('dragstart', (event) => {
      dragPayload = { type: 'asset', id: Number(handle.dataset.dragAsset) };
      event.dataTransfer.effectAllowed = 'move';
      try { event.dataTransfer.setData('text/plain', String(dragPayload.id)); } catch { /* noop */ }
      handle.classList.add('dragging');
    });
    handle.addEventListener('dragend', clearDrag);
  });

  const wireDropTarget = (el, accepts, onDrop) => {
    el.addEventListener('dragover', (event) => {
      if (dragPayload && accepts.includes(dragPayload.type)) {
        event.preventDefault();
        event.stopPropagation();
        el.classList.add('drag-over');
      }
    });
    el.addEventListener('dragleave', (event) => {
      if (!el.contains(event.relatedTarget)) el.classList.remove('drag-over');
    });
    el.addEventListener('drop', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      el.classList.remove('drag-over');
      if (!dragPayload || !accepts.includes(dragPayload.type)) return;
      try {
        await onDrop(dragPayload);
        loadTopology();
      } catch (error) {
        toast(`${t('fail')} ${error.message}`, true);
      } finally {
        clearDrag();
      }
    });
  };

  $$('[data-node-service]').forEach((node) => wireDropTarget(node, ['asset'], async (payload) => {
    await api(`/api/assets/${payload.id}/assign`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: Number(node.dataset.nodeService) }),
    });
  }));

  $$('[data-node-task]').forEach((node) => wireDropTarget(node, ['asset'], async (payload) => {
    await api(`/api/assets/${payload.id}/assign`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId: Number(node.dataset.nodeTask) }),
    });
  }));

  $$('[data-add-service]').forEach((btn) => btn.addEventListener('click', () => {
    const name = window.prompt(t('servicePh'));
    if (!name || !name.trim()) return;
    api(`/api/containers/${btn.dataset.addService}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim() }),
    }).then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));

  $$('[data-add-task]').forEach((btn) => btn.addEventListener('click', () => {
    const name = window.prompt(t('taskPh'));
    if (!name || !name.trim()) return;
    api(`/api/services/${btn.dataset.addTask}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim() }),
    }).then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));

  const addWebHandler = async (target) => {
    const url = window.prompt(t('webPh'));
    if (!url || !url.trim()) return;
    const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    const hostname = new URL(normalized).hostname.replace(/^www\./, '');
    try {
      await api('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: hostname, url: normalized, ...target }),
      });
      toast(t('added'));
      loadTopology();
    } catch (error) {
      toast(`${t('fail')} ${error.message}`, true);
    }
  };
  $$('[data-add-web]').forEach((btn) => btn.addEventListener('click', () => addWebHandler({ serviceId: Number(btn.dataset.addWeb) })));
  $$('[data-add-web-task]').forEach((btn) => btn.addEventListener('click', () => addWebHandler({ taskId: Number(btn.dataset.addWebTask) })));

  $$('[data-del-container]').forEach((btn) => btn.addEventListener('click', () => {
    if (!window.confirm(t('deleteContainerC'))) return;
    api(`/api/containers/${btn.dataset.delContainer}`, { method: 'DELETE' })
      .then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));

  $$('[data-del-service]').forEach((btn) => btn.addEventListener('click', () => {
    if (!window.confirm(t('deleteServiceC'))) return;
    api(`/api/services/${btn.dataset.delService}`, { method: 'DELETE' })
      .then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));

  $$('[data-del-task]').forEach((btn) => btn.addEventListener('click', () => {
    if (!window.confirm(t('deleteTaskC'))) return;
    api(`/api/tasks/${btn.dataset.delTask}`, { method: 'DELETE' })
      .then(() => loadTopology()).catch((error) => toast(`${t('fail')} ${error.message}`, true));
  }));
}

/* ------------------------------ Sync ------------------------------ */

let syncTimer = null;

async function renderSync() {
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <h2 class="page-title">${I.sync} ${t('syncTitle')}</h2>
        <p class="page-sub">${t('syncSub')}</p>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3 class="panel-title">${I.activity} ${t('liveStatus')}</h3>
        <span id="sync-badge"></span>
      </div>
      <div id="sync-status">${skeleton(4)}</div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3 class="panel-title">${I.sliders} ${t('operations')}</h3></div>
      <div class="filters">
        <button class="btn" id="sync-run">${I.refresh} ${t('runIncr')}</button>
        <button class="btn btn-ghost" id="cf-run">${I.database} ${t('cfRun')}</button>
        <div class="field"><label>${t('bfFrom')}</label><input id="bf-from" type="date" value="1999-01-01" /></div>
        <button class="btn btn-ghost" id="sync-backfill">${I.calendar} ${t('bfFull')}</button>
      </div>
      <div id="cf-status" class="term" style="margin-top:10px"></div>
      <p class="muted" style="font-size:12px">${t('syncHint')}</p>
    </div>`;

  $('#cf-run').addEventListener('click', async () => {
    try {
      await api('/api/cvefeed/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
      toast(t('cfStarted'));
      refreshCfStatus();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });
  const refreshCfStatus = async () => {
    try {
      const status = await api('/api/cvefeed/status');
      $('#cf-status').textContent = JSON.stringify(status, null, 2);
    } catch { /* noop */ }
  };
  refreshCfStatus();

  $('#sync-run').addEventListener('click', async () => {
    try {
      await api('/api/sync/run', { method: 'POST' });
      toast(t('startedIncr'));
      refreshSync();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });
  $('#sync-backfill').addEventListener('click', async () => {
    const from = $('#bf-from').value || undefined;
    try {
      await api('/api/sync/backfill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(from ? { from } : {}),
      });
      toast(t('startedBf'));
      refreshSync();
    } catch (error) { toast(`${t('fail')} ${error.message}`, true); }
  });

  refreshSync();
  clearInterval(syncTimer);
  syncTimer = setInterval(refreshSync, 10000);
}

async function refreshSync() {
  const box = $('#sync-status');
  if (!box) { clearInterval(syncTimer); return; }
  try {
    const status = await api('/api/sync/status');
    const state = status.state || {};
    // Last-run detail comes from the run ledger; sync_state only holds the sync
    // point and the backfill cursor.
    const lastRun = status.lastRun || {};
    const badge = $('#sync-badge');
    if (badge) {
      if (status.running) badge.innerHTML = `<span class="hero-chip"><span class="dot pulse busy"></span>${t('syncing')}</span>`;
      else if (lastRun.status === 'succeeded') badge.innerHTML = `<span class="hero-chip"><span class="dot pulse live"></span>${t('allGood')}</span>`;
      else badge.innerHTML = `<span class="hero-chip" style="color:var(--crit);border-color:rgba(248,113,113,.3)"><span class="dot pulse err"></span>${t('error')}</span>`;
    }
    const payload = {
      running: status.running,
      lastSyncEnd: state.lastSyncEnd || null,
      backfillCursor: state.backfillCursor || null,
      lastRun: lastRun.id ? {
        id: lastRun.id,
        kind: lastRun.kind,
        status: lastRun.status,
        startedAt: lastRun.startedAt,
        finishedAt: lastRun.finishedAt,
        durationMs: lastRun.durationMs,
        processed: lastRun.processed,
        added: lastRun.added,
        updated: lastRun.updated,
        error: lastRun.error,
      } : null,
    };
    box.innerHTML = `<div class="term">${esc(JSON.stringify(payload, null, 2))}</div>`;
    const runBtn = $('#sync-run');
    const bfBtn = $('#sync-backfill');
    if (runBtn && bfBtn) { runBtn.disabled = status.running; bfBtn.disabled = status.running; }
  } catch (error) {
    box.innerHTML = `<p class="muted">${t('loadErr')} ${esc(error.message)}</p>`;
  }
}
