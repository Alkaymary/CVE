(() => {
  'use strict';

  const STR = {
    en: {
      skip: 'Skip to content',
      brandTag: 'Platform',
      loginTitle: 'Sign in',
      loginSub: 'Departments and audit, for platform administrators only.',
      loginKicker: 'Platform administration',
      loginClaim: 'One console for every department.',
      loginNote: 'Create departments, govern their people and read the audit trail without leaving this console.',
      loginAsideFoot: 'Xeander Platform',
      username: 'Username',
      password: 'Password',
      mfaCode: 'Authenticator code',
      signIn: 'Sign in',
      signOut: 'Sign out',
      themeMorning: 'Morning mode',
      themeNight: 'Night mode',
      rolePlatform: 'Platform administrator',
      navigation: 'Navigation',
      menu: 'Menu',
      loginFoot: 'The session ends when this tab closes.',
      signingIn: 'Signing in…',
      verifying: 'Verifying…',
      verify: 'Verify',
      errCredentials: 'Enter a username and password.',
      errMfaSetup: 'This account must set up two-factor authentication in the application first.',
      errAdminOnly: 'This console is for platform administrators.',
      errSession: 'Your session expired. Sign in again.',
      errUnauthorized: 'Wrong username or password, or the account is disabled.',
      mfaPrompt: 'Enter the authenticator code to finish signing in.',

      navOverview: 'Overview',
      navDepartments: 'Departments',
      navNew: 'New department',
      navAudit: 'Audit trail',
      navSignups: 'Signups',
      titleSignups: 'Signups',
      signupPendingTitle: 'Pending signups',
      signupPendingSub: 'Approving creates the account, its workspace and the free plan.',
      signupPendingCount: '{n} waiting',
      signupEmpty: 'No pending signups.',
      signupUser: 'Account',
      signupEmail: 'Email',
      signupWorkspace: 'Workspace',
      signupRequested: 'Requested',
      signupExpires: 'Expires',
      signupPlan: 'Plan',
      signupApprove: 'Approve',
      signupReject: 'Reject',
      signupApproved: 'Signup approved.',
      signupRejected: 'Signup rejected.',
      navPlans: 'Plans',
      titlePlans: 'Plans',
      plansTitle: 'Plan limits',
      plansSub: 'Tune what each plan allows. Leave a field empty for unlimited.',
      planSave: 'Save limits',
      planSaved: 'Plan limits saved.',
      planUnlimited: 'Unlimited',
      planPerMonth: 'per month',
      planCustom: 'Custom price',
      limitMaxWorkspaces: 'Workspaces',
      limitMaxAssets: 'Assets',
      limitMaxFindings: 'Findings',
      limitMaxMembers: 'Members',
      limitMaxScans: 'Scans / 30d',
      limitMaxSmtpServers: 'SMTP servers',
      limitMaxEmailSends: 'Email sends / 30d',
      planNewTitle: 'New plan',
      planCode: 'Code',
      planName: 'Name',
      planPrice: 'Price / month',
      planCustomPrice: 'Custom price',
      planCreate: 'Create plan',
      planCreated: 'Plan created.',
      planCreateErr: 'Could not create the plan.',
      planWorkspaceTitle: 'Workspace plans',
      planWorkspaceSub: 'Assign the plan each workspace runs on.',
      planCurrent: 'Current plan',
      planChange: 'Switch to',
      planImplicit: 'implicit free',
      planAssigned: 'Plan assigned.',
      planOverLimit: '{n} over limit',
      navCollapse: 'Collapse sidebar',
      navExpand: 'Expand sidebar',
      navLanguage: 'Language',
      accountMenu: 'Account menu',
      titleOverview: 'Overview',
  welcome: 'Welcome {username}',
  deptHeroTitle: 'Departments',
  deptListTitle: 'Subordinate departments',
  newSub: 'Name the department, then add a first manager only if you already know who will run it.',
  newDetailsTitle: 'Department',
  newAdminTitle: 'First manager',
  newRequired: 'Required',
  newOptional: 'Optional',
  wizPasswordConfirm: 'Confirm password',
  wizPasswordMismatch: 'The passwords do not match.',
  newShowPassword: 'Show password',
  newPageTitle: 'Found a department',
  newFoundBack: 'Back to departments',
  newFoundRail: 'What this creates',
  newFoundStep1: 'A named department on the platform console.',
  newFoundStep2: 'A dedicated database schema after provision.',
  newFoundStep3: 'An optional manager account scoped to this department only.',
  newFoundNameLive: 'Department name',
  newHidePassword: 'Hide password',
      titleDepartments: 'Departments',
      titleNew: 'New department',
      titleAudit: 'Audit trail',
    navUsers: 'Users',
    navAccounts: 'Console accounts',
    titleAccounts: 'Console accounts',
    accountsSub: 'Accounts that can sign in to this console. They are separate from department users.',
    accountNew: 'New console account',
    accountDisplay: 'Display name',
    accountCreate: 'Create account',
    accountsList: 'Console accounts',
    accountCreated: 'Created',
    accountActive: 'Active',
    accountDisabled: 'Disabled',
    accountDisable: 'Disable',
    accountEnable: 'Enable',
    accountPassword: 'Password',
    accountNewPassword: 'New password',
    accountCreatedToast: 'Console account created',
    accountUpdatedToast: 'Console account updated',
    accountsEmpty: 'No console accounts yet.',
    actions: 'Actions',
    userManage: 'Manage',
    userSaveAccount: 'Save account',
    userBack: 'All users',
    userNotFound: 'This account no longer exists.',
    userAccount: 'Account',
    userDisplayName: 'Display name',
    userStatus: 'Account status',
    userMfaPolicy: 'Require two-factor authentication',
    userPassword: 'Reset password',
    userPasswordHint: 'Password must be at least 8 characters',
    userPasswordSave: 'Set password',
    userPermissions: 'Permissions',
    userPermissionsHint: 'Nothing checked means the role preset applies.',
    userFromPreset: 'from role preset',
    userPlatformNote: 'Platform administrators are not members of any department; their permissions are fixed.',
    userAddMembership: 'Add to department',
    userRemoveMembership: 'Remove from department',
    userRemoveConfirm: 'Remove this department membership?',
    userSuspendConfirm: 'Suspend this account? They will be signed out.',
    titleUsers: 'Users',
    countUsers: '{n} accounts',
    usersSub: 'Every account on the platform, with its departments and status.',
    usersPlatformAdmins: 'Platform admins',
    usersDirectory: 'Directory',
    usersSearch: 'Search username, name or department',
    usersFilterAll: 'All',
    usersType: 'Type',
    usersDepartments: 'Departments',
    usersMfa: 'MFA',
    usersStatus: 'Status',
    usersNoDepartment: 'No department',
    usersMembershipSuspended: 'suspended',
    usersMembershipExpired: 'expired',
    usersUntil: 'until {date}',
    usersPlatformAdmin: 'Platform admin',
    usersMemberAccount: 'Department member',
    usersMfaOn: 'On',
    usersMfaRequired: 'Required',
    usersMfaOff: 'Off',
    usersNoMatch: 'No account matches this filter.',

      refresh: 'Refresh',
      newDepartment: 'New department',
      overviewSub: 'Every department, in one place.',
      heroKicker: 'Xeander Platform',
      heroTitle: 'Welcome, {name}',
      heroLine: 'Run your departments, watch their exposure, and audit every change.',
      openAudit: 'Open audit trail',
      statDepartments: 'Departments',
      statAssets: 'Assets',
      statCritical: 'Open critical',
      kpiActive: 'Active departments',
      kpiHeld: 'Suspended or archived',
      kpiMembers: 'Members',
      kpiOpen: 'Open findings',
      attentionTitle: 'Departments needing attention',
      attentionSub: 'Ordered by open critical findings',
      ovLede: '{critical} open critical findings across {departments} departments.',
      ovThreat: 'Attack field',
      ovThreatSub: 'Drawn inbound paths meeting the perimeter. Not live traffic.',
      ovThreatInbound: 'Inbound',
      ovThreatHeld: 'Perimeter',
      ovAcross: 'Across {n} departments',
      ovOtherOpen: 'other open',
      ovReview: 'Review departments',
      ovInventory: 'Platform inventory',
      ovAccountsCount: 'Console accounts',
      ovAccountsNote: 'Separate from department users',
      ovAssetsNote: 'Across every department',
      ovActiveCount: '{n} active',
      ovSuspendedCount: '{n} suspended',
      ovActivity: 'Recent activity',
      ovActivityEmpty: 'No recent activity yet.',
      ovPlatform: 'Platform',
      ovUnknownActor: 'Unknown',
      ovShortcuts: 'Shortcuts',
      ovSevInfo: 'Info',
      ovSevNotice: 'Notice',
      ovSevWarning: 'Warning',
      ovSevCritical: 'Critical',
      ovRiskAria: 'Critical findings as a share of open findings',
      ovAffected: '{n} departments with critical findings',
      ovUpdated: 'Updated {time}',
      ovExposure: 'Exposure by department',
      ovExposureSub: 'Open findings per department, with the critical share filled in.',
      ovNoExposure: 'No open findings across the platform.',
      ovOpenOfTotal: '{open} of {total} findings open',
      ovStatus: 'Platform status',
      ovStatusReady: 'Provisioned',
      ovStatusPending: 'Provisioning',
      ovStatusFailed: 'Provision failed',
      ovStatusSuspended: 'Suspended',
      ovStatusLast: 'Last activity',
      ovLoading: 'Loading…',
      allDepartments: 'All departments',
      colDepartment: 'Department',
      colCritical: 'Critical',
      colOpen: 'Open',
      colAssets: 'Assets',
      noCritical: 'No open critical findings right now.',

      departmentsSub: 'Each department has its logo, data schema and assets, with suspend and audit.',
      countDepartments: '{n} departments',
      departmentsNote: 'Opening a department\u2019s data from here requires an approved break-glass grant in the application.',
      defaultStayActive: 'The default department must stay active.',
      deptSections: 'Department sections',
      secOverview: 'Overview',
      secAssets: 'Assets',
      secMembers: 'Members',
      secGrants: 'Access grants',
      grantsSub: 'One-time codes that let someone from another department join with the role, permissions and deadline you choose.',
      newGrant: 'New grant',
      grantRole: 'Role',
      grantDuration: 'Duration',
      grantPermissions: 'Permissions (optional)',
      grantPermissionsHint: 'No selection uses the role defaults.',
      grantRolePreset: 'Role defaults',
      grantExpires: 'Expires {date}',
      grantUsedAt: 'Used {date}',
      grantActive: 'Active',
      grantUsed: 'Used',
      grantRevoked: 'Revoked',
      grantExpired: 'Expired',
      grantRevoke: 'Revoke',
      grantRevokeConfirm: 'Revoke this grant? Its code stops working.',
      grantRevokeUsedConfirm: 'Revoke this grant? The person who used it loses access to this department.',
      grantNoGrants: 'No grants yet.',
      grantCodeTitle: 'Access code',
      grantCodeOnce: 'Shown once. Share it only with the intended person.',
      secExtensions: 'Extensions',
      secSettings: 'Settings',
      secActivity: 'Recent activity',
      secReports: 'Reports',
      assetsSub: 'Every website in this department, with its place in the topology and open findings.',
      assetSearch: 'Search name or host',
      assetViewRegister: 'Register',
      assetViewTree: 'Topology',
      assetFilterAll: 'All',
      assetFilterCritical: 'Critical',
      assetFilterOpen: 'Has findings',
      assetFilterUnassigned: 'Unassigned',
      assetSortName: 'Name',
      assetSortCritical: 'Critical',
      colName: 'Name',
      colHost: 'Host',
      colLocation: 'Location',
      assetsShowing: '{shown} of {total}',
      assetNone: 'No assets match this search.',
      noAssetsYet: 'This department has no websites yet.',
      kvContainers: 'Containers',
      kvServices: 'Services',
      kvTasks: 'Tasks',
      unassigned: 'Unassigned',
      noStructure: 'No containers, services or tasks yet.',
      noTasks: 'No tasks in this service.',
      noServices: 'No services in this container.',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      sevCritical: 'Critical',
      sevHigh: 'High',
      sevMedium: 'Medium',
      sevInfo: 'Info',
      noAssetsInNode: 'No websites here.',
      directAssets: 'Direct assets',
      notProvisioned: 'This department has no data schema yet, so its structure cannot be read.',
      membersSub: 'Everyone who can sign in to this department.',
      memberAdd: 'Add member',
      memberCreate: 'Create member',
      memberRole: 'Role',
      memberStatus: 'Status',
      memberSuspend: 'Suspend',
      memberActivate: 'Activate',
      memberSuspended: 'Suspended',
      memberAdded: 'Member “{name}” created.',
      memberSections: 'Member sections',
      memberId: 'Member ID',
      scopeAll: 'All assets',
      scopeScoped: 'Scoped assets',
      memberNotFound: 'Member not found in this department.',
      memberIdentity: 'Identity',
      memberMfa: 'Two-factor',
      memberPermissions: 'Permissions',
      memberScope: 'Asset scope',
      memberPassword: 'New password',
      memberPasswordHint: 'At least 8 characters.',
      memberStatusSub: 'Suspending blocks sign-in and keeps every audited action.',
      memberMfaRequired: 'Require two-factor authentication',
      memberReportSub: 'Identity summary or the member’s audited actions.',
      memberDownloadActivity: 'Download activity CSV',
      memberActivityNote: '{actions} chained actions and {reads} reads by this account in this department.',
      audDeskTitle: 'Account activity',
      audDeskSub: 'Inspect every write and read this account left in the selected period.',
      audCaseBack: 'Back to users',
      audCaseStats: 'Period totals',
      audCaseInspector: 'Event inspector',
      audCaseEmptyInspect: 'Pick a row in the timeline to open the full request log here.',
      audPeriod: 'Period',
      audPeriodFrom: 'From',
      audPeriodTo: 'To',
      audPeriodApply: 'Show activity',
      audPeriodToday: 'Today',
      audPeriod24h: 'Last 24 hours',
      audPeriod7d: 'Last 7 days',
      audPeriod30d: 'Last 30 days',
      audPeriodAll: 'All time',
      audEventsTab: 'Events',
      audEventDetail: 'Event detail',
      audCloseDetail: 'Close detail',
      audSelectEvent: 'Select an event to inspect the full log.',
      audAnalyseBehaviour: 'Analyse behaviour',
      audAnalysing: 'Analysing…',
      audAiPatterns: 'Patterns',
      audAiAnomalies: 'Anomalies',
      audAiRisk: 'Follow-ups',
      audAiEmpty: 'No analysis yet. Choose a period, then run DeepSeek.',
      audAiUnavailable: 'DeepSeek is not configured for this environment.',
      audProfileMeta: 'Account',
      audActions: 'Actions',
      audReads: 'Reads',
      audFailures: 'Failures',
      audLastSeen: 'Last seen',
      audIp: 'IP address',
      audAgent: 'Client',
      audRequest: 'Request',
      audSession: 'Session',
      audChanges: 'Changes',
      audTarget: 'Target',
      audSummary: 'Summary',
      audNoChanges: 'No field changes recorded.',
      audNoReads: 'No reads recorded for this account.',
      audDomain: 'Domain activity',
      audWhoChanged: 'Who changed it',
      audWhoLooked: 'Who looked',
      audBackAssets: 'Back to assets',
      audAssetMissing: 'This asset is not in the department register.',
      colMethod: 'Method',
      colPath: 'Path',
      colStatus: 'Status',
      colDuration: 'Duration',
      memberActivated: 'Member activated.',
      memberSuspendedToast: 'Member suspended.',
      role_analyst: 'Analyst',
      role_viewer: 'Viewer',
      role_auditor: 'Auditor',
      role_manager: 'Department manager',
      extensionsSub: 'Control-plane bounds for this department: policy, transports, channels and AI.',
      extAi: 'AI analysis',
      extDelivery: 'Delivery channels',
      configured: 'Configured',
      notConfigured: 'Not configured',
      channelsWord: 'channels',
      platformWide: 'Configured at platform level and shared by every department.',
      extensionsNote: 'Every channel below belongs to this department and receives only its events. Platform-wide channels still receive everything.',
      extAiTitle: 'AI configuration',
      extTabPolicy: 'Policy',
      extTabTransports: 'Transports',
      extTabHealth: 'Health',
      extTabAi: 'AI',
      extTabSmtp: 'SMTP',
      extSmtpFallbackTitle: 'Fallback SMTP relay',
      extSmtpFallbackIntro: 'Used when an email channel has no named server. Add as many named servers as you need below.',
      extXeanderEmailTest: 'Xeander email test',
      extXeanderEmailTestHint: 'Sends the built-in “Xeander Template Integration Test for Emails” message. Custom HTML templates are not used here.',
      extServersLead: 'Named SMTP servers',
      extServersLeadHint: 'Add one or more relays. Subscriptions pick a server when created.',
      extAddServerLead: 'Add SMTP server',
      extBotsLead: 'Telegram bots',
      extBotsLeadHint: 'Add one or more bots. Subscriptions pick a verified bot.',
      extAddBotLead: 'Add Telegram bot',
      extXeanderTelegramTest: 'Xeander Telegram test uses Markdown “Xeander Test integrations”.',
      extPolicyTitle: 'Capability policy',
      extPolicyIntro: 'Disable a capability without deleting existing channels or secrets. Disabled types refuse create/enable and skip enqueue.',
      extAllowWebhook: 'Allow webhooks',
      extAllowEmail: 'Allow email channels',
      extAllowTelegram: 'Allow Telegram',
      extAllowAi: 'Allow AI override',
      extPolicySave: 'Save policy',
      extPolicySourceDefault: 'Using open defaults (no stored row)',
      extPolicySourceStored: 'Stored policy',
      extHealthTitle: 'Extension health',
      extHealthIntro: 'Active channels and transport readiness for this department. Secrets are never shown.',
      extHealthWebhook: 'Active webhooks',
      extHealthEmail: 'Active email channels',
      extHealthTelegram: 'Active Telegram channels',
      extHealthBots: 'Telegram bots',
      extHealthServers: 'Named SMTP servers',
      extHealthEmailTransport: 'Email transport',
      extHealthTelegramTransport: 'Telegram transport',
      extHealthAi: 'AI override',
      extAiIntro: 'When the switch is on, analysis uses this key, model and limits. When it is off, the platform key applies.',
      extUseDeptKey: 'Use department AI configuration',
      extUseDeptKeyHint: 'Off: inherit the platform key, model and limits; the feature switches below are ignored.',
      extModel: 'Model',
      extBaseUrl: 'Base URL',
      extApiKey: 'API key',
      extApiKeyStored: 'A key is stored. Leave blank to keep it.',
      extApiKeyEmpty: 'No key stored yet.',
      extApiKeyHint: 'Stored encrypted and never shown again.',
      extDailyLimit: 'Daily request limit',
      extDailyLimitHint: 'Empty means unlimited. Requests are counted per department.',
      extFeatureReport: 'DOCX reports',
      extFeatureVerify: 'Verification plans',
      extFeaturePoc: 'Python PoC scripts',
      extSave: 'Save AI settings',
      extReset: 'Reset to platform',
      extResetConfirm: 'Remove the department AI settings and the stored key?',
      extSourceDepartment: 'Department key',
      extSourcePlatform: 'Platform key',
      extSourceNone: 'Not configured',
      extUsedToday: 'Today: {n} requests',
      extWebhook: 'Webhooks',
      extEmail: 'Email',
      extTelegram: 'Telegram',
      extAdd: 'Add',
      extCancel: 'Cancel',
      extName: 'Name',
      extUrl: 'HTTPS endpoint',
      extRecipients: 'Recipients',
      extRecipientsHint: 'One per line, or separated by commas or spaces. At most 20.',
      extChatIds: 'Chat IDs',
      extChatIdsHint: 'One per line, or separated by commas or spaces. Negative IDs address groups.',
      extBotToken: 'Bot token',
      extBotTokenHint: 'Stored encrypted and never shown again.',
      extEvents: 'Events',
      extEventsHint: 'Comma separated. Empty means every event.',
      extTest: 'Test',
      extEnable: 'Enable',
      extDisable: 'Disable',
      extDelete: 'Delete',
      extDeleteConfirm: 'Delete this channel? Delivery history is kept.',
      extSecretTitle: 'Signing secret',
      extSecretOnce: 'Copy it now: it is shown once and cannot be retrieved again.',
      extNoChannels: 'No channels yet.',
      extSmtpMissing: 'No SMTP relay is configured for this department or the platform, so email channels cannot deliver.',
      extTelegramMissing: 'No Telegram bot token is configured on this platform, so Telegram channels cannot deliver.',
      extChannelCount: '{n} channels',
      extChannelOne: '1 channel',
      extEventsAll: 'All events',
      extSmtpTitle: 'Email delivery (SMTP)',
      extSmtpIntro: 'The relay this department email channels send through. When the switch is off, the platform relay applies.',
      extUseSmtp: 'Use department SMTP relay',
      extUseSmtpHint: 'Off: inherit the platform relay. A stored password is never shown again.',
      extSmtpHost: 'Host',
      extSmtpPort: 'Port',
      extSmtpSecure: 'TLS',
      extSmtpSecureLabel: 'Implicit TLS (port 465)',
      extSmtpUser: 'Username',
      extSmtpPass: 'Password',
      extSmtpPassStored: 'A password is stored. Leave blank to keep it.',
      extSmtpPassEmpty: 'No password stored yet.',
      extSmtpFrom: 'From address',
      extSmtpSave: 'Save relay',
      extSmtpTest: 'Save & test relay',
      extSmtpTestOk: 'Relay {host}:{port} accepted the connection.',
      extTmplTitle: 'Message template',
      extTmplOptional: 'Optional',
      extTmplHint: 'Leave empty to use the built-in plain-text message. {{title}}, {{summary}}, {{badge}} and {{facts}} are translated per event.',
      extTmplSubject: 'Subject',
      extTmplHtml: 'HTML body',
      extTmplVarsHint: 'Click a variable to insert it into the focused field.',
      extTmplSample: 'Test content',
      extTmplSampleVuln: 'Vulnerability example',
      extTmplSampleEvent: 'Generic event',
      extTmplSendTo: 'Send test to',
      extTmplSend: 'Send test email',
      extTmplSendToRequired: 'Enter a recipient address first.',
      extTmplSent: 'Test email sent to {to}.',
      extSmtpReset: 'Reset to platform',
      extSmtpResetConfirm: 'Remove the department relay and its stored password?',
      extSmtpSourceDepartment: 'Department relay',
      extSmtpSourcePlatform: 'Platform relay',
      extSmtpSourceNone: 'Not configured',
      extTgBots: 'Bots',
      extOneBot: '1 bot',
      extBotCount: '{n} bots',
      extAddBot: 'Add bot',
      extNoUsername: 'not verified yet',
      extVerified: 'Verified',
      extVerifiedShort: 'Verified',
      extNotVerified: 'Not verified',
      extVerify: 'Verify',
      extNoBots: 'No bots yet. Add a bot token first.',
      extBotName: 'Bot name',
      extBotToken: 'Bot token',
      extBotTokenHint: 'Verified against Telegram on save, stored encrypted, and never shown again.',
      extTgSubscriptions: 'Subscriptions',
      extOneSubscription: '1 subscription',
      extSubscriptionCount: '{n} subscriptions',
      extNoSubscriptions: 'No subscriptions yet.',
      extNoBotsHint: 'Add a bot first; every subscription sends through one bot.',
      extTgBot: 'Bot',
      extTgChats: 'Chat IDs',
      extTgNames: 'Names',
      extTgLookup: 'Look up names',
      extTgLookupHint: 'Names and pictures load automatically. The bot must be in the chat.',
      extTgLookupUnknown: 'not looked up',
      extTgLookupNoIds: 'Enter at least one chat ID first.',
      extTgKnown: 'Known chats',
      extTgKnownHint: 'Chats that recently talked to this bot; click one to add or remove it.',
      extTgKnownLoading: 'Loading chats…',
      extTgKnownEmpty: 'No recent chats. Send a message to the bot in the group, or add an ID manually.',
      extTgKnownUnavailable: 'Telegram did not return known chats (a webhook may be active). Add IDs manually.',
      extTgSelected: '{n} selected',
      extSecIdentity: 'Identity',
      extSecBot: 'Bot',
      extSecRecipients: 'Recipients',
      extSecEvents: 'Events',
      extServersTitle: 'SMTP servers',
      extServersHint: 'The relay above is the department default. Extra servers appear as choices when creating an email subscription.',
      extAddServer: 'Add server',
      extNoServers: 'No extra servers yet.',
      extServerCount: '{n} servers',
      extOneServer: '1 server',
      extServerName: 'Name',
      extServerHost: 'Host',
      extServerPort: 'Port',
      extServerFrom: 'From address',
      extServerUser: 'Username',
      extServerPass: 'Password',
      extServerTls: 'Implicit TLS (port 465)',
      extServerTest: 'Test',
      extServerDeleteConfirm: 'Delete this server? Subscriptions using it return to the department default.',
      extServerRequired: 'Name, host and From address are required.',
      extEmailSubs: 'Email subscriptions',
      extNewEmailSub: 'New email subscription',
      extEditEmailSub: 'Edit email subscription',
      extEmailBack: 'Email subscriptions',
      extSecRelay: 'Relay',
      extEmailDefaultRelay: 'Department default',
      extEmailDefaultHint: 'Default uses the relay configured in the SMTP tab, or the platform relay.',
      extEmailSubRequired: 'Name and at least one recipient are required.',
      extSeverityFilter: 'Severity (advisories)',
      extSeverityHint: 'Applies to vulnerability events only. No selection means every severity.',
      sevLow: 'Low',
      extSummary: 'Summary',
      extNoBot: 'inline token',
      extSuspend: 'Suspend sending',
      extResume: 'Resume sending',
      extEdit: 'Edit',
      extBotDeleteConfirm: 'Delete this bot? Subscriptions using it must be moved first.',
      extTgRequired: 'Name and at least one chat ID are required.',
      extTgBotRequired: 'Select the bot this subscription sends through.',
      extBotRequired: 'Bot name and token are required.',
      extTgBack: 'Telegram subscriptions',
      extNewSubscription: 'New subscription',
      extEditSubscription: 'Edit subscription',
      extSubscriptionNotFound: 'Subscription not found.',
      extEventsChipsHint: 'No selection means every event.',
      settingsSubDept: 'Name, logo, status and removal.',
      renameTitle: 'Name',
      savedToast: 'Saved.',
      statusTitle: 'Status',
      statusSub: 'Suspending keeps every asset and finding, and makes the department read-only.',
      reportsSub: 'Extract a summary or the audited evidence for this department.',
      reportSummary: 'Department summary',
      reportSummarySub: 'One row with the current counts and the last activity timestamp.',
      downloadCsv: 'Download CSV',
      manageDepartment: 'Manage',
      severityMix: 'Severity mix',
      masterStatus: 'State',
      totalDepartments: 'Total departments',
      registryTitle: 'Registry',
      colActions: 'Actions',
      departmentsHeroLine: 'Open a department to manage its assets, members and audit trail.',
      departmentsHeroTitle: 'One place to run every department.',
      backToDepartments: 'All departments',
      deptNotFound: 'Department not found.',
      detailsTitle: 'Details',
      rvId: 'Department ID',
      rvProvision: 'Provisioning',
      rvCreated: 'Created',
      membersTitle: 'Members',
      memberDisabled: 'disabled',
      noMembers: 'No members in this department yet.',
      recentActivity: 'Recent activity',
      recentActivitySub: 'The last six audited actions in this department.',
      viewFullAudit: 'Open full audit trail',
      noActivity: 'No activity recorded yet.',
      deptAssets: 'Assets',
      deptFindings: 'Findings',
      deptMembers: 'Members',
      deptLastActivity: 'Last activity',
      deptAudit: 'Audit',
      deptLede: '{total} departments, {affected} with open critical findings.',
      deptSearch: 'Search name or schema',
      deptAll: 'All',
      deptAllStatuses: 'All statuses',
      deptSort: 'Sort',
      deptSortCritical: 'Critical first',
      deptSortName: 'Name',
      deptSortRecent: 'Recent activity',
      deptShowing: '{shown} of {total}',
      deptNoMatch: 'No department matches this filter.',
      deptRiskShare: '{share}% of {open} open findings',
      deptRiskBarAria: 'Critical, other open and closed findings',
      deptClosed: 'closed',
      deptChartTitle: 'Audit activity · 14 days',
      deptChartMeta: '{n} events',
      deptChartAria: 'Audit events per day over the last 14 days',
      deptChartEmpty: 'No audit events in the last 14 days.',
      deptAllMembers: 'All members',
      deptNoMembers: 'No members yet.',
      deptOperations: 'Operations',
      colFrom: 'From',
      colTo: 'To',
      apply: 'Apply',
      reportEvidence: 'Audit evidence',
      reportEvidenceSub: 'The signed chain for this department, ready for an auditor.',
      defaultDeptNote: 'The default department cannot be suspended or deleted.',
      memberManagers: 'Managers',
      memberAll: 'All',
      memberExpired: 'Expired',
      memberNoMatch: 'No member matches this filter.',
      memberFilterLabel: 'Filter by status',
      memberAccountOff: 'Account disabled',
      countMembers: '{n} members',
      ovInactiveCount: '{n} inactive',
      deptLogoRemove: 'Remove logo',
      deptLogo: 'Logo',
      deptSuspend: 'Suspend',
      deptActivate: 'Activate',
      deptDelete: 'Delete',
      deptDefault: 'default',
      noSchema: 'no schema',
      noDepartments: 'No departments yet.',
      createFirst: 'Create the first department',
      criticalShort: '{n} critical',

      statusActive: 'Active',
      statusSuspended: 'Suspended',
      statusArchived: 'Archived',

      deleteConfirm: 'Delete “{name}” and its schema permanently?',
      deleted: 'Department deleted.',
      suspendedToast: 'Department suspended (read-only).',
      activatedToast: 'Department reactivated.',
      logoUpdated: 'Department logo updated.',

      wizardSub: 'Three steps: identity, manager, then review.',
      cancel: 'Cancel',
      save: 'Save',
      stepIdentity: 'Identity',
      stepManager: 'Manager',
      stepReview: 'Review',
      wizIdentityTitle: 'Department name',
      wizIdentitySub: 'Shown in the list and in the audit trail.',
      wizName: 'Name',
      wizNamePlaceholder: 'e.g. Payments',
      wizNameHint: 'Unique across departments, 2 to 120 characters.',
      wizNameError: 'Enter a name of at least 2 characters.',
      next: 'Continue',
      back: 'Back',
      wizManagerTitle: 'Department manager',
      wizManagerSub: 'Optional — you can assign one later from the application.',
      wizUsername: 'Username',
      wizUsernamePlaceholder: 'e.g. payments-admin',
      wizPassword: 'Password',
      wizPasswordPlaceholder: 'At least 8 characters',
      wizManagerHint: 'The account gets the Department manager role inside this department only.',
      wizManagerError: 'Username needs 3 characters and the password at least 8.',
      wizReviewTitle: 'Review and create',
      wizReviewSub: 'Check the details before running it.',
      rvName: 'Department name',
      rvSchema: 'Data schema',
      rvSchemaValue: 'Created automatically (ws_<id>)',
      rvManager: 'Department manager',
      rvNone: 'None',
      rvWhat: 'What happens',
      rvWhatManager: 'The department record is created, its schema is provisioned, and the manager account is created.',
      rvWhatNoManager: 'The department record is created and its schema is provisioned. You can add members later.',
      createDepartment: 'Create department',
      creating: 'Creating…',
      createdToast: 'Department “{name}” created.',
      provisionWarning: 'Department created, but provisioning the schema failed: {error}',
      managerWarning: 'Department created, but the manager account failed: {error}',

      auditSub: 'Choose a department.',
      audStepDept: 'Department',
      audStepLedger: 'Ledger',
      audDeptSearch: 'Find a department',
      audDeptNone: 'No department matches that search.',
      audPickDept: 'Select a department to open its audit workspace.',
      audStageNav: 'Audit ledgers',
      audStageSearchUsers: 'Search people in this department',
      audStageSearchAssets: 'Search assets in this department',
      audChangeDept: 'Change department',
      audLedgerTitle: 'Which ledger?',
      audLedgerUsers: 'Users',
      audLedgerUsersSub: 'Pick an account to open its activity desk.',
      audLedgerAssets: 'Assets',
      audLedgerAssetsSub: 'Everything recorded about an asset: domain activity, who changed it, who looked.',
      audOpenLedger: 'Open',
      audUserSearch: 'Find a member',
      audAssetSearch: 'Find an asset',
      audNoUsers: 'This department has no members yet.',
      audNoAssets: 'This department has no assets yet.',
      audBackHub: 'Audit',
      audBackUsers: 'Back to users',
      audRosterCount: 'in this department',
      audAssetsCount: 'assets in this department',
      audFilterAll: 'All',
      audFilterActive: 'Active',
      audFilterSuspended: 'Suspended',
      audFilterPlaced: 'In topology',
      audFilterUnassigned: 'Unassigned',
      audUserNoMatch: 'No member matches that search.',
      audAssetNoMatch: 'No asset matches that search.',
      audRosterOpen: 'Open activity',
      audAssetOpen: 'Open asset audit',
      audLedgerAssetsSubShort: 'Pick an asset to open its audit trail.',
      audDeptMissing: 'That department is not on this console.',
      audMethod: 'Method',
      audKindAll: 'All',
      audKindWrites: 'Actions',
      audKindReads: 'Views',
      audKindDomain: 'Activity',
      audProblems: 'Problems only',
      audSortNewest: 'Newest',
      audSortOldest: 'Oldest',
      audSortAction: 'Action',
      audSortPath: 'Path',
      audSortName: 'Name',
      audSortMembers: 'Members',
      audSortAssets: 'Assets',
      audSortRole: 'Role',
      audSortStatus: 'Status',
      audSortHost: 'Host',
      audFilterKind: 'Event kind',
      audFilterOutcome: 'Outcome',
      audFilterSort: 'Order',
      audLogSearch: 'Filter by action, path, or method',
      audToday: 'Today',
      audYesterday: 'Yesterday',
      audNoMatch: 'Nothing matches these filters.',
      audEndpoint: 'Endpoint',
      audPath: 'Path',
      audReferer: 'From',
      audQuery: 'Query',
      audPayload: 'Request body',
      audResponse: 'Response body',
      audHeaders: 'Request headers',
      audFiles: 'Uploads',
      audStatus: 'HTTP status',
      audHost: 'Host',
      audOrigin: 'Origin',
      from: 'From',
      to: 'To',
      verifyChain: 'Verify chain',
      exportJson: 'Export JSON',
      exportCsv: 'Export CSV',
      colTime: 'Time',
      colActor: 'Actor',
      colEntry: 'Action',
      colOutcome: 'Outcome',
      colReason: 'Reason',
      noEntries: 'No entries in this period.',
      chooseDepartment: 'Choose a department.',
      chainOk: 'Chain is intact — {n} entries',
      chainLegacy: '{n} of them predate content verification',
      chainBroken: 'Chain is broken at entry #{id}: {reason}',
      exportFailed: 'Export failed (HTTP {status})',
      outcomeSuccess: 'Succeeded',
      outcomeDenied: 'Denied',
      outcomeFailure: 'Failed',

      logoInvalidType: 'Choose a PNG, JPEG or WebP image.',
      logoTooLarge: 'The image is larger than 1.5 MB.',
      logoUnreadable: 'The file could not be read.',
      logoInvalidImage: 'That image file is not valid.',

      listSeparator: ', ',
    },
    ar: {
      skip: 'تخطَّ إلى المحتوى',
      brandTag: 'المنصة',
      loginTitle: 'تسجيل الدخول',
      loginSub: 'لوحة إدارة الأقسام والتدقيق، لمسؤولي المنصة فقط.',
      loginKicker: 'إدارة المنصة',
      loginClaim: 'لوحة واحدة لكل الأقسام.',
      loginNote: 'أنشئ الأقسام، وأدر أعضاءها، واقرأ سجل التدقيق دون مغادرة هذه اللوحة.',
      loginAsideFoot: 'منصة Xeander',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      mfaCode: 'رمز المصادقة الثنائية',
      signIn: 'دخول',
      signOut: 'تسجيل الخروج',
      themeMorning: 'الوضع الصباحي',
      themeNight: 'الوضع الليلي',
      rolePlatform: 'مسؤول المنصة',
      navigation: 'التنقل',
      menu: 'القائمة',
      loginFoot: 'تنتهي الجلسة عند إغلاق التبويب.',
      signingIn: 'جارٍ الدخول…',
      verifying: 'جارٍ التحقق…',
      verify: 'تحقق',
      errCredentials: 'أدخل اسم المستخدم وكلمة المرور.',
      errMfaSetup: 'يتطلب هذا الحساب إعداد المصادقة الثنائية من تطبيق المنصة أولاً.',
      errAdminOnly: 'هذه اللوحة مخصصة لمسؤول المنصة.',
      errSession: 'انتهت الجلسة. سجّل الدخول من جديد.',
      errUnauthorized: 'بيانات الدخول غير صحيحة، أو الحساب غير مفعّل.',
      mfaPrompt: 'أدخل رمز المصادقة الثنائية لإكمال الدخول.',

      navOverview: 'نظرة عامة',
      navDepartments: 'الأقسام',
      navNew: 'قسم جديد',
      navAudit: 'التدقيق',
      navSignups: 'طلبات التسجيل',
      titleSignups: 'طلبات التسجيل',
      signupPendingTitle: 'طلبات تسجيل معلّقة',
      signupPendingSub: 'اعتماد الطلب ينشئ الحساب ومساحته وخطة free.',
      signupPendingCount: '{n} في الانتظار',
      signupEmpty: 'لا توجد طلبات معلّقة.',
      signupUser: 'الحساب',
      signupEmail: 'البريد',
      signupWorkspace: 'المساحة',
      signupRequested: 'وقت الطلب',
      signupExpires: 'ينتهي',
      signupPlan: 'الباقة',
      signupApprove: 'اعتماد',
      signupReject: 'رفض',
      signupApproved: 'تم اعتماد الطلب.',
      signupRejected: 'تم رفض الطلب.',
      navPlans: 'الباقات',
      titlePlans: 'الباقات',
      plansTitle: 'حدود الباقات',
      plansSub: 'اضبط ما تسمح به كل باقة. اترك الحقل فارغاً لبلا حدود.',
      planSave: 'حفظ الحدود',
      planSaved: 'تم حفظ حدود الباقة.',
      planUnlimited: 'بلا حدود',
      planPerMonth: 'شهرياً',
      planCustom: 'سعر مخصص',
      limitMaxWorkspaces: 'المساحات',
      limitMaxAssets: 'الأصول',
      limitMaxFindings: 'الثغرات',
      limitMaxMembers: 'الأعضاء',
      limitMaxScans: 'عمليات فحص / 30 يوم',
      limitMaxSmtpServers: 'سيرفرات SMTP',
      limitMaxEmailSends: 'رسائل بريد / 30 يوم',
      planNewTitle: 'باقة جديدة',
      planCode: 'الرمز',
      planName: 'الاسم',
      planPrice: 'السعر شهرياً',
      planCustomPrice: 'سعر مخصص',
      planCreate: 'إنشاء الباقة',
      planCreated: 'تم إنشاء الباقة.',
      planCreateErr: 'تعذّر إنشاء الباقة.',
      planWorkspaceTitle: 'باقات المساحات',
      planWorkspaceSub: 'عيّن الباقة التي تعمل عليها كل مساحة.',
      planCurrent: 'الباقة الحالية',
      planChange: 'التبديل إلى',
      planImplicit: 'free ضمنية',
      planAssigned: 'تم تعيين الباقة.',
      planOverLimit: '{n} فوق الحد',
      navCollapse: 'طي الشريط الجانبي',
      navExpand: 'توسيع الشريط الجانبي',
      navLanguage: 'اللغة',
      accountMenu: 'قائمة الحساب',
      titleOverview: 'نظرة عامة',
      welcome: 'مرحباً {username}',
      deptHeroTitle: 'الأقسام',
      deptListTitle: 'قائمة الأقسام التابعة',
      newSub: 'سمِّ القسم، ثم أضف مسؤولاً أولياً فقط إذا كنت تعرفه الآن.',
      newDetailsTitle: 'القسم',
      newAdminTitle: 'المسؤول الأولي',
      newRequired: 'مطلوب',
      newOptional: 'اختياري',
      wizPasswordConfirm: 'تأكيد كلمة المرور',
      wizPasswordMismatch: 'كلمتا المرور غير متطابقتين.',
      newShowPassword: 'إظهار كلمة المرور',
      newPageTitle: 'تأسيس قسم',
      newFoundBack: 'العودة إلى الأقسام',
      newFoundRail: 'ماذا يُنشأ',
      newFoundStep1: 'قسم مسمّى في لوحة المنصة.',
      newFoundStep2: 'مخطط قاعدة بيانات مخصص بعد التجهيز.',
      newFoundStep3: 'حساب مسؤول اختياري مقتصر على هذا القسم فقط.',
      newFoundNameLive: 'اسم القسم',
      newHidePassword: 'إخفاء كلمة المرور',
      titleDepartments: 'الأقسام',
      titleNew: 'قسم جديد',
      titleAudit: 'التدقيق',
    navUsers: 'المستخدمون',
    navAccounts: 'حسابات اللوحة',
    titleAccounts: 'حسابات اللوحة',
    accountsSub: 'الحسابات التي تستطيع الدخول إلى هذه اللوحة، وهي منفصلة عن مستخدمي الأقسام.',
    accountNew: 'حساب لوحة جديد',
    accountDisplay: 'الاسم الظاهر',
    accountCreate: 'إنشاء الحساب',
    accountsList: 'حسابات اللوحة',
    accountCreated: 'تاريخ الإنشاء',
    accountActive: 'نشط',
    accountDisabled: 'معطل',
    accountDisable: 'تعطيل',
    accountEnable: 'تفعيل',
    accountPassword: 'كلمة المرور',
    accountNewPassword: 'كلمة مرور جديدة',
    accountCreatedToast: 'تم إنشاء حساب اللوحة',
    accountUpdatedToast: 'تم تحديث حساب اللوحة',
    accountsEmpty: 'لا توجد حسابات لوحة بعد.',
    actions: 'إجراءات',
    userManage: 'إدارة',
    userSaveAccount: 'حفظ الحساب',
    userBack: 'كل المستخدمين',
    userNotFound: 'هذا الحساب لم يعد موجودًا.',
    userAccount: 'الحساب',
    userDisplayName: 'الاسم الظاهر',
    userStatus: 'حالة الحساب',
    userMfaPolicy: 'إلزام التحقق الثنائي',
    userPassword: 'إعادة تعيين كلمة المرور',
    userPasswordHint: 'كلمة المرور 8 أحرف على الأقل',
    userPasswordSave: 'تعيين كلمة المرور',
    userPermissions: 'الصلاحيات',
    userPermissionsHint: 'عدم تحديد أي صلاحية يعني تطبيق صلاحيات الدور.',
    userFromPreset: 'من دور المستخدم',
    userPlatformNote: 'مديرو المنصة ليسوا أعضاء في أي قسم، وصلاحياتهم ثابتة.',
    userAddMembership: 'إضافة إلى قسم',
    userRemoveMembership: 'إزالة من القسم',
    userRemoveConfirm: 'إزالة عضوية هذا القسم؟',
    userSuspendConfirm: 'تعليق هذا الحساب؟ سيتم إنهاء جلسته.',
    titleUsers: 'المستخدمون',
    countUsers: '{n} حساب',
    usersSub: 'كل حسابات المنصة مع أقسامها وحالتها.',
    usersPlatformAdmins: 'مديرو المنصة',
    usersDirectory: 'الدليل',
    usersSearch: 'ابحث باسم المستخدم أو الاسم أو القسم',
    usersFilterAll: 'الكل',
    usersType: 'النوع',
    usersDepartments: 'الأقسام',
    usersMfa: 'التحقق الثنائي',
    usersStatus: 'الحالة',
    usersNoDepartment: 'بلا قسم',
    usersMembershipSuspended: 'موقوف',
    usersMembershipExpired: 'منتهٍ',
    usersUntil: 'حتى {date}',
    usersPlatformAdmin: 'مدير منصة',
    usersMemberAccount: 'عضو قسم',
    usersMfaOn: 'مفعّل',
    usersMfaRequired: 'مطلوب',
    usersMfaOff: 'معطّل',
    usersNoMatch: 'لا يوجد حساب يطابق هذا التصفية.',

      refresh: 'تحديث',
      newDepartment: 'قسم جديد',
      overviewSub: 'حالة كل الأقسام في مكان واحد.',
      heroKicker: 'منصة Xeander',
      heroTitle: 'مرحبًا، {name}',
      heroLine: 'أدر أقسامك، راقب تعرّضها، ودقّق كل تغيير يحدث فيها.',
      openAudit: 'فتح التدقيق',
      statDepartments: 'الأقسام',
      statAssets: 'الأصول',
      statCritical: 'حرجة مفتوحة',
      kpiActive: 'أقسام نشطة',
      kpiHeld: 'موقوفة أو مؤرشفة',
      kpiMembers: 'الأعضاء',
      kpiOpen: 'نتائج مفتوحة',
      attentionTitle: 'أقسام تحتاج انتباهًا',
      attentionSub: 'مرتبة بعدد الثغرات الحرجة المفتوحة',
      ovLede: '{critical} نتيجة حرجة مفتوحة في {departments} أقسام.',
      ovThreat: 'حقل الهجوم',
      ovThreatSub: 'مسارات واردة تصل إلى المحيط. هذا الرسم ليس حركة حية.',
      ovThreatInbound: 'وارد',
      ovThreatHeld: 'المحيط',
      ovAcross: 'في {n} أقسام',
      ovOtherOpen: 'مفتوحة أخرى',
      ovReview: 'مراجعة الأقسام',
      ovInventory: 'جرد المنصة',
      ovAccountsCount: 'حسابات اللوحة',
      ovAccountsNote: 'منفصلة عن مستخدمي الأقسام',
      ovAssetsNote: 'في كل الأقسام',
      ovActiveCount: '{n} نشط',
      ovSuspendedCount: '{n} موقوف',
      ovActivity: 'آخر النشاط',
      ovActivityEmpty: 'لا يوجد نشاط حديث بعد.',
      ovPlatform: 'المنصة',
      ovUnknownActor: 'غير معروف',
      ovShortcuts: 'اختصارات',
      ovSevInfo: 'معلومة',
      ovSevNotice: 'ملاحظة',
      ovSevWarning: 'تحذير',
      ovSevCritical: 'حرج',
      ovRiskAria: 'نسبة النتائج الحرجة من النتائج المفتوحة',
      ovAffected: '{n} أقسام فيها نتائج حرجة',
      ovUpdated: 'محدّث {time}',
      ovExposure: 'التعرّض حسب القسم',
      ovExposureSub: 'النتائج المفتوحة في كل قسم، مع إبراز الحصة الحرجة.',
      ovNoExposure: 'لا توجد نتائج مفتوحة على المنصة.',
      ovOpenOfTotal: '{open} من {total} نتيجة ما زالت مفتوحة',
      ovStatus: 'حالة المنصة',
      ovStatusReady: 'مهيّأة',
      ovStatusPending: 'قيد التهيئة',
      ovStatusFailed: 'فشلت التهيئة',
      ovStatusSuspended: 'موقوفة',
      ovStatusLast: 'آخر نشاط',
      ovLoading: 'جار التحميل…',
      allDepartments: 'كل الأقسام',
      colDepartment: 'القسم',
      colCritical: 'حرجة',
      colOpen: 'مفتوحة',
      colAssets: 'الأصول',
      noCritical: 'لا توجد ثغرات حرجة مفتوحة الآن.',

      departmentsSub: 'لكل قسم شعاره ومساحته وأصوله، مع الإيقاف والتدقيق.',
      countDepartments: '{n} أقسام',
      departmentsNote: 'فتح بيانات قسم من هنا يحتاج منحة وصول موثّقة (break-glass) من تطبيق المنصة.',
      defaultStayActive: 'القسم الافتراضي يجب أن يبقى نشطًا.',
      deptSections: 'أقسام القسم',
      secOverview: 'نظرة عامة',
      secAssets: 'الأصول',
      secMembers: 'الأعضاء',
      secGrants: 'منح الوصول',
      grantsSub: 'أكواد لمرة واحدة تسمح لشخص من قسم آخر بالدخول بالدور والصلاحيات والمدة التي تحددها.',
      newGrant: 'منحة جديدة',
      grantRole: 'الدور',
      grantDuration: 'المدة',
      grantPermissions: 'الصلاحيات (اختياري)',
      grantPermissionsHint: 'بلا تحديد تُستخدم صلاحيات الدور الافتراضية.',
      grantRolePreset: 'صلاحيات الدور الافتراضية',
      grantExpires: 'تنتهي {date}',
      grantUsedAt: 'استُخدمت {date}',
      grantActive: 'فعّالة',
      grantUsed: 'مستخدمة',
      grantRevoked: 'ملغاة',
      grantExpired: 'منتهية',
      grantRevoke: 'إلغاء',
      grantRevokeConfirm: 'إلغاء هذه المنحة؟ لن يعمل كودها.',
      grantRevokeUsedConfirm: 'إلغاء هذه المنحة؟ الشخص الذي استخدمها سيفقد الوصول إلى هذا القسم.',
      grantNoGrants: 'لا توجد منح بعد.',
      grantCodeTitle: 'كود الوصول',
      grantCodeOnce: 'يُعرض مرة واحدة. شاركه مع الشخص المقصود فقط.',
      secExtensions: 'الإضافات',
      secSettings: 'الإعدادات',
      secActivity: 'أحدث النشاط',
      secReports: 'التقارير',
      assetsSub: 'كل المواقع في هذا القسم، مع موضعها في الهيكل والنتائج المفتوحة.',
      assetSearch: 'ابحث بالاسم أو المضيف',
      assetViewRegister: 'السجل',
      assetViewTree: 'الهيكل',
      assetFilterAll: 'الكل',
      assetFilterCritical: 'حرجة',
      assetFilterOpen: 'فيها نتائج',
      assetFilterUnassigned: 'غير مسند',
      assetSortName: 'الاسم',
      assetSortCritical: 'الحرجة',
      colName: 'الاسم',
      colHost: 'المضيف',
      colLocation: 'الموضع',
      assetsShowing: '{shown} من {total}',
      assetNone: 'لا توجد أصول تطابق هذا البحث.',
      noAssetsYet: 'لا توجد مواقع في هذا القسم بعد.',
      kvContainers: 'الحاويات',
      kvServices: 'الخدمات',
      kvTasks: 'المهام',
      unassigned: 'غير مسند',
      noStructure: 'لا توجد حاويات أو خدمات أو مهام بعد.',
      noTasks: 'لا توجد مهام في هذه الخدمة.',
      noServices: 'لا توجد خدمات في هذه الحاوية.',
      expandAll: 'توسيع الكل',
      collapseAll: 'طي الكل',
      sevCritical: 'حرجة',
      sevHigh: 'عالية',
      sevMedium: 'متوسطة',
      sevInfo: 'معلوماتية',
      noAssetsInNode: 'لا توجد مواقع هنا.',
      directAssets: 'أصول مباشرة',
      notProvisioned: 'لا توجد مساحة بيانات لهذا القسم بعد، لذلك لا يمكن قراءة هيكله.',
      membersSub: 'كل من يستطيع الدخول إلى هذا القسم.',
      memberAdd: 'إضافة عضو',
      memberCreate: 'إنشاء عضو',
      memberRole: 'الدور',
      memberStatus: 'الحالة',
      memberSuspend: 'إيقاف',
      memberActivate: 'تفعيل',
      memberSuspended: 'موقوف',
      memberAdded: 'أُنشئ العضو «{name}».',
      memberSections: 'أقسام العضو',
      memberId: 'رقم العضو',
      scopeAll: 'كل الأصول',
      scopeScoped: 'أصول محددة',
      memberNotFound: 'العضو غير موجود في هذا القسم.',
      memberIdentity: 'الهوية',
      memberMfa: 'المصادقة الثنائية',
      memberPermissions: 'الصلاحيات',
      memberScope: 'نطاق الأصول',
      memberPassword: 'كلمة مرور جديدة',
      memberPasswordHint: '8 أحرف على الأقل.',
      memberStatusSub: 'الإيقاف يمنع الدخول ويحفظ كل عملية مدققة.',
      memberMfaRequired: 'إلزام المصادقة الثنائية',
      memberReportSub: 'ملخص الهوية أو العمليات المدققة للعضو.',
      memberDownloadActivity: 'تنزيل نشاط CSV',
      memberActivityNote: '{actions} إجراء متسلسل و{reads} قراءة لهذا الحساب في هذا القسم.',
      audDeskTitle: 'نشاط الحساب',
      audDeskSub: 'راجع كل كتابة وقراءة تركها هذا الحساب خلال الفترة المحددة.',
      audCaseBack: 'العودة إلى المستخدمين',
      audCaseStats: 'إجمالي الفترة',
      audCaseInspector: 'مفتش الحدث',
      audCaseEmptyInspect: 'اختر صفاً من الخط الزمني لفتح سجل الطلب كاملاً هنا.',
      audPeriod: 'الفترة',
      audPeriodFrom: 'من',
      audPeriodTo: 'إلى',
      audPeriodApply: 'عرض النشاط',
      audPeriodToday: 'اليوم',
      audPeriod24h: 'آخر 24 ساعة',
      audPeriod7d: 'آخر 7 أيام',
      audPeriod30d: 'آخر 30 يوماً',
      audPeriodAll: 'كل الوقت',
      audEventsTab: 'الأحداث',
      audEventDetail: 'تفاصيل الحدث',
      audCloseDetail: 'إغلاق التفاصيل',
      audSelectEvent: 'اختر حدثاً لعرض سجلّه بالكامل.',
      audAnalyseBehaviour: 'تحليل السلوك',
      audAnalysing: 'جارٍ التحليل…',
      audAiPatterns: 'الأنماط',
      audAiAnomalies: 'الشذوذات',
      audAiRisk: 'متابعات',
      audAiEmpty: 'لا يوجد تحليل بعد. حدّد الفترة ثم شغّل DeepSeek.',
      audAiUnavailable: 'DeepSeek غير مهيأ في هذه البيئة.',
      audProfileMeta: 'الحساب',
      audActions: 'الإجراءات',
      audReads: 'القراءات',
      audFailures: 'الإخفاقات',
      audLastSeen: 'آخر ظهور',
      audIp: 'عنوان IP',
      audAgent: 'العميل',
      audRequest: 'الطلب',
      audSession: 'الجلسة',
      audChanges: 'التغييرات',
      audTarget: 'الهدف',
      audSummary: 'الملخص',
      audNoChanges: 'لا توجد تغييرات حقول مسجّلة.',
      audNoReads: 'لا توجد قراءات مسجّلة لهذا الحساب.',
      audDomain: 'نشاط الأصل',
      audWhoChanged: 'من غيّره',
      audWhoLooked: 'من اطّلع عليه',
      audBackAssets: 'العودة إلى الأصول',
      audAssetMissing: 'هذا الأصل غير موجود في سجل القسم.',
      colMethod: 'الطريقة',
      colPath: 'المسار',
      colStatus: 'الحالة',
      colDuration: 'المدة',
      memberActivated: 'فُعّل العضو.',
      memberSuspendedToast: 'أُوقف العضو.',
      role_analyst: 'محلل',
      role_viewer: 'مشاهد',
      role_auditor: 'مدقق',
      role_manager: 'مسؤول قسم',
      extensionsSub: 'حدود التحكم لهذا القسم: السياسة، النقل، القنوات والذكاء.',
      extAi: 'التحليل الذكي',
      extDelivery: 'قنوات التسليم',
      configured: 'مهيّأ',
      notConfigured: 'غير مهيّأ',
      channelsWord: 'قناة',
      platformWide: 'يُهيّأ على مستوى المنصة ويُشارك بين كل الأقسام.',
      extensionsNote: 'كل قناة هنا تخص هذا القسم وتستقبل أحداثه وحدها. القنوات العامة على مستوى المنصة تبقى تستقبل كل شيء.',
      extAiTitle: 'إعداد الذكاء الاصطناعي',
      extTabPolicy: 'السياسة',
      extTabTransports: 'النقل',
      extTabHealth: 'الصحة',
      extTabAi: 'الذكاء',
      extTabSmtp: 'SMTP',
      extSmtpFallbackTitle: 'خادم SMTP الاحتياطي',
      extSmtpFallbackIntro: 'يُستخدم عندما لا تختار قناة البريد خادماً مسمّى. أضف أي عدد من الخوادم أدناه.',
      extXeanderEmailTest: 'اختبار بريد Xeander',
      extXeanderEmailTestHint: 'يرسل قالب Xeander الجاهز لاختبار البريد. قوالب HTML المخصّصة لا تُستخدم هنا.',
      extServersLead: 'خوادم SMTP المسماة',
      extServersLeadHint: 'أضف خادماً أو أكثر. الاشتراكات تختار خادماً عند الإنشاء.',
      extAddServerLead: 'إضافة خادم SMTP',
      extBotsLead: 'بوتات Telegram',
      extBotsLeadHint: 'أضف بوتاً أو أكثر. الاشتراكات تختار بوتاً موثّقاً.',
      extAddBotLead: 'إضافة بوت Telegram',
      extXeanderTelegramTest: 'اختبار Telegram يستخدم Markdown بعنوان Xeander Test integrations.',
      extPolicyTitle: 'سياسة القدرات',
      extPolicyIntro: 'عطّل قدرة دون حذف القنوات أو الأسرار. الأنواع المعطّلة ترفض الإنشاء/التفعيل وتتخطى الإرسال.',
      extAllowWebhook: 'السماح بـ Webhooks',
      extAllowEmail: 'السماح بقنوات البريد',
      extAllowTelegram: 'السماح بـ Telegram',
      extAllowAi: 'السماح بتجاوز الذكاء',
      extPolicySave: 'حفظ السياسة',
      extPolicySourceDefault: 'افتراضات مفتوحة (لا صف محفوظ)',
      extPolicySourceStored: 'سياسة محفوظة',
      extHealthTitle: 'صحة الإضافات',
      extHealthIntro: 'القنوات النشطة وجاهزية النقل لهذا القسم. الأسرار لا تُعرض.',
      extHealthWebhook: 'Webhooks نشطة',
      extHealthEmail: 'قنوات بريد نشطة',
      extHealthTelegram: 'قنوات Telegram نشطة',
      extHealthBots: 'بوتات Telegram',
      extHealthServers: 'خوادم SMTP مسماة',
      extHealthEmailTransport: 'نقل البريد',
      extHealthTelegramTransport: 'نقل Telegram',
      extHealthAi: 'تجاوز الذكاء',
      extAiIntro: 'عند تفعيل المفتاح يستخدم التحليل مفتاح القسم وموديله وحدوده، وعند إطفائه يُستخدم مفتاح المنصة.',
      extUseDeptKey: 'استخدام إعداد هذا القسم',
      extUseDeptKeyHint: 'عند الإطفاء: يورث مفتاح المنصة وموديلها وحدودها، وتُهمَل مفاتيح الميزات أدناه.',
      extModel: 'الموديل',
      extBaseUrl: 'عنوان الخدمة',
      extApiKey: 'مفتاح API',
      extApiKeyStored: 'يوجد مفتاح محفوظ. اتركه فارغاً للإبقاء عليه.',
      extApiKeyEmpty: 'لا يوجد مفتاح محفوظ بعد.',
      extApiKeyHint: 'يُخزَّن مشفّراً ولا يُعرض بعد الحفظ.',
      extDailyLimit: 'حد الطلبات اليومي',
      extDailyLimitHint: 'فارغ يعني بلا حد. تُحسب الطلبات لكل قسم.',
      extFeatureReport: 'تقارير DOCX',
      extFeatureVerify: 'خطط التحقق',
      extFeaturePoc: 'سكربتات PoC بلغة Python',
      extSave: 'حفظ إعدادات الذكاء',
      extReset: 'العودة إلى المنصة',
      extResetConfirm: 'حذف إعدادات هذا القسم والمفتاح المحفوظ؟',
      extSourceDepartment: 'مفتاح القسم',
      extSourcePlatform: 'مفتاح المنصة',
      extSourceNone: 'غير مهيّأ',
      extUsedToday: 'اليوم: {n} طلباً',
      extWebhook: 'Webhooks',
      extEmail: 'البريد',
      extTelegram: 'Telegram',
      extAdd: 'إضافة',
      extCancel: 'إلغاء',
      extName: 'الاسم',
      extUrl: 'عنوان HTTPS',
      extRecipients: 'المستلمون',
      extRecipientsHint: 'مستلم في كل سطر، أو مفصولة بفواصل أو مسافات. بحد أقصى 20.',
      extChatIds: 'معرّفات المحادثات',
      extChatIdsHint: 'معرّف في كل سطر، أو مفصولة بفواصل أو مسافات. القيم السالبة للمجموعات.',
      extBotToken: 'توكن البوت',
      extBotTokenHint: 'يُخزَّن مشفّراً ولا يُعرض بعدها.',
      extEvents: 'الأحداث',
      extEventsHint: 'مفصولة بفواصل. فارغ يعني كل الأحداث.',
      extTest: 'اختبار',
      extEnable: 'تفعيل',
      extDisable: 'تعطيل',
      extDelete: 'حذف',
      extDeleteConfirm: 'حذف هذه القناة؟ يبقى سجل التسليم محفوظاً.',
      extSecretTitle: 'مفتاح التوقيع',
      extSecretOnce: 'انسخه الآن: يُعرض مرة واحدة ولا يمكن استرجاعه.',
      extNoChannels: 'لا توجد قنوات بعد.',
      extSmtpMissing: 'لا يوجد خادم SMTP مهيّأ لهذا القسم ولا للمنصة، فقنوات البريد لا تستطيع التسليم.',
      extTelegramMissing: 'لا يوجد توكن بوت Telegram على المنصة، فقنوات Telegram لا تستطيع التسليم.',
      extChannelCount: '{n} قنوات',
      extChannelOne: 'قناة واحدة',
      extEventsAll: 'كل الأحداث',
      extSmtpTitle: 'إرسال البريد (SMTP)',
      extSmtpIntro: 'الخادم الذي ترسل عبره قنوات بريد هذا القسم. عند إطفاء المفتاح يُستخدم خادم المنصة.',
      extUseSmtp: 'استخدام خادم SMTP الخاص بالقسم',
      extUseSmtpHint: 'عند الإطفاء: يورث خادم المنصة. كلمة المرور المحفوظة لا تُعرض أبداً.',
      extSmtpHost: 'المضيف',
      extSmtpPort: 'المنفذ',
      extSmtpSecure: 'TLS',
      extSmtpSecureLabel: 'TLS مباشر (المنفذ 465)',
      extSmtpUser: 'اسم المستخدم',
      extSmtpPass: 'كلمة المرور',
      extSmtpPassStored: 'توجد كلمة مرور محفوظة. اتركه فارغاً للإبقاء عليها.',
      extSmtpPassEmpty: 'لا توجد كلمة مرور محفوظة بعد.',
      extSmtpFrom: 'عنوان المرسل',
      extSmtpSave: 'حفظ الخادم',
      extSmtpTest: 'حفظ واختبار الخادم',
      extSmtpTestOk: 'استجاب الخادم {host}:{port} ونجح الاتصال.',
      extTmplTitle: 'قالب الرسالة',
      extTmplOptional: 'اختياري',
      extTmplHint: 'اتركه فارغاً لاستخدام الرسالة النصية المدمجة. المتغيرات {{title}} و{{summary}} و{{badge}} و{{facts}} تُترجم لكل حدث.',
      extTmplSubject: 'الموضوع',
      extTmplHtml: 'نص HTML',
      extTmplVarsHint: 'اضغط متغيراً لإدراجه في الحقل النشط.',
      extTmplSample: 'محتوى الاختبار',
      extTmplSampleVuln: 'مثال ثغرة',
      extTmplSampleEvent: 'حدث عام',
      extTmplSendTo: 'إرسال اختبار إلى',
      extTmplSend: 'إرسال بريد اختباري',
      extTmplSendToRequired: 'أدخل عنوان المستلم أولاً.',
      extTmplSent: 'أُرسل بريد اختباري إلى {to}.',
      extSmtpReset: 'العودة إلى المنصة',
      extSmtpResetConfirm: 'حذف خادم القسم وكلمة المرور المحفوظة؟',
      extSmtpSourceDepartment: 'خادم القسم',
      extSmtpSourcePlatform: 'خادم المنصة',
      extSmtpSourceNone: 'غير مهيّأ',
      extTgBots: 'البوتات',
      extOneBot: 'بوت واحد',
      extBotCount: '{n} بوتات',
      extAddBot: 'إضافة بوت',
      extNoUsername: 'لم يُتحقق بعد',
      extVerified: 'موثّق',
      extVerifiedShort: 'موثّق',
      extNotVerified: 'غير موثّق',
      extVerify: 'تحقق',
      extNoBots: 'لا توجد بوتات بعد. أضف توكن بوت أولاً.',
      extBotName: 'اسم البوت',
      extBotToken: 'توكن البوت',
      extBotTokenHint: 'يُتحقق منه مع Telegram عند الحفظ، ويُخزَّن مشفّراً ولا يُعرض بعدها.',
      extTgSubscriptions: 'الاشتراكات',
      extOneSubscription: 'اشتراك واحد',
      extSubscriptionCount: '{n} اشتراكات',
      extNoSubscriptions: 'لا توجد اشتراكات بعد.',
      extNoBotsHint: 'أضف بوتاً أولاً؛ كل اشتراك يرسل عبر بوت واحد.',
      extTgBot: 'البوت',
      extTgChats: 'معرّفات المحادثات',
      extTgNames: 'الأسماء',
      extTgLookup: 'جلب الأسماء',
      extTgLookupHint: 'تُجلب الأسماء والصور تلقائياً. يجب أن يكون البوت عضواً في المحادثة.',
      extTgLookupUnknown: 'لم يُجلب الاسم',
      extTgLookupNoIds: 'أدخل معرّف محادثة واحداً على الأقل أولاً.',
      extTgKnown: 'المحادثات المعروفة',
      extTgKnownHint: 'المحادثات التي تحدثت مع هذا البوت مؤخراً؛ اضغط واحدة لإضافتها أو إزالتها.',
      extTgKnownLoading: 'جارٍ تحميل المحادثات…',
      extTgKnownEmpty: 'لا محادثات حديثة. أرسل رسالة للبوت داخل المجموعة، أو أضف المعرّف يدوياً.',
      extTgKnownUnavailable: 'لم يُرجع Telegram المحادثات المعروفة (قد يكون webhook مفعّلاً). أضف المعرّفات يدوياً.',
      extTgSelected: '{n} محددة',
      extSecIdentity: 'الهوية',
      extSecBot: 'البوت',
      extSecRecipients: 'المستلمون',
      extSecEvents: 'الأحداث',
      extServersTitle: 'خوادم SMTP',
      extServersHint: 'الخادم أعلاه هو الافتراضي للقسم. الخوادم الإضافية تظهر كخيارات عند إنشاء اشتراك بريد.',
      extAddServer: 'إضافة خادم',
      extNoServers: 'لا توجد خوادم إضافية بعد.',
      extServerCount: '{n} خوادم',
      extOneServer: 'خادم واحد',
      extServerName: 'الاسم',
      extServerHost: 'المضيف',
      extServerPort: 'المنفذ',
      extServerFrom: 'عنوان المرسل',
      extServerUser: 'اسم المستخدم',
      extServerPass: 'كلمة المرور',
      extServerTls: 'TLS مباشر (المنفذ 465)',
      extServerTest: 'اختبار',
      extServerDeleteConfirm: 'حذف هذا الخادم؟ الاشتراكات التي تستخدمه تعود إلى خادم القسم الافتراضي.',
      extServerRequired: 'الاسم والمضيف وعنوان المرسل مطلوبة.',
      extEmailSubs: 'اشتراكات البريد',
      extNewEmailSub: 'اشتراك بريد جديد',
      extEditEmailSub: 'تعديل اشتراك البريد',
      extEmailBack: 'اشتراكات البريد',
      extSecRelay: 'الخادم',
      extEmailDefaultRelay: 'افتراضي القسم',
      extEmailDefaultHint: 'الافتراضي يستخدم خادم تبويب SMTP، أو خادم المنصة.',
      extEmailSubRequired: 'الاسم ومستلم واحد على الأقل مطلوبان.',
      extSeverityFilter: 'الشدة (للثغرات)',
      extSeverityHint: 'تُطبَّق على أحداث الثغرات فقط. بلا تحديد تعني كل الشدات.',
      sevLow: 'منخفض',
      extSummary: 'الملخص',
      extNoBot: 'توكن مضمّن',
      extSuspend: 'إيقاف الإرسال',
      extResume: 'استئناف الإرسال',
      extEdit: 'تعديل',
      extBotDeleteConfirm: 'حذف هذا البوت؟ يجب نقل الاشتراكات التي تستخدمه أولاً.',
      extTgRequired: 'الاسم ومعرّف محادثة واحد على الأقل مطلوبان.',
      extTgBotRequired: 'اختر البوت الذي يرسل عبره هذا الاشتراك.',
      extBotRequired: 'اسم البوت والتوكن مطلوبان.',
      extTgBack: 'اشتراكات Telegram',
      extNewSubscription: 'اشتراك جديد',
      extEditSubscription: 'تعديل الاشتراك',
      extSubscriptionNotFound: 'الاشتراك غير موجود.',
      extEventsChipsHint: 'بلا تحديد تعني كل الأحداث.',
      settingsSubDept: 'الاسم والشعار والحالة والحذف.',
      renameTitle: 'الاسم',
      savedToast: 'حُفظ.',
      statusTitle: 'الحالة',
      statusSub: 'الإيقاف يحفظ كل الأصول والنتائج ويجعل القسم للقراءة فقط.',
      reportsSub: 'استخراج ملخص أو أدلة مدققة لهذا القسم.',
      reportSummary: 'ملخص القسم',
      reportSummarySub: 'صف واحد بالعدّادات الحالية وتاريخ آخر نشاط.',
      downloadCsv: 'تنزيل CSV',
      manageDepartment: 'إدارة',
      severityMix: 'توزيع الشدة',
      masterStatus: 'الحالة',
      totalDepartments: 'إجمالي الأقسام',
      registryTitle: 'السجل',
      colActions: 'إجراءات',
      departmentsHeroLine: 'افتح قسمًا لإدارة أصوله وأعضائه وسجل تدقيقه.',
      departmentsHeroTitle: 'مكان واحد لإدارة كل الأقسام.',
      backToDepartments: 'كل الأقسام',
      deptNotFound: 'القسم غير موجود.',
      detailsTitle: 'التفاصيل',
      rvId: 'رقم القسم',
      rvProvision: 'التزويد',
      rvCreated: 'أُنشئ',
      membersTitle: 'الأعضاء',
      memberDisabled: 'معطّل',
      noMembers: 'لا يوجد أعضاء في هذا القسم بعد.',
      recentActivity: 'أحدث النشاط',
      recentActivitySub: 'آخر ست عمليات مدققة في هذا القسم.',
      viewFullAudit: 'فتح سجل التدقيق الكامل',
      noActivity: 'لا يوجد نشاط مسجّل بعد.',
      deptAssets: 'الأصول',
      deptFindings: 'الثغرات',
      deptMembers: 'المستخدمون',
      deptLastActivity: 'آخر نشاط',
      deptAudit: 'تدقيق',
      deptLede: '{total} أقسام، منها {affected} فيها نتائج حرجة مفتوحة.',
      deptSearch: 'ابحث بالاسم أو المخطط',
      deptAll: 'الكل',
      deptAllStatuses: 'كل الحالات',
      deptSort: 'الترتيب',
      deptSortCritical: 'الحرّ أولاً',
      deptSortName: 'الاسم',
      deptSortRecent: 'آخر نشاط',
      deptShowing: '{shown} من {total}',
      deptNoMatch: 'لا يوجد قسم يطابق هذا الفلتر.',
      deptRiskShare: '{share}% من {open} نتيجة مفتوحة',
      deptRiskBarAria: 'النتائج الحرجة والمفتوحة الأخرى والمغلقة',
      deptClosed: 'مغلقة',
      deptChartTitle: 'نشاط التدقيق · 14 يوماً',
      deptChartMeta: '{n} حدثاً',
      deptChartAria: 'أحداث التدقيق يومياً خلال آخر 14 يوماً',
      deptChartEmpty: 'لا أحداث تدقيق في آخر 14 يوماً.',
      deptAllMembers: 'كل الأعضاء',
      deptNoMembers: 'لا يوجد أعضاء بعد.',
      deptOperations: 'التشغيل',
      colFrom: 'من',
      colTo: 'إلى',
      apply: 'تطبيق',
      reportEvidence: 'أدلة التدقيق',
      reportEvidenceSub: 'السلسلة الموقّعة لهذا القسم، جاهزة للمدقق.',
      defaultDeptNote: 'لا يمكن إيقاف القسم الافتراضي أو حذفه.',
      memberManagers: 'المديرون',
      memberAll: 'الكل',
      memberExpired: 'منتهي',
      memberNoMatch: 'لا يوجد عضو يطابق هذا الفلتر.',
      memberFilterLabel: 'تصفية بالحالة',
      memberAccountOff: 'الحساب معطّل',
      countMembers: '{n} أعضاء',
      ovInactiveCount: '{n} غير نشط',
      deptLogoRemove: 'إزالة الشعار',
      deptLogo: 'الشعار',
      deptSuspend: 'إيقاف',
      deptActivate: 'تفعيل',
      deptDelete: 'حذف',
      deptDefault: 'افتراضي',
      noSchema: 'بدون مساحة',
      noDepartments: 'لا توجد أقسام بعد.',
      createFirst: 'أنشئ أول قسم',
      criticalShort: '{n} حرجة',

      statusActive: 'نشط',
      statusSuspended: 'موقوف',
      statusArchived: 'مؤرشف',

      deleteConfirm: 'حذف قسم «{name}» ومساحته نهائيًا؟',
      deleted: 'حُذف القسم.',
      suspendedToast: 'أُوقف القسم (قراءة فقط).',
      activatedToast: 'أُعيد تفعيل القسم.',
      logoUpdated: 'حُدّث شعار القسم.',

      wizardSub: 'ثلاث خطوات: الهوية، المسؤول، ثم المراجعة.',
      cancel: 'إلغاء',
      save: 'حفظ',
      stepIdentity: 'هوية القسم',
      stepManager: 'مسؤول القسم',
      stepReview: 'المراجعة',
      wizIdentityTitle: 'اسم القسم',
      wizIdentitySub: 'يظهر في القائمة وفي سجل التدقيق.',
      wizName: 'الاسم',
      wizNamePlaceholder: 'مثال: قسم المدفوعات',
      wizNameHint: 'اسم فريد بين الأقسام، من 2 إلى 120 حرفًا.',
      wizNameError: 'أدخل اسمًا من حرفين على الأقل.',
      next: 'متابعة',
      back: 'رجوع',
      wizManagerTitle: 'مسؤول القسم',
      wizManagerSub: 'اختياري — يمكنك تعيينه لاحقًا من تطبيق المنصة.',
      wizUsername: 'اسم المستخدم',
      wizUsernamePlaceholder: 'مثال: payments-admin',
      wizPassword: 'كلمة المرور',
      wizPasswordPlaceholder: '8 أحرف على الأقل',
      wizManagerHint: 'يُمنح الحساب دور «مسؤول قسم» داخل هذا القسم فقط.',
      wizManagerError: 'اسم المستخدم 3 أحرف على الأقل، وكلمة المرور 8 على الأقل.',
      wizReviewTitle: 'المراجعة والإنشاء',
      wizReviewSub: 'تحقق من التفاصيل قبل التنفيذ.',
      rvName: 'اسم القسم',
      rvSchema: 'مساحة البيانات',
      rvSchemaValue: 'تُنشأ تلقائيًا (ws_<رقم>)',
      rvManager: 'مسؤول القسم',
      rvNone: 'بدون',
      rvWhat: 'ماذا سيحدث',
      rvWhatManager: 'يُنشأ سجل القسم، تُجهَّز مساحته، ويُنشأ حساب مسؤول القسم.',
      rvWhatNoManager: 'يُنشأ سجل القسم وتُجهَّز مساحته، ويمكنك إضافة الأعضاء لاحقًا.',
      createDepartment: 'إنشاء القسم',
      creating: 'جارٍ الإنشاء…',
      createdToast: 'أُنشئ القسم «{name}».',
      provisionWarning: 'أُنشئ القسم، لكن تزويد المساحة فشل: {error}',
      managerWarning: 'أُنشئ القسم، لكن حساب المسؤول فشل: {error}',

      auditSub: 'اختر قسماً.',
      audStepDept: 'القسم',
      audStepLedger: 'السجل',
      audDeptSearch: 'ابحث عن قسم',
      audDeptNone: 'لا يوجد قسم يطابق هذا البحث.',
      audPickDept: 'اختر قسماً لفتح مساحة التدقيق.',
      audStageNav: 'سجلات التدقيق',
      audStageSearchUsers: 'ابحث عن أشخاص في هذا القسم',
      audStageSearchAssets: 'ابحث عن أصول في هذا القسم',
      audChangeDept: 'تغيير القسم',
      audLedgerTitle: 'أي سجل؟',
      audLedgerUsers: 'المستخدمون',
      audLedgerUsersSub: 'اختر حساباً لفتح لوحة نشاطه.',
      audLedgerAssets: 'الأصول',
      audLedgerAssetsSub: 'كل ما سُجّل عن أصل: نشاطه، من غيّره، ومن اطّلع عليه.',
      audOpenLedger: 'فتح',
      audUserSearch: 'ابحث عن عضو',
      audAssetSearch: 'ابحث عن أصل',
      audNoUsers: 'لا يوجد أعضاء في هذا القسم بعد.',
      audNoAssets: 'لا توجد أصول في هذا القسم بعد.',
      audBackHub: 'التدقيق',
      audBackUsers: 'العودة إلى المستخدمين',
      audRosterCount: 'في هذا القسم',
      audAssetsCount: 'أصول في هذا القسم',
      audFilterAll: 'الكل',
      audFilterActive: 'نشط',
      audFilterSuspended: 'موقوف',
      audFilterPlaced: 'في الطوبولوجيا',
      audFilterUnassigned: 'غير معيّن',
      audUserNoMatch: 'لا يوجد عضو يطابق هذا البحث.',
      audAssetNoMatch: 'لا يوجد أصل يطابق هذا البحث.',
      audRosterOpen: 'فتح النشاط',
      audAssetOpen: 'فتح تدقيق الأصل',
      audLedgerAssetsSubShort: 'اختر أصلاً لفتح سجل تدقيقه.',
      audDeptMissing: 'هذا القسم غير موجود في هذه اللوحة.',
      audMethod: 'الميثود',
      audKindAll: 'الكل',
      audKindWrites: 'إجراءات',
      audKindReads: 'عرض',
      audKindDomain: 'نشاط',
      audProblems: 'المشاكل فقط',
      audSortNewest: 'الأحدث',
      audSortOldest: 'الأقدم',
      audSortAction: 'الإجراء',
      audSortPath: 'المسار',
      audSortName: 'الاسم',
      audSortMembers: 'الأعضاء',
      audSortAssets: 'الأصول',
      audSortRole: 'الدور',
      audSortStatus: 'الحالة',
      audSortHost: 'المضيف',
      audFilterKind: 'نوع الحدث',
      audFilterOutcome: 'النتيجة',
      audFilterSort: 'الترتيب',
      audLogSearch: 'صفِّ بالإجراء أو المسار أو الميثود',
      audToday: 'اليوم',
      audYesterday: 'أمس',
      audNoMatch: 'لا شيء يطابق هذه المرشحات.',
      audEndpoint: 'النقطة النهاية',
      audPath: 'المسار',
      audReferer: 'من',
      audQuery: 'الاستعلام',
      audPayload: 'جسم الطلب',
      audResponse: 'جسم الاستجابة',
      audHeaders: 'ترويسات الطلب',
      audFiles: 'المرفقات',
      audStatus: 'حالة HTTP',
      audHost: 'المضيف',
      audOrigin: 'الأصل',
      from: 'من',
      to: 'إلى',
      verifyChain: 'تحقق من السلسلة',
      exportJson: 'تصدير JSON',
      exportCsv: 'تصدير CSV',
      colTime: 'الوقت',
      colActor: 'المنفّذ',
      colEntry: 'الإجراء',
      colOutcome: 'النتيجة',
      colReason: 'السبب',
      noEntries: 'لا توجد مدخلات في هذه الفترة.',
      chooseDepartment: 'اختر قسمًا.',
      chainOk: 'السلسلة سليمة — {n} مدخلًا',
      chainLegacy: 'منها {n} قديمة غير قابلة للتحقق',
      chainBroken: 'السلسلة مكسورة عند المدخل #{id}: {reason}',
      exportFailed: 'فشل التصدير (HTTP {status})',
      outcomeSuccess: 'ناجح',
      outcomeDenied: 'مرفوض',
      outcomeFailure: 'فشل',

      logoInvalidType: 'اختر صورة PNG أو JPEG أو WebP.',
      logoTooLarge: 'حجم الصورة أكبر من 1.5 ميغابايت.',
      logoUnreadable: 'تعذّرت قراءة الملف.',
      logoInvalidImage: 'ملف الصورة غير صالح.',

      listSeparator: '، ',
    },
  };

  const SESSION_KEY = 'cvem-master-session';
  const LANG_KEY = 'cvem-master-lang';
  const THEME_KEY = 'cvem-master-theme';
  const SIDEBAR_KEY = 'cvem-master-sidebar';

  const state = {
    token: '',
    user: null,
    lang: 'en',
    theme: 'light',
    departments: [],
    loaded: false,
    auditWorkspaceId: null,
    period: { from: '', to: '' },
  };

  function t(key, vars) {
    const table = STR[state.lang] || STR.en;
    let value = table[key] ?? STR.en[key] ?? key;
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, String(replacement));
      }
    }
    return value;
  }

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
  const num = (value) => Number(value ?? 0).toLocaleString('en-US');
  const fmtDate = (value) => value
    ? new Date(value).toLocaleString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })
    : '—';
  const dateLocale = () => (state.lang === 'ar' ? 'ar-EG' : 'en-GB');
  const fmtTime = (value) => {
    if (!value) return '—';
    return new Date(value).toLocaleTimeString(dateLocale(), { hour: '2-digit', minute: '2-digit' });
  };
  const fmtDay = (value) => {
    if (!value) return '';
    const day = new Date(value);
    const today = new Date();
    const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    if (same(day, today)) return t('audToday');
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (same(day, yesterday)) return t('audYesterday');
    return day.toLocaleDateString(dateLocale(), { dateStyle: 'medium' });
  };
  const dayKey = (value) => {
    const day = new Date(value);
    if (Number.isNaN(day.getTime())) return 'unknown';
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  };

  let toastTimer = null;
  function toast(message, kind = '') {
    const element = $('#toast');
    element.hidden = false;
    element.className = `toast ${kind === 'error' ? 'is-error' : ''}`.trim();
    element.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { element.hidden = true; }, 4500);
  }

  /* ------------------------------ language ------------------------------ */

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
    });
    const label = state.lang === 'en' ? 'العربية' : 'English';
    const toggle = $('#lang-toggle');
    const toggleLabel = toggle?.querySelector('[data-lang-label]');
    if (toggleLabel) toggleLabel.textContent = label;
    else if (toggle) toggle.textContent = label;
    const loginToggle = $('#lang-toggle-login');
    if (loginToggle) loginToggle.textContent = label;
    syncSidebarTips();
    try { localStorage.setItem(LANG_KEY, state.lang); } catch { /* ignore */ }
  }

  function syncSidebarTips() {
    document.querySelectorAll('[data-tip]').forEach((element) => {
      const key = element.getAttribute('data-tip');
      if (!key) return;
      const label = key === 'themeMorning' || key === 'themeNight'
        ? (state.theme === 'light' ? t('themeNight') : t('themeMorning'))
        : t(key);
      element.setAttribute('title', label);
      if (!element.getAttribute('aria-label') || element.hasAttribute('data-i18n-aria') || element.hasAttribute('data-theme-toggle') || element.id === 'lang-toggle') {
        element.setAttribute('aria-label', label);
      }
    });
    const collapse = $('#sidebar-collapse');
    if (collapse) {
      const collapsed = $('#sidebar')?.classList.contains('is-collapsed');
      collapse.setAttribute('aria-label', collapsed ? t('navExpand') : t('navCollapse'));
      collapse.setAttribute('aria-expanded', String(!collapsed));
      collapse.setAttribute('title', collapsed ? t('navExpand') : t('navCollapse'));
    }
  }

  function applySidebarMode(collapsed) {
    const sidebar = $('#sidebar');
    const app = $('#app-view');
    if (!sidebar || !app) return;
    sidebar.classList.toggle('is-collapsed', collapsed);
    app.classList.toggle('sidebar-collapsed', collapsed);
    syncSidebarTips();
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded'); } catch { /* ignore */ }
  }

  function toggleSidebarMode() {
    const collapsed = !$('#sidebar')?.classList.contains('is-collapsed');
    applySidebarMode(collapsed);
  }

  function switchLanguage() {
    state.lang = state.lang === 'en' ? 'ar' : 'en';
    applyLanguage();
    applyTheme();
    setActiveNav(currentRoute());
    if (state.token) void renderRoute();
  }

  function applyTheme() {
    const light = state.theme === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    const label = light ? t('themeNight') : t('themeMorning');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.setAttribute('aria-pressed', String(light));
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      const caption = button.querySelector('[data-theme-label]');
      if (caption) caption.textContent = label;
      else button.textContent = label;
    });
    syncSidebarTips();
    try { localStorage.setItem(THEME_KEY, state.theme); } catch { /* ignore */ }
  }

  function switchTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
  }

  /* ------------------------------ session ------------------------------ */

  function saveSession() {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: state.token, user: state.user })); } catch { /* ignore */ }
  }
  function clearSession() {
    state.token = ''; state.user = null; state.departments = []; state.loaded = false;
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  }

  async function api(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    if (options.body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const response = await fetch(`/api${path}`, { ...options, headers });
    if (response.status === 401) {
      clearSession();
      showLogin(t('errSession'));
      throw new Error('Unauthorized');
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const message = body && body.message
        ? (Array.isArray(body.message) ? body.message.join(', ') : body.message)
        : `HTTP ${response.status}`;
      throw new Error(message);
    }
    return body;
  }

  /* ------------------------------- auth -------------------------------- */

  let challengeToken = '';

  function showLogin(message = '') {
    $('#app-view').hidden = true;
    $('#login-view').hidden = false;
    $('#mfa-step').hidden = true;
    $('#mfa-code').value = '';
    $('#login-form')?.classList.remove('is-challenge');
    const reveal = $('#password-reveal');
    if (reveal) {
      $('#password').type = 'password';
      reveal.setAttribute('aria-pressed', 'false');
      reveal.setAttribute('aria-label', t('newShowPassword'));
      reveal.setAttribute('title', t('newShowPassword'));
    }
    challengeToken = '';
    const error = $('#login-error');
    error.hidden = !message;
    error.textContent = message;
    $('#password').value = '';
    $('#login-submit').textContent = t('signIn');
    $('#username').focus();
  }

  function showApp() {
    $('#login-view').hidden = true;
    $('#app-view').hidden = false;
    $('#who-name').textContent = state.user?.username || '';
    $('#avatar').textContent = (state.user?.username || 'M').slice(0, 1).toUpperCase();
    if (!window.location.hash) window.location.hash = '#/overview';
    void renderRoute();
  }

  async function submitLogin(event) {
    event.preventDefault();
    const button = $('#login-submit');
    const error = $('#login-error');
    error.hidden = true;
    button.disabled = true;
    button.textContent = challengeToken ? t('verifying') : t('signingIn');
    try {
      if (challengeToken) {
        const session = await api('/console/auth/login/verify', {
          method: 'POST',
          body: JSON.stringify({ challengeToken, code: $('#mfa-code').value.trim() }),
        });
        state.token = session.accessToken;
        state.user = session.user;
        saveSession();
        showApp();
        return;
      }
      const username = $('#username').value.trim();
      const password = $('#password').value;
      if (!username || !password) throw new Error(t('errCredentials'));
      const result = await api('/console/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      if (result.mfaRequired) {
        challengeToken = result.challengeToken;
        $('#login-form').classList.add('is-challenge');
        $('#mfa-step').hidden = false;
        $('#mfa-code').focus();
        const hint = $('#login-hint');
        hint.hidden = false;
        hint.textContent = t('mfaPrompt');
        button.textContent = t('verify');
        return;
      }
      if (result.mfaSetupRequired) throw new Error(t('errMfaSetup'));
      if (result.user?.role !== 'admin') {
        clearSession();
        throw new Error(t('errAdminOnly'));
      }
      state.token = result.accessToken;
      state.user = result.user;
      saveSession();
      showApp();
    } catch (failure) {
      error.hidden = false;
      error.textContent = failure.message === 'Unauthorized' ? t('errUnauthorized') : failure.message;
    } finally {
      button.disabled = false;
      button.textContent = challengeToken ? t('verify') : t('signIn');
    }
  }

  /* -------------------------------- data -------------------------------- */

  async function loadDepartments(force = false) {
    if (state.loaded && !force) return state.departments;
    state.departments = await api('/workspaces/overview');
    state.loaded = true;
    return state.departments;
  }

  function totals() {
    return state.departments.reduce((acc, row) => ({
      active: acc.active + (row.status === 'active' ? 1 : 0),
      held: acc.held + (row.status !== 'active' ? 1 : 0),
      members: acc.members + Number(row.userCount ?? 0),
      assets: acc.assets + Number(row.assetCount ?? 0),
      open: acc.open + Number(row.openFindings ?? 0),
      critical: acc.critical + Number(row.criticalOpen ?? 0),
    }), { active: 0, held: 0, members: 0, assets: 0, open: 0, critical: 0 });
  }

  /* -------------------------------- users -------------------------------- */

  /**
   * The platform user directory: every account, every membership row (active,
   * suspended or expired), so an operator can answer "who exists and what can
   * they still open?" without visiting each department.
   */
  async function renderUsersPage(main) {
    let users;
    try {
      users = await api('/users/directory');
    } catch (failure) {
      main.innerHTML = `<div class="card card-pad"><p class="muted">${esc(failure.message)}</p></div>`;
      return;
    }
    const rows = Array.isArray(users) ? users : [];
    const active = rows.filter((user) => user.isActive).length;
    const suspended = rows.length - active;
    const admins = rows.filter((user) => user.role === 'admin').length;

    main.innerHTML = `
      <header class="page-head">
        <div class="title-row">
          <h1 class="page-title">${esc(t('titleUsers'))}</h1>
          <div class="topbar-actions">
            <span class="count-pill">${esc(t('countUsers', { n: num(rows.length) }))}</span>
            <button class="btn btn-ghost" id="users-refresh" type="button">${esc(t('refresh'))}</button>
          </div>
        </div>
        <p class="page-sub">${esc(t('usersSub'))}</p>
      </header>

      <section class="cards is-three" aria-label="${esc(t('titleUsers'))}">
        <article class="card is-active">
          <span class="card-label">${esc(t('statusActive'))}</span>
          <span class="card-value">${num(active)}</span>
          ${cardWatermark('ok')}
        </article>
        <article class="card is-suspended">
          <span class="card-label">${esc(t('statusSuspended'))}</span>
          <span class="card-value">${num(suspended)}</span>
          ${cardWatermark('paused')}
        </article>
        <article class="card">
          <span class="card-label">${esc(t('usersPlatformAdmins'))}</span>
          <span class="card-value">${num(admins)}</span>
          ${cardWatermark('members')}
        </article>
      </section>

      <section class="block">
        <div class="block-head">
          <h2 class="block-title">${esc(t('usersDirectory'))}</h2>
          <div class="users-filters">
            <label class="field field-inline">
              <span class="sr-only">${esc(t('usersSearch'))}</span>
              <input id="users-search" type="search" placeholder="${esc(t('usersSearch'))}" autocomplete="off" />
            </label>
            <div class="chips" id="users-status" role="group" aria-label="${esc(t('usersStatus'))}">
              <label class="chip"><input type="radio" name="users-status" value="all" checked /><span>${esc(t('usersFilterAll'))}</span></label>
              <label class="chip"><input type="radio" name="users-status" value="active" /><span>${esc(t('statusActive'))}</span></label>
              <label class="chip"><input type="radio" name="users-status" value="suspended" /><span>${esc(t('statusSuspended'))}</span></label>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table>
              <thead><tr>
                <th>${esc(t('wizUsername'))}</th>
                <th>${esc(t('usersType'))}</th>
                <th>${esc(t('usersDepartments'))}</th>
                <th>${esc(t('usersMfa'))}</th>
                <th>${esc(t('usersStatus'))}</th>
                <th></th>
              </tr></thead>
              <tbody id="users-body"></tbody>
            </table>
          </div>
        </div>
      </section>`;

    const body = $('#users-body');
    const search = $('#users-search');

    const membershipsFor = (user) => {
      const list = Array.isArray(user.memberships) ? user.memberships : [];
      if (!list.length) return `<span class="muted">${esc(t('usersNoDepartment'))}</span>`;
      return list.map((row) => {
        const expired = row.expiresAt ? new Date(row.expiresAt).getTime() <= Date.now() : false;
        const flags = [
          !row.isActive ? t('usersMembershipSuspended') : '',
          expired ? t('usersMembershipExpired') : '',
        ].filter(Boolean);
        return `<span class="users-dept" title="${esc(row.workspaceName)}">
          <b>${esc(row.workspaceName)}</b>
          <small>${esc(t(`role_${row.role}`))}${flags.length ? ` · ${esc(flags.join(' · '))}` : ''}${row.expiresAt ? ` · ${esc(t('usersUntil', { date: fmtDate(row.expiresAt) }))}` : ''}</small>
        </span>`;
      }).join('');
    };

    const paint = () => {
      const query = (search.value || '').trim().toLowerCase();
      const status = document.querySelector('input[name="users-status"]:checked')?.value ?? 'all';
      const filtered = rows.filter((user) => {
        if (status === 'active' && !user.isActive) return false;
        if (status === 'suspended' && user.isActive) return false;
        if (!query) return true;
        const haystack = [user.username, user.displayName, ...(user.memberships || []).map((row) => row.workspaceName)]
          .filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(query);
      });

      body.innerHTML = filtered.length ? filtered.map((user) => `
        <tr>
          <td>
            <span class="name">${esc(user.username)}</span>
            ${user.displayName && user.displayName !== user.username ? `<small class="muted block">${esc(user.displayName)}</small>` : ''}
          </td>
          <td>${user.role === 'admin'
            ? `<span class="pill">${esc(t('usersPlatformAdmin'))}</span>`
            : `<span class="muted">${esc(t('usersMemberAccount'))}</span>`}</td>
          <td><div class="users-depts">${membershipsFor(user)}</div></td>
          <td>${user.mfaEnabled
            ? `<span class="pill ok">${esc(t('usersMfaOn'))}</span>`
            : user.mfaRequired
              ? `<span class="pill warn">${esc(t('usersMfaRequired'))}</span>`
              : `<span class="muted">${esc(t('usersMfaOff'))}</span>`}</td>
          <td>${user.isActive
            ? `<span class="pill ok">${esc(t('statusActive'))}</span>`
            : `<span class="pill warn">${esc(t('statusSuspended'))}</span>`}</td>
          <td><div class="row-actions">
            <a class="btn btn-ghost btn-sm" href="#/users/${user.id}">${esc(t('userManage'))}</a>
            <button class="btn ${user.isActive ? 'btn-danger' : 'btn-ghost'} btn-sm" data-user-toggle="${user.id}" data-active="${user.isActive}" type="button">${esc(user.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
          </div></td>
        </tr>`).join('')
        : `<tr><td colspan="6" class="muted">${esc(t('usersNoMatch'))}</td></tr>`;
    };

    search.addEventListener('input', paint);
    document.querySelectorAll('input[name="users-status"]').forEach((input) => input.addEventListener('change', paint));
    $('#users-refresh').addEventListener('click', () => renderUsersPage(main));
    body.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-user-toggle]');
      if (!button) return;
      const next = button.dataset.active !== 'true';
      if (!next && !window.confirm(t('userSuspendConfirm'))) return;
      button.disabled = true;
      try {
        await api(`/users/${button.dataset.userToggle}`, { method: 'PATCH', body: JSON.stringify({ isActive: next }) });
        toast(t('saved'));
        await renderUsersPage(main);
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });
    paint();
  }

  /* --------------------------- console accounts --------------------------- */

  /**
   * Console identities only. They are separate from department users: the API
   * lists `realm = 'console'` here and never in the application's user screen.
   */
  async function renderAccountsPage(main) {
    const accounts = await api('/console/accounts').catch(() => []);
    main.innerHTML = `
      <header class="page-head">
        <div class="title-row"><h1 class="page-title">${esc(t('titleAccounts'))}</h1></div>
        <p class="sub">${esc(t('accountsSub'))}</p>
      </header>
      <section class="card card-pad">
        <h2 class="card-title">${esc(t('accountNew'))}</h2>
        <form id="console-account-form" class="account-form" novalidate>
          <label class="field"><span>${esc(t('username'))}</span><input id="ca-username" maxlength="32" autocomplete="off" required /></label>
          <label class="field"><span>${esc(t('accountDisplay'))}</span><input id="ca-display" maxlength="100" autocomplete="off" /></label>
          <label class="field"><span>${esc(t('password'))}</span><input id="ca-password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required /></label>
          <div><button class="btn btn-primary" id="ca-submit" type="submit">${esc(t('accountCreate'))}</button></div>
          <p class="form-error" id="ca-error" role="alert" hidden></p>
        </form>
      </section>
      <section class="card">
        <div class="card-pad card-head-inline">
          <h2 class="card-title">${esc(t('accountsList'))}</h2>
          <span class="muted">${accounts.length}</span>
        </div>
        ${accounts.length ? `<div class="table-wrap"><table>
          <thead><tr><th>${esc(t('username'))}</th><th>${esc(t('usersStatus'))}</th><th>${esc(t('usersMfa'))}</th><th>${esc(t('accountCreated'))}</th><th><span class="sr-only">${esc(t('actions'))}</span></th></tr></thead>
          <tbody>${accounts.map((account) => `<tr>
            <td><b dir="auto">${esc(account.username)}</b>${account.displayName ? `<div class="muted">${esc(account.displayName)}</div>` : ''}</td>
            <td><span class="pill ${account.isActive ? 'ok' : 'muted'}">${esc(account.isActive ? t('accountActive') : t('accountDisabled'))}</span></td>
            <td>${esc(account.mfaEnabled ? t('usersMfaOn') : t('usersMfaOff'))}</td>
            <td class="muted">${esc(new Date(account.createdAt).toLocaleDateString())}</td>
            <td><div class="row-actions">
              <button class="btn btn-sm" type="button" data-account-toggle="${account.id}" data-active="${account.isActive}">${esc(account.isActive ? t('accountDisable') : t('accountEnable'))}</button>
              <button class="btn btn-sm btn-ghost" type="button" data-account-password="${account.id}">${esc(t('accountPassword'))}</button>
            </div></td>
          </tr>
          <tr class="account-password-row" data-password-row="${account.id}" hidden>
            <td colspan="5"><form class="account-form" data-password-form="${account.id}">
              <label class="field"><span>${esc(t('accountNewPassword'))}</span><input type="password" minlength="8" maxlength="128" autocomplete="new-password" data-password-input="${account.id}" required /></label>
              <div><button class="btn btn-sm" type="submit">${esc(t('save'))}</button></div>
            </form></td>
          </tr>`).join('')}</tbody>
        </table></div>` : `<p class="empty">${esc(t('accountsEmpty'))}</p>`}
      </section>`;

    $('#console-account-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = $('#ca-submit');
      const error = $('#ca-error');
      error.hidden = true;
      button.disabled = true;
      try {
        await api('/console/accounts', {
          method: 'POST',
          body: JSON.stringify({
            username: $('#ca-username').value.trim(),
            displayName: $('#ca-display').value.trim(),
            password: $('#ca-password').value,
          }),
        });
        toast(t('accountCreatedToast'));
        await renderAccountsPage(main);
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message;
        button.disabled = false;
      }
    });

    document.querySelectorAll('[data-account-toggle]').forEach((button) => button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await api(`/console/accounts/${button.dataset.accountToggle}`, {
          method: 'PATCH',
          body: JSON.stringify({ isActive: button.dataset.active !== 'true' }),
        });
        toast(t('accountUpdatedToast'));
        await renderAccountsPage(main);
      } catch (failure) {
        toast(failure.message, true);
        button.disabled = false;
      }
    }));

    document.querySelectorAll('[data-account-password]').forEach((button) => button.addEventListener('click', () => {
      const row = $(`[data-password-row="${button.dataset.accountPassword}"]`);
      if (!row) return;
      row.hidden = false;
      row.querySelector('input')?.focus();
    }));

    document.querySelectorAll('[data-password-form]').forEach((form) => form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const id = form.dataset.passwordForm;
      const input = $(`[data-password-input="${id}"]`);
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      try {
        await api(`/console/accounts/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ password: input.value }),
        });
        toast(t('accountUpdatedToast'));
        await renderAccountsPage(main);
      } catch (failure) {
        toast(failure.message, true);
        submit.disabled = false;
      }
    }));
  }

  /* ----------------------------- user detail ----------------------------- */

  /**
   * Full control over one account: status, MFA policy, password, and each
   * department membership's role and explicit permissions. Role presets stay the
   * default until a permission is deliberately pinned.
   */
  async function renderUserDetail(main, userId) {
    const [directory, catalog, workspaces] = await Promise.all([
      api('/users/directory'),
      api('/users/permissions'),
      api('/workspaces').catch(() => []),
    ]);
    const user = (Array.isArray(directory) ? directory : []).find((row) => row.id === userId);
    if (!user) {
      main.innerHTML = `<div class="card card-pad"><p class="muted">${esc(t('userNotFound'))}</p><a class="btn btn-ghost" href="#/users">${esc(t('userBack'))}</a></div>`;
      return;
    }
    const groups = [...new Set((catalog?.permissions || []).map((entry) => entry.group))];
    const presets = catalog?.presets || {};
    const memberships = Array.isArray(user.memberships) ? user.memberships : [];
    const heldIds = new Set(memberships.map((row) => row.workspaceId));
    const available = (Array.isArray(workspaces) ? workspaces : []).filter((row) => !heldIds.has(row.id));

    main.innerHTML = `
      <header class="page-head">
        <p class="eyebrow"><a href="#/users">${esc(t('userBack'))}</a></p>
        <div class="title-row">
          <h1 class="page-title">${esc(user.username)}</h1>
          <div class="topbar-actions">
            ${user.isActive ? `<span class="pill ok">${esc(t('statusActive'))}</span>` : `<span class="pill warn">${esc(t('statusSuspended'))}</span>`}
            <span class="pill">${user.role === 'admin' ? esc(t('usersPlatformAdmin')) : esc(t('usersMemberAccount'))}</span>
          </div>
        </div>
        <p class="page-sub">${esc(user.displayName || user.username)}</p>
      </header>

      <section class="card card-pad" aria-labelledby="account-title">
        <h2 class="block-title" id="account-title">${esc(t('userAccount'))}</h2>
        <div class="user-grid">
          <label class="field"><span>${esc(t('userDisplayName'))}</span>
            <input id="user-display" maxlength="100" value="${esc(user.displayName || '')}" />
          </label>
          <div class="field">
            <span>${esc(t('userStatus'))}</span>
            <button class="btn ${user.isActive ? 'btn-danger' : 'btn-ghost'} btn-sm" id="user-toggle" type="button">${esc(user.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
          </div>
          <div class="field">
            <span>${esc(t('usersMfa'))}</span>
            <label class="check-line"><input id="user-mfa-required" type="checkbox" ${user.mfaRequired ? 'checked' : ''} ${user.role === 'admin' ? 'disabled' : ''} /> ${esc(t('userMfaPolicy'))}</label>
          </div>
        </div>
        <div class="user-grid">
          <label class="field"><span>${esc(t('userPassword'))}</span>
            <input id="user-password" type="password" maxlength="128" autocomplete="new-password" placeholder="${esc(t('userPasswordHint'))}" />
          </label>
          <div class="field">
            <span>&nbsp;</span>
            <button class="btn btn-ghost btn-sm" id="user-password-save" type="button">${esc(t('userPasswordSave'))}</button>
          </div>
        </div>
        <p class="form-error" id="user-error" hidden></p>
        <div class="dept-hero-actions"><button class="btn btn-primary" id="user-save" type="button">${esc(t('userSaveAccount'))}</button></div>
      </section>

      <section class="card card-pad" aria-labelledby="memberships-title">
        <h2 class="block-title" id="memberships-title">${esc(t('usersDepartments'))}</h2>
        ${user.role === 'admin'
          ? `<p class="muted">${esc(t('userPlatformNote'))}</p>`
          : memberships.length
            ? memberships.map((row) => membershipEditor(row, groups, presets)).join('')
            : `<p class="muted">${esc(t('usersNoDepartment'))}</p>`}
        ${user.role !== 'admin' && available.length ? `
          <details class="user-add">
            <summary>${esc(t('userAddMembership'))}</summary>
            <div class="user-grid">
              <label class="field"><span>${esc(t('usersDepartments'))}</span>
                <div class="chips" id="add-department">
                  ${available.map((row, index) => `<label class="chip"><input type="radio" name="add-dept" value="${row.id}" ${index === 0 ? 'checked' : ''} /><span>${esc(row.name)}</span></label>`).join('')}
                </div>
              </label>
              <label class="field"><span>${esc(t('memberRole'))}</span>
                <div class="chips" id="add-role">
                  ${['analyst', 'viewer', 'auditor', 'manager'].map((role, index) => `<label class="chip"><input type="radio" name="add-role" value="${role}" ${index === 0 ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
                </div>
              </label>
            </div>
            <button class="btn btn-ghost btn-sm" id="add-membership" type="button">${esc(t('userAddMembership'))}</button>
          </details>` : ''}
      </section>`;

    function membershipEditor(row, permissionGroups, rolePresets) {
      const stored = Array.isArray(row.storedPermissions) ? row.storedPermissions : [];
      const effective = new Set(Array.isArray(row.permissions) ? row.permissions : []);
      const expired = row.expiresAt ? new Date(row.expiresAt).getTime() <= Date.now() : false;
      return `<details class="user-membership" data-workspace="${row.workspaceId}">
        <summary>
          <b>${esc(row.workspaceName)}</b>
          <span class="muted small">${esc(t(`role_${row.role}`))}${!row.isActive ? ` · ${esc(t('usersMembershipSuspended'))}` : ''}${expired ? ` · ${esc(t('usersMembershipExpired'))}` : ''}${row.expiresAt ? ` · ${esc(t('usersUntil', { date: fmtDate(row.expiresAt) }))}` : ''}</span>
        </summary>
        <div class="user-grid">
          <label class="field"><span>${esc(t('memberRole'))}</span>
            <div class="chips" data-role-group>
              ${['analyst', 'viewer', 'auditor', 'manager'].map((role) => `<label class="chip"><input type="radio" name="role-${row.workspaceId}" value="${role}" ${row.role === role ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
            </div>
          </label>
          <div class="field">
            <span>${esc(t('usersStatus'))}</span>
            <label class="check-line"><input type="checkbox" data-membership-active ${row.isActive ? 'checked' : ''} /> ${esc(t('statusActive'))}</label>
          </div>
        </div>
        <div class="field">
          <span>${esc(t('userPermissions'))}</span>
          <p class="muted small">${esc(t('userPermissionsHint'))}</p>
          <div class="perm-groups">
            ${permissionGroups.map((group) => `<fieldset class="perm-group"><legend>${esc(group)}</legend>
              ${(catalog.permissions || []).filter((entry) => entry.group === group).map((entry) => `<label class="check-line"><input type="checkbox" data-perm="${esc(entry.key)}" ${stored.includes(entry.key) ? 'checked' : ''} /> ${esc(entry.label)}${effective.has(entry.key) && !stored.includes(entry.key) ? ` <small class="muted">(${esc(t('userFromPreset'))})</small>` : ''}</label>`).join('')}
            </fieldset>`).join('')}
          </div>
        </div>
        <div class="dept-hero-actions">
          <button class="btn btn-primary btn-sm" data-membership-save type="button">${esc(t('save'))}</button>
          <button class="btn btn-danger btn-sm" data-membership-remove type="button">${esc(t('userRemoveMembership'))}</button>
        </div>
      </details>`;
    }

    const error = $('#user-error');
    const flash = (message) => { error.hidden = false; error.textContent = message; };

    const patchUser = async (body) => {
      await api(`/users/${user.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      toast(t('saved'));
      await renderUserDetail(main, userId);
    };

    $('#user-save').addEventListener('click', async () => {
      try { await patchUser({ displayName: $('#user-display').value.trim() }); }
      catch (failure) { flash(failure.message); }
    });
    $('#user-toggle').addEventListener('click', async () => {
      if (user.isActive && !window.confirm(t('userSuspendConfirm'))) return;
      try { await patchUser({ isActive: !user.isActive }); }
      catch (failure) { flash(failure.message); }
    });
    $('#user-mfa-required').addEventListener('change', async (event) => {
      try { await patchUser({ mfaRequired: event.target.checked }); }
      catch (failure) { flash(failure.message); }
    });
    $('#user-password-save').addEventListener('click', async () => {
      const value = $('#user-password').value;
      if (value.length < 8) { flash(t('userPasswordHint')); return; }
      try { await patchUser({ password: value }); }
      catch (failure) { flash(failure.message); }
    });

    main.querySelectorAll('.user-membership').forEach((panel) => {
      const workspaceId = Number(panel.dataset.workspace);
      panel.querySelector('[data-membership-save]')?.addEventListener('click', async () => {
        const role = panel.querySelector('[data-role-group] input:checked')?.value;
        const permissions = [...panel.querySelectorAll('[data-perm]:checked')].map((input) => input.dataset.perm);
        const isActive = panel.querySelector('[data-membership-active]').checked;
        try {
          await api(`/users/${user.id}/memberships/${workspaceId}`, { method: 'PATCH', body: JSON.stringify({ role, permissions, isActive }) });
          toast(t('saved'));
          await renderUserDetail(main, userId);
        } catch (failure) { flash(failure.message); }
      });
      panel.querySelector('[data-membership-remove]')?.addEventListener('click', async () => {
        if (!window.confirm(t('userRemoveConfirm'))) return;
        try {
          await api(`/users/${user.id}/memberships/${workspaceId}`, { method: 'DELETE' });
          toast(t('saved'));
          await renderUserDetail(main, userId);
        } catch (failure) { flash(failure.message); }
      });
    });

    $('#add-membership')?.addEventListener('click', async () => {
      const workspaceId = Number(main.querySelector('input[name="add-dept"]:checked')?.value);
      const role = main.querySelector('input[name="add-role"]:checked')?.value;
      if (!workspaceId || !role) return;
      try {
        await api(`/users/${user.id}/memberships`, { method: 'POST', body: JSON.stringify({ workspaceId, role }) });
        toast(t('saved'));
        await renderUserDetail(main, userId);
      } catch (failure) { flash(failure.message); }
    });
  }


  /* ------------------------------- router ------------------------------- */

  function currentRoute() {
    const hash = (window.location.hash || '#/overview').replace(/^#\/?/, '');
    const parts = hash.split('/').filter(Boolean);
    return { page: parts[0] || 'overview', param: parts[1] || '', section: parts[2] || '', parts };
  }

  function setActiveNav(route) {
    const isDetail = route.page === 'departments' && /^\d+$/.test(route.param);
    const key = route.page === 'departments' && route.param === 'new'
      ? 'departments/new'
      : isDetail ? 'departments' : route.page;
    const map = { overview: 'overview', departments: 'departments', 'departments/new': 'create', users: 'users', accounts: 'accounts', audit: 'audit', signups: 'signups', plans: 'plans' };
    const active = map[key] || 'overview';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === active);
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const titleKey = { overview: 'titleOverview', departments: 'titleDepartments', 'departments/new': 'titleNew', users: 'titleUsers', accounts: 'titleAccounts', audit: 'titleAudit', signups: 'titleSignups', plans: 'titlePlans' }[key] || 'titleOverview';
    $('#crumbs').textContent = t(titleKey);
  }

  let routeToken = 0;

  async function renderRoute() {
    if (!state.token) return;
    const token = ++routeToken;
    const route = currentRoute();
    setActiveNav(route);
    closeSidebar();
    const main = $('#main');
    try {
      if (token !== routeToken) return;
      if (route.page === 'users' && /^\d+$/.test(route.param)) return await renderUserDetail(main, Number(route.param));
      if (route.page === 'users') return await renderUsersPage(main);
      if (route.page === 'accounts') return await renderAccountsPage(main);
      if (route.page === 'signups') return await renderSignupsPage(main);
      if (route.page === 'plans') return await renderPlansPage(main);
      if (route.page === 'departments' && route.param === 'new') return await renderCreateWizard(main);
      await loadDepartments();
      if (token !== routeToken) return;
      if (route.page === 'audit') return await renderAuditPage(main, route);
      if (route.page === 'departments' && /^\d+$/.test(route.param)) {
        const [, , third, fourth, fifth] = route.parts;
        if (third === 'members' && fourth) {
          return await renderMemberDetail(main, Number(route.param), Number(fourth), fifth || 'overview');
        }
        return await renderDepartmentDetail(main, Number(route.param), route.section, route.parts[3] || '', route.parts[4] || '');
      }
      if (route.page === 'departments') return renderDepartmentsPage(main);
      return await renderOverview(main);
    } catch (failure) {
      if (token === routeToken) {
        main.innerHTML = `<div class="card card-pad"><p class="muted">${esc(failure.message)}</p></div>`;
      }
    }
  }

  /* ------------------------------ signups ------------------------------ */

  /**
   * Pending self-serve signups. Approving creates the account, its workspace and
   * the free plan on the server; the console only renders the outcome.
   */
  async function renderSignupsPage(main) {
    main.innerHTML = `
      <div class="dash">
        <div class="dash-head">
          <div class="dash-head-copy">
            <h1 class="dash-title">${esc(t('signupPendingTitle'))}</h1>
            <p class="dash-lede">${esc(t('signupPendingSub'))}</p>
          </div>
          <div class="dash-actions">
            <button class="btn btn-sm" id="signups-refresh" type="button">${esc(t('refresh'))}</button>
          </div>
        </div>
        <div id="signups-body"></div>
      </div>`;

    async function paint() {
      const body = $('#signups-body');
      if (!body) return;
      let rows;
      try {
        rows = await api('/console/signups');
      } catch (failure) {
        body.innerHTML = `<div class="card card-pad"><p class="muted">${esc(failure.message)}</p></div>`;
        return;
      }
      if (!Array.isArray(rows) || rows.length === 0) {
        body.innerHTML = `<div class="card card-pad"><p class="muted">${esc(t('signupEmpty'))}</p></div>`;
        return;
      }
      body.innerHTML = `
        <section class="dash-card" aria-labelledby="signups-title">
          <div class="dash-card-head">
            <h2 class="dash-card-title" id="signups-title">${esc(t('signupPendingTitle'))}</h2>
            <span class="dash-card-sub">${esc(t('signupPendingCount', { n: num(rows.length) }))}</span>
          </div>
          <div class="dash-scroll">
            <table class="dash-table">
              <thead>
                <tr>
                  <th>${esc(t('signupUser'))}</th>
                  <th>${esc(t('signupEmail'))}</th>
                  <th>${esc(t('signupWorkspace'))}</th>
                  <th>${esc(t('signupPlan'))}</th>
                  <th>${esc(t('signupRequested'))}</th>
                  <th>${esc(t('signupExpires'))}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((row) => `<tr>
                  <td><b>${esc(row.username)}</b><br /><span class="muted small">${esc([row.firstName, row.lastName].filter(Boolean).join(' ') || '—')}</span></td>
                  <td dir="ltr">${esc(row.email)}</td>
                  <td>${esc(row.workspaceName)}</td>
                  <td>${esc(row.planCode)}</td>
                  <td>${esc(fmtDate(row.createdAt))}</td>
                  <td>${esc(fmtDate(row.expiresAt))}</td>
                  <td>
                    <div class="dash-actions">
                      <button class="btn btn-sm btn-primary" type="button" data-signup-approve="${row.id}">${esc(t('signupApprove'))}</button>
                      <button class="btn btn-sm" type="button" data-signup-reject="${row.id}">${esc(t('signupReject'))}</button>
                    </div>
                  </td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </section>`;

      body.querySelectorAll('[data-signup-approve]').forEach((button) => {
        button.addEventListener('click', () => decide(button, 'approve'));
      });
      body.querySelectorAll('[data-signup-reject]').forEach((button) => {
        button.addEventListener('click', () => decide(button, 'reject'));
      });
    }

    async function decide(button, kind) {
      const id = button.dataset[kind === 'approve' ? 'signupApprove' : 'signupReject'];
      button.disabled = true;
      try {
        await api(`/console/signups/${id}/${kind}`, { method: 'POST', body: JSON.stringify({}) });
        toast(kind === 'approve' ? t('signupApproved') : t('signupRejected'));
        await paint();
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    }

    $('#signups-refresh').addEventListener('click', paint);
    await paint();
  }

  /* ------------------------------- plans ------------------------------- */

  /** Editable per-plan limits: assets, scans, SMTP, email sends and the rest. */
  async function renderPlansPage(main) {
    const LIMITS = [
      ['maxWorkspaces', 'limitMaxWorkspaces'],
      ['maxAssets', 'limitMaxAssets'],
      ['maxFindings', 'limitMaxFindings'],
      ['maxMembers', 'limitMaxMembers'],
      ['maxScans', 'limitMaxScans'],
      ['maxSmtpServers', 'limitMaxSmtpServers'],
      ['maxEmailSends', 'limitMaxEmailSends'],
    ];

    main.innerHTML = `
      <div class="dash">
        <div class="dash-head">
          <div class="dash-head-copy">
            <h1 class="dash-title">${esc(t('plansTitle'))}</h1>
            <p class="dash-lede">${esc(t('plansSub'))}</p>
          </div>
          <div class="dash-actions">
            <button class="btn btn-sm" id="plans-refresh" type="button">${esc(t('refresh'))}</button>
          </div>
        </div>
        <section class="dash-card plan-new">
          <div class="dash-card-head">
            <h2 class="dash-card-title">${esc(t('planNewTitle'))}</h2>
          </div>
          <div class="dash-card-body plan-new-form">
            <label class="plan-field"><span>${esc(t('planCode'))}</span><input id="plan-code" maxlength="31" placeholder="growth" /></label>
            <label class="plan-field"><span>${esc(t('planName'))}</span><input id="plan-name" maxlength="60" placeholder="Growth" /></label>
            <label class="plan-field"><span>${esc(t('planPrice'))}</span><input id="plan-price" type="number" min="0" step="1" value="0" /></label>
            <label class="plan-check"><input id="plan-custom" type="checkbox" /><span>${esc(t('planCustomPrice'))}</span></label>
            <button class="btn btn-sm btn-primary" id="plan-create" type="button">${esc(t('planCreate'))}</button>
          </div>
        </section>
        <div id="plans-body"></div>
        <div id="workspace-plans"></div>
      </div>`;

    async function paint() {
      const body = $('#plans-body');
      if (!body) return;
      let plans;
      try {
        plans = await api('/billing/plans');
      } catch (failure) {
        body.innerHTML = `<div class="card card-pad"><p class="muted">${esc(failure.message)}</p></div>`;
        return;
      }
      body.innerHTML = `<div class="plans-grid">${plans.map((plan) => `
        <section class="dash-card plan-card" data-plan="${esc(plan.code)}">
          <div class="dash-card-head">
            <div>
              <h2 class="dash-card-title">${esc(plan.name)}</h2>
              <span class="dash-card-sub">${plan.custom ? esc(t('planCustom')) : `$${num(plan.priceMonthly)} ${esc(t('planPerMonth'))}`}</span>
            </div>
          </div>
          <div class="dash-card-body plan-limits">
            ${LIMITS.map(([key, label]) => `<label class="plan-limit">
              <span>${esc(t(label))}</span>
              <input type="number" min="0" step="1" inputmode="numeric" data-limit="${key}" value="${plan.limits[key] === null ? '' : plan.limits[key]}" placeholder="${esc(t('planUnlimited'))}" />
            </label>`).join('')}
          </div>
          <div class="plan-actions">
            <button class="btn btn-sm btn-primary" type="button" data-save-plan="${esc(plan.code)}">${esc(t('planSave'))}</button>
          </div>
        </section>`).join('')}</div>`;

      await paintWorkspacePlans(plans);
      body.querySelectorAll('[data-save-plan]').forEach((button) => {
        button.addEventListener('click', () => save(button));
      });
    }

    /** Workspace ↔ plan table: shows the current plan and lets an admin switch it. */
    async function paintWorkspacePlans(plans) {
      const box = $('#workspace-plans');
      if (!box) return;
      let rows;
      try {
        rows = await api('/billing/subscriptions');
      } catch (failure) {
        box.innerHTML = `<div class="card card-pad"><p class="muted">${esc(failure.message)}</p></div>`;
        return;
      }
      const usage = await api('/billing/usage').catch(() => null);
      const violations = new Map((usage?.workspaces ?? []).map((item) => [item.workspaceId, item.violations.length]));

      box.innerHTML = `<section class="dash-card" aria-labelledby="workspace-plans-title">
        <div class="dash-card-head">
          <h2 class="dash-card-title" id="workspace-plans-title">${esc(t('planWorkspaceTitle'))}</h2>
          <span class="dash-card-sub">${esc(t('planWorkspaceSub'))}</span>
        </div>
        <div class="dash-scroll">
          <table class="dash-table">
            <thead><tr>
              <th>${esc(t('signupWorkspace'))}</th>
              <th>${esc(t('planCurrent'))}</th>
              <th>${esc(t('planChange'))}</th>
            </tr></thead>
            <tbody>
              ${rows.map((row) => {
                const over = violations.get(row.workspaceId) ?? 0;
                return `<tr>
                  <td><b>${esc(row.workspaceName)}</b>${over ? ` <span class="pill warn">${esc(t('planOverLimit', { n: over }))}</span>` : ''}</td>
                  <td>${esc(row.planName)}${row.assigned ? '' : ` <span class="muted small">(${esc(t('planImplicit'))})</span>`}</td>
                  <td>
                    <div class="dash-actions">
                      ${plans.filter((plan) => plan.code !== row.planCode).map((plan) => `<button class="btn btn-sm" type="button" data-ws="${row.workspaceId}" data-plan="${esc(plan.code)}">${esc(plan.name)}</button>`).join('')}
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>`;

      box.querySelectorAll('[data-ws]').forEach((button) => {
        button.addEventListener('click', () => assignWorkspacePlan(button));
      });
    }

    async function assignWorkspacePlan(button) {
      button.disabled = true;
      try {
        await api('/billing/subscriptions', {
          method: 'POST',
          body: JSON.stringify({ workspaceId: Number(button.dataset.ws), planCode: button.dataset.plan }),
        });
        toast(t('planAssigned'));
        await paint();
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    }

    async function save(button) {
      const card = button.closest('[data-plan]');
      if (!card) return;
      const code = button.dataset.savePlan;
      const payload = {};
      card.querySelectorAll('[data-limit]').forEach((input) => {
        payload[input.dataset.limit] = input.value.trim() === '' ? null : Number(input.value);
      });
      button.disabled = true;
      try {
        await api(`/billing/plans/${code}/limits`, { method: 'PATCH', body: JSON.stringify(payload) });
        toast(t('planSaved'));
        await paint();
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    }

    $('#plans-refresh').addEventListener('click', paint);
    $('#plan-create').addEventListener('click', async () => {
      const button = $('#plan-create');
      button.disabled = true;
      try {
        await api('/billing/plans', {
          method: 'POST',
          body: JSON.stringify({
            code: $('#plan-code').value.trim(),
            name: $('#plan-name').value.trim(),
            priceMonthly: Number($('#plan-price').value || 0),
            custom: $('#plan-custom').checked,
          }),
        });
        toast(t('planCreated'));
        await paint();
      } catch (failure) {
        toast(failure.message || t('planCreateErr'));
      } finally {
        button.disabled = false;
      }
    });
    await paint();
  }

  /* ------------------------------ overview ------------------------------ */

  function cardWatermark(kind) {
    const shapes = {
      critical: '<path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round"/><path d="M12 8.6v4.2M12 15.9v.6" stroke="currentColor" stroke-width="0.9" stroke-linecap="round"/>',
      findings: '<path d="M6 3.5h7.5L19 9v11.5H6z" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round"/><path d="M13.5 3.5V9H19" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round"/><path d="M9 13h7M9 16.5h5" stroke="currentColor" stroke-width="0.75" stroke-linecap="round"/>',
      assets: '<path d="m12 3 8 4.5-8 4.5-8-4.5L12 3Z" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round"/><path d="m4 12.5 8 4.5 8-4.5M4 16.6 12 21l8-4.4" stroke="currentColor" stroke-width="0.75" stroke-linejoin="round"/>',
      departments: '<path d="M4 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M14 10h4a2 2 0 0 1 2 2v8M4 20h16" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round"/>',
      ok: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="0.75"/><path d="m8.2 12.4 2.6 2.6 5-5.4" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round"/>',
      paused: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="0.75"/><path d="M10 9v6M14 9v6" stroke="currentColor" stroke-width="0.9" stroke-linecap="round"/>',
      members: '<circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="0.8"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.6 19" stroke="currentColor" stroke-width="0.8" stroke-linecap="round"/><path d="M16 6.5a3 3 0 0 1 0 5.8M17 14.6c2 .5 3.2 2 3.6 4.4" stroke="currentColor" stroke-width="0.8" stroke-linecap="round"/>',
    };
    return `<span class="card-watermark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">${shapes[kind]}</svg></span>`;
  }

  function attackField() {
    const routes = [
      { d: 'M 18 160 Q 140 118 274 160', hit: [274, 160], node: [18, 160] },
      { d: 'M 702 160 Q 580 202 446 160', hit: [446, 160], node: [702, 160] },
      { d: 'M 360 16 Q 420 78 360 68', hit: [360, 68], node: [360, 16] },
      { d: 'M 360 304 Q 300 242 360 252', hit: [360, 252], node: [360, 304] },
      { d: 'M 36 36 Q 160 48 295 95', hit: [295, 95], node: [36, 36] },
      { d: 'M 684 36 Q 560 48 425 95', hit: [425, 95], node: [684, 36] },
      { d: 'M 36 284 Q 160 272 295 225', hit: [295, 225], node: [36, 284] },
      { d: 'M 684 284 Q 560 272 425 225', hit: [425, 225], node: [684, 284] },
    ];
    const traces = routes.map((route, index) => `<g class="ov-atk atk-${index + 1}">
        <path class="track" d="${route.d}" />
        <path class="packet" d="${route.d}" pathLength="100" />
        <circle class="node" cx="${route.node[0]}" cy="${route.node[1]}" r="3.5" />
        <circle class="hit" cx="${route.hit[0]}" cy="${route.hit[1]}" r="4" />
      </g>`).join('');
    return `<section class="ov-threat" aria-labelledby="ov-threat-title">
      <header class="ov-threat-head">
        <div>
          <h2 class="dash-card-title" id="ov-threat-title">${esc(t('ovThreat'))}</h2>
          <p class="dash-card-sub">${esc(t('ovThreatSub'))}</p>
        </div>
        <p class="ov-threat-legend">
          <span class="legend-dot is-inbound" aria-hidden="true"></span>${esc(t('ovThreatInbound'))}
          <span class="legend-dot is-perimeter" aria-hidden="true"></span>${esc(t('ovThreatHeld'))}
        </p>
      </header>
      <div class="ov-field-wrap">
        <svg class="ov-field" viewBox="0 0 720 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
          <g class="ov-grid">
            <path d="M0 80 H720 M0 160 H720 M0 240 H720 M180 0 V320 M360 0 V320 M540 0 V320" />
          </g>
          <g class="ov-sweep">
            <circle class="ov-sweep-pivot" cx="360" cy="160" r="92" />
            <path class="ov-wedge" d="M360 160 L360 68 A92 92 0 0 1 452 160 Z" />
          </g>
          <circle class="ov-ring" cx="360" cy="160" r="92" />
          <circle class="ov-ring ov-ring-inner" cx="360" cy="160" r="74" />
          <circle class="ov-dome" cx="360" cy="160" r="46" />
          ${traces}
          <path class="ov-shield" d="M360 128 l24 10 v20 c0 18-10 30-24 36-14-6-24-18-24-36 v-20 l24-10z" />
          <circle class="ov-core" cx="360" cy="162" r="3.5" />
        </svg>
      </div>
    </section>`;
  }

  async function renderOverview(main) {
    const t0 = totals();
    const rows = state.departments;
    const count = rows.length;
    const suspended = rows.filter((row) => row.status === 'suspended').length;
    const active = count - suspended;
    const affected = rows.filter((row) => Number(row.criticalOpen ?? 0) > 0).length;
    const findingsTotal = rows.reduce((sum, row) => sum + Number(row.findings ?? 0), 0);
    const openTotal = Math.max(Number(t0.open ?? 0), 0);
    const criticalTotal = Math.max(Number(t0.critical ?? 0), 0);
    const exposure = rows
      .filter((row) => Number(row.criticalOpen ?? 0) > 0)
      .sort((a, b) => Number(b.criticalOpen) - Number(a.criticalOpen))
      .slice(0, 8);
    const maxCritical = exposure.reduce((max, row) => Math.max(max, Number(row.criticalOpen)), 0) || 1;
    const queue = rows
      .slice()
      .sort((a, b) => Number(b.criticalOpen ?? 0) - Number(a.criticalOpen ?? 0) || Number(b.openFindings ?? 0) - Number(a.openFindings ?? 0))
      .slice(0, 8);
    const activeShare = count ? (active / count) * 100 : 0;
    const openShare = findingsTotal ? (openTotal / findingsTotal) * 100 : 0;
    const critShare = openTotal ? (criticalTotal / openTotal) * 100 : 0;
    const assetShare = count && t0.assets ? Math.min(100, Math.max(2, (t0.assets / Math.max(count, 1)) * 5)) : 0;

    // SVG geometry, not style attributes: the console runs under a strict CSP.
    const exposureList = exposure.map((row) => {
      const critical = Math.max(Number(row.criticalOpen ?? 0), 0);
      const width = (critical / maxCritical) * 100;
      return `<li class="bar-item">
        <div class="bar-meta"><a class="bar-name" href="#/departments/${row.id}">${esc(row.name)}</a><span class="bar-value">${num(critical)}</span></div>
        <svg class="bar-svg" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <rect class="bar-track" x="0" y="0" width="100" height="8" />
          <rect class="bar-fill" x="0" y="0" width="${width}" height="8" />
        </svg>
      </li>`;
    }).join('');

    const split = count
      ? `<svg class="split-svg" viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="${esc(t('ovStatus'))}">
          <rect class="split-active" x="0" y="0" width="${activeShare}" height="10" />
          <rect class="split-held" x="${activeShare}" y="0" width="${100 - activeShare}" height="10" />
        </svg>`
      : '';

    const queueRows = queue.map((row) => `<tr>
      <td><a class="dash-name" href="#/departments/${row.id}">${esc(row.name)}</a><span class="dash-schema">${esc(row.schemaName || t('noSchema'))}${row.isDefault ? ` · ${esc(t('deptDefault'))}` : ''}</span></td>
      <td>${statusPill(row)}</td>
      <td class="num num-crit">${num(row.criticalOpen ?? 0)}</td>
      <td class="num">${num(row.openFindings ?? 0)}</td>
      <td class="num dash-hide-sm">${num(row.assetCount ?? 0)}</td>
      <td class="num dash-hide-sm">${num(row.userCount ?? 0)}</td>
      <td class="dash-hide-sm">${row.lastActivityAt ? esc(fmtDate(row.lastActivityAt)) : '—'}</td>
      <td class="num"><a class="btn btn-sm" href="#/audit/${row.id}">${esc(t('deptAudit'))}</a></td>
    </tr>`).join('');

    main.innerHTML = `
      <div class="dash">
        <header class="dash-head">
          <div class="dash-head-copy">
            <h1 class="dash-title">${esc(t('welcome', { username: state.user?.username || '' }))}</h1>
            <p class="dash-lede">${esc(t('ovLede', { critical: num(criticalTotal), departments: num(count) }))}</p>
          </div>
          <div class="dash-actions">
            <a class="btn btn-ghost" href="#/departments">${esc(t('allDepartments'))}</a>
            <a class="btn btn-primary" href="#/departments/new">${esc(t('newDepartment'))}</a>
          </div>
        </header>

        ${attackField()}

        <section class="lead-band" aria-label="${esc(t('ovInventory'))}">
          <article class="lead-metric">
            <span class="lead-kicker">${esc(t('statCritical'))}</span>
            <span class="lead-value">${num(criticalTotal)}</span>
            <span class="lead-note">${esc(t('ovAffected', { n: num(affected) }))}</span>
            <span class="lead-meter" aria-hidden="true">
              <svg viewBox="0 0 100 6" preserveAspectRatio="none" focusable="false"><rect class="lead-track" x="0" y="0" width="100" height="6" /><rect class="lead-fill" x="0" y="0" width="${critShare}" height="6" /></svg>
            </span>
          </article>
          <dl class="lead-stats">
            <div>
              <dt>${esc(t('statDepartments'))}</dt>
              <dd>${num(count)}</dd>
              <span>${esc(t('ovActiveCount', { n: num(active) }))}</span>
            </div>
            <div>
              <dt>${esc(t('statAssets'))}</dt>
              <dd>${num(t0.assets)}</dd>
              <span>${esc(t('ovAssetsNote'))}</span>
            </div>
            <div>
              <dt>${esc(t('kpiOpen'))}</dt>
              <dd>${num(openTotal)}</dd>
              <span>${esc(t('ovOpenOfTotal', { open: num(openTotal), total: num(findingsTotal) }))}</span>
            </div>
          </dl>
        </section>

        <div class="dash-grid">
          <section class="dash-card" aria-labelledby="ov-exposure-title">
            <header class="dash-card-head">
              <h2 class="dash-card-title" id="ov-exposure-title">${esc(t('ovExposure'))}</h2>
              <p class="dash-card-sub">${esc(t('ovExposureSub'))}</p>
            </header>
            <div class="dash-card-body">
              ${exposure.length ? `<ol class="bar-list">${exposureList}</ol>` : `<div class="empty"><p>${esc(t('ovNoExposure'))}</p></div>`}
            </div>
          </section>

          <section class="dash-card" aria-labelledby="ov-status-title">
            <header class="dash-card-head">
              <h2 class="dash-card-title" id="ov-status-title">${esc(t('ovStatus'))}</h2>
            </header>
            <div class="dash-card-body">
              ${split}
              <p class="dash-card-sub">
                <span class="legend-dot is-active" aria-hidden="true"></span>${esc(t('statusActive'))} ${num(active)}
                <span class="legend-dot is-held" aria-hidden="true"></span>${esc(t('statusSuspended'))} ${num(suspended)}
              </p>
              <dl class="stat-list">
                <div><dt>${esc(t('kpiMembers'))}</dt><dd>${num(t0.members)}</dd></div>
                <div><dt>${esc(t('ovAccountsCount'))}</dt><dd id="ov-accounts">—</dd></div>
              </dl>
            </div>
          </section>
        </div>

        <section class="dash-card" aria-labelledby="ov-attention-title">
          <header class="dash-card-head">
            <h2 class="dash-card-title" id="ov-attention-title">${esc(t('attentionTitle'))}</h2>
            <p class="dash-card-sub">${esc(t('attentionSub'))}</p>
          </header>
          ${queue.length ? `<div class="dash-scroll"><table class="dash-table">
            <thead><tr>
              <th scope="col">${esc(t('colDepartment'))}</th>
              <th scope="col">${esc(t('masterStatus'))}</th>
              <th scope="col" class="num">${esc(t('colCritical'))}</th>
              <th scope="col" class="num">${esc(t('colOpen'))}</th>
              <th scope="col" class="num dash-hide-sm">${esc(t('colAssets'))}</th>
              <th scope="col" class="num dash-hide-sm">${esc(t('kpiMembers'))}</th>
              <th scope="col" class="dash-hide-sm">${esc(t('ovStatusLast'))}</th>
              <th scope="col" class="num"><span class="visually-hidden">${esc(t('colActions'))}</span></th>
            </tr></thead>
            <tbody>${queueRows}</tbody>
          </table></div>` : `<div class="empty"><p>${esc(t('noCritical'))}</p></div>`}
        </section>
      </div>`;

    void loadOverviewAccounts();
  }

  async function loadOverviewAccounts() {
    const mount = $('#ov-accounts');
    if (!mount) return;
    try {
      const accounts = await api('/console/accounts');
      mount.textContent = num(Array.isArray(accounts) ? accounts.length : 0);
    } catch {
      mount.textContent = '—';
    }
  }

  const OV_SEVERITY_KEYS = { info: 'ovSevInfo', notice: 'ovSevNotice', warning: 'ovSevWarning', critical: 'ovSevCritical' };

  function ovSeverityLabel(value) {
    return t(OV_SEVERITY_KEYS[value] || 'ovSevInfo');
  }

  function ovTime(value) {
    return value
      ? new Date(value).toLocaleTimeString(state.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' })
      : '';
  }

  /* ---------------------------- departments ---------------------------- */

  function statusPill(row) {
    if (row.status === 'active') return `<span class="pill ok">${esc(t('statusActive'))}</span>`;
    if (row.status === 'archived') return `<span class="pill muted">${esc(t('statusArchived'))}</span>`;
    return `<span class="pill warn">${esc(t('statusSuspended'))}</span>`;
  }

  const deptState = { q: '', status: '', sort: 'critical' };
  const assetPage = { q: '', filter: 'all', mode: 'register', sort: 'critical' };

  function renderDepartmentsPage(main) {
    const t0 = totals();
    const count = state.departments.length;
    const suspended = state.departments.filter((row) => row.status === 'suspended').length;
    const affected = state.departments.filter((row) => Number(row.criticalOpen ?? 0) > 0).length;

    main.innerHTML = `
      <div class="dept-book">
        <aside class="dept-book-rail" aria-label="${esc(t('titleDepartments'))}">
          <h1>${esc(t('deptHeroTitle'))}</h1>
          <p class="dept-book-lede">${esc(t('deptLede', { total: num(count), affected: num(affected) }))}</p>
          <dl class="dept-book-stats">
            <div>
              <dt>${esc(t('statusActive'))}</dt>
              <dd><b dir="ltr">${num(t0.active)}</b><small>${esc(t('ovSuspendedCount', { n: num(suspended) }))}</small></dd>
            </div>
            <div>
              <dt>${esc(t('statAssets'))}</dt>
              <dd><b dir="ltr">${num(t0.assets)}</b><small>${esc(t('ovAssetsNote'))}</small></dd>
            </div>
            <div class="${t0.critical ? 'is-alert' : ''}">
              <dt>${esc(t('statCritical'))}</dt>
              <dd><b dir="ltr">${num(t0.critical)}</b><small>${esc(t('ovAffected', { n: num(affected) }))}</small></dd>
            </div>
          </dl>
          <a class="btn btn-primary" href="#/departments/new">${esc(t('newDepartment'))}</a>
        </aside>
        <section class="dept-book-panel" aria-labelledby="registry-title">
          <header class="dept-book-head">
            <div>
              <h2 id="registry-title">${esc(t('deptListTitle'))}</h2>
              <p class="dept-book-count" id="registry-count"></p>
            </div>
          </header>
          <div class="dept-book-toolbar">
            <label class="reg-search dept-book-search">
              <span class="visually-hidden">${esc(t('deptSearch'))}</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
              <input id="dept-search" type="search" value="${esc(deptState.q)}" placeholder="${esc(t('deptSearch'))}" autocomplete="off" />
            </label>
            <div class="dept-book-filters">
              ${deptMenu('status', t('masterStatus'), [
                { value: '', label: t('deptAllStatuses') },
                { value: 'active', label: t('statusActive') },
                { value: 'suspended', label: t('statusSuspended') },
                { value: 'archived', label: t('statusArchived') },
              ])}
              ${deptMenu('sort', t('deptSort'), [
                { value: 'critical', label: t('deptSortCritical') },
                { value: 'name', label: t('deptSortName') },
                { value: 'recent', label: t('deptSortRecent') },
              ])}
            </div>
          </div>
          <div id="registry-list" class="dept-book-list"></div>
        </section>
      </div>`;

    $('#dept-search').addEventListener('input', (event) => {
      deptState.q = event.target.value;
      paintRegistry();
    });
    document.querySelectorAll('[data-reg-option]').forEach((button) => button.addEventListener('click', () => {
      deptState[button.dataset.regOption] = button.dataset.value;
      button.closest('details')?.removeAttribute('open');
      paintRegistry();
      document.querySelectorAll(`[data-reg-menu="${button.dataset.regOption}"] summary span`).forEach((label) => {
        label.textContent = button.textContent.trim();
      });
      document.querySelectorAll(`[data-reg-option="${button.dataset.regOption}"]`).forEach((option) => {
        option.setAttribute('aria-pressed', String(option === button));
      });
    }));
    paintRegistry();
  }

  /** One accessible filter menu, because a native select is not used in this UI. */
  function deptMenu(field, label, options) {
    const selected = options.find((option) => option.value === deptState[field]) || options[0];
    return `<details class="reg-menu" data-reg-menu="${field}">
      <summary><span>${esc(selected ? selected.label : label)}</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></summary>
      <div class="reg-options" role="group" aria-label="${esc(label)}">${options.map((option) => `<button type="button" data-reg-option="${field}" data-value="${esc(option.value)}" aria-pressed="${String(option.value === (selected ? selected.value : ''))}">${esc(option.label)}</button>`).join('')}</div>
    </details>`;
  }

  function visibleDepartments() {
    const query = deptState.q.trim().toLowerCase();
    const rows = state.departments.filter((row) => {
      if (deptState.status && row.status !== deptState.status) return false;
      if (!query) return true;
      return `${row.name || ''} ${row.schemaName || ''}`.toLowerCase().includes(query);
    });
    return rows.sort((a, b) => {
      if (deptState.sort === 'name') return String(a.name || '').localeCompare(String(b.name || ''));
      if (deptState.sort === 'recent') return String(b.lastActivityAt || '').localeCompare(String(a.lastActivityAt || ''));
      return Number(b.criticalOpen ?? 0) - Number(a.criticalOpen ?? 0);
    });
  }

  function paintRegistry() {
    const mount = $('#registry-list');
    if (!mount) return;
    const rows = visibleDepartments();
    const count = $('#registry-count');
    if (count) count.textContent = t('deptShowing', { shown: num(rows.length), total: num(state.departments.length) });
    if (!state.departments.length) {
      mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('noDepartments'))}</p><a class="btn btn-sm" href="#/departments/new">${esc(t('createFirst'))}</a></div>`;
      return;
    }
    if (!rows.length) {
      mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('deptNoMatch'))}</p></div>`;
      return;
    }
    mount.innerHTML = rows.map((row, index) => `
      <a class="dept-book-row" href="#/departments/${row.id}" style="--aud-i:${index}">
        <span class="dept-book-mark${row.status === 'active' ? '' : ' is-warn'}" aria-hidden="true">${logoMarkup(row, 40)}</span>
        <span class="dept-book-copy">
          <b>${esc(row.name)}</b>
          <small class="mono" dir="ltr">${esc(row.schemaName || '—')}</small>
        </span>
        <span class="dept-stats">
          <span class="dept-stat"><b>${num(row.assetCount ?? 0)}</b><small>${esc(t('deptAssets'))}</small></span>
          <span class="dept-stat is-crit"><b>${num(row.criticalOpen ?? 0)}</b><small>${esc(t('colCritical'))}</small></span>
          <span class="dept-stat"><b>${num(row.openFindings ?? 0)}</b><small>${esc(t('colOpen'))}</small></span>
        </span>
        <span class="dept-book-state">
          ${statusPill(row)}
          ${row.isDefault ? `<span class="dept-tag">${esc(t('deptDefault'))}</span>` : ''}
        </span>
      </a>`).join('');
  }

  function logoMarkup(row, size = 48) {
    // A stored logo can be a placeholder that is not a real image; a broken <img>
    // icon is worse than a monogram, so only render data URLs we can trust.
    if (row.logoDataUrl && /^data:image\/[a-z0-9.+-]+\//i.test(row.logoDataUrl)) {
      return `<img class="dept-logo-img" src="${esc(row.logoDataUrl)}" alt="" width="${size}" height="${size}" />`;
    }
    const letter = (row.name || '?').trim().slice(0, 1).toUpperCase();
    return `<span class="dept-logo-mono" aria-hidden="true">${esc(letter)}</span>`;
  }

  function deptMeter(row) {
    const findings = Number(row.findings ?? 0);
    const open = Number(row.openFindings ?? 0);
    const critical = Number(row.criticalOpen ?? 0);
    const pct = (value) => (findings ? Math.max(value > 0 ? 2 : 0, Math.round((value / findings) * 100)) : 0);
    const crit = Math.min(pct(critical), 100);
    const active = Math.min(pct(Math.max(open - critical, 0)), 100 - crit);
    // SVG geometry, not a style attribute: the console runs under a strict CSP.
    return `<svg class="meter" viewBox="0 0 100 7" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect class="m-rest" x="0" y="0" width="100" height="7" />
      ${crit ? `<rect class="m-crit" x="0" y="0" width="${crit}" height="7" />` : ''}
      ${active ? `<rect class="m-open" x="${crit}" y="0" width="${active}" height="7" />` : ''}
    </svg>`;
  }

  const DEPT_SECTIONS = ['overview', 'assets', 'members', 'grants', 'extensions', 'settings', 'activity', 'reports'];

  const SECTION_LABELS = {
    overview: 'secOverview',
    assets: 'secAssets',
    members: 'secMembers',
    grants: 'secGrants',
    extensions: 'secExtensions',
    settings: 'secSettings',
    activity: 'secActivity',
    reports: 'secReports',
  };

  const SECTION_ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    assets: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    members: '<svg viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.6 19M16 6.5a3 3 0 0 1 0 5.8M17 14.6c2 .5 3.2 2 3.6 4.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    grants: '<svg viewBox="0 0 24 24" fill="none"><circle cx="8.5" cy="14.5" r="4.5" stroke="currentColor" stroke-width="1.6"/><path d="M11.7 11.3 20 3M16 7l2.5 2.5M18.5 4.5 21 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    extensions: '<svg viewBox="0 0 24 24" fill="none"><path d="M9 4h6v3a2 2 0 1 0 4 0V4h2v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H5v-6h3a2 2 0 1 0 0-4H5V4h4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4Z" stroke="currentColor" stroke-width="1.3"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 12h4l3 8 4-16 3 8h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none"><path d="M7 3h7l5 5v13H7z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 3v5h5M10 13h6M10 17h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  };

  async function renderDepartmentDetail(main, id, section, subSection = '', subId = '') {
    const row = state.departments.find((item) => item.id === id);
    if (!row) {
      main.innerHTML = `<div class="card empty"><p>${esc(t('deptNotFound'))}</p><a class="btn btn-sm" href="#/departments">${esc(t('backToDepartments'))}</a></div>`;
      return;
    }
    const active = DEPT_SECTIONS.includes(section) ? section : 'overview';
    main.innerHTML = `
      <nav class="crumb-line" aria-label="${esc(t('titleDepartments'))}">
        <a href="#/departments">${esc(t('navDepartments'))}</a>
        <span aria-hidden="true">/</span>
        <span>${esc(row.name)}</span>
      </nav>

      <header class="dept-hero">
        <span class="dept-logo" aria-hidden="true">${logoMarkup(row, 56)}</span>
        <div class="dept-hero-copy">
          <h1 class="dept-title">${esc(row.name)}</h1>
          <div class="dept-meta">
            <span class="schema mono">${esc(row.schemaName || t('noSchema'))}</span>
            ${statusPill(row)}
            ${row.isDefault ? `<span class="pill muted">${esc(t('deptDefault'))}</span>` : ''}
            <span class="dept-meta-text">${esc(t('deptLastActivity'))}: ${fmtDate(row.lastActivityAt)}</span>
          </div>
        </div>
        <div class="dept-actions">
          <button class="btn btn-sm" id="dept-refresh" type="button">${esc(t('refresh'))}</button>
          <a class="btn btn-sm btn-primary" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
        </div>
      </header>

      <nav class="section-nav" aria-label="${esc(t('deptSections'))}">
        ${DEPT_SECTIONS.map((key) => `<a href="#/departments/${row.id}${key === 'overview' ? '' : `/${key}`}" ${key === active ? 'aria-current="page"' : ''}>
          ${SECTION_ICONS[key]}<span>${esc(t(SECTION_LABELS[key]))}</span>
        </a>`).join('')}
      </nav>

      <div class="dept-content" id="dept-content"></div>`;

    $('#dept-refresh')?.addEventListener('click', () => void reloadDepartments());
    const content = $('#dept-content');
    if (active === 'assets' && /^\d+$/.test(subSection)) {
      return renderAssetAudit(content, row, Number(subSection), `#/departments/${row.id}/assets`);
    }
    if (active === 'assets') return renderDeptAssets(content, row);
    if (active === 'members') return renderDeptMembers(content, row);
    if (active === 'grants') return renderDeptGrants(content, row);
    if (active === 'extensions') {
      // A subscription form is its own page, not an inline expansion of the tab.
      if (subSection === 'telegram' && subId) {
        return renderTelegramForm(content, row, subId === 'new' ? null : Number(subId));
      }
      if (subSection === 'email' && subId) {
        return renderEmailForm(content, row, subId === 'new' ? null : Number(subId));
      }
      return renderDeptExtensions(content, row);
    }
    if (active === 'settings') return renderDeptSettings(content, row);
    if (active === 'activity') return renderDeptActivity(content, row);
    if (active === 'reports') return renderDeptReports(content, row);
    return renderDeptOverview(content, row);
  }

  function deptActivityBuckets(entries, start) {
    const days = [];
    for (let index = 0; index < 14; index += 1) {
      const date = new Date(start.getTime() + index * 86400000);
      days.push({
        key: date.toISOString().slice(0, 10),
        label: date.getUTCDate(),
        display: date.toLocaleDateString(state.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' }),
        count: 0,
      });
    }
    const indexByKey = new Map(days.map((day, index) => [day.key, index]));
    for (const entry of entries) {
      const when = entry.occurredAt || entry.createdAt;
      if (!when) continue;
      const key = new Date(when).toISOString().slice(0, 10);
      const index = indexByKey.get(key);
      if (index !== undefined) days[index].count += 1;
    }
    return days;
  }

  async function renderDeptOverview(content, row) {
    const total = Math.max(Number(row.findings ?? 0), 0);
    const open = Math.max(Number(row.openFindings ?? 0), 0);
    const critical = Math.max(Number(row.criticalOpen ?? 0), 0);
    const closed = Math.max(total - open, 0);
    const otherOpen = Math.max(open - critical, 0);
    const share = open ? Math.round((critical / open) * 100) : 0;

    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - 13);
    const from = start.toISOString();

    const [audit, users] = await Promise.all([
      api(`/audit?workspaceId=${row.id}&from=${encodeURIComponent(from)}&limit=500`).catch(() => ({ entries: [] })),
      api('/users').catch(() => []),
    ]);
    const entries = Array.isArray(audit?.entries) ? audit.entries : [];
    const days = deptActivityBuckets(entries, start);
    const eventCount = days.reduce((sum, day) => sum + day.count, 0);
    const max = Math.max(1, ...days.map((day) => day.count));
    const members = (Array.isArray(users) ? users : [])
      .map((user) => {
        const membership = (user.memberships || []).find((item) => item.workspaceId === row.id);
        return membership ? { user, membership } : null;
      })
      .filter(Boolean);
    const recent = entries.slice(0, 6);
    const criticalWidth = total ? Math.max(critical ? 2 : 0, Math.round((critical / total) * 100)) : 0;
    const otherWidth = total ? Math.max(otherOpen ? 1 : 0, Math.round((otherOpen / total) * 100)) : 0;
    const closedWidth = Math.max(100 - criticalWidth - otherWidth, 0);
    const provision = String(row.provisionStatus || '—');

    content.innerHTML = `
      <section class="dept-risk" aria-label="${esc(t('statCritical'))}">
        <div class="dept-risk-copy">
          <span class="dept-kicker">${esc(t('statCritical'))}</span>
          <strong class="dept-risk-figure">${num(critical)}</strong>
          <span class="dept-risk-share">${esc(t('deptRiskShare', { share: num(share), open: num(open) }))}</span>
        </div>
        <div class="dept-risk-chart">
          <svg class="dept-risk-bar" viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="${esc(t('deptRiskBarAria'))}">
            <rect x="0" y="0" width="100" height="10" class="risk-rest" />
            ${criticalWidth ? `<rect x="0" y="0" width="${criticalWidth}" height="10" class="risk-crit" />` : ''}
            ${otherWidth ? `<rect x="${criticalWidth}" y="0" width="${otherWidth}" height="10" class="risk-open" />` : ''}
            ${closedWidth ? `<rect x="${criticalWidth + otherWidth}" y="0" width="${closedWidth}" height="10" class="risk-closed" />` : ''}
          </svg>
          <div class="dept-risk-legend">
            <span><b>${num(critical)}</b> ${esc(t('statCritical'))}</span>
            <span><b>${num(otherOpen)}</b> ${esc(t('ovOtherOpen'))}</span>
            <span><b>${num(closed)}</b> ${esc(t('deptClosed'))}</span>
          </div>
        </div>
        <dl class="dept-risk-facts">
          <div><dt>${esc(t('deptAssets'))}</dt><dd>${num(row.assetCount)}</dd></div>
          <div><dt>${esc(t('deptMembers'))}</dt><dd>${num(row.userCount)}</dd></div>
          <div><dt>${esc(t('kpiOpen'))}</dt><dd>${num(open)}</dd></div>
        </dl>
      </section>

      <div class="dept-grid">
        <section class="ov-panel" aria-labelledby="dept-chart-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="dept-chart-title">${esc(t('deptChartTitle'))}</h2>
            <span class="reg-count">${esc(t('deptChartMeta', { n: num(eventCount) }))}</span>
          </div>
          <div class="dept-chart" dir="ltr">
            ${eventCount ? `<svg viewBox="0 0 224 72" role="img" aria-label="${esc(t('deptChartAria'))}">
              <line x1="0" y1="68" x2="224" y2="68" class="chart-axis-line" />
              ${days.map((day, index) => {
                const height = day.count ? Math.max(3, Math.round((day.count / max) * 58)) : 2;
                return `<rect x="${index * 16 + 3}" y="${68 - height}" width="10" height="${height}" rx="2" class="chart-bar"><title>${esc(day.key)} · ${num(day.count)}</title></rect>`;
              }).join('')}
            </svg>
            <div class="dept-chart-axis"><span>${days[0].display}</span><span>${days[4].display}</span><span>${days[8].display}</span><span>${days[13].display}</span></div>`
            : `<p class="ov-empty">${esc(t('deptChartEmpty'))}</p>`}
          </div>
        </section>

        <section class="ov-panel" aria-labelledby="dept-members-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="dept-members-title">${esc(t('deptMembers'))}</h2>
            <a class="ov-panel-link" href="#/departments/${row.id}/members">${esc(t('deptAllMembers'))}</a>
          </div>
          ${members.length ? `<ul class="dept-members">${members.slice(0, 5).map(({ user, membership }) => `<li>
            <span class="dept-member-avatar" aria-hidden="true">${esc((user.displayName || user.username || '?').slice(0, 1).toUpperCase())}</span>
            <span class="dept-member-copy"><b>${esc(user.displayName || user.username)}</b><span dir="ltr">@${esc(user.username)}</span></span>
            <span class="dept-member-role">${esc(membership.role || '')}</span>
            <span class="pill ${membership.isActive === false ? 'muted' : 'ok'}">${esc(membership.isActive === false ? t('statusSuspended') : t('statusActive'))}</span>
          </li>`).join('')}</ul>` : `<p class="ov-empty">${esc(t('deptNoMembers'))}</p>`}
        </section>

        <section class="ov-panel" aria-labelledby="dept-recent-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="dept-recent-title">${esc(t('recentActivity'))}</h2>
            <a class="ov-panel-link" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
          </div>
          ${recent.length ? `<ul class="ov-activity">${recent.map((entry) => {
            const severity = String(entry.severity || 'info');
            const when = entry.occurredAt || entry.createdAt;
            return `<li>
              <span class="ov-act-dot is-${esc(severity)}" aria-hidden="true"></span>
              <span class="ov-act-main">
                <span class="ov-act-summary">${esc(entry.summary || entry.action)}</span>
                <span class="ov-act-meta"><b>${esc(entry.actorUsername || t('ovUnknownActor'))}</b><span>${esc(ovSeverityLabel(severity))}</span></span>
              </span>
              <time class="ov-act-time" datetime="${esc(when || '')}">${esc(ovTime(when))}</time>
            </li>`;
          }).join('')}</ul>` : `<p class="ov-empty">${esc(t('noActivity'))}</p>`}
        </section>

        <section class="ov-panel" aria-labelledby="dept-ops-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="dept-ops-title">${esc(t('deptOperations'))}</h2>
          </div>
          <div class="card-pad">
            <dl class="kv">
              <div><dt>${esc(t('rvId'))}</dt><dd class="mono">#${row.id}</dd></div>
              <div><dt>${esc(t('rvSchema'))}</dt><dd class="mono">${esc(row.schemaName || '—')}</dd></div>
              <div><dt>${esc(t('rvProvision'))}</dt><dd><span class="pill ${provision === 'ready' ? 'ok' : provision === 'error' ? 'warn' : 'muted'}">${esc(provision)}</span></dd></div>
              <div><dt>${esc(t('rvCreated'))}</dt><dd>${fmtDate(row.createdAt)}</dd></div>
              <div><dt>${esc(t('deptLastActivity'))}</dt><dd>${fmtDate(row.lastActivityAt)}</dd></div>
            </dl>
          </div>
        </section>
      </div>`;
  }

  async function renderDeptAssets(content, row) {
    content.innerHTML = `<section class="card card-pad"><p class="muted">${esc(t('ovLoading'))}</p></section>`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/structure`);
    } catch (failure) {
      content.innerHTML = `<section class="card card-pad"><p class="muted">${esc(failure.message)}</p></section>`;
      return;
    }

    const COUNT_ICONS = {
      services: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3 3 8l9 5 9-5-9-5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m3 13 9 5 9-5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      tasks: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="m8.5 12 2.2 2.2 4.3-4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      assets: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M4 12h16M12 4c2.5 2.4 3.8 5.1 3.8 8S14.5 17.6 12 20c-2.5-2.4-3.8-5.1-3.8-8S9.5 6.4 12 4Z" stroke="currentColor" stroke-width="1.2"/></svg>',
    };
    const chips = (parts) => parts.map(([icon, value, label]) =>
      `<span class="count-chip" title="${esc(label)}"><span class="count-chip-icon" aria-hidden="true">${icon}</span><b>${num(value)}</b></span>`).join('');
    const countText = (services, tasks, assets) => `<span class="tree-counts" aria-label="${esc(t('kvServices'))} ${services}, ${esc(t('kvTasks'))} ${tasks}, ${esc(t('deptAssets'))} ${assets}">${chips([
      [COUNT_ICONS.services, services, t('kvServices')],
      [COUNT_ICONS.tasks, tasks, t('kvTasks')],
      [COUNT_ICONS.assets, assets, t('deptAssets')],
    ])}</span>`;
    const SEVERITIES = [
      ['critical', 'sevCritical'],
      ['high', 'sevHigh'],
      ['medium', 'sevMedium'],
      ['low', 'sevInfo'],
    ];
    const severityChips = (severity = {}) => `<span class="sev-group">${SEVERITIES.map(([key, labelKey]) =>
      `<span class="sev sev-${key}" title="${esc(t(labelKey))}"><span class="sev-dot" aria-hidden="true"></span>${num(severity[key] ?? 0)}</span>`).join('')}</span>`;
    const openCount = (severity = {}) => Number(severity.critical || 0) + Number(severity.high || 0) + Number(severity.medium || 0) + Number(severity.low || 0);
    const locationOf = (asset) => [asset.container, asset.service, asset.task].filter(Boolean).join(' · ') || t('unassigned');

    const collectAssets = (payload) => {
      const rows = [];
      const push = (asset, loc) => rows.push({
        id: asset.id,
        name: asset.name,
        host: asset.host || '',
        severity: asset.severity || { critical: 0, high: 0, medium: 0, low: 0 },
        container: loc.container || '',
        service: loc.service || '',
        task: loc.task || '',
      });
      for (const container of payload.containers || []) {
        for (const service of container.services || []) {
          for (const asset of service.assetList || []) push(asset, { container: container.name, service: service.name });
          for (const task of service.tasks || []) {
            for (const asset of task.assetList || []) push(asset, { container: container.name, service: service.name, task: task.name });
          }
        }
      }
      const unassigned = payload.unassigned || {};
      for (const service of unassigned.services || []) {
        for (const asset of service.assetList || []) push(asset, { service: service.name });
        for (const task of service.tasks || []) {
          for (const asset of task.assetList || []) push(asset, { service: service.name, task: task.name });
        }
      }
      for (const task of unassigned.tasks || []) {
        for (const asset of task.assetList || []) push(asset, { task: task.name });
      }
      for (const asset of unassigned.assets || []) push(asset, {});
      return rows;
    };

    const all = collectAssets(data);
    const matches = (asset) => {
      const query = assetPage.q.trim().toLowerCase();
      if (query) {
        const hay = [asset.name, asset.host, asset.container, asset.service, asset.task].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (assetPage.filter === 'critical') return Number(asset.severity.critical) > 0;
      if (assetPage.filter === 'open') return openCount(asset.severity) > 0;
      if (assetPage.filter === 'unassigned') return !asset.container && !asset.service && !asset.task;
      return true;
    };
    const sorted = (list) => {
      const copy = list.slice();
      if (assetPage.sort === 'name') {
        copy.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      } else {
        copy.sort((a, b) => Number(b.severity.critical) - Number(a.severity.critical)
          || Number(b.severity.high) - Number(a.severity.high)
          || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      }
      return copy;
    };

    const assetRows = (assets) => (assets && assets.length
      ? `<ul class="asset-list">${assets.map((asset) => `<li>
          <span class="asset-main">
            <span class="asset-name">${esc(asset.name)}</span>
            ${asset.host ? `<span class="asset-host mono">${esc(asset.host)}</span>` : ''}
          </span>
          ${severityChips(asset.severity)}
        </li>`).join('')}</ul>`
      : `<p class="tree-empty">${esc(t('noAssetsInNode'))}</p>`);

    const taskRows = (tasks) => (tasks.length
      ? `<ul class="tree-leaves">${tasks.map((task) => {
        const taskAssets = task.assetList || [];
        const summary = `<span class="tree-name">${esc(task.name)}</span>
          <span class="tree-counts">
            ${chips([[COUNT_ICONS.assets, task.assets ?? taskAssets.length, t('deptAssets')]])}
            ${severityChips(task.severity)}
          </span>`;
        if (!taskAssets.length) return `<li class="tree-leaf">${summary}</li>`;
        return `<li>
          <details class="tree-node tree-task">
            <summary><span class="tree-icon" aria-hidden="true">${COUNT_ICONS.assets}</span>${summary}</summary>
            <div class="tree-children">${assetRows(taskAssets)}</div>
          </details>
        </li>`;
      }).join('')}</ul>`
      : `<p class="tree-empty">${esc(t('noTasks'))}</p>`);

    const serviceNode = (service) => `<li>
      <details class="tree-node">
        <summary>
          <span class="tree-icon" aria-hidden="true">${SECTION_ICONS.assets}</span>
          <span class="tree-name">${esc(service.name)}</span>
          <span class="tree-counts" aria-label="${esc(t('kvTasks'))} ${service.taskCount ?? (service.tasks || []).length}, ${esc(t('deptAssets'))} ${service.assets ?? 0}">
            ${chips([
              [COUNT_ICONS.tasks, service.taskCount ?? (service.tasks || []).length, t('kvTasks')],
              [COUNT_ICONS.assets, service.assets ?? 0, t('deptAssets')],
            ])}
            ${severityChips(service.severity)}
          </span>
        </summary>
        <div class="tree-children">
          ${(service.assetList || []).length ? `<p class="tree-group-label">${esc(t('directAssets'))}</p>${assetRows(service.assetList)}` : ''}
          ${taskRows(service.tasks || [])}
        </div>
      </details>
    </li>`;

    const containerNode = (container) => `<li>
      <details class="tree-node" open>
        <summary>
          <span class="tree-icon" aria-hidden="true">${SECTION_ICONS.reports}</span>
          <span class="tree-name">${esc(container.name)}</span>
          <span class="tree-counts">
            ${countText(container.serviceCount ?? (container.services || []).length, container.taskCount ?? 0, container.assets ?? 0)}
            ${severityChips(container.severity)}
          </span>
        </summary>
        <div class="tree-children">
          ${(container.services || []).length ? `<ul class="tree">${container.services.map(serviceNode).join('')}</ul>` : `<p class="tree-empty">${esc(t('noServices'))}</p>`}
        </div>
      </details>
    </li>`;

    const looseServices = data.unassigned?.services || [];
    const looseTasks = data.unassigned?.tasks || [];
    const looseAssets = data.unassigned?.assets || [];
    const treeMarkup = (data.containers.length || looseServices.length || looseTasks.length || looseAssets.length)
      ? `<ul class="tree">
          ${data.containers.map(containerNode).join('')}
          ${looseServices.length || looseTasks.length || looseAssets.length ? `<li><details class="tree-node" open>
            <summary><span class="tree-icon" aria-hidden="true">${SECTION_ICONS.extensions}</span><span class="tree-name">${esc(t('unassigned'))}</span><span class="tree-counts"><b>${num(looseServices.length + looseTasks.length + looseAssets.length)}</b></span></summary>
            <div class="tree-children">
              ${looseAssets.length ? assetRows(looseAssets) : ''}
              ${looseServices.map((service) => `<ul class="tree">${serviceNode(service)}</ul>`).join('')}
              ${looseTasks.length ? taskRows(looseTasks) : ''}
            </div>
          </details></li>` : ''}
        </ul>`
      : `<p class="muted small">${esc(t('noStructure'))}</p>`;

    const filterChip = (value, label) => `<label class="chip"><input type="radio" name="asset-filter" value="${value}" ${assetPage.filter === value ? 'checked' : ''}><span>${esc(label)}</span></label>`;

    const shell = () => {
      const shown = sorted(all.filter(matches));
      const registerBody = !all.length
        ? `<p class="empty ast-empty">${esc(t('noAssetsYet'))}</p>`
        : !shown.length
          ? `<p class="empty ast-empty">${esc(t('assetNone'))}</p>`
          : `<div class="ast-board">
              <div class="ast-headrow" aria-hidden="true">
                <span>${esc(t('colName'))}</span>
                <span>${esc(t('colHost'))}</span>
                <span>${esc(t('colLocation'))}</span>
                <span>${esc(t('colOpen'))}</span>
              </div>
              <ul class="ast-list">
                ${shown.map((asset) => `<li class="ast-item${Number(asset.severity.critical) > 0 ? ' is-critical' : ''}">
                  <div class="ast-id">
                    <a class="ast-name" href="#/departments/${row.id}/assets/${asset.id}">${esc(asset.name)}</a>
                    <span class="ast-host-mobile mono">${asset.host ? esc(asset.host) : '—'}</span>
                  </div>
                  <span class="ast-host mono">${asset.host ? esc(asset.host) : '—'}</span>
                  <span class="ast-path">${esc(locationOf(asset))}</span>
                  ${severityChips(asset.severity)}
                </li>`).join('')}
              </ul>
            </div>`;

      return `
        <div class="ast">
          <header class="ast-hero">
            <div class="ast-hero-copy">
              <h2 class="section-title">${esc(t('secAssets'))}</h2>
              <p class="sub">${esc(t('assetsSub'))}</p>
            </div>
            <p class="ast-lead">
              <span class="ast-lead-n">${num(all.length)}</span>
              <span class="ast-lead-label">${esc(t('deptAssets'))}</span>
              <span class="ast-lead-meta">${esc(t('kvContainers'))} ${num(data.counts.containers)} · ${esc(t('kvServices'))} ${num(data.counts.services)} · ${esc(t('kvTasks'))} ${num(data.counts.tasks)}</span>
            </p>
          </header>
          ${data.provisioned ? '' : `<p class="note">${esc(t('notProvisioned'))}</p>`}
          <div class="ast-toolbar">
            <label class="field ast-search">
              <span class="visually-hidden">${esc(t('assetSearch'))}</span>
              <input class="input" id="asset-q" type="search" maxlength="120" placeholder="${esc(t('assetSearch'))}" value="${esc(assetPage.q)}" />
            </label>
            <div class="ast-tools">
              <fieldset class="chips" id="asset-filter">
                <legend class="visually-hidden">${esc(t('secAssets'))}</legend>
                ${filterChip('all', t('assetFilterAll'))}
                ${filterChip('critical', t('assetFilterCritical'))}
                ${filterChip('open', t('assetFilterOpen'))}
                ${filterChip('unassigned', t('assetFilterUnassigned'))}
              </fieldset>
              <div class="ast-toggles">
                <button class="btn btn-sm" type="button" id="asset-sort-name" aria-pressed="${assetPage.sort === 'name'}">${esc(t('assetSortName'))}</button>
                <button class="btn btn-sm" type="button" id="asset-sort-critical" aria-pressed="${assetPage.sort === 'critical'}">${esc(t('assetSortCritical'))}</button>
                <button class="btn btn-sm" type="button" id="asset-mode-register" aria-pressed="${assetPage.mode === 'register'}">${esc(t('assetViewRegister'))}</button>
                <button class="btn btn-sm" type="button" id="asset-mode-tree" aria-pressed="${assetPage.mode === 'tree'}">${esc(t('assetViewTree'))}</button>
              </div>
            </div>
          </div>
          <p class="ast-countline">${esc(t('assetsShowing', { shown: num(shown.length), total: num(all.length) }))}</p>
          <section class="ov-panel ast-panel">
            ${assetPage.mode === 'tree' ? `<div class="ov-panel-head">
              <h2 class="ov-panel-title">${esc(t('assetViewTree'))}</h2>
              <div class="topbar-actions">
                <button class="btn btn-ghost btn-sm" id="tree-expand" type="button">${esc(t('expandAll'))}</button>
                <button class="btn btn-ghost btn-sm" id="tree-collapse" type="button">${esc(t('collapseAll'))}</button>
              </div>
            </div>
            <div class="card-pad ast-tree">${treeMarkup}</div>` : registerBody}
          </section>
        </div>`;
    };

    const bind = () => {
      const search = content.querySelector('#asset-q');
      search?.addEventListener('input', () => {
        assetPage.q = search.value;
        paint();
        const next = content.querySelector('#asset-q');
        if (next) {
          next.focus();
          const end = next.value.length;
          next.setSelectionRange(end, end);
        }
      });
      content.querySelectorAll('input[name="asset-filter"]').forEach((input) => {
        input.addEventListener('change', () => {
          if (input.checked) {
            assetPage.filter = input.value;
            paint();
          }
        });
      });
      content.querySelector('#asset-sort-name')?.addEventListener('click', () => { assetPage.sort = 'name'; paint(); });
      content.querySelector('#asset-sort-critical')?.addEventListener('click', () => { assetPage.sort = 'critical'; paint(); });
      content.querySelector('#asset-mode-register')?.addEventListener('click', () => { assetPage.mode = 'register'; paint(); });
      content.querySelector('#asset-mode-tree')?.addEventListener('click', () => { assetPage.mode = 'tree'; paint(); });
      content.querySelector('#tree-expand')?.addEventListener('click', () => content.querySelectorAll('details').forEach((node) => { node.open = true; }));
      content.querySelector('#tree-collapse')?.addEventListener('click', () => content.querySelectorAll('details').forEach((node) => { node.open = false; }));
    };

    function paint() {
      content.innerHTML = shell();
      bind();
    }

    paint();
  }

  async function renderAssetAudit(content, row, assetId, backHref, options = {}) {
    const back = backHref || `#/departments/${row.id}/assets`;
    content.innerHTML = `<section class="card card-pad"><p class="muted">${esc(t('ovLoading'))}</p></section>`;
    let pack;
    try {
      pack = await api(`/workspaces/${row.id}/assets/${assetId}/audit`);
    } catch (failure) {
      content.innerHTML = `<section class="card card-pad"><p class="muted">${esc(failure.message || t('audAssetMissing'))}</p>
        <p><a class="btn btn-ghost btn-sm" href="${esc(back)}">${esc(t('audBackAssets'))}</a></p></section>`;
      return;
    }
    const subject = pack.subject || {};
    const items = [
      ...(pack.activity || []).map((item) => asAuditLogItem(item, 'domain')),
      ...(pack.entries || []).map((item) => asAuditLogItem(item, 'write')),
      ...(pack.reads || []).map((item) => asAuditLogItem(item, 'read')),
    ];
    const crumbs = options.fromHub
      ? [
        { href: '#/audit', label: t('audBackHub') },
        { href: `#/audit/${row.id}`, label: row.name },
        { href: `#/audit/${row.id}/assets`, label: t('audLedgerAssets') },
      ]
      : [{ href: back, label: t('audBackAssets') }];
    content.innerHTML = `
      ${auditHubHead(subject.name || t('secAssets'), subject.host || subject.url || '', crumbs)}
      <div class="aud-log"></div>`;
    mountAuditLog(content.querySelector('.aud-log'), items);
  }

  let memberFilter = 'all';

  function membershipStatus(membership) {
    if (!membership) return 'none';
    if (membership.expiresAt && new Date(membership.expiresAt).getTime() <= Date.now()) return 'expired';
    return membership.isActive === false ? 'suspended' : 'active';
  }

  async function renderDeptMembers(content, row) {
    const all = await api('/users/directory').catch(() => []);
    const rows = (Array.isArray(all) ? all : [])
      .map((user) => {
        const membership = (user.memberships || []).find((m) => m.workspaceId === row.id);
        return membership ? { user, membership, status: membershipStatus(membership) } : null;
      })
      .filter(Boolean);
    const counts = {
      total: rows.length,
      active: rows.filter((entry) => entry.status === 'active').length,
      suspended: rows.filter((entry) => entry.status === 'suspended').length,
      expired: rows.filter((entry) => entry.status === 'expired').length,
    };
    const visible = memberFilter === 'all' ? rows : rows.filter((entry) => entry.status === memberFilter);
    const filterOptions = [
      ['all', t('memberAll'), counts.total],
      ['active', t('statusActive'), counts.active],
      ['suspended', t('memberSuspended'), counts.suspended],
      ['expired', t('memberExpired'), counts.expired],
    ];

    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secMembers'))}</h2><p class="sub">${esc(t('membersSub'))}</p></div>
        <div class="topbar-actions">
          <span class="count-pill">${esc(t('countMembers', { n: num(counts.total) }))}</span>
          <button class="btn btn-primary" id="member-add" type="button">${esc(t('memberAdd'))}</button>
        </div>
      </header>

      <section class="ov-stats is-four" aria-label="${esc(t('secMembers'))}">
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('deptMembers'))}</span>
          <span class="ov-stat-value">${num(counts.total)}</span>
          <span class="ov-stat-note">${esc(t('ovActiveCount', { n: num(counts.active) }))} · ${esc(t('ovInactiveCount', { n: num(counts.suspended + counts.expired) }))}</span>
          ${cardWatermark('members')}
        </article>
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('statusActive'))}</span>
          <span class="ov-stat-value">${num(counts.active)}</span>
          ${cardWatermark('ok')}
        </article>
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('memberSuspended'))}</span>
          <span class="ov-stat-value">${num(counts.suspended)}</span>
          ${cardWatermark('paused')}
        </article>
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('memberExpired'))}</span>
          <span class="ov-stat-value">${num(counts.expired)}</span>
          ${cardWatermark('departments')}
        </article>
      </section>

      <section class="ov-panel" id="member-form-card" hidden>
        <div class="ov-panel-head"><h2 class="ov-panel-title">${esc(t('memberAdd'))}</h2></div>
        <div class="card-pad">
          <div class="form-grid">
            <label class="field"><span>${esc(t('wizUsername'))}</span><input id="member-username" maxlength="32" /></label>
            <label class="field"><span>${esc(t('wizPassword'))}</span><input id="member-password" type="password" maxlength="128" /></label>
            <label class="field"><span>${esc(t('rvManager'))}</span>
              <div class="chips" id="member-role">
                ${['analyst', 'viewer', 'auditor', 'manager'].map((role, index) => `<label class="chip"><input type="radio" name="member-role" value="${role}" ${index === 0 ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
              </div>
            </label>
          </div>
          <p class="form-error" id="member-error" hidden></p>
          <div class="dept-hero-actions">
            <button class="btn btn-primary" id="member-save" type="button">${esc(t('memberCreate'))}</button>
            <button class="btn btn-ghost" id="member-cancel" type="button">${esc(t('cancel'))}</button>
          </div>
        </div>
      </section>

      <section class="ov-panel" aria-labelledby="member-list-title">
        <div class="ov-panel-head">
          <h2 class="ov-panel-title" id="member-list-title">${esc(t('secMembers'))}</h2>
          <span class="reg-count">${esc(t('deptShowing', { shown: num(visible.length), total: num(counts.total) }))}</span>
        </div>
        <div class="member-filter" role="group" aria-label="${esc(t('memberFilterLabel'))}">
          ${filterOptions.map(([key, label, count]) => `<button type="button" data-member-filter="${key}" aria-pressed="${String(memberFilter === key)}">${esc(label)} <b>${num(count)}</b></button>`).join('')}
        </div>
        ${visible.length ? `<ul class="dept-members member-list">${visible.map(({ user, membership, status }) => {
          const initial = (user.displayName || user.username || '?').slice(0, 1).toUpperCase();
          return `<li>
            <span class="dept-member-avatar" aria-hidden="true">${esc(initial)}</span>
            <span class="dept-member-copy">
              <b><a class="dept-member-link" href="#/departments/${row.id}/members/${user.id}">${esc(user.displayName || user.username)}</a></b>
              <span dir="ltr">@${esc(user.username)}</span>
              ${user.isActive === false ? `<span class="member-account-off">${esc(t('memberAccountOff'))}</span>` : ''}
            </span>
            <span class="dept-member-role">${esc(t(`role_${membership.role}`))}</span>
            <span class="pill ${status === 'active' ? 'ok' : status === 'expired' ? 'muted' : 'warn'}">${esc(status === 'active' ? t('statusActive') : status === 'expired' ? t('memberExpired') : t('memberSuspended'))}</span>
            <span class="row-actions">
              <a class="btn btn-sm btn-ghost" href="#/departments/${row.id}/members/${user.id}">${esc(t('userManage'))}</a>
              ${status !== 'expired' && user.isActive !== false ? `<button class="btn btn-sm" data-member-toggle="${user.id}" data-member-active="${status === 'active'}" type="button">${esc(status === 'active' ? t('memberSuspend') : t('memberActivate'))}</button>` : ''}
            </span>
          </li>`;
        }).join('')}</ul>` : `<p class="ov-empty">${esc(counts.total ? t('memberNoMatch') : t('noMembers'))}</p>`}
      </section>`;

    content.querySelector('#member-add')?.addEventListener('click', () => { $('#member-form-card').hidden = false; $('#member-username').focus(); });
    content.querySelector('#member-cancel')?.addEventListener('click', () => { $('#member-form-card').hidden = true; });
    content.querySelector('#member-save')?.addEventListener('click', async () => {
      const username = $('#member-username').value.trim();
      const password = $('#member-password').value;
      const role = document.querySelector('input[name="member-role"]:checked')?.value;
      const error = $('#member-error');
      if (username.length < 3 || password.length < 8) {
        error.hidden = false;
        error.textContent = t('wizManagerError');
        return;
      }
      try {
        await api('/users', {
          method: 'POST',
          body: JSON.stringify({ username, password, role, workspaceId: row.id, scopeAll: true }),
        });
        toast(t('memberAdded', { name: username }));
        state.loaded = false;
        await loadDepartments(true);
        await renderDeptMembers(content, row);
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message;
      }
    });
    content.querySelectorAll('[data-member-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        memberFilter = button.dataset.memberFilter;
        void renderDeptMembers(content, row);
      });
    });
    content.querySelectorAll('[data-member-toggle]').forEach((button) => {
      button.addEventListener('click', async () => {
        const active = button.dataset.memberActive === 'true';
        button.disabled = true;
        try {
          await api(`/users/${button.dataset.memberToggle}/memberships/${row.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive: !active }),
          });
          toast(!active ? t('memberActivated') : t('memberSuspendedToast'));
          state.loaded = false;
          await loadDepartments(true);
          await renderDeptMembers(content, row);
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });
  }

  const MEMBER_SECTIONS = ['overview', 'activity', 'settings', 'reports'];

  async function renderMemberDetail(main, workspaceId, userId, section) {
    const department = state.departments.find((item) => item.id === workspaceId);
    const all = await api('/users/directory').catch(() => []);
    const user = (Array.isArray(all) ? all : []).find((item) => item.id === userId);
    const membership = (user?.memberships || []).find((item) => item.workspaceId === workspaceId);
    if (!department || !user || !membership) {
      main.innerHTML = `<div class="card empty"><p>${esc(t('memberNotFound'))}</p><a class="btn btn-ghost btn-sm" href="#/departments/${workspaceId}/members">${esc(t('secMembers'))}</a></div>`;
      return;
    }
    const active = MEMBER_SECTIONS.includes(section) ? section : 'overview';
    const tabs = { overview: 'secOverview', activity: 'secActivity', settings: 'secSettings', reports: 'secReports' };
    const initial = (user.username || '?').slice(0, 1).toUpperCase();

    main.innerHTML = `
      <p class="crumb-line"><a href="#/departments/${workspaceId}/members">← ${esc(t('secMembers'))}</a></p>
      <section class="card card-pad">
        <div class="member-head">
          <span class="avatar">${esc(initial)}</span>
          <div class="member-head-meta">
            <h1>${esc(user.username)}</h1>
            <div class="dept-sub">
              <span class="pill muted">${esc(t(`role_${membership.role}`))}</span>
              ${user.isActive ? `<span class="pill ok">${esc(t('statusActive'))}</span>` : `<span class="pill warn">${esc(t('memberSuspended'))}</span>`}
              <span class="dept-meta mono">${esc(department.name)}</span>
            </div>
          </div>
        </div>
        <nav class="dept-tabs" aria-label="${esc(t('memberSections'))}">
          ${MEMBER_SECTIONS.map((key) => `<a class="dept-tab ${key === active ? 'is-active' : ''}" href="#/departments/${workspaceId}/members/${userId}${key === 'overview' ? '' : `/${key}`}" ${key === active ? 'aria-current="page"' : ''}>${esc(t(tabs[key]))}</a>`).join('')}
        </nav>
      </section>
      <div id="member-content" class="dept-content"></div>`;

    const content = $('#member-content');
    if (active === 'activity') return renderMemberActivity(content, workspaceId, user, membership, department.name);
    if (active === 'settings') return renderMemberSettings(content, workspaceId, user, membership);
    if (active === 'reports') return renderMemberReports(content, workspaceId, user, membership);
    return renderMemberOverview(content, workspaceId, user, membership);
  }

  async function memberDossier(workspaceId, userId, limit = 100, period = {}) {
    const params = new URLSearchParams({
      workspaceId: String(workspaceId),
      limit: String(limit),
    });
    if (period.from) params.set('from', period.from);
    if (period.to) params.set('to', period.to);
    return api(`/audit/users/${userId}?${params}`).catch(() => ({
      subject: { kind: 'user', id: userId },
      period: { from: period.from || null, to: period.to || null },
      counts: { actions: 0, failures: 0, reads: 0, lastAt: null },
      entries: [],
      reads: [],
      nextBefore: null,
      nextReadBefore: null,
    }));
  }

  function toLocalInputValue(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function fromLocalInputValue(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }

  function periodPresetRange(key) {
    const now = new Date();
    if (key === 'all') return { from: null, to: null };
    if (key === 'today') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return { from: start.toISOString(), to: now.toISOString() };
    }
    const hours = key === '24h' ? 24 : key === '7d' ? 24 * 7 : 24 * 30;
    return { from: new Date(now.getTime() - hours * 3600 * 1000).toISOString(), to: now.toISOString() };
  }

  function auditEventDetailHtml(entry) {
    if (!entry) {
      return `<div class="aud-case-empty-inspect"><p>${esc(t('audCaseEmptyInspect'))}</p></div>`;
    }
    const when = entry.occurredAt;
    const target = [entry.targetType, entry.targetLabel].filter(Boolean).join(' · ');
    const payload = auditJsonBlock(entry.requestPayload);
    const headers = auditJsonBlock(entry.requestHeaders);
    const query = auditJsonBlock(entry.query);
    const response = auditJsonBlock(entry.responsePayload);
    const files = auditJsonBlock(entry.uploadFiles);
    const changes = auditChangeList(entry.changes);
    const status = entry.httpStatus == null ? '' : `${entry.httpStatus}${entry.durationMs == null ? '' : ` · ${entry.durationMs}ms`}`;
    const route = [entry.httpMethod, entry.requestPath].filter(Boolean).join(' ');
    const ip = entry.ipAddress ? String(entry.ipAddress) : '';
    return `
      <header class="aud-inspect-head">
        <p class="aud-inspect-kicker">${esc(t('audCaseInspector'))}</p>
        <h3>${esc(entry.summary || entry.action)}</h3>
        <div class="aud-inspect-meta">
          <time datetime="${esc(when || '')}" dir="ltr">${esc(fmtDate(when))}</time>
          ${auditOutcomePill(entry.outcome)}
        </div>
        <p class="aud-inspect-ip">
          <span>${esc(t('audIp'))}</span>
          <b class="mono" dir="ltr">${esc(ip || '—')}</b>
        </p>
      </header>
      <dl class="kv aud-kv aud-inspect-kv">
        ${auditKv(t('colEntry'), `<span class="mono" dir="ltr">${esc(entry.action)}</span>`)}
        ${route ? auditKv(t('audMethod'), `<span class="mono" dir="ltr">${esc(route)}</span>`) : ''}
        ${entry.endpoint ? auditKv(t('audEndpoint'), `<span class="mono" dir="ltr">${esc(entry.endpoint)}</span>`) : ''}
        ${auditKv(t('audIp'), `<span class="mono" dir="ltr">${esc(ip || '—')}</span>`)}
        ${status ? auditKv(t('audStatus'), `<span class="mono" dir="ltr">${esc(status)}</span>`) : ''}
        ${entry.referer ? auditKv(t('audReferer'), `<span class="mono" dir="ltr">${esc(entry.referer)}</span>`) : ''}
        ${entry.origin ? auditKv(t('audOrigin'), `<span class="mono" dir="ltr">${esc(entry.origin)}</span>`) : ''}
        ${entry.host ? auditKv(t('audHost'), `<span class="mono" dir="ltr">${esc(entry.host)}</span>`) : ''}
        ${target ? auditKv(t('audTarget'), esc(target)) : ''}
        ${entry.reason ? auditKv(t('colReason'), esc(entry.reason)) : ''}
        ${entry.actorUsername ? auditKv(t('colActor'), esc(entry.actorUsername)) : ''}
        ${entry.userAgent ? auditKv(t('audAgent'), `<span class="small" dir="ltr">${esc(entry.userAgent)}</span>`) : ''}
        ${entry.requestId ? auditKv(t('audRequest'), `<span class="mono" dir="ltr">${esc(entry.requestId)}</span>`) : ''}
        ${entry.sessionId ? auditKv(t('audSession'), `<span class="mono" dir="ltr">${esc(entry.sessionId)}</span>`) : ''}
        ${query ? auditKv(t('audQuery'), query) : ''}
        ${headers ? auditKv(t('audHeaders'), headers) : ''}
        ${payload ? auditKv(t('audPayload'), payload) : ''}
        ${files ? auditKv(t('audFiles'), files) : ''}
        ${response ? auditKv(t('audResponse'), response) : ''}
        ${changes ? auditKv(t('audChanges'), changes) : ''}
      </dl>`;
  }

  function auditAiResultHtml(result) {
    if (!result) return `<p class="muted small">${esc(t('audAiEmpty'))}</p>`;
    const list = (title, items) => {
      if (!Array.isArray(items) || !items.length) return '';
      return `<div class="aud-ai-block"><h4>${esc(title)}</h4><ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></div>`;
    };
    return `
      <p class="aud-ai-summary">${esc(result.summary || '')}</p>
      ${list(t('audAiPatterns'), result.patterns)}
      ${list(t('audAiAnomalies'), result.anomalies)}
      ${list(t('audAiRisk'), result.riskNotes)}
      <p class="muted small" dir="ltr">${esc(result.model || '')} · ${esc(fmtDate(result.generatedAt))}</p>`;
  }

  async function mountUserAuditDesk(root, {
    workspaceId,
    user,
    membership = null,
    departmentName = '',
    backHref = '',
    bleed = false,
  }) {
    if (!root) return;
    const desk = {
      period: periodPresetRange('7d'),
      preset: '7d',
      items: [],
      counts: { actions: 0, failures: 0, reads: 0, lastAt: null },
      selectedId: null,
      ai: null,
      loading: false,
      analysing: false,
    };
    const initial = (user.displayName || user.username || '?').trim().slice(0, 1).toUpperCase();
    const roleLabel = membership ? t(`role_${membership.role}`) : '';
    const statusLabel = user.isActive ? t('statusActive') : t('memberSuspended');

    const shell = () => {
      root.innerHTML = `
        <div class="aud-case${bleed ? ' is-bleed' : ' is-embedded'}" data-aud-desk>
          <aside class="aud-case-rail" aria-label="${esc(t('audProfileMeta'))}">
            ${backHref ? `<a class="aud-stage-back" href="${esc(backHref)}">${esc(t('audCaseBack'))}</a>` : ''}
            <div class="aud-case-subject">
              <span class="aud-case-mark" aria-hidden="true">${esc(initial)}</span>
              <h1>${esc(user.displayName || user.username)}</h1>
              <p class="aud-case-handle mono" dir="ltr">@${esc(user.username || '')} · #${user.id}</p>
            </div>
            <dl class="aud-case-meta">
              ${roleLabel ? `<div><dt>${esc(t('memberRole'))}</dt><dd>${esc(roleLabel)}</dd></div>` : ''}
              <div><dt>${esc(t('memberStatus'))}</dt><dd data-tone="${user.isActive ? 'ok' : 'warn'}">${esc(statusLabel)}</dd></div>
              ${departmentName ? `<div><dt>${esc(t('audProfileMeta'))}</dt><dd>${esc(departmentName)}</dd></div>` : ''}
              <div><dt>${esc(t('memberMfa'))}</dt><dd>${user.mfaEnabled ? esc(t('configured')) : esc(t('notConfigured'))}</dd></div>
            </dl>
            <section class="aud-case-stats" aria-label="${esc(t('audCaseStats'))}" data-aud-counts></section>
            <section class="aud-case-ai" data-aud-ai>
              <div class="aud-case-ai-head">
                <h2>DeepSeek</h2>
                <button type="button" class="btn btn-sm btn-primary" data-aud-analyse>${esc(t('audAnalyseBehaviour'))}</button>
              </div>
              <div data-aud-ai-body>${auditAiResultHtml(null)}</div>
            </section>
          </aside>
          <section class="aud-case-panel">
            <header class="aud-case-head">
              <div class="aud-case-title">
                <h2>${esc(t('audDeskTitle'))}</h2>
                <p>${esc(t('audDeskSub'))}</p>
              </div>
              <div class="aud-case-period" role="group" aria-label="${esc(t('audPeriod'))}">
                <div class="aud-case-presets" data-aud-presets>
                  <button type="button" data-preset="today">${esc(t('audPeriodToday'))}</button>
                  <button type="button" data-preset="24h">${esc(t('audPeriod24h'))}</button>
                  <button type="button" data-preset="7d">${esc(t('audPeriod7d'))}</button>
                  <button type="button" data-preset="30d">${esc(t('audPeriod30d'))}</button>
                  <button type="button" data-preset="all">${esc(t('audPeriodAll'))}</button>
                </div>
                <div class="aud-case-range">
                  <label class="field"><span>${esc(t('audPeriodFrom'))}</span><input class="input" type="datetime-local" data-aud-from /></label>
                  <label class="field"><span>${esc(t('audPeriodTo'))}</span><input class="input" type="datetime-local" data-aud-to /></label>
                  <button type="button" class="btn btn-primary" data-aud-apply>${esc(t('audPeriodApply'))}</button>
                </div>
              </div>
            </header>
            <div class="aud-case-stage">
              <div class="aud-case-timeline" data-aud-list></div>
              <aside class="aud-case-inspect" data-aud-drawer>
                <div class="aud-case-inspect-bar">
                  <button type="button" class="btn btn-ghost btn-sm" data-aud-close-drawer>${esc(t('audCloseDetail'))}</button>
                </div>
                <div data-aud-drawer-body>${auditEventDetailHtml(null)}</div>
              </aside>
            </div>
          </section>
        </div>`;
    };

    const syncPeriodInputs = () => {
      const fromInput = root.querySelector('[data-aud-from]');
      const toInput = root.querySelector('[data-aud-to]');
      if (fromInput) fromInput.value = desk.period.from ? toLocalInputValue(new Date(desk.period.from)) : '';
      if (toInput) toInput.value = desk.period.to ? toLocalInputValue(new Date(desk.period.to)) : '';
      root.querySelectorAll('[data-preset]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-preset') === desk.preset));
      });
    };

    const paintCounts = () => {
      const el = root.querySelector('[data-aud-counts]');
      if (!el) return;
      const last = desk.counts.lastAt
        ? `<p class="aud-case-last"><span>${esc(t('audEventsTab'))}</span><time datetime="${esc(desk.counts.lastAt)}" dir="ltr">${esc(fmtDate(desk.counts.lastAt))}</time></p>`
        : '';
      el.innerHTML = `
        <div><b dir="ltr">${num(desk.counts.actions)}</b><span>${esc(t('audKindWrites'))}</span></div>
        <div><b dir="ltr">${num(desk.counts.reads)}</b><span>${esc(t('audKindReads'))}</span></div>
        <div><b dir="ltr">${num(desk.counts.failures || 0)}</b><span>${esc(t('audFailures'))}</span></div>
        ${last}`;
    };

    const paintList = () => {
      const list = root.querySelector('[data-aud-list]');
      if (!list) return;
      if (desk.loading) {
        list.innerHTML = `<p class="muted">${esc(t('ovLoading'))}</p>`;
        return;
      }
      if (!desk.items.length) {
        list.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('noEntries'))}</p></div>`;
        return;
      }
      const groups = [];
      const rows = desk.items.slice().sort((a, b) =>
        String(b.occurredAt).localeCompare(String(a.occurredAt)) || (b.id || 0) - (a.id || 0));
      for (const row of rows) {
        const key = dayKey(row.occurredAt);
        const last = groups[groups.length - 1];
        if (!last || last.key !== key) groups.push({ key, label: fmtDay(row.occurredAt), rows: [row] });
        else last.rows.push(row);
      }
      list.innerHTML = groups.map((group) => `
        <section class="aud-case-day">
          <h3 class="aud-case-day-label">${esc(group.label)} <span dir="ltr">${num(group.rows.length)}</span></h3>
          <div class="aud-case-day-rows">${group.rows.map((entry, index) => {
            const when = entry.occurredAt;
            const route = [entry.httpMethod, entry.requestPath].filter(Boolean).join(' ');
            const selected = desk.selectedId === entry.id;
            return `
              <button type="button" class="aud-case-row${selected ? ' is-selected' : ''}" data-aud-event="${entry.id}" aria-pressed="${selected}" style="--aud-i:${index}">
                <time class="aud-case-time mono" datetime="${esc(when || '')}" dir="ltr">${esc(fmtTime(when))}</time>
                <span class="aud-case-lead">
                  <b>${esc(entry.summary || entry.action)}</b>
                  ${route ? `<small class="mono" dir="ltr">${esc(route)}</small>` : ''}
                  ${entry.ipAddress ? `<small class="aud-case-ip mono" dir="ltr">${esc(t('audIp'))} ${esc(entry.ipAddress)}</small>` : ''}
                </span>
                <span class="aud-case-outcome">${auditOutcomePill(entry.outcome)}</span>
              </button>`;
          }).join('')}</div>
        </section>`).join('');
      list.querySelectorAll('[data-aud-event]').forEach((button) => {
        button.addEventListener('click', () => {
          desk.selectedId = Number(button.getAttribute('data-aud-event'));
          paintList();
          paintDrawer();
        });
      });
    };

    const paintDrawer = () => {
      const drawer = root.querySelector('[data-aud-drawer]');
      const body = root.querySelector('[data-aud-drawer-body]');
      if (!drawer || !body) return;
      const entry = desk.items.find((item) => item.id === desk.selectedId) || null;
      drawer.classList.toggle('is-open', Boolean(entry));
      body.innerHTML = auditEventDetailHtml(entry);
    };

    const paintAi = () => {
      const body = root.querySelector('[data-aud-ai-body]');
      const button = root.querySelector('[data-aud-analyse]');
      if (body) body.innerHTML = auditAiResultHtml(desk.ai);
      if (button) {
        button.disabled = desk.analysing || desk.loading;
        button.textContent = desk.analysing ? t('audAnalysing') : t('audAnalyseBehaviour');
      }
    };

    const load = async () => {
      desk.loading = true;
      desk.selectedId = null;
      paintList();
      paintDrawer();
      paintAi();
      try {
        const pack = await memberDossier(workspaceId, user.id, 200, desk.period);
        desk.counts = pack.counts || { actions: 0, failures: 0, reads: 0, lastAt: null };
        desk.items = [
          ...(pack.entries || []).map((item) => asAuditLogItem(item, 'write')),
          ...(pack.reads || []).map((item) => asAuditLogItem(item, 'read')),
        ];
      } catch (failure) {
        desk.items = [];
        toast(failure.message, 'error');
      } finally {
        desk.loading = false;
        paintCounts();
        paintList();
        paintDrawer();
        paintAi();
      }
    };

    const applyCustomPeriod = () => {
      desk.period = {
        from: fromLocalInputValue(root.querySelector('[data-aud-from]')?.value),
        to: fromLocalInputValue(root.querySelector('[data-aud-to]')?.value),
      };
      desk.preset = 'custom';
      syncPeriodInputs();
      void load();
    };

    shell();
    syncPeriodInputs();
    paintCounts();
    paintList();
    paintDrawer();
    paintAi();

    root.querySelectorAll('[data-preset]').forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.getAttribute('data-preset');
        desk.preset = key;
        desk.period = periodPresetRange(key);
        syncPeriodInputs();
        void load();
      });
    });
    root.querySelector('[data-aud-apply]')?.addEventListener('click', applyCustomPeriod);
    root.querySelector('[data-aud-close-drawer]')?.addEventListener('click', () => {
      desk.selectedId = null;
      paintList();
      paintDrawer();
    });
    root.querySelector('[data-aud-analyse]')?.addEventListener('click', async () => {
      desk.analysing = true;
      paintAi();
      try {
        const result = await api(`/ai/audit/users/${user.id}/behaviour`, {
          method: 'POST',
          body: JSON.stringify({
            workspaceId,
            from: desk.period.from,
            to: desk.period.to,
            lang: state.lang,
          }),
        });
        desk.ai = result;
      } catch (failure) {
        desk.ai = null;
        const message = /not configured|503|Service Unavailable/i.test(String(failure.message || failure))
          ? t('audAiUnavailable')
          : failure.message;
        toast(message, 'error');
      } finally {
        desk.analysing = false;
        paintAi();
      }
    });

    document.addEventListener('keydown', function onEsc(event) {
      if (event.key !== 'Escape') return;
      if (!root.isConnected) {
        document.removeEventListener('keydown', onEsc);
        return;
      }
      if (desk.selectedId == null) return;
      desk.selectedId = null;
      paintList();
      paintDrawer();
    });

    await load();
  }

  function auditOutcomePill(outcome) {
    if (outcome === 'info') return `<span class="pill muted">info</span>`;
    if (outcome === 'warning') return `<span class="pill warn">warning</span>`;
    const key = outcome === 'success' ? 'outcomeSuccess' : outcome === 'denied' ? 'outcomeDenied' : 'outcomeFailure';
    const tone = outcome === 'success' ? 'ok' : 'warn';
    return `<span class="pill ${tone}">${esc(t(key))}</span>`;
  }

  function auditChangeList(changes) {
    if (!Array.isArray(changes) || !changes.length) return '';
    return `<ul class="aud-changes">${changes.map((change) => {
      const field = change.field ?? change.path ?? 'field';
      if (change.redacted) return `<li><span class="mono" dir="ltr">${esc(field)}</span></li>`;
      return `<li><span class="mono" dir="ltr">${esc(field)}</span>: ${esc(change.before ?? '—')} → ${esc(change.after ?? '—')}</li>`;
    }).join('')}</ul>`;
  }

  function auditJsonBlock(value) {
    if (value == null) return '';
    if (typeof value === 'object' && !Array.isArray(value) && !Object.keys(value).length) return '';
    if (Array.isArray(value) && !value.length) return '';
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    return `<pre class="aud-json" dir="ltr">${esc(text)}</pre>`;
  }

  function asAuditLogItem(entry, kind) {
    const status = entry.httpStatus ?? entry.status;
    const failed = status != null && Number(status) >= 400;
    return {
      id: entry.id,
      kind,
      occurredAt: entry.occurredAt || entry.createdAt || '',
      action: entry.action || entry.eventName || entry.eventKey || '',
      summary: entry.summary || '',
      outcome: entry.outcome || (failed ? 'failure' : 'success'),
      httpMethod: String(entry.httpMethod || entry.method || '').toUpperCase(),
      requestPath: entry.requestPath || entry.path || '',
      endpoint: entry.endpoint || '',
      referer: entry.referer || '',
      origin: entry.origin || '',
      host: entry.host || '',
      targetType: entry.targetType || entry.category || '',
      targetLabel: entry.targetLabel || entry.targetId || '',
      reason: entry.reason || '',
      ipAddress: entry.ipAddress || '',
      httpStatus: status,
      durationMs: entry.durationMs,
      userAgent: entry.userAgent || '',
      requestId: entry.requestId || '',
      sessionId: entry.sessionId || '',
      query: entry.query,
      requestHeaders: entry.requestHeaders,
      requestPayload: entry.requestPayload,
      uploadFiles: entry.uploadFiles,
      responsePayload: entry.responsePayload,
      changes: entry.changes,
      actorUsername: entry.actorUsername || '',
    };
  }

  function auditMethodClass(method) {
    if (method === 'DELETE') return 'is-danger';
    if (method === 'POST' || method === 'PUT' || method === 'PATCH') return 'is-write';
    return 'is-read';
  }

  function auditKv(label, inner) {
    if (!inner) return '';
    return `<div><dt>${esc(label)}</dt><dd>${inner}</dd></div>`;
  }

  function mountAuditLog(root, items) {
    if (!root) return;
    const kinds = [...new Set(items.map((item) => item.kind))];
    const view = {
      q: '',
      kind: kinds.includes('domain') ? 'domain' : kinds.includes('write') ? 'write' : kinds[0] || 'all',
      problems: false,
      sort: 'newest',
    };
    const countOf = (kind) => items.filter((item) => item.kind === kind).length;
    const chip = (group, value, label, count) => `<button type="button" data-aud-${group}="${value}" aria-pressed="false">${esc(label)}${count == null ? '' : ` <b>${num(count)}</b>`}</button>`;
    const kindChips = [
      kinds.includes('domain') ? chip('kind', 'domain', t('audKindDomain'), countOf('domain')) : '',
      kinds.includes('write') ? chip('kind', 'write', t('audKindWrites'), countOf('write')) : '',
      kinds.includes('read') ? chip('kind', 'read', t('audKindReads'), countOf('read')) : '',
    ].filter(Boolean).join('');
    root.innerHTML = `
      <div class="aud-toolbar">
        <label class="field ast-search">
          <span class="visually-hidden">${esc(t('audLogSearch'))}</span>
          <input class="input" data-aud-q type="search" maxlength="160" placeholder="${esc(t('audLogSearch'))}" />
        </label>
        <div class="aud-tools">
          ${kindChips ? `<div class="aud-chips" role="group" aria-label="${esc(t('audFilterKind'))}">${kindChips}</div>` : ''}
          <div class="aud-chips" role="group" aria-label="${esc(t('audFilterOutcome'))}">
            <button type="button" data-aud-problems aria-pressed="false">${esc(t('audProblems'))}</button>
          </div>
          <div class="aud-chips" role="group" aria-label="${esc(t('audFilterSort'))}">
            <button type="button" data-aud-sort="oldest" aria-pressed="false">${esc(t('audSortOldest'))}</button>
          </div>
        </div>
      </div>
      <div class="aud-log-body" data-aud-body></div>`;

    const paint = () => {
      root.querySelectorAll('[data-aud-kind]').forEach((button) => {
        button.setAttribute('aria-pressed', String(view.kind === button.getAttribute('data-aud-kind')));
      });
      const problemsBtn = root.querySelector('[data-aud-problems]');
      if (problemsBtn) problemsBtn.setAttribute('aria-pressed', String(view.problems));
      const oldestBtn = root.querySelector('[data-aud-sort]');
      if (oldestBtn) oldestBtn.setAttribute('aria-pressed', String(view.sort === 'oldest'));
      const query = view.q.trim().toLowerCase();
      let rows = items.filter((item) => {
        if (view.kind !== 'all' && item.kind !== view.kind) return false;
        if (view.problems && item.outcome === 'success') return false;
        if (!query) return true;
        return `${item.action} ${item.summary} ${item.httpMethod} ${item.requestPath} ${item.actorUsername} ${item.targetType}`.toLowerCase().includes(query);
      });
      rows = rows.slice().sort((a, b) => {
        if (view.sort === 'oldest') return String(a.occurredAt).localeCompare(String(b.occurredAt)) || (a.id || 0) - (b.id || 0);
        return String(b.occurredAt).localeCompare(String(a.occurredAt)) || (b.id || 0) - (a.id || 0);
      });
      const body = root.querySelector('[data-aud-body]');
      if (!body) return;
      if (!rows.length) {
        body.innerHTML = `<p class="ov-empty">${esc(items.length ? t('audNoMatch') : t('noEntries'))}</p>`;
        return;
      }
      const groups = [];
      for (const row of rows) {
        const key = dayKey(row.occurredAt);
        const last = groups[groups.length - 1];
        if (!last || last.key !== key) groups.push({ key, label: fmtDay(row.occurredAt), rows: [row] });
        else last.rows.push(row);
      }
      body.innerHTML = groups.map((group) => `
        <section class="aud-day">
          <h3 class="aud-day-label">${esc(group.label)} <span>${num(group.rows.length)}</span></h3>
          <ul class="aud-list">${group.rows.map(auditLogRow).join('')}</ul>
        </section>`).join('');
    };

    root.querySelector('[data-aud-q]')?.addEventListener('input', (event) => {
      view.q = event.target.value || '';
      paint();
    });
    root.querySelectorAll('[data-aud-kind]').forEach((button) => {
      button.addEventListener('click', () => {
        view.kind = button.getAttribute('data-aud-kind');
        paint();
      });
    });
    root.querySelector('[data-aud-problems]')?.addEventListener('click', () => {
      view.problems = !view.problems;
      paint();
    });
    root.querySelector('[data-aud-sort]')?.addEventListener('click', () => {
      view.sort = view.sort === 'oldest' ? 'newest' : 'oldest';
      paint();
    });
    paint();
  }

  function auditLogRow(entry) {
    const when = entry.occurredAt;
    const target = [entry.targetType, entry.targetLabel].filter(Boolean).join(' · ');
    const payload = auditJsonBlock(entry.requestPayload);
    const headers = auditJsonBlock(entry.requestHeaders);
    const query = auditJsonBlock(entry.query);
    const response = auditJsonBlock(entry.responsePayload);
    const files = auditJsonBlock(entry.uploadFiles);
    const changes = auditChangeList(entry.changes);
    const status = entry.httpStatus == null ? '' : `${entry.httpStatus}${entry.durationMs == null ? '' : ` · ${entry.durationMs}ms`}`;
    const route = [entry.httpMethod, entry.requestPath].filter(Boolean).join(' ');
    return `<li class="aud-item">
      <details>
        <summary>
          <time class="aud-time" datetime="${esc(when || '')}" dir="ltr">${esc(fmtTime(when))}</time>
          <span class="aud-lead">${esc(entry.summary || entry.action)}</span>
          ${auditOutcomePill(entry.outcome)}
        </summary>
        <dl class="kv aud-kv">
          ${auditKv(t('colEntry'), `<span class="mono" dir="ltr">${esc(entry.action)}</span>`)}
          ${route ? auditKv(t('audMethod'), `<span class="mono" dir="ltr">${esc(route)}</span>`) : ''}
          ${entry.endpoint ? auditKv(t('audEndpoint'), `<span class="mono" dir="ltr">${esc(entry.endpoint)}</span>`) : ''}
          ${entry.referer ? auditKv(t('audReferer'), `<span class="mono" dir="ltr">${esc(entry.referer)}</span>`) : ''}
          ${entry.origin ? auditKv(t('audOrigin'), `<span class="mono" dir="ltr">${esc(entry.origin)}</span>`) : ''}
          ${entry.host ? auditKv(t('audHost'), `<span class="mono" dir="ltr">${esc(entry.host)}</span>`) : ''}
          ${target ? auditKv(t('audTarget'), esc(target)) : ''}
          ${entry.reason ? auditKv(t('colReason'), esc(entry.reason)) : ''}
          ${entry.actorUsername ? auditKv(t('colActor'), esc(entry.actorUsername)) : ''}
          ${entry.ipAddress ? auditKv(t('audIp'), `<span class="mono" dir="ltr">${esc(entry.ipAddress)}</span>`) : ''}
          ${status ? auditKv(t('audStatus'), `<span class="mono" dir="ltr">${esc(status)}</span>`) : ''}
          ${entry.userAgent ? auditKv(t('audAgent'), `<span class="small" dir="ltr">${esc(entry.userAgent)}</span>`) : ''}
          ${entry.requestId ? auditKv(t('audRequest'), `<span class="mono" dir="ltr">${esc(entry.requestId)}</span>`) : ''}
          ${entry.sessionId ? auditKv(t('audSession'), `<span class="mono" dir="ltr">${esc(entry.sessionId)}</span>`) : ''}
          ${query ? auditKv(t('audQuery'), query) : ''}
          ${headers ? auditKv(t('audHeaders'), headers) : ''}
          ${payload ? auditKv(t('audPayload'), payload) : ''}
          ${files ? auditKv(t('audFiles'), files) : ''}
          ${response ? auditKv(t('audResponse'), response) : ''}
          ${changes ? auditKv(t('audChanges'), changes) : ''}
        </dl>
      </details>
    </li>`;
  }

  async function renderMemberOverview(content, workspaceId, user, membership) {
    const pack = await memberDossier(workspaceId, user.id, 6);
    const entries = pack.entries || [];
    content.innerHTML = `
      <div class="detail-grid">
        <section class="card card-pad">
          <h2 class="card-title">${esc(t('memberIdentity'))}</h2>
          <dl class="kv">
            <div><dt>${esc(t('memberId'))}</dt><dd class="mono">#${user.id}</dd></div>
            <div><dt>${esc(t('wizUsername'))}</dt><dd>${esc(user.username)}</dd></div>
            <div><dt>${esc(t('memberRole'))}</dt><dd>${esc(t(`role_${membership.role}`))}</dd></div>
            <div><dt>${esc(t('memberMfa'))}</dt><dd>${user.mfaEnabled ? esc(t('configured')) : esc(t('notConfigured'))}</dd></div>
            <div><dt>${esc(t('memberPermissions'))}</dt><dd>${num((membership.permissions || []).length || (user.permissions || []).length)}</dd></div>
            <div><dt>${esc(t('memberScope'))}</dt><dd>${membership.scopeAll ? esc(t('scopeAll')) : esc(t('scopeScoped'))}</dd></div>
            <div><dt>${esc(t('rvCreated'))}</dt><dd>${fmtDate(user.createdAt)}</dd></div>
          </dl>
        </section>
        <section class="card card-pad">
          <h2 class="card-title">${esc(t('recentActivity'))}</h2>
          ${entries.length ? `<ul class="member-list">${entries.map((entry) => `<li>
            <span class="avatar small">${esc((entry.action || '?').slice(0, 1).toUpperCase())}</span>
            <span class="member-meta"><b>${esc(entry.summary || entry.action)}</b><small>${fmtDate(entry.occurredAt || entry.createdAt)}</small></span>
          </li>`).join('')}</ul>` : `<p class="muted small">${esc(t('noActivity'))}</p>`}
        </section>
      </div>`;
  }

  async function renderMemberActivity(content, workspaceId, user, membership = null, departmentName = '') {
    return mountUserAuditDesk(content, { workspaceId, user, membership, departmentName });
  }

  async function renderMemberSettings(content, workspaceId, user, membership) {
    content.innerHTML = `
      <section class="card card-pad">
        <h2 class="card-title">${esc(t('memberRole'))}</h2>
        <div class="chips" id="member-role-edit">
          ${['analyst', 'viewer', 'auditor', 'manager'].map((role) => `<label class="chip"><input type="radio" name="member-role-edit" value="${role}" ${role === membership.role ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
        </div>
        <div class="dept-hero-actions section-actions">
          <button class="btn btn-primary" id="member-save-role" type="button">${esc(t('save'))}</button>
        </div>
      </section>

      <section class="card card-pad">
        <h2 class="card-title">${esc(t('memberPassword'))}</h2>
        <div class="form-grid">
          <label class="field"><span>${esc(t('memberPassword'))}</span><input id="member-new-password" type="password" maxlength="128" /><small class="hint">${esc(t('memberPasswordHint'))}</small></label>
        </div>
        <button class="btn btn-ghost" id="member-save-password" type="button">${esc(t('save'))}</button>
      </section>

      <section class="card card-pad">
        <h2 class="card-title">${esc(t('statusTitle'))}</h2>
        <p class="muted small">${esc(t('memberStatusSub'))}</p>
        <div class="dept-hero-actions">
          <button class="btn btn-ghost" id="member-toggle" type="button">${esc(user.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
          <label class="check-label"><input type="checkbox" id="member-mfa-required" ${user.mfaRequired ? 'checked' : ''} /> ${esc(t('memberMfaRequired'))}</label>
        </div>
      </section>`;

    const save = async (body, message) => {
      await api(`/users/${user.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      toast(message);
      state.loaded = false;
      await loadDepartments(true);
      await renderRoute();
    };

    $('#member-save-role').addEventListener('click', async () => {
      const role = document.querySelector('input[name="member-role-edit"]:checked')?.value;
      try { await save({ role }, t('savedToast')); } catch (failure) { toast(failure.message, 'error'); }
    });
    $('#member-save-password').addEventListener('click', async () => {
      const password = $('#member-new-password').value;
      if (password.length < 8) { toast(t('memberPasswordHint'), 'error'); return; }
      try { await save({ password }, t('savedToast')); } catch (failure) { toast(failure.message, 'error'); }
    });
    $('#member-toggle').addEventListener('click', async () => {
      try { await save({ isActive: !user.isActive }, user.isActive ? t('memberSuspendedToast') : t('memberActivated')); } catch (failure) { toast(failure.message, 'error'); }
    });
    $('#member-mfa-required').addEventListener('change', async (event) => {
      try { await save({ mfaRequired: event.target.checked }, t('savedToast')); } catch (failure) { toast(failure.message, 'error'); }
    });
  }

  async function renderMemberReports(content, workspaceId, user, membership) {
    content.innerHTML = `
      <section class="card card-pad">
        <h2 class="card-title">${esc(t('secReports'))}</h2>
        <p class="muted small">${esc(t('memberReportSub'))}</p>
        <div class="dept-hero-actions">
          <button class="btn btn-primary" id="member-report-summary" type="button">${esc(t('downloadCsv'))}</button>
          <button class="btn btn-ghost" id="member-report-activity" type="button">${esc(t('memberDownloadActivity'))}</button>
        </div>
      </section>`;

    const download = (rows, name) => {
      const csv = rows.map((cells) => cells.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([`\uFEFF${csv}\r\n`], { type: 'text/csv;charset=utf-8' }));
      link.download = name;
      link.click();
      URL.revokeObjectURL(link.href);
    };

    $('#member-report-summary').addEventListener('click', () => {
      download([
        ['username', 'role', 'active', 'mfa', 'permissions', 'scope', 'created'],
        [user.username, membership.role, user.isActive, user.mfaEnabled, (membership.permissions || []).length, membership.scopeAll ? 'all' : 'scoped', user.createdAt],
      ], `cvem-member-${user.id}.csv`);
    });
    $('#member-report-activity').addEventListener('click', async () => {
      const pack = await memberDossier(workspaceId, user.id, 500);
      download([
        ['time', 'action', 'summary', 'target_type', 'target_id', 'outcome', 'reason', 'ip'],
        ...(pack.entries || []).map((entry) => [
          entry.occurredAt || entry.createdAt, entry.action, entry.summary || '',
          entry.targetType || '', entry.targetId || '', entry.outcome, entry.reason || '', entry.ipAddress || '',
        ]),
      ], `cvem-member-${user.id}-activity.csv`);
    });
  }

  const GRANT_PERMISSIONS = [
    'assets:view', 'assets:create', 'assets:update', 'assets:delete', 'assets:export',
    'projects:view', 'projects:manage', 'findings:view', 'findings:update',
    'technology:view', 'technology:detect', 'topology:view', 'topology:manage',
    'cves:view', 'sync:view', 'sync:manage', 'integrations:view', 'integrations:manage',
    'reports:view', 'reports:export', 'audit:view', 'audit:export', 'ai:use',
    'settings:view', 'settings:manage', 'users:manage',
  ];

  let pendingGrant = null;

  function grantStatus(grant) {
    if (grant.revokedAt) return { key: 'grantRevoked', tone: 'muted' };
    // Deadline first: a used code whose window closed is expired, and the
    // access it created has ended. Unused expired codes are pruned by the API.
    if (new Date(grant.expiresAt).getTime() <= Date.now()) return { key: 'grantExpired', tone: 'warn' };
    if (grant.usedAt) return { key: 'grantUsed', tone: 'ok' };
    return { key: 'grantActive', tone: 'ok' };
  }

  async function renderDeptGrants(content, row) {
    let grants;
    try {
      grants = await api(`/workspaces/${row.id}/grants`);
    } catch (failure) {
      content.innerHTML = `<section class="panel"><p class="muted">${esc(failure.message)}</p></section>`;
      return;
    }
    const pending = pendingGrant;
    pendingGrant = null;
    const statuses = grants.map((grant) => grantStatus(grant));
    const activeGrants = statuses.filter((status) => status.key === 'grantActive' || status.key === 'grantUsed').length;
    const expiredGrants = statuses.filter((status) => status.key === 'grantExpired').length;
    const revokedGrants = statuses.filter((status) => status.key === 'grantRevoked').length;

    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secGrants'))}</h2><p class="sub">${esc(t('grantsSub'))}</p></div>
        <div class="topbar-actions">
          <button class="btn btn-primary" id="grant-new" type="button">${esc(t('newGrant'))}</button>
        </div>
      </header>

      <section class="ov-stats" aria-label="${esc(t('secGrants'))}">
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('grantActive'))}</span>
          <span class="ov-stat-value">${num(activeGrants)}</span>
          ${cardWatermark('ok')}
        </article>
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('grantExpired'))}</span>
          <span class="ov-stat-value">${num(expiredGrants)}</span>
          ${cardWatermark('paused')}
        </article>
        <article class="ov-stat">
          <span class="ov-stat-label">${esc(t('grantRevoked'))}</span>
          <span class="ov-stat-value">${num(revokedGrants)}</span>
          ${cardWatermark('members')}
        </article>
      </section>

      ${pending ? `<div class="callout" role="status">
        <b>${esc(t('grantCodeTitle'))}</b>
        <p class="hint">${esc(t('grantCodeOnce'))}</p>
        <code class="secret-value">${esc(pending.slug)} · ${esc(pending.code)}</code>
      </div>` : ''}

      <div class="chan-form" id="grant-form" hidden>
        <div class="field">
          <span>${esc(t('grantRole'))}</span>
          <div class="chips" id="grant-role">
            ${['viewer', 'analyst', 'auditor', 'manager'].map((role, index) => `<label class="chip"><input type="radio" name="grant-role" value="${role}" ${index === 0 ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
          </div>
        </div>
        <div class="field ext-field-block">
          <span>${esc(t('grantDuration'))}</span>
          <div class="chips" id="grant-days">
            ${[1, 7, 30, 90].map((days) => `<label class="chip"><input type="radio" name="grant-days" value="${days}" ${days === 7 ? 'checked' : ''} /><span>${days}d</span></label>`).join('')}
          </div>
        </div>
        <div class="field ext-field-block">
          <span>${esc(t('grantPermissions'))}</span>
          <div class="chips" id="grant-permissions">
            ${GRANT_PERMISSIONS.map((permission) => `<label class="chip"><input type="checkbox" value="${permission}" /><span>${esc(permission)}</span></label>`).join('')}
          </div>
          <small class="hint">${esc(t('grantPermissionsHint'))}</small>
        </div>
        <p class="form-error" id="grant-error" hidden></p>
        <div class="dept-hero-actions section-actions">
          <button class="btn btn-primary" id="grant-create" type="button">${esc(t('newGrant'))}</button>
          <button class="btn btn-ghost" id="grant-cancel" type="button">${esc(t('cancel'))}</button>
        </div>
      </div>

      <section class="ov-panel" aria-labelledby="grant-list-title">
        <div class="ov-panel-head">
          <h2 class="ov-panel-title" id="grant-list-title">${esc(t('secGrants'))}</h2>
          <span class="reg-count">${num(grants.length)}</span>
        </div>
        ${grants.length ? `<ul class="grant-list">${grants.map((grant) => {
          const status = grantStatus(grant);
          const permissions = Array.isArray(grant.permissions) ? grant.permissions : [];
          const shown = permissions.slice(0, 4);
          return `<li class="grant-row">
            <div class="grant-main">
              <div class="grant-head">
                <b>${esc(t(`role_${grant.role}`))}</b>
                <span class="pill ${status.tone}">${esc(t(status.key))}</span>
              </div>
              <div class="grant-chips">
                ${permissions.length
                  ? shown.map((permission) => `<span class="perm-chip">${esc(permission)}</span>`).join('') + (permissions.length > shown.length ? `<span class="perm-chip is-more">+${num(permissions.length - shown.length)}</span>` : '')
                  : `<span class="muted small">${esc(t('grantRolePreset'))}</span>`}
              </div>
              <small class="grant-meta">${esc(t('grantExpires', { date: fmtDate(grant.expiresAt) }))}${grant.usedAt ? ` · ${esc(t('grantUsedAt', { date: fmtDate(grant.usedAt) }))}` : ''}</small>
            </div>
            <div class="grant-actions">
              ${!grant.revokedAt ? `<button class="btn btn-sm btn-danger" data-grant-revoke="${grant.id}" data-used="${grant.usedAt ? '1' : ''}" type="button">${esc(t('grantRevoke'))}</button>` : ''}
            </div>
          </li>`;
        }).join('')}</ul>` : `<p class="ov-empty">${esc(t('grantNoGrants'))}</p>`}
      </section>`;

    $('#grant-new').addEventListener('click', () => {
      $('#grant-form').hidden = false;
      $('#grant-new').hidden = true;
    });
    $('#grant-cancel').addEventListener('click', () => {
      $('#grant-form').hidden = true;
      $('#grant-new').hidden = false;
    });

    $('#grant-create').addEventListener('click', async () => {
      const role = document.querySelector('input[name="grant-role"]:checked')?.value ?? 'viewer';
      const days = Number(document.querySelector('input[name="grant-days"]:checked')?.value ?? 7);
      const permissions = Array.from(content.querySelectorAll('#grant-permissions input:checked')).map((box) => box.value);
      const error = $('#grant-error');
      const button = $('#grant-create');
      button.disabled = true;
      error.hidden = true;
      try {
        const result = await api(`/workspaces/${row.id}/grants`, {
          method: 'POST',
          body: JSON.stringify({
            role,
            permissions,
            expiresAt: new Date(Date.now() + days * 86_400_000).toISOString(),
          }),
        });
        pendingGrant = { code: result.code, slug: result.slug };
        toast(t('savedToast'));
        await renderDeptGrants(content, row);
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message;
        button.disabled = false;
      }
    });

    content.querySelectorAll('[data-grant-revoke]').forEach((button) => {
      button.addEventListener('click', async () => {
        const confirmKey = button.dataset.used ? 'grantRevokeUsedConfirm' : 'grantRevokeConfirm';
        if (!window.confirm(t(confirmKey))) return;
        button.disabled = true;
        try {
          await api(`/workspaces/${row.id}/grants/${button.dataset.grantRevoke}`, { method: 'DELETE' });
          toast(t('savedToast'));
          await renderDeptGrants(content, row);
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });
  }

  let extensionSecret = null;
  let extensionTab = 'ai';
  const EMAIL_TEMPLATE_VARS = ['title', 'summary', 'badge', 'facts', 'descriptionBlock', 'cpesBlock', 'event', 'deliveryId', 'attempt', 'sentAt', 'payload'];

  function extSwitch(id, label, checked, disabled = false) {
    return `<label class="switch">
      <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
      <span class="track" aria-hidden="true"></span>
      <span class="text"><strong>${esc(label)}</strong></span>
      <span class="state">${checked ? 'On' : 'Off'}</span>
    </label>`;
  }

  function extAiPanel(data) {
    const ai = data.ai;
    const sourceLabel = ai.source === 'department'
      ? t('extSourceDepartment')
      : ai.source === 'platform' ? t('extSourcePlatform') : t('extSourceNone');
    return `<section class="panel" aria-labelledby="ext-ai-title">
      <div class="panel-head">
        <div>
          <h2 class="panel-title" id="ext-ai-title">${esc(t('extAiTitle'))}</h2>
          <p class="sub">${esc(t('extAiIntro'))}</p>
        </div>
        <span class="pill ${ai.source === 'none' ? 'warn' : 'ok'}">${esc(sourceLabel)}</span>
      </div>

      ${extSwitch('ext-ai-enabled', t('extUseDeptKey'), ai.enabled)}
      <p class="hint">${esc(t('extUseDeptKeyHint'))}</p>

      <div class="panel-grid ext-grid">
        <label class="field">
          <span>${esc(t('extModel'))}</span>
          <input id="ext-ai-model" maxlength="120" value="${esc(ai.model)}" />
        </label>
        <label class="field">
          <span>${esc(t('extBaseUrl'))}</span>
          <input id="ext-ai-base" maxlength="300" value="${esc(ai.baseUrl)}" />
        </label>
        <label class="field">
          <span>${esc(t('extApiKey'))}</span>
          <input id="ext-ai-key" type="password" autocomplete="new-password" maxlength="512" placeholder="${esc(ai.hasKey ? t('extApiKeyStored') : t('extApiKeyEmpty'))}" />
          <small class="hint">${esc(t('extApiKeyHint'))}</small>
        </label>
        <label class="field">
          <span>${esc(t('extDailyLimit'))}</span>
          <input id="ext-ai-limit" type="number" min="0" max="1000000" value="${ai.dailyRequestLimit ?? ''}" />
          <small class="hint">${esc(t('extDailyLimitHint'))}</small>
        </label>
      </div>

      <div class="ext-switches">
        ${extSwitch('ext-ai-report', t('extFeatureReport'), ai.allowReport, !ai.enabled)}
        ${extSwitch('ext-ai-verify', t('extFeatureVerify'), ai.allowVerify, !ai.enabled)}
        ${extSwitch('ext-ai-poc', t('extFeaturePoc'), ai.allowPoc, !ai.enabled)}
      </div>

      <p class="hint">
        ${esc(t('extUsedToday', { n: num(ai.requestsToday) }))}
        ${ai.updatedBy ? ` · ${esc(ai.updatedBy)} · ${fmtDate(ai.updatedAt)}` : ''}
      </p>

      <div class="dept-hero-actions section-actions">
        <button class="btn btn-primary" id="ext-ai-save" type="button">${esc(t('extSave'))}</button>
        ${ai.hasKey || ai.updatedAt ? `<button class="btn btn-ghost" id="ext-ai-reset" type="button">${esc(t('extReset'))}</button>` : ''}
      </div>
    </section>`;
  }

  function extSmtpPanel(data) {
    const smtp = data.smtp;
    const sourceLabel = smtp.source === 'department'
      ? t('extSmtpSourceDepartment')
      : smtp.source === 'platform' ? t('extSmtpSourcePlatform') : t('extSmtpSourceNone');
    // Message templates are edited in Settings / message-template — not here.
    // Integration tests use the built-in Xeander email template.
    return `<section class="panel" aria-labelledby="ext-smtp-title">
      <div class="panel-head">
        <div>
          <h2 class="panel-title" id="ext-smtp-title">${esc(t('extSmtpFallbackTitle'))}</h2>
          <p class="sub">${esc(t('extSmtpFallbackIntro'))}</p>
        </div>
        <span class="pill ${smtp.source === 'none' ? 'warn' : 'ok'}">${esc(sourceLabel)}</span>
      </div>

      ${extSwitch('ext-smtp-enabled', t('extUseSmtp'), smtp.enabled)}
      <p class="hint">${esc(t('extUseSmtpHint'))}</p>

      <div class="panel-grid ext-grid">
        <label class="field">
          <span>${esc(t('extSmtpHost'))}</span>
          <input id="ext-smtp-host" maxlength="255" value="${esc(smtp.host ?? '')}" placeholder="smtp.example.com" autocomplete="off" />
        </label>
        <label class="field">
          <span>${esc(t('extSmtpPort'))}</span>
          <input id="ext-smtp-port" type="number" min="1" max="65535" value="${smtp.port}" />
        </label>
        <label class="field">
          <span>${esc(t('extSmtpUser'))}</span>
          <input id="ext-smtp-user" autocomplete="off" maxlength="320" value="${esc(smtp.username ?? '')}" />
        </label>
        <label class="field">
          <span>${esc(t('extSmtpPass'))}</span>
          <input id="ext-smtp-pass" type="password" autocomplete="new-password" maxlength="512" placeholder="${esc(smtp.hasPassword ? t('extSmtpPassStored') : t('extSmtpPassEmpty'))}" />
        </label>
        <label class="field">
          <span>${esc(t('extSmtpFrom'))}</span>
          <input id="ext-smtp-from" type="email" maxlength="320" value="${esc(smtp.fromAddress ?? '')}" placeholder="alerts@example.com" autocomplete="off" />
        </label>
        <div class="field">
          <span>${esc(t('extSmtpSecure'))}</span>
          ${extSwitch('ext-smtp-secure', t('extSmtpSecureLabel'), smtp.secure)}
        </div>
      </div>

      ${smtp.updatedBy ? `<p class="hint">${esc(smtp.updatedBy)} · ${fmtDate(smtp.updatedAt)}</p>` : ''}

      <div class="panel-grid" style="margin-block-start:1rem">
        <label class="field">
          <span>${esc(t('extTmplSendTo'))}</span>
          <input id="ext-smtp-to" type="email" maxlength="320" placeholder="you@example.com" autocomplete="off" />
        </label>
        <div class="field">
          <span>${esc(t('extXeanderEmailTest'))}</span>
          <button class="btn btn-ghost" id="ext-smtp-send" type="button">${esc(t('extTmplSend'))}</button>
        </div>
      </div>
      <p class="hint">${esc(t('extXeanderEmailTestHint'))}</p>

      <div class="dept-hero-actions section-actions">
        <button class="btn btn-primary" id="ext-smtp-save" type="button">${esc(t('extSmtpSave'))}</button>
        <button class="btn btn-ghost" id="ext-smtp-test" type="button">${esc(t('extSmtpTest'))}</button>
        ${smtp.updatedAt ? `<button class="btn btn-ghost" id="ext-smtp-reset" type="button">${esc(t('extSmtpReset'))}</button>` : ''}
      </div>
    </section>`;
  }

  function extTransportNote(kind, data) {
    if (kind === 'email' && !data.transports.email.configured) {
      return `<p class="callout">${esc(t('extSmtpMissing'))}</p>`;
    }
    if (kind === 'telegram' && !data.transports.telegram.configured) {
      return `<p class="callout">${esc(t('extTelegramMissing'))}</p>`;
    }
    return '';
  }

  function extChannelRow(kind, channel) {
    const target = kind === 'webhook'
      ? channel.url
      : kind === 'email' ? (channel.recipients || []).join(', ') : (channel.chatIds || []).join(', ');
    const events = `${channel.events && channel.events.length ? channel.events.join(', ') : t('extEventsAll')}${channel.severities && channel.severities.length ? ` · ${channel.severities.join(', ')}` : ''}`;
    return `<li class="chan">
      <div class="chan-main">
        <b>${esc(channel.name)}</b>
        <span class="chan-target mono">${esc(target)}</span>
        <small class="chan-events">${esc(events)}</small>
      </div>
      <div class="chan-actions">
        ${channel.active ? `<span class="pill ok">${esc(t('statusActive'))}</span>` : `<span class="pill warn">${esc(t('statusSuspended'))}</span>`}
        <button class="btn btn-sm" type="button" data-ext-action="test" data-ext="${kind}" data-id="${channel.id}">${esc(t('extTest'))}</button>
        <button class="btn btn-sm" type="button" data-ext-action="${channel.active ? 'disable' : 'enable'}" data-ext="${kind}" data-id="${channel.id}">${esc(channel.active ? t('extDisable') : t('extEnable'))}</button>
        <button class="btn btn-sm btn-danger" type="button" data-ext-action="delete" data-ext="${kind}" data-id="${channel.id}">${esc(t('extDelete'))}</button>
      </div>
    </li>`;
  }

  function extChannelForm(kind) {
    const nameField = `<label class="field"><span>${esc(t('extName'))}</span><input id="ext-${kind}-name" maxlength="200" /></label>`;
    const eventField = `<label class="field"><span>${esc(t('extEvents'))}</span><input id="ext-${kind}-events" placeholder="" /><small class="hint">${esc(t('extEventsHint'))}</small></label>`;
    let target = '';
    if (kind === 'webhook') {
      target = `<label class="field"><span>${esc(t('extUrl'))}</span><input id="ext-webhook-url" type="url" maxlength="2048" placeholder="https://" /></label>`;
    } else if (kind === 'email') {
      target = `<label class="field"><span>${esc(t('extRecipients'))}</span><input id="ext-email-recipients" maxlength="1000" /><small class="hint">${esc(t('extRecipientsHint'))}</small></label>`;
    } else {
      target = `<label class="field"><span>${esc(t('extChatIds'))}</span><input id="ext-telegram-chatids" maxlength="1000" /><small class="hint">${esc(t('extChatIdsHint'))}</small></label>
        <label class="field"><span>${esc(t('extBotToken'))}</span><input id="ext-telegram-token" type="password" autocomplete="new-password" maxlength="512" /><small class="hint">${esc(t('extBotTokenHint'))}</small></label>`;
    }
    return `<div class="chan-form" id="ext-form-${kind}" hidden>
      <div class="panel-grid">
        ${nameField}
        ${target}
      </div>
      ${eventField}
      ${kind === 'webhook' ? `<div class="field ext-field-block"><span>${esc(t('extSeverityFilter'))}</span>${extSeverityChips('ext-webhook-severities', [])}<small class="hint">${esc(t('extSeverityHint'))}</small></div>` : ''}
      <div class="dept-hero-actions section-actions">
        <button class="btn btn-primary btn-sm" type="button" data-ext-create="${kind}">${esc(t('extAdd'))}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-ext-cancel="${kind}">${esc(t('extCancel'))}</button>
      </div>
    </div>`;
  }

  function extEventChips(id, events, selected) {
    return `<div class="chips" id="${id}">
      ${events.map((event) => `<label class="chip"><input type="checkbox" value="${esc(event.name)}" ${selected.includes(event.name) ? 'checked' : ''} /><span>${esc(event.name)}</span></label>`).join('')}
    </div>`;
  }

  const SUBSCRIPTION_SEVERITIES = ['critical', 'high', 'medium', 'low'];

  function extSeverityChips(id, selected) {
    const labels = { critical: 'sevCritical', high: 'sevHigh', medium: 'sevMedium', low: 'sevLow' };
    return `<div class="chips" id="${id}">
      ${SUBSCRIPTION_SEVERITIES.map((level) => `<label class="chip"><input type="checkbox" value="${level}" ${selected.includes(level) ? 'checked' : ''} /><span>${esc(t(labels[level]))}</span></label>`).join('')}
    </div>`;
  }

  function extBotChips(id, bots, selected) {
    return `<div class="chips" id="${id}">
      ${bots.map((bot) => `<label class="chip"><input type="radio" name="${id}" value="${bot.id}" ${selected === bot.id ? 'checked' : ''} /><span>${esc(bot.name)}${bot.username ? ` · ${esc(bot.username)}` : ''}</span></label>`).join('')}
    </div>`;
  }

  function extTelegramBotsPanel(data) {
    const bots = data.telegramBots || [];
    return `
      <section class="panel" data-ext-panel="telegram">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(t('extBotsLead'))}</h2>
            <p class="sub">${esc(t('extBotsLeadHint'))} · ${esc(bots.length === 1 ? t('extOneBot') : t('extBotCount', { n: num(bots.length) }))}</p>
          </div>
        </div>
        <p class="hint">${esc(t('extXeanderTelegramTest'))}</p>

        ${bots.length ? `<ul class="chan-list">${bots.map((bot) => `<li class="chan">
          <div class="chan-main">
            <b>${esc(bot.name)}</b>
            <span class="chan-target mono">${esc(bot.username || t('extNoUsername'))}</span>
            <small class="chan-events">${bot.verifiedAt ? `${esc(t('extVerified'))} · ${fmtDate(bot.verifiedAt)}` : esc(t('extNotVerified'))}</small>
          </div>
          <div class="chan-actions">
            ${bot.verifiedAt ? `<span class="pill ok">${esc(t('extVerifiedShort'))}</span>` : `<span class="pill warn">${esc(t('extNotVerified'))}</span>`}
            <button class="btn btn-sm" type="button" data-tg-bot="verify" data-id="${bot.id}">${esc(t('extVerify'))}</button>
            <button class="btn btn-sm btn-danger" type="button" data-tg-bot="delete" data-id="${bot.id}">${esc(t('extDelete'))}</button>
          </div>
        </li>`).join('')}</ul>` : `<p class="hint">${esc(t('extNoBots'))}</p>`}

        <div class="chan-form is-open" id="ext-form-bot">
          <h3 class="panel-title" style="font-size:1rem;margin:0 0 0.75rem">${esc(t('extAddBotLead'))}</h3>
          <div class="panel-grid">
            <label class="field"><span>${esc(t('extBotName'))}</span><input id="ext-bot-name" maxlength="200" autocomplete="off" /></label>
            <label class="field"><span>${esc(t('extBotToken'))}</span><input id="ext-bot-token" type="password" autocomplete="new-password" maxlength="512" placeholder="123456789:AA…" /></label>
          </div>
          <p class="hint">${esc(t('extBotTokenHint'))}</p>
          <div class="dept-hero-actions section-actions">
            <button class="btn btn-primary btn-sm" type="button" id="ext-bot-create">${esc(t('extAddBot'))}</button>
          </div>
        </div>
      </section>`;
  }

  function extTelegramPanel(data, row) {
    const bots = data.telegramBots || [];
    const subscriptions = data.channels.telegram || [];
    const botOf = (id) => bots.find((bot) => bot.id === id);
    const base = `#/departments/${row.id}/extensions/telegram`;
    return `
      <section class="panel" data-ext-panel="telegram-subs">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">${esc(t('extTgSubscriptions'))}</h2>
            <p class="sub">${esc(subscriptions.length === 1 ? t('extOneSubscription') : t('extSubscriptionCount', { n: num(subscriptions.length) }))}</p>
          </div>
          ${bots.length
            ? `<a class="btn btn-sm" href="${base}/new">${esc(t('extAdd'))}</a>`
            : `<button class="btn btn-sm" type="button" disabled>${esc(t('extAdd'))}</button>`}
        </div>

        ${bots.length ? '' : `<p class="callout">${esc(t('extNoBotsHint'))}</p>`}

        ${subscriptions.length ? `<ul class="chan-list">${subscriptions.map((sub) => {
          const bot = botOf(sub.botId);
          return `<li class="chan">
            <div class="chan-main">
              <b>${esc(sub.name)}</b>
              <span class="chan-target mono">${esc((sub.chatIds || []).map((id) => (sub.chatTitles && sub.chatTitles[id] ? `${sub.chatTitles[id]} (${id})` : id)).join(' · '))}</span>
              <small class="chan-events">${esc(bot ? `${t('extTgBot')}: ${bot.name}` : t('extNoBot'))} · ${esc(sub.events && sub.events.length ? sub.events.join(', ') : t('extEventsAll'))}${sub.severities && sub.severities.length ? ` · ${esc(sub.severities.join(', '))}` : ''}</small>
            </div>
            <div class="chan-actions">
              ${sub.active ? `<span class="pill ok">${esc(t('statusActive'))}</span>` : `<span class="pill warn">${esc(t('statusSuspended'))}</span>`}
              <a class="btn btn-sm" href="${base}/${sub.id}">${esc(t('extEdit'))}</a>
              <button class="btn btn-sm" type="button" data-ext-action="test" data-ext="telegram" data-id="${sub.id}">${esc(t('extTest'))}</button>
              <button class="btn btn-sm" type="button" data-ext-action="${sub.active ? 'disable' : 'enable'}" data-ext="telegram" data-id="${sub.id}">${esc(sub.active ? t('extSuspend') : t('extResume'))}</button>
              <button class="btn btn-sm btn-danger" type="button" data-ext-action="delete" data-ext="telegram" data-id="${sub.id}">${esc(t('extDelete'))}</button>
            </div>
          </li>`;
        }).join('')}</ul>` : `<p class="hint">${esc(t('extNoSubscriptions'))}</p>`}
      </section>`;
  }

  function extPolicyPanel(data) {
    const policy = data.policy || {
      allowWebhook: true,
      allowEmail: true,
      allowTelegram: true,
      allowAi: true,
      source: 'default',
    };
    return `<section class="panel" data-ext-panel="policy">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(t('extPolicyTitle'))}</h2>
          <p class="sub">${esc(t('extPolicyIntro'))}</p>
        </div>
        <span class="pill muted">${esc(policy.source === 'stored' ? t('extPolicySourceStored') : t('extPolicySourceDefault'))}</span>
      </div>
      <div class="ext-switches" style="display:grid;gap:0.75rem;max-width:28rem">
        <label class="switch"><input id="ext-policy-webhook" type="checkbox" ${policy.allowWebhook ? 'checked' : ''} /><span class="state">${policy.allowWebhook ? 'On' : 'Off'}</span><span>${esc(t('extAllowWebhook'))}</span></label>
        <label class="switch"><input id="ext-policy-email" type="checkbox" ${policy.allowEmail ? 'checked' : ''} /><span class="state">${policy.allowEmail ? 'On' : 'Off'}</span><span>${esc(t('extAllowEmail'))}</span></label>
        <label class="switch"><input id="ext-policy-telegram" type="checkbox" ${policy.allowTelegram ? 'checked' : ''} /><span class="state">${policy.allowTelegram ? 'On' : 'Off'}</span><span>${esc(t('extAllowTelegram'))}</span></label>
        <label class="switch"><input id="ext-policy-ai" type="checkbox" ${policy.allowAi ? 'checked' : ''} /><span class="state">${policy.allowAi ? 'On' : 'Off'}</span><span>${esc(t('extAllowAi'))}</span></label>
      </div>
      <div class="dept-hero-actions section-actions" style="margin-block-start:1rem">
        <button class="btn btn-primary" type="button" id="ext-policy-save">${esc(t('extPolicySave'))}</button>
      </div>
    </section>`;
  }

  function extHealthPanel(data) {
    const health = data.health || {};
    const row = (label, value) => `<div class="dept-book-stats" style="border:0;padding:0.55rem 0;border-block-end:1px solid var(--rule)"><dt>${esc(label)}</dt><dd><b dir="ltr">${esc(String(value))}</b></dd></div>`;
    return `<section class="panel" data-ext-panel="health">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(t('extHealthTitle'))}</h2>
          <p class="sub">${esc(t('extHealthIntro'))}</p>
        </div>
      </div>
      <dl style="margin:0;display:grid;gap:0;max-width:32rem">
        ${row(t('extHealthWebhook'), num(health.webhookActive ?? 0))}
        ${row(t('extHealthEmail'), num(health.emailActive ?? 0))}
        ${row(t('extHealthTelegram'), num(health.telegramActive ?? 0))}
        ${row(t('extHealthBots'), num(health.telegramBots ?? 0))}
        ${row(t('extHealthServers'), num(health.emailServers ?? 0))}
        ${row(t('extHealthEmailTransport'), health.emailTransportConfigured ? t('configured') : t('notConfigured'))}
        ${row(t('extHealthTelegramTransport'), health.telegramTransportConfigured ? t('configured') : t('notConfigured'))}
        ${row(t('extHealthAi'), health.aiEnabled ? (health.aiHasKey ? t('configured') : t('extSourceNone')) : t('extSourcePlatform'))}
      </dl>
      <p class="note">${esc(t('extensionsNote'))}</p>
    </section>`;
  }

  function extServersPanel(data) {
    const servers = data.emailServers || [];
    return `<section class="panel" data-ext-panel="smtp-servers">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(t('extServersLead'))}</h2>
          <p class="sub">${esc(t('extServersLeadHint'))} · ${esc(servers.length === 1 ? t('extOneServer') : t('extServerCount', { n: num(servers.length) }))}</p>
        </div>
      </div>

      ${servers.length ? `<ul class="chan-list">${servers.map((server) => `<li class="chan">
        <div class="chan-main">
          <b>${esc(server.name)}</b>
          <span class="chan-target mono">${esc(server.host)}:${server.port}</span>
          <small class="chan-events">${esc(server.fromAddress)}${server.verifiedAt ? ` · ${esc(t('extVerified'))} ${fmtDate(server.verifiedAt)}` : ''}</small>
        </div>
        <div class="chan-actions">
          ${server.verifiedAt ? `<span class="pill ok">${esc(t('extVerifiedShort'))}</span>` : `<span class="pill warn">${esc(t('extNotVerified'))}</span>`}
          <button class="btn btn-sm" type="button" data-server-action="test" data-id="${server.id}">${esc(t('extServerTest'))}</button>
          <button class="btn btn-sm btn-danger" type="button" data-server-action="delete" data-id="${server.id}">${esc(t('extDelete'))}</button>
        </div>
      </li>`).join('')}</ul>` : `<p class="hint">${esc(t('extNoServers'))}</p>`}

      <div class="chan-form is-open" id="ext-form-smtp-server">
        <h3 class="panel-title" style="font-size:1rem;margin:0 0 0.75rem">${esc(t('extAddServerLead'))}</h3>
        <div class="panel-grid">
          <label class="field"><span>${esc(t('extServerName'))}</span><input id="ext-server-name" maxlength="120" autocomplete="off" /></label>
          <label class="field"><span>${esc(t('extServerHost'))}</span><input id="ext-server-host" maxlength="255" placeholder="smtp.example.com" autocomplete="off" /></label>
          <label class="field"><span>${esc(t('extServerPort'))}</span><input id="ext-server-port" type="number" min="1" max="65535" value="587" /></label>
          <label class="field"><span>${esc(t('extServerFrom'))}</span><input id="ext-server-from" type="email" maxlength="320" placeholder="alerts@example.com" autocomplete="off" /></label>
          <label class="field"><span>${esc(t('extServerUser'))}</span><input id="ext-server-user" autocomplete="off" maxlength="320" /></label>
          <label class="field"><span>${esc(t('extServerPass'))}</span><input id="ext-server-pass" type="password" autocomplete="new-password" maxlength="512" /></label>
        </div>
        <label class="check-label"><input type="checkbox" id="ext-server-secure" /> ${esc(t('extServerTls'))}</label>
        <div class="dept-hero-actions section-actions">
          <button class="btn btn-primary btn-sm" type="button" id="ext-server-create">${esc(t('extAddServer'))}</button>
        </div>
      </div>
    </section>`;
  }

  function extEmailPanel(data, row) {
    const list = data.channels.email || [];
    const servers = data.emailServers || [];
    const base = `#/departments/${row.id}/extensions/email`;
    const serverName = (id) => (servers.find((server) => server.id === id)?.name) || t('extEmailDefaultRelay');
    return `<section class="panel" data-ext-panel="email-subs">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(t('extEmailSubs'))}</h2>
          <p class="sub">${esc(list.length === 1 ? t('extOneSubscription') : t('extSubscriptionCount', { n: num(list.length) }))}</p>
        </div>
        <a class="btn btn-sm" href="${base}/new">${esc(t('extAdd'))}</a>
      </div>

      ${data.transports.email.configured ? '' : `<p class="callout">${esc(t('extSmtpMissing'))}</p>`}

      ${list.length ? `<ul class="chan-list">${list.map((sub) => `<li class="chan">
        <div class="chan-main">
          <b>${esc(sub.name)}</b>
          <span class="chan-target mono">${esc((sub.recipients || []).join(' · '))}</span>
          <small class="chan-events">${esc(serverName(sub.serverId))} · ${esc(sub.events && sub.events.length ? sub.events.join(', ') : t('extEventsAll'))}${sub.severities && sub.severities.length ? ` · ${esc(sub.severities.join(', '))}` : ''}</small>
        </div>
        <div class="chan-actions">
          ${sub.active ? `<span class="pill ok">${esc(t('statusActive'))}</span>` : `<span class="pill warn">${esc(t('statusSuspended'))}</span>`}
          <a class="btn btn-sm" href="${base}/${sub.id}">${esc(t('extEdit'))}</a>
          <button class="btn btn-sm" type="button" data-ext-action="test" data-ext="email" data-id="${sub.id}">${esc(t('extTest'))}</button>
          <button class="btn btn-sm" type="button" data-ext-action="${sub.active ? 'disable' : 'enable'}" data-ext="email" data-id="${sub.id}">${esc(sub.active ? t('extSuspend') : t('extResume'))}</button>
          <button class="btn btn-sm btn-danger" type="button" data-ext-action="delete" data-ext="email" data-id="${sub.id}">${esc(t('extDelete'))}</button>
        </div>
      </li>`).join('')}</ul>` : `<p class="hint">${esc(t('extNoSubscriptions'))}</p>`}
    </section>`;
  }

  async function renderEmailForm(content, row, subId) {
    const back = `#/departments/${row.id}/extensions`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/extensions`);
    } catch (failure) {
      content.innerHTML = `<section class="panel"><p class="muted">${esc(failure.message)}</p></section>`;
      return;
    }
    const servers = data.emailServers || [];
    const sub = subId === null ? null : (data.channels.email || []).find((item) => item.id === subId);
    if (subId !== null && !sub) {
      content.innerHTML = `
        <a class="back" href="${back}"><span aria-hidden="true">←</span> ${esc(t('extEmailBack'))}</a>
        <section class="panel"><p class="muted">${esc(t('extSubscriptionNotFound'))}</p></section>`;
      return;
    }
    extensionTab = 'email';

    content.innerHTML = `
      <a class="back" href="${back}"><span aria-hidden="true">←</span> ${esc(t('extEmailBack'))}</a>
      <header class="tg-form-head">
        <p class="eyebrow">${esc(t('extEmailSubs'))}</p>
        <h2 class="section-title">${esc(sub ? t('extEditEmailSub') : t('extNewEmailSub'))}</h2>
      </header>

      <div class="form-layout">
        <div class="form-sections">
          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">01</span>${esc(t('extSecIdentity'))}</h2>
            </div>
            <label class="field">
              <span>${esc(t('extName'))}</span>
              <input id="email-name" maxlength="200" value="${sub ? esc(sub.name) : ''}" />
            </label>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">02</span>${esc(t('extSecRelay'))}</h2>
            </div>
            <div class="chips" id="email-server">
              <label class="chip"><input type="radio" name="email-server" value="" ${!sub || !sub.serverId ? 'checked' : ''} /><span>${esc(t('extEmailDefaultRelay'))}</span></label>
              ${servers.map((server) => `<label class="chip"><input type="radio" name="email-server" value="${server.id}" ${sub && sub.serverId === server.id ? 'checked' : ''} /><span>${esc(server.name)} · ${esc(server.host)}</span></label>`).join('')}
            </div>
            <p class="hint">${esc(t('extEmailDefaultHint'))}</p>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">03</span>${esc(t('extSecRecipients'))}</h2>
              <span class="pill" id="email-recipients-pill">${num(sub ? (sub.recipients || []).length : 0)}</span>
            </div>
            <label class="field">
              <span>${esc(t('extRecipients'))}</span>
              <textarea id="email-recipients" rows="3" maxlength="2000">${sub ? esc((sub.recipients || []).join('\n')) : ''}</textarea>
              <small class="hint">${esc(t('extRecipientsHint'))}</small>
            </label>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">04</span>${esc(t('extSecEvents'))}</h2>
            </div>
            ${extEventChips('email-events', data.events, sub ? (sub.events || []) : [])}
            <small class="hint">${esc(t('extEventsChipsHint'))}</small>
            <div class="field ext-field-block">
              <span>${esc(t('extSeverityFilter'))}</span>
              ${extSeverityChips('email-severities', sub ? (sub.severities || []) : [])}
              <small class="hint">${esc(t('extSeverityHint'))}</small>
            </div>
          </section>
        </div>

        <aside class="side">
          <p class="aside-title">${esc(t('extSummary'))}</p>
          <div class="summary-row"><span>${esc(t('extSecRelay'))}</span><b id="email-sum-server">—</b></div>
          <div class="summary-row"><span>${esc(t('extSecRecipients'))}</span><b id="email-sum-recipients">0</b></div>
          <div class="summary-row"><span>${esc(t('extEvents'))}</span><b id="email-sum-events">${esc(t('extEventsAll'))}</b></div>
          <p class="form-error" id="email-error" role="alert" hidden></p>
          <div class="side-actions">
            <button class="btn btn-primary" id="email-save" type="button">${esc(sub ? t('save') : t('extAdd'))}</button>
            <a class="btn btn-ghost" href="${back}">${esc(t('cancel'))}</a>
          </div>
        </aside>
      </div>`;

    const error = $('#email-error');
    const fail = (message) => {
      error.hidden = false;
      error.textContent = message;
    };

    function updateSummary() {
      const selected = document.querySelector('input[name="email-server"]:checked');
      const label = selected
        ? (selected.value ? (servers.find((server) => String(server.id) === selected.value)?.name ?? t('extEmailDefaultRelay')) : t('extEmailDefaultRelay'))
        : t('extEmailDefaultRelay');
      const recipients = splitList($('#email-recipients').value);
      const events = content.querySelectorAll('#email-events input:checked').length;
      const set = (selector, value) => {
        const node = $(selector);
        if (node) node.textContent = value;
      };
      set('#email-sum-server', label);
      set('#email-sum-recipients', String(recipients.length));
      set('#email-sum-events', events ? String(events) : t('extEventsAll'));
      set('#email-recipients-pill', String(recipients.length));
    }
    updateSummary();

    content.querySelectorAll('input[name="email-server"], #email-events input').forEach((input) => {
      input.addEventListener('change', updateSummary);
    });
    $('#email-recipients').addEventListener('input', updateSummary);

    $('#email-save').addEventListener('click', async () => {
      const name = $('#email-name').value.trim();
      const recipients = splitList($('#email-recipients').value);
      const serverValue = document.querySelector('input[name="email-server"]:checked')?.value ?? '';
      const events = Array.from(content.querySelectorAll('#email-events input:checked')).map((box) => box.value);
      error.hidden = true;
      if (!name || !recipients.length) {
        fail(t('extEmailSubRequired'));
        return;
      }
      const button = $('#email-save');
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/email${sub ? `/${sub.id}` : ''}`, {
          method: sub ? 'PATCH' : 'POST',
          body: JSON.stringify({
            name,
            recipients,
            events,
            severities: Array.from(content.querySelectorAll('#email-severities input:checked')).map((box) => box.value),
            serverId: serverValue ? Number(serverValue) : null,
          }),
        });
        extensionTab = 'email';
        toast(t('savedToast'));
        window.location.hash = back;
      } catch (failure) {
        fail(failure.message);
        button.disabled = false;
      }
    });

    content.querySelectorAll('#email-name').forEach((input) => {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          $('#email-save').click();
        }
      });
    });
  }

  function extChannelPanel(kind, data, secret) {
    const labels = { webhook: t('extWebhook'), email: t('extEmail'), telegram: t('extTelegram') };
    const list = data.channels[kind] || [];
    const count = list.length === 1 ? t('extChannelOne') : t('extChannelCount', { n: num(list.length) });
    return `<section class="panel" data-ext-panel="${kind}">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">${esc(labels[kind])}</h2>
          <p class="sub">${esc(count)}</p>
        </div>
        <button class="btn btn-sm" type="button" data-ext-add="${kind}">${esc(t('extAdd'))}</button>
      </div>
      ${extTransportNote(kind, data)}
      ${kind === 'webhook' && secret ? `<div class="callout" role="status">
        <b>${esc(t('extSecretTitle'))}</b>
        <p class="hint">${esc(t('extSecretOnce'))}</p>
        <code class="secret-value">${esc(secret.secret)}</code>
      </div>` : ''}
      ${list.length ? `<ul class="chan-list">${list.map((channel) => extChannelRow(kind, channel)).join('')}</ul>` : `<p class="hint">${esc(t('extNoChannels'))}</p>`}
      ${extChannelForm(kind)}
      <p class="note">${esc(t('extensionsNote'))}</p>
    </section>`;
  }

  function splitList(value) {
    // Chat IDs and recipients arrive pasted in any shape: one per line, comma
    // separated, or space separated. All three are the same list.
    return String(value || '')
      .split(/[\s,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  async function renderDeptExtensions(content, row) {
    let data;
    try {
      data = await api(`/workspaces/${row.id}/extensions`);
    } catch (failure) {
      content.innerHTML = `<section class="panel"><p class="muted">${esc(failure.message)}</p></section>`;
      return;
    }
    const pendingSecret = extensionSecret;
    extensionSecret = null;
    const tabs = [
      { key: 'policy', label: 'extTabPolicy' },
      { key: 'transports', label: 'extTabTransports' },
      { key: 'webhook', label: 'extWebhook', count: data.channels.webhook.length },
      { key: 'email', label: 'extEmail', count: data.channels.email.length },
      { key: 'telegram', label: 'extTelegram', count: data.channels.telegram.length },
      { key: 'ai', label: 'extTabAi' },
      { key: 'health', label: 'extTabHealth' },
    ];
    // Migrate old default tab keys so bookmarks land on the new IA.
    if (extensionTab === 'smtp') extensionTab = 'transports';
    const activeTab = tabs.some((tab) => tab.key === extensionTab) ? extensionTab : 'policy';
    extensionTab = activeTab;

    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secExtensions'))}</h2><p class="sub">${esc(t('extensionsSub'))}</p></div>
      </header>

      <div class="tabbar" role="tablist" aria-label="${esc(t('secExtensions'))}">
        ${tabs.map((tab) => `<button class="tab" type="button" role="tab" id="ext-tab-${tab.key}" aria-controls="ext-panel-${tab.key}" aria-selected="${tab.key === activeTab}" tabindex="${tab.key === activeTab ? 0 : -1}">${esc(t(tab.label))}${tab.count ? `<span class="tab-count">${num(tab.count)}</span>` : ''}</button>`).join('')}
      </div>

      <div class="tabpanel" role="tabpanel" id="ext-panel-policy" aria-labelledby="ext-tab-policy" tabindex="0" ${activeTab === 'policy' ? '' : 'hidden'}>
        ${extPolicyPanel(data)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-transports" aria-labelledby="ext-tab-transports" tabindex="0" ${activeTab === 'transports' ? '' : 'hidden'}>
        ${extServersPanel(data)}
        ${extSmtpPanel(data)}
        ${extTelegramBotsPanel(data)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-webhook" aria-labelledby="ext-tab-webhook" tabindex="0" ${activeTab === 'webhook' ? '' : 'hidden'}>
        ${extChannelPanel('webhook', data, pendingSecret)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-email" aria-labelledby="ext-tab-email" tabindex="0" ${activeTab === 'email' ? '' : 'hidden'}>
        ${extEmailPanel(data, row)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-telegram" aria-labelledby="ext-tab-telegram" tabindex="0" ${activeTab === 'telegram' ? '' : 'hidden'}>
        ${extTelegramPanel(data, row)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-ai" aria-labelledby="ext-tab-ai" tabindex="0" ${activeTab === 'ai' ? '' : 'hidden'}>
        ${extAiPanel(data)}
      </div>
      <div class="tabpanel" role="tabpanel" id="ext-panel-health" aria-labelledby="ext-tab-health" tabindex="0" ${activeTab === 'health' ? '' : 'hidden'}>
        ${extHealthPanel(data)}
      </div>`;

    const selectTab = (key, focus = false) => {
      extensionTab = key;
      content.querySelectorAll('[role="tab"]').forEach((tab) => {
        const isActive = tab.id === `ext-tab-${key}`;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.tabIndex = isActive ? 0 : -1;
        if (isActive && focus) tab.focus();
      });
      content.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
        panel.hidden = panel.id !== `ext-panel-${key}`;
      });
    };

    content.querySelectorAll('[role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab.id.replace('ext-tab-', '')));
    });

    content.querySelector('.tabbar')?.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const order = Array.from(content.querySelectorAll('[role="tab"]'));
      const current = order.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      const rtl = document.documentElement.dir === 'rtl';
      let next = current;
      if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (current + 1) % order.length;
      if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (current - 1 + order.length) % order.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = order.length - 1;
      const target = order[next];
      if (target) selectTab(target.id.replace('ext-tab-', ''), true);
    });

    const reload = async () => {
      await renderDeptExtensions(content, row);
    };

    content.querySelectorAll('.switch input').forEach((input) => {
      input.addEventListener('change', () => {
        const state = input.parentElement.querySelector('.state');
        if (state) state.textContent = input.checked ? 'On' : 'Off';
        if (input.id === 'ext-ai-enabled') {
          content.querySelectorAll('#ext-panel-ai .ext-switches input').forEach((feature) => {
            feature.disabled = !input.checked;
          });
        }
      });
    });

    $('#ext-policy-save')?.addEventListener('click', async () => {
      const button = $('#ext-policy-save');
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/policy`, {
          method: 'PATCH',
          body: JSON.stringify({
            allowWebhook: $('#ext-policy-webhook')?.checked ?? true,
            allowEmail: $('#ext-policy-email')?.checked ?? true,
            allowTelegram: $('#ext-policy-telegram')?.checked ?? true,
            allowAi: $('#ext-policy-ai')?.checked ?? true,
          }),
        });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });

    const aiSave = $('#ext-ai-save');
    aiSave.addEventListener('click', async () => {
      const body = {
        enabled: $('#ext-ai-enabled').checked,
        model: $('#ext-ai-model').value.trim(),
        baseUrl: $('#ext-ai-base').value.trim(),
        dailyRequestLimit: $('#ext-ai-limit').value.trim() === '' ? null : Number($('#ext-ai-limit').value),
        allowReport: $('#ext-ai-report').checked,
        allowVerify: $('#ext-ai-verify').checked,
        allowPoc: $('#ext-ai-poc').checked,
      };
      const key = $('#ext-ai-key').value.trim();
      if (key) body.apiKey = key;
      aiSave.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/ai`, { method: 'PATCH', body: JSON.stringify(body) });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        aiSave.disabled = false;
      }
    });

    $('#ext-ai-reset')?.addEventListener('click', async () => {
      if (!window.confirm(t('extResetConfirm'))) return;
      try {
        await api(`/workspaces/${row.id}/extensions/ai`, { method: 'DELETE' });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
      }
    });

    const smtpBody = () => {
      const body = {
        enabled: $('#ext-smtp-enabled').checked,
        host: $('#ext-smtp-host').value.trim() || null,
        port: Number($('#ext-smtp-port').value || 587),
        secure: $('#ext-smtp-secure').checked,
        username: $('#ext-smtp-user').value.trim() || null,
        fromAddress: $('#ext-smtp-from').value.trim() || null,
      };
      const password = $('#ext-smtp-pass').value;
      if (password) body.password = password;
      return body;
    };

    const smtpSave = $('#ext-smtp-save');
    smtpSave.addEventListener('click', async () => {
      smtpSave.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/smtp`, { method: 'PATCH', body: JSON.stringify(smtpBody()) });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        smtpSave.disabled = false;
      }
    });

    $('#ext-smtp-test')?.addEventListener('click', async () => {
      const button = $('#ext-smtp-test');
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/smtp`, { method: 'PATCH', body: JSON.stringify(smtpBody()) });
        const result = await api(`/workspaces/${row.id}/extensions/smtp/test`, { method: 'POST' });
        toast(t('extSmtpTestOk', { host: result.host, port: result.port }));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });

    $('#ext-smtp-send')?.addEventListener('click', async () => {
      const to = $('#ext-smtp-to').value.trim();
      const button = $('#ext-smtp-send');
      if (!to) {
        toast(t('extTmplSendToRequired'), 'error');
        return;
      }
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/smtp`, { method: 'PATCH', body: JSON.stringify(smtpBody()) });
        await api(`/workspaces/${row.id}/extensions/smtp/send-test`, {
          method: 'POST',
          body: JSON.stringify({ to, sample: 'event' }),
        });
        toast(t('extTmplSent', { to }));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });

    $('#ext-smtp-reset')?.addEventListener('click', async () => {
      if (!window.confirm(t('extSmtpResetConfirm'))) return;
      try {
        await api(`/workspaces/${row.id}/extensions/smtp`, { method: 'DELETE' });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
      }
    });

    content.querySelectorAll('[data-ext-add]').forEach((button) => {
      button.addEventListener('click', () => {
        const kind = button.dataset.extAdd;
        const form = $(`#ext-form-${kind}`);
        if (!form) return;
        form.hidden = false;
        button.hidden = true;
        if (kind === 'bot') {
          $('#ext-bot-name').value = '';
          $('#ext-bot-token').value = '';
        }
        if (kind === 'smtp-server') {
          ['#ext-server-name', '#ext-server-host', '#ext-server-user', '#ext-server-pass', '#ext-server-from'].forEach((selector) => {
            const field = $(selector);
            if (field) field.value = '';
          });
          if ($('#ext-server-port')) $('#ext-server-port').value = '587';
          if ($('#ext-server-secure')) $('#ext-server-secure').checked = false;
        }
        form.querySelector('input')?.focus();
      });
    });

    content.querySelectorAll('[data-ext-cancel]').forEach((button) => {
      button.addEventListener('click', () => {
        const kind = button.dataset.extCancel;
        const form = $(`#ext-form-${kind}`);
        if (form) form.hidden = true;
        const add = content.querySelector(`[data-ext-add="${kind}"]`);
        if (add) add.hidden = false;
      });
    });

    $('#ext-bot-create')?.addEventListener('click', async () => {
      const name = $('#ext-bot-name').value.trim();
      const botToken = $('#ext-bot-token').value.trim();
      if (!name || !botToken) {
        toast(t('extBotRequired'), 'error');
        return;
      }
      const button = $('#ext-bot-create');
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/telegram-bots`, {
          method: 'POST',
          body: JSON.stringify({ name, botToken }),
        });
        extensionTab = 'telegram';
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });

    content.querySelectorAll('[data-tg-bot]').forEach((button) => {
      button.addEventListener('click', async () => {
        const action = button.dataset.tgBot;
        if (action === 'delete' && !window.confirm(t('extBotDeleteConfirm'))) return;
        button.disabled = true;
        try {
          await api(
            `/workspaces/${row.id}/extensions/telegram-bots/${button.dataset.id}${action === 'verify' ? '/verify' : ''}`,
            { method: action === 'delete' ? 'DELETE' : 'POST' },
          );
          toast(t('savedToast'));
          await reload();
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });

    $('#ext-server-create')?.addEventListener('click', async () => {
      const name = $('#ext-server-name').value.trim();
      const host = $('#ext-server-host').value.trim();
      const fromAddress = $('#ext-server-from').value.trim();
      if (!name || !host || !fromAddress) {
        toast(t('extServerRequired'), 'error');
        return;
      }
      const button = $('#ext-server-create');
      button.disabled = true;
      try {
        await api(`/workspaces/${row.id}/extensions/email-servers`, {
          method: 'POST',
          body: JSON.stringify({
            name,
            host,
            port: Number($('#ext-server-port').value || 587),
            secure: $('#ext-server-secure').checked,
            username: $('#ext-server-user').value.trim() || null,
            password: $('#ext-server-pass').value || null,
            fromAddress,
          }),
        });
        toast(t('savedToast'));
        await reload();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });

    content.querySelectorAll('[data-server-action]').forEach((button) => {
      button.addEventListener('click', async () => {
        const action = button.dataset.serverAction;
        if (action === 'delete' && !window.confirm(t('extServerDeleteConfirm'))) return;
        button.disabled = true;
        try {
          await api(
            `/workspaces/${row.id}/extensions/email-servers/${button.dataset.id}${action === 'test' ? '/test' : ''}`,
            { method: action === 'delete' ? 'DELETE' : 'POST' },
          );
          toast(t('savedToast'));
          await reload();
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });

    content.querySelectorAll('[data-ext-create]').forEach((button) => {
      button.addEventListener('click', async () => {
        const kind = button.dataset.extCreate;
        const events = splitList($(`#ext-${kind}-events`)?.value);
        const body = { name: $(`#ext-${kind}-name`)?.value.trim() || '', events };
        if (kind === 'webhook') {
          body.url = $('#ext-webhook-url').value.trim();
          body.severities = Array.from(content.querySelectorAll('#ext-webhook-severities input:checked')).map((box) => box.value);
        }
        if (kind === 'email') body.recipients = splitList($('#ext-email-recipients').value);
        button.disabled = true;
        try {
          const created = await api(`/workspaces/${row.id}/extensions/${kind === 'webhook' ? 'webhooks' : kind}`, {
            method: 'POST',
            body: JSON.stringify(body),
          });
          if (kind === 'webhook' && created.secret) {
            extensionSecret = { secret: created.secret };
          }
          extensionTab = kind;
          toast(t('savedToast'));
          await reload();
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });

    content.querySelectorAll('[data-ext-action]').forEach((button) => {
      button.addEventListener('click', async () => {
        const { extAction: action, ext, id } = button.dataset;
        const base = `/workspaces/${row.id}/extensions/${ext === 'webhook' ? 'webhooks' : ext}/${id}`;
        if (action === 'delete' && !window.confirm(t('extDeleteConfirm'))) return;
        button.disabled = true;
        try {
          if (action === 'delete') await api(base, { method: 'DELETE' });
          else await api(`${base}/${action}`, { method: 'POST' });
          toast(t('savedToast'));
          await reload();
        } catch (failure) {
          toast(failure.message, 'error');
          button.disabled = false;
        }
      });
    });
  }

  async function renderTelegramForm(content, row, subId) {
    const back = `#/departments/${row.id}/extensions`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/extensions`);
    } catch (failure) {
      content.innerHTML = `<section class="panel"><p class="muted">${esc(failure.message)}</p></section>`;
      return;
    }
    const bots = data.telegramBots || [];
    const sub = subId === null ? null : (data.channels.telegram || []).find((item) => item.id === subId);
    if (subId !== null && !sub) {
      content.innerHTML = `
        <a class="back" href="${back}"><span aria-hidden="true">←</span> ${esc(t('extTgBack'))}</a>
        <section class="panel"><p class="muted">${esc(t('extSubscriptionNotFound'))}</p></section>`;
      return;
    }
    // Returning through the back link lands on the Telegram tab, not on whichever
    // tab the operator last used.
    extensionTab = 'telegram';

    content.innerHTML = `
      <a class="back" href="${back}"><span aria-hidden="true">←</span> ${esc(t('extTgBack'))}</a>
      <header class="tg-form-head">
        <p class="eyebrow">${esc(t('extTgSubscriptions'))}</p>
        <h2 class="section-title">${esc(sub ? t('extEditSubscription') : t('extNewSubscription'))}</h2>
      </header>

      <div class="form-layout">
        <div class="form-sections">
          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">01</span>${esc(t('extSecIdentity'))}</h2>
            </div>
            <label class="field">
              <span>${esc(t('extName'))}</span>
              <input id="tg-name" maxlength="200" value="${sub ? esc(sub.name) : ''}" />
            </label>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">02</span>${esc(t('extSecBot'))}</h2>
            </div>
            ${bots.length ? extBotChips('tg-bot', bots, sub ? sub.botId : (bots[0]?.id ?? null)) : `<p class="callout">${esc(t('extNoBotsHint'))}</p>`}
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">03</span>${esc(t('extSecRecipients'))}</h2>
              <span class="pill" id="tg-recipients-pill">${num(sub ? (sub.chatIds || []).length : 0)}</span>
            </div>

            <div class="field">
              <span>${esc(t('extTgKnown'))}</span>
              <div id="tg-picker" class="chat-picker"><p class="hint">${esc(t('extTgKnownLoading'))}</p></div>
              <small class="hint" id="tg-selected"></small>
              <small class="hint">${esc(t('extTgKnownHint'))}</small>
            </div>

            <div class="ext-divider"></div>

            <div class="panel-grid">
              <label class="field">
                <span>${esc(t('extTgChats'))}</span>
                <textarea id="tg-chats" rows="3" maxlength="1000">${sub ? esc((sub.chatIds || []).join('\n')) : ''}</textarea>
                <small class="hint">${esc(t('extChatIdsHint'))}</small>
              </label>
              <div class="field">
                <span>${esc(t('extTgNames'))}</span>
                <div class="lookup-row">
                  <button class="btn btn-ghost btn-sm" id="tg-lookup-btn" type="button">${esc(t('extTgLookup'))}</button>
                </div>
                <small class="hint">${esc(t('extTgLookupHint'))}</small>
                <div id="tg-lookup"></div>
              </div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2 class="panel-title section-step"><span class="step-num">04</span>${esc(t('extSecEvents'))}</h2>
            </div>
            ${extEventChips('tg-events', data.events, sub ? (sub.events || []) : [])}
            <small class="hint">${esc(t('extEventsChipsHint'))}</small>
            <div class="field ext-field-block">
              <span>${esc(t('extSeverityFilter'))}</span>
              ${extSeverityChips('tg-severities', sub ? (sub.severities || []) : [])}
              <small class="hint">${esc(t('extSeverityHint'))}</small>
            </div>
          </section>
        </div>

        <aside class="side">
          <p class="aside-title">${esc(t('extSummary'))}</p>
          <div class="summary-row"><span>${esc(t('extTgBot'))}</span><b id="tg-sum-bot">—</b></div>
          <div class="summary-row"><span>${esc(t('extSecRecipients'))}</span><b id="tg-sum-chats">0</b></div>
          <div class="summary-row"><span>${esc(t('extEvents'))}</span><b id="tg-sum-events">${esc(t('extEventsAll'))}</b></div>
          <p class="form-error" id="tg-error" role="alert" hidden></p>
          <div class="side-actions">
            <button class="btn btn-primary" id="tg-save" type="button" ${bots.length ? '' : 'disabled'}>${esc(sub ? t('save') : t('extAdd'))}</button>
            <a class="btn btn-ghost" href="${back}">${esc(t('cancel'))}</a>
          </div>
        </aside>
      </div>`;

    const error = $('#tg-error');
    const fail = (message) => {
      error.hidden = false;
      error.textContent = message;
    };

    const titles = { ...(sub?.chatTitles || {}) };
    const photos = {};
    const problems = {};
    const renderLookup = () => {
      const box = $('#tg-lookup');
      if (!box) return;
      const ids = splitList($('#tg-chats').value);
      if (!ids.length) {
        box.innerHTML = `<p class="hint">${esc(t('extTgLookupNoIds'))}</p>`;
        return;
      }
      box.innerHTML = `<ul class="lookup-list">${ids.map((id) => {
        const title = titles[id];
        const photo = photos[id];
        const problem = problems[id];
        const badge = photo
          ? `<img class="lookup-avatar" src="${esc(photo)}" alt="" />`
          : problem
            ? `<span class="lookup-avatar lookup-error" aria-hidden="true">!</span>`
            : title
              ? `<span class="lookup-avatar lookup-initials" aria-hidden="true">${esc(title.trim().slice(0, 1).toUpperCase())}</span>`
              : `<span class="lookup-avatar lookup-avatar-empty" aria-hidden="true"></span>`;
        const label = title
          ? esc(title)
          : `<span class="muted">${esc(problem || t('extTgLookupUnknown'))}</span>`;
        return `<li>${badge}<span class="mono">${esc(id)}</span><span class="lookup-name">${label}</span></li>`;
      }).join('')}</ul>`;
    };

    function updateSummary() {
      const botId = document.querySelector('input[name="tg-bot"]:checked')?.value;
      const bot = bots.find((item) => String(item.id) === botId);
      const ids = splitList($('#tg-chats').value);
      const events = content.querySelectorAll('#tg-events input:checked').length;
      const set = (selector, value) => {
        const node = $(selector);
        if (node) node.textContent = value;
      };
      set('#tg-sum-bot', bot ? bot.name : '—');
      set('#tg-sum-chats', String(ids.length));
      set('#tg-sum-events', events ? String(events) : t('extEventsAll'));
      set('#tg-recipients-pill', String(ids.length));
    }

    renderLookup();
    updateSummary();

    const selectedIds = () => new Set(splitList($('#tg-chats').value));
    const syncCards = () => {
      const selected = selectedIds();
      content.querySelectorAll('.chat-card').forEach((card) => {
        card.setAttribute('aria-pressed', selected.has(card.dataset.chatId) ? 'true' : 'false');
      });
      const counter = $('#tg-selected');
      if (counter) {
        counter.textContent = selected.size && content.querySelector('.chat-card')
          ? t('extTgSelected', { n: num(selected.size) })
          : '';
      }
      updateSummary();
    };

    const loadChats = async () => {
      const picker = $('#tg-picker');
      if (!picker) return;
      const botId = document.querySelector('input[name="tg-bot"]:checked')?.value;
      if (!botId) {
        picker.innerHTML = `<p class="hint">${esc(t('extTgBotRequired'))}</p>`;
        return;
      }
      picker.innerHTML = `<p class="hint">${esc(t('extTgKnownLoading'))}</p>`;
      try {
        const result = await api(`/workspaces/${row.id}/extensions/telegram-bots/${botId}/chats`);
        const chats = result.chats || [];
        chats.forEach((chat) => {
          titles[chat.id] = chat.title;
          if (chat.photo) photos[chat.id] = chat.photo;
        });
        if (result.unavailable) {
          picker.innerHTML = `<p class="callout">${esc(t('extTgKnownUnavailable'))}</p>`;
          return;
        }
        if (!chats.length) {
          picker.innerHTML = `<p class="hint">${esc(t('extTgKnownEmpty'))}</p>`;
          return;
        }
        picker.innerHTML = chats.map((chat) => `<button class="chat-card" type="button" data-chat-id="${esc(chat.id)}" aria-pressed="false">
          ${chat.photo ? `<img class="chat-avatar" src="${esc(chat.photo)}" alt="" />` : `<span class="chat-avatar chat-avatar-empty" aria-hidden="true"></span>`}
          <span class="chat-body"><b>${esc(chat.title)}</b><small>${esc(chat.username ? `@${chat.username}` : chat.type)}</small></span>
          <span class="chat-check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </button>`).join('');
        syncCards();
        renderLookup();
      } catch (failure) {
        picker.innerHTML = `<p class="callout">${esc(failure.message)}</p>`;
      }
    };

    $('#tg-picker').addEventListener('click', (event) => {
      const card = event.target.closest('.chat-card');
      if (!card) return;
      const selected = selectedIds();
      const id = card.dataset.chatId;
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      $('#tg-chats').value = [...selected].join('\n');
      syncCards();
      renderLookup();
    });

    content.querySelectorAll('input[name="tg-bot"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        updateSummary();
        Object.keys(problems).forEach((key) => delete problems[key]);
        void loadChats();
        void runLookup(true);
      });
    });

    content.querySelectorAll('#tg-events input').forEach((box) => {
      box.addEventListener('change', updateSummary);
    });

    let lookupTimer = null;
    let lookupSeq = 0;
    const runLookup = async (force = false) => {
      error.hidden = true;
      const ids = splitList($('#tg-chats').value);
      const botId = document.querySelector('input[name="tg-bot"]:checked')?.value;
      if (!ids.length || !botId) {
        renderLookup();
        return;
      }
      // Auto mode only asks for IDs that still have no picture: a known chat costs
      // nothing, and a failed one keeps its red badge until the operator retries.
      const targets = (force ? ids : ids.filter((id) => !photos[id])).slice(0, 20);
      if (!targets.length) {
        renderLookup();
        return;
      }
      const seq = ++lookupSeq;
      const button = $('#tg-lookup-btn');
      if (button) button.disabled = true;
      try {
        const result = await api(`/workspaces/${row.id}/extensions/telegram-bots/${botId}/resolve-chats`, {
          method: 'POST',
          body: JSON.stringify({ chatIds: targets }),
        });
        if (seq !== lookupSeq) return;
        (result.results || []).forEach((item) => {
          if (item.ok) {
            titles[item.chatId] = item.title;
            if (item.photo) photos[item.chatId] = item.photo;
            delete problems[item.chatId];
          } else {
            problems[item.chatId] = item.error || t('extTgLookupUnknown');
          }
        });
        renderLookup();
      } catch (failure) {
        if (seq === lookupSeq) fail(failure.message);
      } finally {
        if (seq === lookupSeq && button) button.disabled = false;
      }
    };

    $('#tg-chats').addEventListener('input', () => {
      renderLookup();
      syncCards();
      clearTimeout(lookupTimer);
      lookupTimer = setTimeout(() => void runLookup(), 700);
    });

    $('#tg-lookup-btn').addEventListener('click', () => void runLookup(true));

    $('#tg-save').addEventListener('click', async () => {
      const name = $('#tg-name').value.trim();
      const chatIds = splitList($('#tg-chats').value);
      const botId = document.querySelector('input[name="tg-bot"]:checked')?.value;
      const events = Array.from(content.querySelectorAll('#tg-events input:checked')).map((box) => box.value);
      error.hidden = true;
      if (!name || !chatIds.length) {
        fail(t('extTgRequired'));
        return;
      }
      if (!botId) {
        fail(t('extTgBotRequired'));
        return;
      }
      const button = $('#tg-save');
      button.disabled = true;
      try {
        const chatTitles = Object.fromEntries(
          chatIds.filter((id) => titles[id]).map((id) => [id, titles[id]]),
        );
        await api(`/workspaces/${row.id}/extensions/telegram${sub ? `/${sub.id}` : ''}`, {
          method: sub ? 'PATCH' : 'POST',
          body: JSON.stringify({ name, botId: Number(botId), chatIds, events, chatTitles, severities: Array.from(content.querySelectorAll('#tg-severities input:checked')).map((box) => box.value) }),
        });
        extensionTab = 'telegram';
        toast(t('savedToast'));
        window.location.hash = back;
      } catch (failure) {
        fail(failure.message);
        button.disabled = false;
      }
    });

    content.querySelectorAll('#tg-name').forEach((input) => {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          $('#tg-save').click();
        }
      });
    });

    if (bots.length) {
      void loadChats();
      void runLookup();
    }
  }

  async function renderDeptSettings(content, row) {
    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secSettings'))}</h2><p class="sub">${esc(t('settingsSubDept'))}</p></div>
      </header>

      <section class="ov-panel" aria-labelledby="dept-identity-title">
        <div class="ov-panel-head">
          <h2 class="ov-panel-title" id="dept-identity-title">${esc(t('renameTitle'))}</h2>
        </div>
        <div class="card-pad">
          <div class="settings-identity">
            <span class="dept-logo" aria-hidden="true">${logoMarkup(row, 56)}</span>
            <label class="field"><span>${esc(t('rvName'))}</span><input id="dept-name" maxlength="120" value="${esc(row.name)}" /></label>
          </div>
          <div class="dept-hero-actions section-actions">
            <button class="btn btn-primary" id="dept-rename" type="button">${esc(t('save'))}</button>
            <button class="btn btn-ghost" data-detail-action="logo" type="button">${esc(t('deptLogo'))}</button>
            ${row.logoDataUrl ? `<button class="btn btn-ghost" id="dept-logo-clear" type="button">${esc(t('deptLogoRemove'))}</button>` : ''}
            <input type="file" accept="image/png,image/jpeg,image/webp" id="detail-logo-input" hidden />
          </div>
        </div>
      </section>

      <section class="ov-panel" aria-labelledby="dept-lifecycle-title">
        <div class="ov-panel-head">
          <h2 class="ov-panel-title" id="dept-lifecycle-title">${esc(t('statusTitle'))}</h2>
          ${statusPill(row)}
        </div>
        <div class="card-pad">
          <p class="muted small">${esc(t('statusSub'))}</p>
          ${row.isDefault ? `<p class="ov-empty">${esc(t('defaultDeptNote'))}</p>` : ''}
          <div class="dept-hero-actions section-actions">
            <button class="btn" data-detail-action="${row.status === 'active' ? 'suspend' : 'activate'}" type="button" ${row.isDefault && row.status === 'active' ? 'disabled' : ''}>${esc(row.status === 'active' ? t('deptSuspend') : t('deptActivate'))}</button>
            <button class="btn btn-danger" data-detail-action="delete" type="button" ${row.isDefault ? 'disabled' : ''}>${esc(t('deptDelete'))}</button>
          </div>
        </div>
      </section>`;

    $('#dept-rename').addEventListener('click', async () => {
      const name = $('#dept-name').value.trim();
      if (name.length < 2) { toast(t('wizNameError'), 'error'); return; }
      try {
        await api(`/workspaces/${row.id}`, { method: 'PATCH', body: JSON.stringify({ name }) });
        toast(t('savedToast'));
        state.loaded = false;
        await loadDepartments(true);
        await renderRoute();
      } catch (failure) { toast(failure.message, 'error'); }
    });
    const input = $('#detail-logo-input');
    input.addEventListener('change', () => void uploadLogo(row.id, input));
    $('#dept-logo-clear')?.addEventListener('click', async () => {
      try {
        await api(`/workspaces/${row.id}/logo`, { method: 'PATCH', body: JSON.stringify({ logo: null }) });
        toast(t('logoUpdated'));
        state.loaded = false;
        await loadDepartments(true);
        await renderRoute();
      } catch (failure) { toast(failure.message, 'error'); }
    });
    content.querySelectorAll('[data-detail-action]').forEach((button) => {
      button.addEventListener('click', () => departmentAction(button.dataset.detailAction, row.id, button));
    });
  }

  async function renderDeptActivity(content, row) {
    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secActivity'))}</h2><p class="sub">${esc(t('auditSub'))}</p></div>
        <div class="topbar-actions">
          <button class="btn btn-ghost" id="dept-audit-verify" type="button">${esc(t('verifyChain'))}</button>
          <button class="btn btn-ghost" id="dept-audit-json" type="button">${esc(t('exportJson'))}</button>
          <button class="btn btn-primary" id="dept-audit-csv" type="button">${esc(t('exportCsv'))}</button>
        </div>
      </header>

      <section class="ov-panel" aria-labelledby="dept-audit-title">
        <div class="ov-panel-head">
          <h2 class="ov-panel-title" id="dept-audit-title">${esc(t('secActivity'))}</h2>
          <span class="reg-count" id="dept-audit-count"></span>
        </div>
        <div class="reg-toolbar">
          <label class="field reg-date"><span>${esc(t('colFrom'))}</span><input id="dept-audit-from" type="date" /></label>
          <label class="field reg-date"><span>${esc(t('colTo'))}</span><input id="dept-audit-to" type="date" /></label>
          <button class="btn btn-sm" id="dept-audit-refresh" type="button">${esc(t('apply'))}</button>
          <a class="ov-panel-link" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>${esc(t('colTime'))}</th><th>${esc(t('colActor'))}</th><th>${esc(t('colEntry'))}</th><th>${esc(t('colOutcome'))}</th><th>${esc(t('colReason'))}</th></tr></thead>
          <tbody id="dept-audit-body"><tr><td colspan="5" class="muted">…</td></tr></tbody>
        </table></div>
        <p class="ov-empty" id="dept-audit-note"></p>
      </section>`;

    const state2 = { from: '', to: '' };
    const query = (extra = {}) => {
      const params = new URLSearchParams({ limit: '50', workspaceId: String(row.id), ...extra });
      if (state2.from) params.set('from', new Date(`${state2.from}T00:00:00`).toISOString());
      if (state2.to) params.set('to', new Date(`${state2.to}T23:59:59`).toISOString());
      return params.toString();
    };

    const paint = async () => {
      const body = $('#dept-audit-body');
      body.innerHTML = `<tr><td colspan="5" class="muted">…</td></tr>`;
      try {
        const result = await api(`/audit?${query()}`);
        const entries = result.entries || [];
        const count = $('#dept-audit-count');
        if (count) count.textContent = t('deptChartMeta', { n: num(entries.length) });
        body.innerHTML = entries.length
          ? entries.map((entry) => `<tr>
            <td class="mono muted">${esc(fmtDate(entry.occurredAt || entry.createdAt))}</td>
            <td>${esc(entry.actorUsername || '—')}</td>
            <td><span class="mono">${esc(entry.action)}</span>${entry.summary ? `<span class="entry-summary">${esc(entry.summary)}</span>` : ''}${entry.targetType ? ` <span class="muted">${esc(entry.targetType)}${entry.targetId ? '#' + esc(entry.targetId) : ''}</span>` : ''}</td>
            <td><span class="pill ${entry.outcome === 'success' ? 'ok' : 'warn'}">${esc(entry.outcome === 'success' ? t('outcomeSuccess') : entry.outcome === 'denied' ? t('outcomeDenied') : t('outcomeFailure'))}</span></td>
            <td class="muted">${esc(entry.reason || '—')}</td>
          </tr>`).join('')
          : `<tr><td colspan="5" class="muted">${esc(t('noEntries'))}</td></tr>`;
      } catch (failure) {
        body.innerHTML = `<tr><td colspan="5" class="muted">${esc(failure.message)}</td></tr>`;
      }
    };

    ['from', 'to'].forEach((key) => {
      content.querySelector(`#dept-audit-${key}`)?.addEventListener('change', (event) => {
        state2[key] = event.target.value;
        void paint();
      });
    });
    content.querySelector('#dept-audit-refresh')?.addEventListener('click', () => void paint());
    await paint();

    $('#dept-audit-verify').addEventListener('click', async () => {
      try {
        const result = await api(`/audit/verify?${query()}`);
        $('#dept-audit-note').textContent = result.ok
          ? t('chainOk', { n: num(result.checked) })
          : t('chainBroken', { id: result.brokenAt, reason: result.reason || '' });
      } catch (failure) { $('#dept-audit-note').textContent = failure.message; }
    });
    const download = async (format) => {
      const response = await fetch(`/api/audit/evidence?${query(format ? { format } : {})}`, {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      if (!response.ok) { toast(t('exportFailed', { status: response.status }), 'error'); return; }
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `cvem-evidence-${row.id}.${format || 'json'}`;
      link.click();
      URL.revokeObjectURL(link.href);
    };
    $('#dept-audit-json').addEventListener('click', () => void download(''));
    $('#dept-audit-csv').addEventListener('click', () => void download('csv'));
  }

  async function renderDeptReports(content, row) {
    content.innerHTML = `
      <header class="page-head">
        <div><h2 class="section-title">${esc(t('secReports'))}</h2><p class="sub">${esc(t('reportsSub'))}</p></div>
      </header>

      <div class="report-grid">
        <section class="ov-panel" aria-labelledby="report-summary-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="report-summary-title">${esc(t('reportSummary'))}</h2>
          </div>
          <div class="card-pad">
            <p class="muted small">${esc(t('reportSummarySub'))}</p>
            <dl class="report-facts">
              <div><dt>${esc(t('deptAssets'))}</dt><dd>${num(row.assetCount)}</dd></div>
              <div><dt>${esc(t('deptFindings'))}</dt><dd>${num(row.findings)}</dd></div>
              <div><dt>${esc(t('statCritical'))}</dt><dd class="is-crit">${num(row.criticalOpen)}</dd></div>
            </dl>
            <div class="dept-hero-actions section-actions">
              <button class="btn btn-primary" id="report-csv" type="button">${esc(t('downloadCsv'))}</button>
            </div>
          </div>
        </section>

        <section class="ov-panel" aria-labelledby="report-evidence-title">
          <div class="ov-panel-head">
            <h2 class="ov-panel-title" id="report-evidence-title">${esc(t('reportEvidence'))}</h2>
          </div>
          <div class="card-pad">
            <p class="muted small">${esc(t('reportEvidenceSub'))}</p>
            <div class="dept-hero-actions section-actions">
              <button class="btn" id="report-evidence" type="button">${esc(t('exportJson'))}</button>
              <button class="btn btn-ghost" id="report-evidence-csv" type="button">${esc(t('exportCsv'))}</button>
            </div>
            <p class="section-actions"><a class="ov-panel-link" href="#/audit/${row.id}">${esc(t('openAudit'))} →</a></p>
          </div>
        </section>
      </div>`;

    $('#report-csv').addEventListener('click', () => {
      const header = ['department', 'schema', 'status', 'assets', 'findings', 'open_findings', 'critical_open', 'members', 'last_activity'];
      const values = [row.name, row.schemaName || '', row.status, row.assetCount, row.findings, row.openFindings, row.criticalOpen, row.userCount, row.lastActivityAt || ''];
      const csv = `${header.join(',')}\r\n${values.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')}\r\n`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      link.download = `cvem-department-${row.id}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    });
    const evidence = async (format) => {
      const params = new URLSearchParams({ workspaceId: String(row.id) });
      if (format) params.set('format', format);
      const response = await fetch(`/api/audit/evidence?${params}`, { headers: { Authorization: `Bearer ${state.token}` } });
      if (!response.ok) { toast(t('exportFailed', { status: response.status }), 'error'); return; }
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `cvem-evidence-${row.id}.${format || 'json'}`;
      link.click();
      URL.revokeObjectURL(link.href);
    };
    $('#report-evidence').addEventListener('click', () => void evidence(''));
    $('#report-evidence-csv').addEventListener('click', () => void evidence('csv'));
  }

  async function uploadLogo(id, input) {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error(t('logoInvalidType'));
      if (file.size > 1_500_000) throw new Error(t('logoTooLarge'));
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error(t('logoUnreadable')));
        reader.readAsDataURL(file);
      });
      const image = await new Promise((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error(t('logoInvalidImage')));
        element.src = dataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const context = canvas.getContext('2d');
      const side = Math.min(image.width, image.height);
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 128, 128);
      await api(`/workspaces/${id}/logo`, { method: 'PATCH', body: JSON.stringify({ logo: canvas.toDataURL('image/png') }) });
      state.loaded = false;
      await reloadDepartments();
      toast(t('logoUpdated'));
    } catch (failure) {
      toast(failure.message, 'error');
    } finally {
      input.value = '';
    }
  }

  async function reloadDepartments() {
    try {
      await loadDepartments(true);
      const route = currentRoute();
      if (route.page === 'departments' && !route.param) renderDepartmentsPage($('#main'));
      else await renderRoute();
    } catch (failure) {
      toast(failure.message, 'error');
    }
  }

  async function departmentAction(action, id, button) {
    const row = state.departments.find((item) => item.id === id);
    if (action === 'audit') {
      window.location.hash = `#/audit/${id}`;
      return;
    }
    if (action === 'logo') {
      const detailInput = $('#detail-logo-input');
      if (detailInput) detailInput.click();
      else document.querySelector(`[data-logo-input="${id}"]`)?.click();
      return;
    }
    try {
      button.disabled = true;
      if (action === 'delete') {
        if (!window.confirm(t('deleteConfirm', { name: row?.name ?? id }))) { button.disabled = false; return; }
        await api(`/workspaces/${id}`, { method: 'DELETE' });
        toast(t('deleted'));
        state.loaded = false;
        window.location.hash = '#/departments';
        await reloadDepartments();
        return;
      }
      const status = action === 'suspend' ? 'suspended' : 'active';
      await api(`/workspaces/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason: 'Changed from the Xeander Platform console' }),
      });
      toast(status === 'active' ? t('activatedToast') : t('suspendedToast'));
      state.loaded = false;
      await reloadDepartments();
    } catch (failure) {
      toast(failure.message, 'error');
      button.disabled = false;
    }
  }

  /* ------------------------------ wizard ------------------------------- */

  /**
   * Create-department form on one page, after the reference. The administrator
   * account is optional: a username creates it, and then the password (8+) is
   * required. The password is never pre-filled.
   */
  function renderCreateWizard(main) {
    main.innerHTML = `
      <div class="dept-found">
        <aside class="dept-found-rail" aria-label="${esc(t('newFoundRail'))}">
          <a class="aud-stage-back" href="#/departments">${esc(t('newFoundBack'))}</a>
          <h1>${esc(t('newPageTitle'))}</h1>
          <p class="dept-found-lede">${esc(t('newSub'))}</p>
          <ol class="dept-found-steps">
            <li><span>1</span><p>${esc(t('newFoundStep1'))}</p></li>
            <li><span>2</span><p>${esc(t('newFoundStep2'))}</p></li>
            <li><span>3</span><p>${esc(t('newFoundStep3'))}</p></li>
          </ol>
          <div class="dept-found-live" aria-live="polite">
            <span>${esc(t('newFoundNameLive'))}</span>
            <b data-found-name>—</b>
          </div>
        </aside>
        <section class="dept-found-panel">
          <form class="dept-found-form" id="new-form" novalidate>
            <section class="dept-found-block" aria-labelledby="new-details-title">
              <header class="dept-found-block-head">
                <h2 id="new-details-title">${esc(t('newDetailsTitle'))}</h2>
                <span class="dept-found-tag is-required">${esc(t('newRequired'))}</span>
              </header>
              <div class="field">
                <label class="dept-found-label" for="wiz-name">${esc(t('wizName'))}</label>
                <input class="input dept-found-input" id="wiz-name" name="name" maxlength="120" placeholder="${esc(t('wizNamePlaceholder'))}" autocomplete="off" aria-required="true" aria-describedby="wiz-name-hint wiz-name-error" />
                <small class="hint" id="wiz-name-hint">${esc(t('wizNameHint'))}</small>
                <small class="error-text" id="wiz-name-error" hidden></small>
              </div>
            </section>

            <section class="dept-found-block" aria-labelledby="new-admin-title">
              <header class="dept-found-block-head">
                <h2 id="new-admin-title">${esc(t('newAdminTitle'))}</h2>
                <span class="dept-found-tag">${esc(t('newOptional'))}</span>
              </header>
              <p class="dept-found-note">${esc(t('wizManagerSub'))}</p>
              <div class="dept-found-grid">
                <div class="field dept-found-wide">
                  <label class="dept-found-label" for="wiz-manager">${esc(t('wizUsername'))}</label>
                  <input class="input dept-found-input" id="wiz-manager" name="username" maxlength="32" placeholder="${esc(t('wizUsernamePlaceholder'))}" autocomplete="off" aria-describedby="wiz-manager-hint wiz-manager-error" />
                </div>
                <div class="field">
                  <label class="dept-found-label" for="wiz-password">${esc(t('wizPassword'))}</label>
                  <div class="dept-found-secret">
                    <input class="input dept-found-input" id="wiz-password" name="password" type="password" maxlength="128" placeholder="${esc(t('wizPasswordPlaceholder'))}" autocomplete="new-password" aria-describedby="wiz-manager-hint" />
                    <button class="dept-found-toggle" id="wiz-toggle" type="button" aria-controls="wiz-password" aria-pressed="false" aria-label="${esc(t('newShowPassword'))}">
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                  </div>
                </div>
                <div class="field">
                  <label class="dept-found-label" for="wiz-password-confirm">${esc(t('wizPasswordConfirm'))}</label>
                  <input class="input dept-found-input" id="wiz-password-confirm" name="confirm" type="password" maxlength="128" placeholder="${esc(t('wizPasswordPlaceholder'))}" autocomplete="new-password" aria-describedby="wiz-confirm-error" />
                  <small class="error-text" id="wiz-confirm-error" hidden></small>
                </div>
              </div>
              <small class="hint" id="wiz-manager-hint">${esc(t('wizManagerHint'))}</small>
              <small class="error-text" id="wiz-manager-error" hidden></small>
            </section>

            <div class="dept-found-foot">
              <a class="btn btn-ghost" href="#/departments">${esc(t('cancel'))}</a>
              <button class="btn btn-primary" id="wiz-create" type="submit">${esc(t('createDepartment'))}</button>
            </div>
          </form>
        </section>
      </div>`;

    const nameInput = $('#wiz-name');
    const usernameInput = $('#wiz-manager');
    const passwordInput = $('#wiz-password');
    const confirmInput = $('#wiz-password-confirm');
    const toggle = $('#wiz-toggle');
    const liveName = main.querySelector('[data-found-name]');
    const syncLiveName = () => {
      if (!liveName) return;
      const value = nameInput.value.trim();
      liveName.textContent = value || '—';
    };
    nameInput.addEventListener('input', syncLiveName);
    syncLiveName();
    toggle.addEventListener('click', () => {
      const reveal = passwordInput.type === 'password';
      passwordInput.type = reveal ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(reveal));
      toggle.setAttribute('aria-label', reveal ? t('newHidePassword') : t('newShowPassword'));
    });

    const setError = (input, errorId, message) => {
      const error = $(`#${errorId}`);
      error.textContent = message;
      error.hidden = !message;
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };

    $('#new-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      const confirm = confirmInput.value;

      const nameError = name.length >= 2 ? '' : t('wizNameError');
      const managerError = username
        ? (username.length >= 3 && password.length >= 8 ? '' : t('wizManagerError'))
        : (password ? t('wizManagerError') : '');
      const confirmError = (password || confirm) && confirm !== password ? t('wizPasswordMismatch') : '';

      setError(nameInput, 'wiz-name-error', nameError);
      setError(usernameInput, 'wiz-manager-error', managerError);
      setError(confirmInput, 'wiz-confirm-error', confirmError);

      if (nameError || managerError || confirmError) {
        (nameError ? nameInput : managerError ? usernameInput : confirmInput).focus();
        return;
      }
      void createDepartment({ name, managerUsername: username, managerPassword: password });
    });
  }

  async function createDepartment({ name, managerUsername, managerPassword }) {
    const button = $('#wiz-create');
    button.disabled = true;
    button.textContent = t('creating');
    const warnings = [];
    try {
      const workspace = await api('/workspaces', { method: 'POST', body: JSON.stringify({ name }) });
      try {
        await api(`/workspaces/${workspace.id}/provision`, { method: 'POST' });
      } catch (failure) {
        warnings.push(t('provisionWarning', { error: failure.message }));
      }
      if (managerUsername) {
        try {
          await api('/users', {
            method: 'POST',
            body: JSON.stringify({
              username: managerUsername,
              password: managerPassword,
              role: 'manager',
              workspaceId: workspace.id,
              scopeAll: true,
            }),
          });
        } catch (failure) {
          warnings.push(t('managerWarning', { error: failure.message }));
        }
      }
      state.loaded = false;
      toast(warnings.length ? warnings.join(' — ') : t('createdToast', { name }), warnings.length ? 'error' : '');
      window.location.hash = '#/departments';
    } catch (failure) {
      toast(failure.message, 'error');
      button.disabled = false;
      button.textContent = t('createDepartment');
    }
  }

  /* -------------------------------- audit ------------------------------- */

  function flattenWorkspaceAssets(payload) {
    const rows = [];
    const seen = new Set();
    const push = (asset, loc) => {
      if (!asset || asset.id == null || seen.has(asset.id)) return;
      seen.add(asset.id);
      rows.push({
        id: asset.id,
        name: asset.name || `#${asset.id}`,
        host: asset.host || asset.url || '',
        container: loc.container || '',
        service: loc.service || '',
        task: loc.task || '',
      });
    };
    for (const container of payload.containers || []) {
      for (const service of container.services || []) {
        for (const asset of service.assetList || []) push(asset, { container: container.name, service: service.name });
        for (const task of service.tasks || []) {
          for (const asset of task.assetList || []) {
            push(asset, { container: container.name, service: service.name, task: task.name });
          }
        }
      }
    }
    const unassigned = payload.unassigned || {};
    for (const service of unassigned.services || []) {
      for (const asset of service.assetList || []) push(asset, { service: service.name });
      for (const task of service.tasks || []) {
        for (const asset of task.assetList || []) push(asset, { service: service.name, task: task.name });
      }
    }
    for (const task of unassigned.tasks || []) {
      for (const asset of task.assetList || []) push(asset, { task: task.name });
    }
    for (const asset of unassigned.assets || []) push(asset, {});
    return rows;
  }

  function auditCrumbs(parts) {
    if (!parts.length) return '';
    return `<p class="crumb-line">${parts.map((part, index) => {
      const node = part.href
        ? `<a href="${esc(part.href)}">${esc(part.label)}</a>`
        : `<span>${esc(part.label)}</span>`;
      return index < parts.length - 1 ? `${node}<span aria-hidden="true">/</span>` : node;
    }).join('')}</p>`;
  }

  function auditHubHead(title, sub, crumbs = []) {
    return `
      <header class="page-head aud-head">
        ${auditCrumbs(crumbs)}
        <h1 class="page-title">${esc(title)}</h1>
        ${sub ? `<p class="sub">${esc(sub)}</p>` : ''}
      </header>`;
  }

  function auditStageShell(row, active, panelHtml) {
    return `
      <div class="aud-stage">
        <aside class="aud-stage-rail" aria-label="${esc(row.name)}">
          <a class="aud-stage-back" href="#/audit">${esc(t('audBackHub'))}</a>
          <div class="aud-stage-dept">
            <span class="aud-stage-logo" aria-hidden="true">${logoMarkup(row, 52)}</span>
            <h1>${esc(row.name)}</h1>
            <p class="aud-stage-schema mono" dir="ltr">${esc(row.schemaName || 'public')}</p>
          </div>
          <nav class="aud-stage-nav" aria-label="${esc(t('audStageNav'))}">
            <a class="aud-stage-link${active === 'users' ? ' is-current' : ''}" href="#/audit/${row.id}/users" ${active === 'users' ? 'aria-current="page"' : ''}>
              <span>${esc(t('audLedgerUsers'))}</span>
              <b dir="ltr">${num(row.userCount ?? 0)}</b>
            </a>
            <a class="aud-stage-link${active === 'assets' ? ' is-current' : ''}" href="#/audit/${row.id}/assets" ${active === 'assets' ? 'aria-current="page"' : ''}>
              <span>${esc(t('audLedgerAssets'))}</span>
              <b dir="ltr">${num(row.assetCount ?? 0)}</b>
            </a>
          </nav>
        </aside>
        <section class="aud-stage-panel">${panelHtml}</section>
      </div>`;
  }

  async function renderAuditPage(main, route) {
    const deptId = /^\d+$/.test(route.param) ? Number(route.param) : 0;
    const ledger = route.section === 'users' || route.section === 'assets' ? route.section : '';
    const itemId = /^\d+$/.test(route.parts[3] || '') ? Number(route.parts[3]) : 0;
    const row = deptId ? state.departments.find((item) => item.id === deptId) : null;
    if (deptId) state.auditWorkspaceId = deptId;

    if (deptId && !row) {
      main.innerHTML = `${auditHubHead(t('titleAudit'), t('audDeptMissing'))}
        <a class="btn btn-sm" href="#/audit">${esc(t('audBackHub'))}</a>`;
      return;
    }

    if (row && ledger === 'users' && itemId) return renderAuditUserDossier(main, row, itemId);
    if (row && ledger === 'assets' && itemId) {
      main.innerHTML = `<div id="audit-dossier"></div>`;
      return renderAssetAudit($('#audit-dossier'), row, itemId, `#/audit/${row.id}/assets`, { fromHub: true });
    }
    if (row && ledger === 'assets') return renderAuditAssetLedger(main, row);
    if (row) return renderAuditUserLedger(main, row);
    return renderAuditDepartmentPick(main);
  }

  function renderAuditDepartmentPick(main) {
    main.innerHTML = `
      <div class="aud-gate">
        <header class="aud-gate-head">
          <h1>${esc(t('titleAudit'))}</h1>
          <p>${esc(t('audPickDept'))}</p>
        </header>
        <label class="field aud-gate-search">
          <span class="visually-hidden">${esc(t('audDeptSearch'))}</span>
          <input class="input" id="aud-dept-q" type="search" maxlength="120" placeholder="${esc(t('audDeptSearch'))}" autocomplete="off" />
        </label>
        <div id="aud-dept-list" class="aud-gate-list"></div>
      </div>`;
    const collator = () => new Intl.Collator(dateLocale(), { sensitivity: 'base' });
    const paint = () => {
      const mount = $('#aud-dept-list');
      if (!mount) return;
      const query = ($('#aud-dept-q')?.value || '').trim().toLowerCase();
      const rows = state.departments.filter((item) => {
        if (!query) return true;
        return `${item.name || ''} ${item.schemaName || ''}`.toLowerCase().includes(query);
      }).slice().sort((a, b) => collator().compare(a.name || '', b.name || ''));
      if (!state.departments.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('noDepartments'))}</p><a class="btn btn-sm" href="#/departments/new">${esc(t('createFirst'))}</a></div>`;
        return;
      }
      if (!rows.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('audDeptNone'))}</p></div>`;
        return;
      }
      mount.innerHTML = rows.map((item, index) => `
        <a class="aud-gate-row" href="#/audit/${item.id}/users" style="--aud-i:${index}">
          <span class="aud-gate-logo" aria-hidden="true">${logoMarkup(item, 44)}</span>
          <span class="aud-gate-copy">
            <b>${esc(item.name)}</b>
            <small dir="ltr">${esc(item.schemaName || 'public')}</small>
          </span>
          <span class="aud-gate-stats">
            <span><b dir="ltr">${num(item.userCount ?? 0)}</b> ${esc(t('deptMembers'))}</span>
            <span><b dir="ltr">${num(item.assetCount ?? 0)}</b> ${esc(t('deptAssets'))}</span>
          </span>
        </a>`).join('');
    };
    $('#aud-dept-q')?.addEventListener('input', paint);
    paint();
  }

  async function renderAuditUserLedger(main, row) {
    const view = { q: '', status: 'all' };
    const panel = `
      <header class="aud-panel-head">
        <div class="aud-panel-title">
          <p class="aud-panel-kicker" data-aud-count><span class="muted">${esc(t('ovLoading'))}</span></p>
          <h2>${esc(t('audLedgerUsers'))}</h2>
          <p class="aud-panel-sub">${esc(t('audLedgerUsersSub'))}</p>
        </div>
        <div class="aud-panel-tools">
          <label class="field aud-panel-search">
            <span class="visually-hidden">${esc(t('audStageSearchUsers'))}</span>
            <input class="input" id="aud-user-q" type="search" maxlength="120" placeholder="${esc(t('audUserSearch'))}" autocomplete="off" />
          </label>
          <div class="aud-seg" role="group" aria-label="${esc(t('audFilterAll'))}">
            <button type="button" data-aud-status="all" aria-pressed="true">${esc(t('audFilterAll'))}</button>
            <button type="button" data-aud-status="active" aria-pressed="false">${esc(t('audFilterActive'))}</button>
            <button type="button" data-aud-status="suspended" aria-pressed="false">${esc(t('audFilterSuspended'))}</button>
          </div>
        </div>
      </header>
      <div id="aud-user-list" class="aud-index" aria-label="${esc(t('audLedgerUsers'))}"><p class="muted">${esc(t('ovLoading'))}</p></div>`;
    main.innerHTML = auditStageShell(row, 'users', panel);

    const directory = await api('/users/directory').catch(() => []);
    const members = (Array.isArray(directory) ? directory : [])
      .map((user) => {
        const membership = (user.memberships || []).find((item) => item.workspaceId === row.id);
        return membership ? { user, membership, status: membershipStatus(membership) } : null;
      })
      .filter(Boolean);

    const statusLabel = (status) => (
      status === 'active' ? t('statusActive') : status === 'expired' ? t('memberExpired') : t('memberSuspended')
    );
    const roleOf = (entry) => t(`role_${entry.membership.role}`);

    const paint = () => {
      const mount = $('#aud-user-list');
      const countEl = main.querySelector('[data-aud-count]');
      if (!mount) return;
      main.querySelectorAll('[data-aud-status]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-aud-status') === view.status));
      });
      const query = view.q.trim().toLowerCase();
      const collator = new Intl.Collator(dateLocale(), { sensitivity: 'base' });
      const rows = members.filter((entry) => {
        if (view.status === 'active' && entry.status !== 'active') return false;
        if (view.status === 'suspended' && entry.status === 'active') return false;
        if (!query) return true;
        const hay = `${entry.user.displayName || ''} ${entry.user.username || ''} ${roleOf(entry)}`;
        return hay.toLowerCase().includes(query);
      }).slice().sort((a, b) => {
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (b.status === 'active' && a.status !== 'active') return 1;
        return collator.compare(a.user.displayName || a.user.username || '', b.user.displayName || b.user.username || '');
      });

      if (countEl) {
        countEl.innerHTML = members.length
          ? `<b dir="ltr">${num(rows.length)}</b> ${esc(t('audRosterCount'))}${rows.length !== members.length ? ` · ${num(members.length)}` : ''}`
          : esc(t('audNoUsers'));
      }

      if (!members.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('audNoUsers'))}</p></div>`;
        return;
      }
      if (!rows.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('audUserNoMatch'))}</p></div>`;
        return;
      }

      mount.innerHTML = rows.map(({ user, membership, status }, index) => {
        const name = user.displayName || user.username || `#${user.id}`;
        const initial = String(name).trim().slice(0, 1).toUpperCase() || '?';
        const off = status !== 'active';
        return `
          <a class="aud-index-row${off ? ' is-quiet' : ''}" href="#/audit/${row.id}/users/${user.id}" style="--aud-i:${index}">
            <span class="aud-index-mark" aria-hidden="true">${esc(initial)}</span>
            <span class="aud-index-main">
              <b>${esc(name)}</b>
              <small class="mono" dir="ltr">@${esc(user.username || '')}</small>
            </span>
            <span class="aud-index-meta">
              <span>${esc(t(`role_${membership.role}`))}</span>
              <span class="aud-index-status" data-tone="${status === 'active' ? 'ok' : status === 'expired' ? 'muted' : 'warn'}">${esc(statusLabel(status))}</span>
            </span>
            <span class="visually-hidden">${esc(t('audRosterOpen'))}</span>
          </a>`;
      }).join('');
    };

    $('#aud-user-q')?.addEventListener('input', (event) => {
      view.q = event.target.value || '';
      paint();
    });
    main.querySelectorAll('[data-aud-status]').forEach((button) => {
      button.addEventListener('click', () => {
        view.status = button.getAttribute('data-aud-status') || 'all';
        paint();
      });
    });
    paint();
  }

  async function renderAuditAssetLedger(main, row) {
    const view = { q: '', place: 'all' };
    const panel = `
      <header class="aud-panel-head">
        <div class="aud-panel-title">
          <p class="aud-panel-kicker" data-aud-count><span class="muted">${esc(t('ovLoading'))}</span></p>
          <h2>${esc(t('audLedgerAssets'))}</h2>
          <p class="aud-panel-sub">${esc(t('audLedgerAssetsSubShort'))}</p>
        </div>
        <div class="aud-panel-tools">
          <label class="field aud-panel-search">
            <span class="visually-hidden">${esc(t('audStageSearchAssets'))}</span>
            <input class="input" id="aud-asset-q" type="search" maxlength="120" placeholder="${esc(t('audAssetSearch'))}" autocomplete="off" />
          </label>
          <div class="aud-seg" role="group" aria-label="${esc(t('audFilterAll'))}">
            <button type="button" data-aud-place="all" aria-pressed="true">${esc(t('audFilterAll'))}</button>
            <button type="button" data-aud-place="placed" aria-pressed="false">${esc(t('audFilterPlaced'))}</button>
            <button type="button" data-aud-place="unassigned" aria-pressed="false">${esc(t('audFilterUnassigned'))}</button>
          </div>
        </div>
      </header>
      <div id="aud-asset-list" class="aud-index" aria-label="${esc(t('audLedgerAssets'))}"><p class="muted">${esc(t('ovLoading'))}</p></div>`;
    main.innerHTML = auditStageShell(row, 'assets', panel);

    let assets = [];
    try {
      const data = await api(`/workspaces/${row.id}/structure`);
      assets = flattenWorkspaceAssets(data);
    } catch (failure) {
      const mount = $('#aud-asset-list');
      if (mount) mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(failure.message)}</p></div>`;
      return;
    }

    const locationOf = (asset) => [asset.container, asset.service, asset.task].filter(Boolean).join(' · ') || t('unassigned');
    const isPlaced = (asset) => Boolean(asset.container || asset.service || asset.task);

    const paint = () => {
      const mount = $('#aud-asset-list');
      const countEl = main.querySelector('[data-aud-count]');
      if (!mount) return;
      main.querySelectorAll('[data-aud-place]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-aud-place') === view.place));
      });
      const query = view.q.trim().toLowerCase();
      const collator = new Intl.Collator(dateLocale(), { sensitivity: 'base' });
      const rows = assets.filter((asset) => {
        if (view.place === 'placed' && !isPlaced(asset)) return false;
        if (view.place === 'unassigned' && isPlaced(asset)) return false;
        if (!query) return true;
        return `${asset.name} ${asset.host} ${locationOf(asset)}`.toLowerCase().includes(query);
      }).slice().sort((a, b) => collator.compare(a.name || '', b.name || ''));

      if (countEl) {
        countEl.innerHTML = assets.length
          ? `<b dir="ltr">${num(rows.length)}</b> ${esc(t('audAssetsCount'))}${rows.length !== assets.length ? ` · ${num(assets.length)}` : ''}`
          : esc(t('audNoAssets'));
      }

      if (!assets.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('audNoAssets'))}</p></div>`;
        return;
      }
      if (!rows.length) {
        mount.innerHTML = `<div class="aud-roster-empty"><p>${esc(t('audAssetNoMatch'))}</p></div>`;
        return;
      }

      mount.innerHTML = rows.map((asset, index) => {
        const name = asset.name || `#${asset.id}`;
        const initial = String(name).trim().slice(0, 1).toUpperCase() || '?';
        const place = locationOf(asset);
        return `
          <a class="aud-index-row" href="#/audit/${row.id}/assets/${asset.id}" style="--aud-i:${index}">
            <span class="aud-index-mark" aria-hidden="true">${esc(initial)}</span>
            <span class="aud-index-main">
              <b>${esc(name)}</b>
              <small class="mono" dir="ltr">${esc(asset.host || '—')}</small>
            </span>
            <span class="aud-index-meta">
              <span>${esc(place)}</span>
            </span>
            <span class="visually-hidden">${esc(t('audAssetOpen'))}</span>
          </a>`;
      }).join('');
    };

    $('#aud-asset-q')?.addEventListener('input', (event) => {
      view.q = event.target.value || '';
      paint();
    });
    main.querySelectorAll('[data-aud-place]').forEach((button) => {
      button.addEventListener('click', () => {
        view.place = button.getAttribute('data-aud-place') || 'all';
        paint();
      });
    });
    paint();
  }

  async function renderAuditUserDossier(main, row, userId) {
    const directory = await api('/users/directory').catch(() => []);
    const user = (Array.isArray(directory) ? directory : []).find((item) => item.id === userId);
    const membership = (user?.memberships || []).find((item) => item.workspaceId === row.id);
    const backHref = `#/audit/${row.id}/users`;
    if (!user || !membership) {
      main.innerHTML = `
        <div class="aud-case aud-case-solo">
          <div class="aud-roster-empty">
            <p>${esc(t('memberNotFound'))}</p>
            <a class="btn btn-sm" href="${esc(backHref)}">${esc(t('audCaseBack'))}</a>
          </div>
        </div>`;
      return;
    }
    main.innerHTML = `<div id="audit-dossier"></div>`;
    return mountUserAuditDesk($('#audit-dossier'), {
      workspaceId: row.id,
      user,
      membership,
      departmentName: row.name,
      backHref,
      bleed: true,
    });
  }

  function auditQuery(extra = {}) {
    const params = new URLSearchParams({ limit: '100', ...extra });
    if (state.auditWorkspaceId) params.set('workspaceId', String(state.auditWorkspaceId));
    if (state.period.from) params.set('from', new Date(`${state.period.from}T00:00:00`).toISOString());
    if (state.period.to) params.set('to', new Date(`${state.period.to}T23:59:59`).toISOString());
    return params.toString();
  }

  async function loadAudit() {
    const body = $('#audit-body');
    const note = $('#audit-note');
    if (!body) return;
    note.textContent = '';
    if (!state.auditWorkspaceId) {
      body.innerHTML = `<tr><td colspan="5" class="muted">${esc(t('chooseDepartment'))}</td></tr>`;
      return;
    }
    body.innerHTML = '<tr><td colspan="5" class="muted">…</td></tr>';
    try {
      const result = await api(`/audit?${auditQuery()}`);
      const entries = result.entries || [];
      if (!entries.length) {
        body.innerHTML = `<tr><td colspan="5" class="muted">${esc(t('noEntries'))}</td></tr>`;
        return;
      }
      const outcome = (value) => value === 'success' ? t('outcomeSuccess') : value === 'denied' ? t('outcomeDenied') : t('outcomeFailure');
      body.innerHTML = entries.map((entry) => `<tr>
        <td class="mono muted">${esc(fmtDate(entry.createdAt))}</td>
        <td>${esc(entry.actorUsername || '—')}</td>
        <td><span class="mono">${esc(entry.action)}</span>${entry.targetType ? ` <span class="muted">${esc(entry.targetType)}${entry.targetId ? '#' + esc(entry.targetId) : ''}</span>` : ''}</td>
        <td><span class="pill ${entry.outcome === 'success' ? 'ok' : 'warn'}">${esc(outcome(entry.outcome))}</span></td>
        <td class="muted">${esc(entry.reason || '—')}</td>
      </tr>`).join('');
    } catch (failure) {
      body.innerHTML = `<tr><td colspan="5" class="muted">${esc(failure.message)}</td></tr>`;
    }
  }

  async function verifyAudit() {
    const note = $('#audit-note');
    if (!state.auditWorkspaceId) return;
    try {
      const result = await api(`/audit/verify?${auditQuery()}`);
      if (result.ok) {
        const legacy = result.legacy ? ` (${t('chainLegacy', { n: num(result.legacy) })})` : '';
        note.textContent = `${t('chainOk', { n: num(result.checked) })}${legacy}`;
      } else {
        note.textContent = t('chainBroken', { id: result.brokenAt, reason: result.reason || '' });
      }
    } catch (failure) {
      note.textContent = failure.message;
    }
  }

  async function exportAudit(format) {
    if (!state.auditWorkspaceId) return;
    const response = await fetch(`/api/audit/evidence?${auditQuery(format ? { format } : {})}`, {
      headers: { Authorization: `Bearer ${state.token}` },
    });
    if (!response.ok) {
      toast(t('exportFailed', { status: response.status }), 'error');
      return;
    }
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cvem-evidence-${state.auditWorkspaceId}.${format || 'json'}`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  /* -------------------------------- shell ------------------------------- */

  function openSidebar() {
    $('#sidebar').classList.add('open');
    $('#scrim').hidden = false;
    $('#menu-toggle').setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#scrim').hidden = true;
    $('#menu-toggle')?.setAttribute('aria-expanded', 'false');
  }

  function setAccountMenuOpen(open) {
    const toggle = $('#account-toggle');
    const panel = $('#account-panel');
    if (!toggle || !panel) return;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function closeAccountMenu() {
    setAccountMenuOpen(false);
  }

  function wire() {
    $('#login-form').addEventListener('submit', submitLogin);
    $('#password-reveal')?.addEventListener('click', () => {
      const input = $('#password');
      const reveal = $('#password-reveal');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      reveal.setAttribute('aria-pressed', String(show));
      const label = show ? t('newHidePassword') : t('newShowPassword');
      reveal.setAttribute('aria-label', label);
      reveal.setAttribute('title', label);
      input.focus();
    });
    $('#logout').addEventListener('click', () => {
      closeAccountMenu();
      clearSession();
      window.location.hash = '';
      showLogin();
    });
    $('#lang-toggle').addEventListener('click', () => {
      switchLanguage();
      closeAccountMenu();
    });
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      button.addEventListener('click', () => {
        switchTheme();
        if (button.closest('#account-panel')) closeAccountMenu();
      });
    });
    $('#account-toggle')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = $('#account-toggle')?.getAttribute('aria-expanded') !== 'true';
      setAccountMenuOpen(open);
    });
    $('#account-panel')?.addEventListener('click', (event) => event.stopPropagation());
    document.addEventListener('click', () => closeAccountMenu());
    $('#menu-toggle').addEventListener('click', () => {
      closeAccountMenu();
      if ($('#sidebar').classList.contains('open')) closeSidebar();
      else openSidebar();
    });
    $('#sidebar-collapse')?.addEventListener('click', toggleSidebarMode);
    $('#scrim').addEventListener('click', closeSidebar);
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      closeAccountMenu();
      closeSidebar();
    });
    window.addEventListener('hashchange', () => {
      closeAccountMenu();
      void renderRoute();
    });
  }

  function restore() {
    let sidebarCollapsed = false;
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === 'ar' || savedLang === 'en') state.lang = savedLang;
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') state.theme = savedTheme;
      sidebarCollapsed = localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
    } catch { /* ignore */ }
    applyLanguage();
    applyTheme();
    applySidebarMode(sidebarCollapsed);
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (saved?.token && saved?.user?.role === 'admin') {
        state.token = saved.token;
        state.user = saved.user;
        showApp();
        return;
      }
    } catch { /* ignore */ }
    showLogin();
  }

  wire();
  restore();
})();
