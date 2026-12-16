(() => {
  'use strict';

  const STR = {
    en: {
      skip: 'Skip to content',
      brandTag: 'Platform',
      navGroupPlatform: 'Platform',
      navGroupAccess: 'Access & Identity',
      navGroupCommercial: 'Commercial',
      navGroupGovernance: 'Governance',
      shellHealthy: 'Control plane healthy',
      shellSearch: 'Search platform',
      shellSearchPlaceholder: 'Search platform...',
      shellNotify: 'Notifications',
      shellDocs: 'Documentation',
      breadcrumb: 'Breadcrumb',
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
      signingIn: 'Signing in⬦',
      verifying: 'Verifying⬦',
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
      kpiPlans: 'Plans',
      kpiCustomPlans: 'Custom price',
      plansHint: 'Leave a field empty for unlimited.',
      planSave: 'Save',
      planSaved: 'Plan limits saved.',
      planUpdated: 'Plan saved.',
      planEditName: 'Name',
      planEditPrice: 'Price / month',
      planCreateHint: 'Code is permanent after create.',
      planCountPill: '{n} plans',
      planKpiTotal: 'Total Plans',
      planKpiTotalSub: 'Configured subscription tiers',
      planKpiActive: 'Active',
      planKpiActiveSub: 'Available for workspace assignment',
      planKpiDisabled: 'Disabled',
      planKpiDisabledSub: 'Hidden from new subscriptions',
      planAllTitle: 'All plans',
      planAllHint: 'Select a plan to edit its limits or toggle availability.',
      planColPlan: 'Plan',
      planColPrice: 'Price',
      planColLimits: 'Key Limits',
      planColWorkspaces: 'Workspaces',
      planColStatus: 'Status',
      planColActions: 'Actions',
      planStatusActive: 'Active',
      planStatusDisabled: 'Disabled',
      planDisable: 'Disable',
      planActivate: 'Activate',
      planEdit: 'Edit',
      planBack: 'Back to plans',
      planCreateTitle: 'Create new plan',
      planCreateLede: 'Define plan identity, monthly pricing, and resource limits. Leave any limit field empty for unlimited.',
      planDetailsTitle: 'Plan details',
      planDetailsSub: 'Basic metadata and billing configuration.',
      planCodeHint: 'Unique lowercase identifier used in billing and API.',
      planCodeLocked: 'Plan code cannot be changed after creation.',
      planNameHint: 'Display name shown to workspace administrators.',
      planPriceUsd: 'Price / month (USD)',
      planActiveOnCreate: 'Active on creation',
      planLimitsTitle: 'Resource limits',
      planLimitsSub: 'Set numeric quotas per workspace. Leave a field empty for unlimited.',
      planCancel: 'Cancel',
      planSaveChanges: 'Save changes',
      planEditTitle: 'Edit plan: {name}',
      planEditLede: 'Update pricing, availability, and resource limits for this tier.',
      planUnlimitedAll: 'Unlimited across all resources',
      planWsCount: '{n} workspaces',
      planMonthPrice: '${n} / month',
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
      navSubscriptions: 'Subscriptions',
      navSubscribers: 'Subscribers',
      navBilling: 'Billing',
      titleSubscriptions: 'Subscriptions',
      titleSubscribers: 'Subscribers',
      titleBilling: 'Billing',
      subsTitle: 'Subscriptions',
      subsSub: 'Every workspace subscription, its status and lifecycle actions.',
      subscribersTitle: 'Subscribers',
      subscribersSub: 'People who own one or more workspaces.',
      subscribersAccounts: 'Workspace purchasers',
      subscribersActiveAccounts: 'Active subscribers',
      subscribersSearch: 'Search name, username, email or plan',
      subscribersFilter: 'Filter subscriptions by status',
      subscribersAll: 'All subscribers',
      subscribersNoPlan: 'No subscription',
      subscribersNoMatch: 'No subscribers match these filters.',
      subscribersEmpty: 'No workspace purchasers are registered yet.',
      subscribersLoading: 'Loading subscribers…',
      subscribersLoadError: 'Subscribers could not be loaded. Try again.',
      subscribersDetails: 'View subscriber details',
      subscribersRegister: 'Subscriber register',
      subscribersShowThese: 'Show these',
      subscribersShowAll: 'Show everyone',
      subscribersSuspendedFilter: 'Suspended accounts',
      subscribersResult: '{shown} of {total}',
      billingTitle: 'Billing',
      billingSub: 'Invoices, payments and the billing provider.',
      subStatus: 'Status',
      subPeriodEnd: 'Period end',
      subTrialEnds: 'Trial ends',
      subActions: 'Actions',
      subUpdated: 'Subscription updated.',
      subView: 'View',
      subBack: 'Back',
      subActivate: 'Activate',
      subPastDue: 'Mark past due',
      subCancel: 'Cancel',
      subscriberMonthly: 'Monthly',
      subscriberWorkspaces: 'Workspaces',
      subscriberNotFound: 'Subscriber not found.',
      statusActive: 'Active',
      statusTrialing: 'Trialing',
      statusPastDue: 'Past due',
      statusCanceled: 'Canceled',
      kpiSubscribers: 'Subscribers',
      kpiMrr: 'MRR',
      kpiArr: 'ARR',
      kpiTrialing: 'Trialing',
      kpiPastDue: 'Past due',
      kpiCanceled30: 'Canceled / 30d',
      kpiOverLimit: 'Over limit',
      invoicesTitle: 'Invoices',
      paymentsTitle: 'Payments',
      noInvoices: 'No invoices yet.',
      noPayments: 'No payments yet.',
      billingProvider: 'Provider',
      billingProviderNote: 'no payment provider is connected',
      invoiceAmount: 'Amount',
      invoiceStatus: 'Status',
      invoiceDate: 'Date',
      navWorkspaces: 'Workspaces',
      titleWorkspaces: 'Workspaces',
      wsHubTitle: 'Workspaces',
      wsHubSub: 'Every workspace with its owner, plan and usage. Open one to manage its properties and plan.',
      wsOwner: 'Owner',
      wsAssets: 'Assets',
      wsMembers: 'Members',
      wsMonthly: 'Monthly',
      wsManage: 'Manage',
      wsProperties: 'Properties',
      wsName: 'Name',
      wsAddress: 'Address',
      wsWebsite: 'Website',
      wsPhone: 'Phone',
      wsSave: 'Save',
      wsSaved: 'Workspace updated.',
      wsPlanBilling: 'Plan & billing',
      wsUsage: 'Usage',
      wsMembersList: 'Members',
      wsRole: 'Role',
      wsNoMembers: 'No members yet.',
      wsNoSubscription: 'This workspace has no subscription row yet; assign a plan first.',
      wsNotFound: 'Workspace not found.',
      wsBack: 'Back to workspaces',
      wsSearchPlaceholder: 'Search workspace, owner or plan',
      subProfile: 'Profile',
      subCompanies: 'Companies',
      subAccountStatus: 'Subscriber access',
      subDetailEyebrow: 'Workspace purchaser',
      subManageWorkspace: 'Manage workspace',
      subWorkspaceStatus: 'Workspace status',
      subWorkspaceOwner: 'Workspace owner',
      subWorkspaceNoOwner: 'No owner assigned',
      subTransferOwner: 'Transfer ownership',
      subTransferTitle: 'Transfer workspace ownership',
      subTransferHelp: 'Choose an active account with a current manager membership. The change is recorded in the workspace audit history.',
      subTransferNoTarget: 'Add another active workspace manager before transferring ownership.',
      subTransferConfirm: 'Transfer ownership',
      subTransferChanged: 'Workspace ownership transferred.',
      subWorkspaceSuspend: 'Suspend workspace',
      subWorkspaceResume: 'Resume workspace',
      subWorkspaceArchived: 'Archived',
      subDefaultWorkspaceHint: 'The default workspace must remain active.',
      subWorkspaceStatusTitleSuspend: 'Suspend workspace',
      subWorkspaceStatusTitleActivate: 'Resume workspace',
      subWorkspaceSuspendImpact: 'Access to this workspace will be suspended. Its members, assets, findings and subscription data will be retained.',
      subWorkspaceResumeImpact: 'Access to this workspace will be restored. Its existing data and subscription remain in place.',
      subWorkspaceStatusChanged: 'Workspace status updated.',
      subWorkspaceStatusReasonHint: 'This reason is saved in the workspace audit history.',
      subNoWorkspaces: 'This purchaser does not own any workspaces.',
      subWorkspaceContact: 'Workspace contact',
      subBirthDate: 'Birth date',
      subNationality: 'Nationality',
      subAddress: 'Address',
      subWebsite: 'Website',
      subPhone: 'Phone',
      subEditAccount: 'Edit subscriber profile',
      subPreview: 'Subscriber preview',
      subSuspendAccount: 'Suspend subscriber',
      subActivateAccount: 'Resume subscriber',
      subEditTitle: 'Edit subscriber profile',
      subSaveProfile: 'Save changes',
      subCancel: 'Cancel',
      subDisplayName: 'Display name',
      subFirstName: 'First name',
      subLastName: 'Last name',
      subEditSaved: 'Subscriber profile updated.',
      subStatusTitleSuspend: 'Suspend subscriber workspaces',
      subStatusTitleActivate: 'Resume subscriber workspaces',
      subStatusReason: 'Reason',
      subStatusReasonHint: 'This reason is saved in the subscriber and workspace audit histories.',
      subStatusConfirmSuspend: 'Suspend subscriber workspaces',
      subStatusConfirmActivate: 'Resume subscriber workspaces',
      subStatusChanged: 'Subscriber workspace access updated.',
      subStatusUnchanged: 'Subscriber already has this status.',
      subNoSuspendableWorkspaces: 'No active, non-default owned workspace can be suspended.',
      subSuspendImpact: 'All active, non-default workspaces owned by this subscriber will be locked. Local accounts, memberships, subscriptions and workspace data will be retained.',
      subActivateImpact: 'Workspaces suspended by the subscriber action will be resumed. Workspaces suspended separately remain locked.',
      subHistory: 'History',
      subAccountChanges: 'Subscriber changes',
      subActivityHistory: 'Sign-ins and activity',
      subHistoryEmpty: 'No history is recorded for this subscriber yet.',
      subHistoryLoading: 'Loading history…',
      subHistoryError: 'History could not be loaded.',
      subHistoryRetry: 'Try again',
      subHistoryMore: 'Load more history',
      subHistoryActor: 'By',
      subHistoryReason: 'Reason',
      subHistoryOutcome: 'Result',
      subChangedFrom: 'From',
      subChangedTo: 'To',
      subHistoryRead: 'Read activity',
      subHistoryAction: 'Action',
      subHistoryRequest: 'Request',
      subHistoryChanges: 'Changed fields',
      subHistoryTargetHint: 'Subscriber profile and access changes made by platform staff.',
      subHistoryActivityHint: 'Actions and recorded reads performed by this subscriber.',
      subValueEmpty: 'Empty',
      deptOverviewTitle: 'Department overview',
      ddDeptLabel: 'Department #{id}',
      ddOpenFindings: 'Open Findings',
      ddFindingsHint: '{critical} critical · {closed} closed',
      ddFindingsTitle: 'Findings & risk breakdown',
      ddFindingsSub: '{open} open findings across {assets} monitored assets',
      ddViewAssets: 'View assets',
      ddManageMembers: 'Manage members',
      ddChangePlan: 'Change plan',
      ddUsageQuotas: 'Usage & quotas',
      ddQuotaUnlimited: 'Unlimited quota',
      ddQuotaOf: 'Quota {n}',
      ddAssetTotal: 'Total Assets',
      ddAssetAssignedNote: '{assigned} assigned · {unassigned} unassigned',
      ddCriticalExposure: 'Critical Exposure',
      ddCriticalAssetsHint: 'Assets with critical findings',
      ddOpenFindingsAssets: 'Across {n} assets with findings',
      ddNoOpenFindings: 'No open findings',
      ddView: 'View',
      ddShowingAssets: 'Showing {from}–{to} of {total} assets',
      ddAssetSearchPh: 'Search asset name, host, or location',
      ddMemberSearchPh: 'Search member name, handle, or role',
      ddShowingMembers: 'Showing {shown} of {total} members',
      ddGrantSearchPh: 'Search grant code, role, or creator',
      ddGrantEmptyTitle: 'No access grants yet',
      ddGrantEmptyHint: 'Create a one-time grant code to let someone from another department join with the role, permissions, and deadline you choose.',
      ddPrev: 'Previous',
      ddNext: 'Next',
      ddActTotal: 'Total Events',
      ddActSucceeded: 'Succeeded',
      ddActFailed: 'Failed / Alerts',
      ddActChain: 'Chain Integrity',
      ddActChainVerified: 'Verified',
      ddActChainUnchecked: 'Not checked',
      ddActChainBroken: 'Broken',
      ddActSearchPh: 'Search actor, action, or reason',
      ddActFilterAll: 'All',
      ddActFilterOk: 'Succeeded',
      ddActFilterFail: 'Failed',
      ddActHandling: 'Handling',
      ddActInspect: 'Inspect',
      ddActInvestigate: 'Investigate',
      ddActShowing: 'Showing {from}–{to} of {total} events',
      ddActRate: '{n}% completion rate',
      ddActMonitorSub: 'Live monitoring and tamper-evident audit stream',
      ddActBack: 'Back to activity log',
      ddActDiagnostics: 'Failure Diagnostics & Metadata',
      ddActChainPanel: 'Audit Chain Verification',
      ddActChainIntact: 'Chain intact',
      ddActPrevHash: 'Previous Event Hash',
      ddActCurrHash: 'Current Event Hash',
      ddActHandlingTitle: 'Incident Handling',
      ddActResolution: 'Resolution status',
      ddActHandler: 'Assigned handler',
      ddActNotes: 'Handling notes',
      ddActNotesPh: 'Record root cause or mitigation steps…',
      ddActSaveHandling: 'Save handling update',
      ddActHandlingLocal: 'Handling notes are stored in this browser only.',
      ddActRelated: 'Related Failures',
      ddActRelatedCount: '{n} related',
      ddActViewing: 'Viewing',
      ddActNoIncident: 'No failure events found in the recent audit window.',
      ddActEndpoint: 'Endpoint',
      ddActLatency: 'Latency / Status',
      ddActPayload: 'Request & Error Payload',
      ddActStatusInvestigating: 'Investigating',
      ddActStatusResolved: 'Resolved',
      ddActStatusEscalated: 'Escalated',
      ddActStatusFalse: 'False positive',
      ddRepRecent: 'Recent Exports',
      ddRepRecentEmpty: 'Exports are generated on demand. Use the cards above to download a fresh summary or evidence pack.',
      ddRepCsvSnap: 'CSV Snapshot',
      ddRepSha: 'SHA-256 Verified',
      ddRepChainScope: 'Chain scope',
      ddRepEventsGaps: '{n} events in latest window',
      ddRepLatestDigest: 'Latest block digest',
      ddRepUpdated: 'Updated {date}',
      ddSetNameLogo: 'Name & Logo',
      ddSetWorkspaceKey: 'Workspace key',
      ddSetUploadLogo: 'Upload logo',
      ddSetLogoHint: 'PNG, JPEG, or WebP up to 1.5 MB.',
      ddSetSave: 'Save changes',
      ddSetDanger: 'Danger Zone',
      ddSetSuspendTitle: 'Suspend department',
      ddSetActivateTitle: 'Activate department',
      ddSetDeleteTitle: 'Delete department',
      ddSetDeleteHint: 'Permanently remove this department, all {assets} assets, and {findings} findings. This action cannot be undone.',
      ddSetIdLabel: 'ID: {id}',
      ovLedeSubscribers: 'Subscriber health, workspace load and plan revenue at a glance.',
      ovStatusSub: 'Share of subscribers by subscription state.',
      ovSubscribers: 'Newest subscribers',
      ovSubscribersSub: 'The most recent accounts on the platform.',
      ovViewAll: 'View all',
      ovWorkspaces: 'Workspaces needing attention',
      ovWorkspacesSub: 'Ranked by over-limit usage, then assets.',
      ovStatusTotal: '{n} with an active subscription',
      kpiWorkspaces: 'Workspaces',
      kpiAssets: 'Assets',
      kpiFindings: 'Findings',
      kpiMembers: 'Members',
      kpiScans: 'Scans / 30d',
      kpiSmtp: 'SMTP servers',
      kpiEmails: 'Email / 30d',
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
    navIdentity: 'Site identity',
    titleIdentity: 'Site identity',
    identityTitle: 'Site identity',
    identitySub: 'Brand, login options, form copy and sidebar content for the product sign-in page.',
    identityProductName: 'Product name',
    identityProductTag: 'Product tag',
    identityLoginKicker: 'Sidebar kicker',
    identityLoginClaim: 'Sidebar headline',
    identityLoginNote: 'Sidebar supporting text',
    identityLoginFoot: 'Sidebar footer (left)',
    identityLoginFootRight: 'Form footer (right)',
    identitySectionBrand: 'Brand',
    identitySectionOptions: 'Sign-in options',
    identitySectionForm: 'Form copy',
    identitySectionSidebar: 'Sidebar content',
    identityOptPasskey: 'Passkey sign-in',
    identityOptForgot: 'Forgot password link',
    identityOptSignup: 'Create account link',
    identityOptPillars: 'Sidebar pillars',
    identityLoginTitle: 'Form title',
    identityLoginSub: 'Form subtitle',
    identityForgotLabel: 'Forgot password label',
    identityForgotNote: 'Forgot password note',
    identityButtonLabel: 'Sign-in button',
    identityNoAccount: 'No-account prompt',
    identitySignupLink: 'Create-account link',
    identityPasskeyOr: 'Passkey divider',
    identityPasskeyButton: 'Passkey button',
    identityPasskeyHint: 'Passkey hint',
    identityPillar1: 'Pillar 1',
    identityPillar2: 'Pillar 2',
    identityPillar3: 'Pillar 3',
    identityLogo: 'Logo',
    identityLogoHint: 'PNG, JPEG or WebP. Square works best. Leave empty to keep the shield mark.',
    identityLogoClear: 'Remove logo',
    identitySave: 'Save identity',
    identitySaved: 'Site identity saved.',
    identityPreview: 'Live preview',
    identityLoading: 'Loading identity…',
    identityOn: 'On',
    identityOff: 'Off',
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
    accountSuspendReasonTitle: 'Suspend this local account',
    accountSuspendReasonHint: 'Enter at least 3 characters. The account holder will see this reason when access is denied.',
    titleUsers: 'Users',
    countUsers: '{n} accounts',
    usersSub: 'Every account on the platform, with its departments and status.',
    usersActiveSub: 'Verified & enabled accounts',
    usersSuspendedSub: 'Temporarily restricted access',
    usersAdminsSub: 'Full console privileges',
    usersActions: 'Actions',
    usersMoreDepts: '+{n} more',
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
    usersMembershipReason: 'Reason for suspending this account in the workspace',
    usersMembershipReasonHint: 'Enter at least 3 characters. The reason is shown when this account tries to sign in.',
    usersMembershipReasonTitle: 'Suspend this workspace account',
    usersMembershipReasonCancel: 'Cancel',
    usersMembershipReasonConfirm: 'Suspend account',
    usersActiveMemberships: 'Active memberships',
    usersSuspendedMemberships: 'Suspended memberships',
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
      ovLoading: 'Loading⬦',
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
      memberAdded: 'Member �S{name}⬝ created.',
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
      memberReportSub: 'Identity summary or the member�"s audited actions.',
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
      audAnalysing: 'Analysing⬦',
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
      extXeanderEmailTestHint: 'Sends the built-in �SXeander Template Integration Test for Emails⬝ message. Custom HTML templates are not used here.',
      extServersLead: 'Named SMTP servers',
      extServersLeadHint: 'Add one or more relays. Subscriptions pick a server when created.',
      extAddServerLead: 'Add SMTP server',
      extBotsLead: 'Telegram bots',
      extBotsLeadHint: 'Add one or more bots. Subscriptions pick a verified bot.',
      extAddBotLead: 'Add Telegram bot',
      extXeanderTelegramTest: 'Xeander Telegram test uses Markdown �SXeander Test integrations⬝.',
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
      extTgKnownLoading: 'Loading chats⬦',
      extTgKnownEmpty: 'No recent chats. Send a message to the bot in the group, or add an ID manually.',
      extTgKnownUnavailable: 'Telegram did not return known chats (a webhook may be active). Add IDs manually.',
      extTgSelected: '{n} selected',
      extSecIdentity: 'Identity',
      extSecBot: 'Bot',
      extSecRecipients: 'Recipients',
      extSecEvents: 'Events',
      extSecEndpoint: 'Endpoint & signing',
      extNewWebhook: 'New webhook channel',
      extEditWebhook: 'Edit webhook channel',
      extWebhookBack: 'Webhooks',
      extWebhookIntro: 'Stream department security events, findings, and sync updates to an HTTPS endpoint.',
      extWebhookRequired: 'Name and HTTPS endpoint are required.',
      extSecretAuto: 'Generated automatically when you save. Shown once after creation.',
      extSecretPlaceholder: 'whsec_auto_generated_on_save',
      extSecretHint: 'Payloads are signed with HMAC-SHA256. The secret is stored encrypted and never shown again after creation.',
      extSigningAlgo: 'HMAC-SHA256',
      extRetries: 'Retries',
      extRetriesValue: '3x exponential',
      extEndpointSummary: 'Endpoint',
      extSigningSummary: 'Signing',
      extSelectAllEvents: 'Select all',
      extClearEvents: 'Clear',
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
      extEventsUnavailable: 'Event catalog unavailable.',
      extEventCategoryVulnerability: 'Vulnerability',
      extEventCategoryAsset: 'Asset',
      extEventCategoryFinding: 'Finding',
      extEventCategorySync: 'Synchronization',
      extEventCategoryAuth: 'Authentication',
      extEventCategoryUser: 'User account',
      extEventCategoryCorpus: 'Vulnerability corpus',
      extEventCategoryIntegration: 'Integration',
      extEventCategoryOther: 'Other',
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

      deleteConfirm: 'Delete �S{name}⬝ and its schema permanently?',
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
      wizManagerSub: 'Optional � you can assign one later from the application.',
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
      creating: 'Creating⬦',
      createdToast: 'Department �S{name}⬝ created.',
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
      chainOk: 'Chain is intact � {n} entries',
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
      subscribersAccounts: 'حسابات على المنصة',
      subscribersActiveAccounts: 'حسابات مفعّلة',
      subscribersSearch: 'ابحث بالاسم أو اسم المستخدم أو البريد أو الخطة',
      subscribersFilter: 'تصفية الاشتراكات حسب الحالة',
      subscribersAll: 'كل المشتركين',
      subscribersNoPlan: 'بلا اشتراك',
      subscribersNoMatch: 'لا يوجد مشترك يطابق عوامل التصفية.',
      subscribersEmpty: 'لا يوجد مشتركون في المنصة حتى الآن.',
      subscribersLoading: 'جارٍ تحميل المشتركين…',
      subscribersLoadError: 'تعذر تحميل المشتركين. حاول مرة أخرى.',
      subscribersDetails: 'عرض تفاصيل المشترك',
      skip: 'تخط�}� إ��0 ا��&حت���0',
      brandTag: 'ا��&� صة',
      navGroupPlatform: 'المنصة',
      navGroupAccess: 'الوصول والهوية',
      navGroupCommercial: 'التجاري',
      navGroupGovernance: 'الحوكمة',
      shellHealthy: 'مستوى التحكم سليم',
      shellSearch: 'بحث في المنصة',
      shellSearchPlaceholder: 'ابحث في المنصة...',
      shellNotify: 'الإشعارات',
      shellDocs: 'التوثيق',
      breadcrumb: 'مسار التنقل',
      loginTitle: 'تسج�`� ا�دخ���',
      loginSub: '���حة إدارة ا�أ�سا�& ��ا�تد��`��R ��&سؤ����` ا��&� صة ف�ط.',
      loginKicker: 'إدارة ا��&� صة',
      loginClaim: '���حة ��احدة ��� ا�أ�سا�&.',
      loginNote: 'أ� شئ ا�أ�سا�&�R ��أدر أعضاء�!ا�R ��ا�رأ سج� ا�تد��`� د���  �&غادرة �!ذ�! ا����حة.',
      loginAsideFoot: '�&� صة Xeander',
      username: 'اس�& ا��&ستخد�&',
      password: '���&ة ا��&ر��ر',
      mfaCode: 'ر�&ز ا��&صاد�ة ا�ث� ائ�`ة',
      signIn: 'دخ���',
      signOut: 'تسج�`� ا�خر��ج',
      themeMorning: 'ا���ضع ا�صباح�`',
      themeNight: 'ا���ضع ا���`��`',
      rolePlatform: '�&سؤ��� ا��&� صة',
      navigation: 'ا�ت� ��',
      menu: 'ا��ائ�&ة',
      loginFoot: 'ت� ت�!�` ا�ج�سة ع� د إغ�ا� ا�تب���`ب.',
      signingIn: 'جارٍ ا�دخ���⬦',
      verifying: 'جارٍ ا�تح��⬦',
      verify: 'تح��',
      errCredentials: 'أدخ� اس�& ا��&ستخد�& �����&ة ا��&ر��ر.',
      errMfaSetup: '�`تط�ب �!ذا ا�حساب إعداد ا��&صاد�ة ا�ث� ائ�`ة �&�  تطب�`� ا��&� صة أ���ا�9.',
      errAdminOnly: '�!ذ�! ا����حة �&خصصة ��&سؤ��� ا��&� صة.',
      errSession: 'ا� ت�!ت ا�ج�سة. سج�� ا�دخ��� �&�  جد�`د.',
      errUnauthorized: 'ب�`ا� ات ا�دخ��� غ�`ر صح�`حة�R أ�� ا�حساب غ�`ر �&فع��.',
      mfaPrompt: 'أدخ� ر�&ز ا��&صاد�ة ا�ث� ائ�`ة �إ��&ا� ا�دخ���.',

      navOverview: '� ظرة عا�&ة',
      navDepartments: 'ا�أ�سا�&',
      navNew: '�س�& جد�`د',
      navAudit: 'ا�تد��`�',
      navSignups: 'ط�بات ا�تسج�`�',
      titleSignups: 'ط�بات ا�تسج�`�',
      signupPendingTitle: 'ط�بات تسج�`� �&ع���ة',
      signupPendingSub: 'اعت�&اد ا�ط�ب �`� شئ ا�حساب ���&ساحت�! ��خطة free.',
      signupPendingCount: '{n} ف�` ا�ا� تظار',
      signupEmpty: '�ا ت��جد ط�بات �&ع���ة.',
      signupUser: 'ا�حساب',
      signupEmail: 'ا�بر�`د',
      signupWorkspace: 'ا��&ساحة',
      signupRequested: '���ت ا�ط�ب',
      signupExpires: '�`� ت�!�`',
      signupPlan: 'ا�با�ة',
      signupApprove: 'اعت�&اد',
      signupReject: 'رفض',
      signupApproved: 'ت�& اعت�&اد ا�ط�ب.',
      signupRejected: 'ت�& رفض ا�ط�ب.',
      navPlans: 'ا�با�ات',
      titlePlans: 'ا�با�ات',
      plansTitle: 'حد��د ا�با�ات',
      plansSub: 'اضبط �&ا تس�&ح ب�! �� با�ة. اتر� ا�ح�� فارغا�9 �ب�ا حد��د.',
      kpiPlans: 'الباقات',
      kpiCustomPlans: 'سعر مخصص',
      plansHint: 'اترك الحقل فارغاً لبلا حدود.',
      planSave: 'حفظ ا�حد��د',
      planSaved: 'ت�& حفظ حد��د ا�با�ة.',
      planUpdated: 'تم حفظ الباقة.',
      planEditName: 'الاسم',
      planEditPrice: 'السعر شهرياً',
      planCreateHint: 'الرمز ثابت بعد الإنشاء.',
      planCountPill: '{n} باقات',
      planKpiTotal: 'إجمالي الباقات',
      planKpiTotalSub: 'مستويات الاشتراك المضبوطة',
      planKpiActive: 'نشطة',
      planKpiActiveSub: 'متاحة لتعيين المساحات',
      planKpiDisabled: 'معطّلة',
      planKpiDisabledSub: 'مخفية عن الاشتراكات الجديدة',
      planAllTitle: 'كل الباقات',
      planAllHint: 'اختر باقة لتعديل حدودها أو تفعيلها.',
      planColPlan: 'الباقة',
      planColPrice: 'السعر',
      planColLimits: 'الحدود',
      planColWorkspaces: 'المساحات',
      planColStatus: 'الحالة',
      planColActions: 'إجراءات',
      planStatusActive: 'نشطة',
      planStatusDisabled: 'معطّلة',
      planDisable: 'تعطيل',
      planActivate: 'تفعيل',
      planEdit: 'تعديل',
      planBack: 'العودة للباقات',
      planCreateTitle: 'إنشاء باقة جديدة',
      planCreateLede: 'عرّف هوية الباقة والسعر الشهري والحدود. اترك أي حقل فارغاً لبلا حدود.',
      planDetailsTitle: 'تفاصيل الباقة',
      planDetailsSub: 'البيانات الأساسية وإعداد الفوترة.',
      planCodeHint: 'معرّف صغير ثابت يُستخدم في الفوترة وواجهة البرمجة.',
      planCodeLocked: 'لا يمكن تغيير رمز الباقة بعد الإنشاء.',
      planNameHint: 'الاسم المعروض لمسؤولي المساحات.',
      planPriceUsd: 'السعر شهرياً (USD)',
      planActiveOnCreate: 'نشطة عند الإنشاء',
      planLimitsTitle: 'حدود الموارد',
      planLimitsSub: 'حصص رقمية لكل مساحة. اترك الحقل فارغاً لبلا حدود.',
      planCancel: 'إلغاء',
      planSaveChanges: 'حفظ التغييرات',
      planEditTitle: 'تعديل الباقة: {name}',
      planEditLede: 'حدّث التسعير والتوفر وحدود الموارد لهذا المستوى.',
      planUnlimitedAll: 'بلا حدود على كل الموارد',
      planWsCount: '{n} مساحات',
      planMonthPrice: '${n} / شهر',
      planUnlimited: 'ب�ا حد��د',
      planPerMonth: 'ش�!ر�`ا�9',
      planCustom: 'سعر �&خصص',
      limitMaxWorkspaces: 'ا��&ساحات',
      limitMaxAssets: 'ا�أص���',
      limitMaxFindings: 'ا�ثغرات',
      limitMaxMembers: 'ا�أعضاء',
      limitMaxScans: 'ع�&��`ات فحص / 30 �`���&',
      limitMaxSmtpServers: 'س�`رفرات SMTP',
      limitMaxEmailSends: 'رسائ� بر�`د / 30 �`���&',
      planNewTitle: 'با�ة جد�`دة',
      planCode: 'ا�ر�&ز',
      planName: 'ا�اس�&',
      planPrice: 'ا�سعر ش�!ر�`ا�9',
      planCustomPrice: 'سعر �&خصص',
      planCreate: 'إ� شاء ا�با�ة',
      planCreated: 'ت�& إ� شاء ا�با�ة.',
      planCreateErr: 'تعذ�ر إ� شاء ا�با�ة.',
      planWorkspaceTitle: 'با�ات ا��&ساحات',
      planWorkspaceSub: 'ع�`��  ا�با�ة ا�ت�` تع�&� ع��`�!ا �� �&ساحة.',
      planCurrent: 'ا�با�ة ا�حا��`ة',
      planChange: 'ا�تبد�`� إ��0',
      planImplicit: 'free ض�&� �`ة',
      planAssigned: 'ت�& تع�`�`�  ا�با�ة.',
      planOverLimit: '{n} ف��� ا�حد',
      navSubscriptions: 'ا�اشترا�ات',
      navSubscribers: 'ا��&شتر���� ',
      navBilling: 'ا�ف��ترة',
      titleSubscriptions: 'ا�اشترا�ات',
      titleSubscribers: 'ا��&شتر���� ',
      titleBilling: 'ا�ف��ترة',
      subsTitle: 'ا�اشترا�ات',
      subsSub: '�� اشترا� �&ساحة ��حا�ت�! ��إجراءات د��رة ح�`ات�!.',
      subscribersTitle: 'ا��&شتر���� ',
      subscribersSub: 'ا�حسابات ا�ت�` ت�&�� ا��&ساحات أ�� ت� ض�& إ��`�!ا.',
      billingTitle: 'ا�ف��ترة',
      billingSub: 'ا�ف��ات�`ر ��ا��&دف��عات ���&ز��د ا�ف��ترة.',
      subStatus: 'ا�حا�ة',
      subPeriodEnd: '� �!ا�`ة ا�فترة',
      subTrialEnds: 'ت� ت�!�` ا�تجربة',
      subActions: 'إجراءات',
      subUpdated: 'ت�& تحد�`ث ا�اشترا�.',
      subView: 'عرض',
      subBack: 'رج��ع',
      subActivate: 'تفع�`�',
      subPastDue: 'تأخ�`ر ا�سداد',
      subCancel: 'إ�غاء',
      subscriberMonthly: 'ش�!ر�`ا�9',
      subscriberWorkspaces: 'ا��&ساحات',
      subscriberNotFound: 'ا��&شتر� غ�`ر �&��ج��د.',
      statusActive: '� شط',
      statusTrialing: 'تجر�`ب�`',
      statusPastDue: '�&تأخر',
      statusCanceled: '�&�غ�0',
      kpiSubscribers: 'ا��&شتر���� ',
      kpiMrr: 'ا�إ�`راد ا�ش�!ر�`',
      kpiArr: 'ا�إ�`راد ا�س� ���`',
      kpiTrialing: 'تجر�`ب�`',
      kpiPastDue: '�&تأخر',
      kpiCanceled30: '�&�غ�0 / 30 �`���&',
      kpiOverLimit: 'ف��� ا�حد',
      invoicesTitle: 'ا�ف��ات�`ر',
      paymentsTitle: 'ا��&دف��عات',
      noInvoices: '�ا ت��جد ف��ات�`ر بعد.',
      noPayments: '�ا ت��جد �&دف��عات بعد.',
      billingProvider: 'ا��&ز��د',
      billingProviderNote: '�ا �&ز��د دفع �&تص�',
      invoiceAmount: 'ا��&ب�غ',
      invoiceStatus: 'ا�حا�ة',
      invoiceDate: 'ا�تار�`خ',
      navWorkspaces: 'ا��&ساحات',
      titleWorkspaces: 'ا��&ساحات',
      wsHubTitle: 'ا��&ساحات',
      wsHubSub: '�� �&ساحة �&ع �&ا���!ا ��با�ت�!ا ��استخدا�&�!ا. افتح ��احدة �إدارة خصائص�!ا ��با�ت�!ا.',
      wsOwner: 'ا��&ا��',
      wsAssets: 'ا�أص���',
      wsMembers: 'ا�أعضاء',
      wsMonthly: 'ش�!ر�`ا�9',
      wsManage: 'إدارة',
      wsProperties: 'ا�خصائص',
      wsName: 'ا�اس�&',
      wsAddress: 'ا�ع� ��ا� ',
      wsWebsite: 'ا��&���ع',
      wsPhone: 'ا��!اتف',
      wsSave: 'حفظ',
      wsSaved: 'ت�& تحد�`ث ا��&ساحة.',
      wsPlanBilling: 'ا�با�ة ��ا�ف��ترة',
      wsUsage: 'ا�استخدا�&',
      wsMembersList: 'ا�أعضاء',
      wsRole: 'ا�د��ر',
      wsNoMembers: '�ا �`��جد أعضاء بعد.',
      wsNoSubscription: '�ا �`��جد اشترا� ��!ذ�! ا��&ساحة بعد�: ع�`��  با�ة أ���ا�9.',
      wsNotFound: 'ا��&ساحة غ�`ر �&��ج��دة.',
      wsBack: 'رج��ع إ��0 ا��&ساحات',
      wsSearchPlaceholder: 'ابحث ع�  �&ساحة أ�� �&ا�� أ�� با�ة',
      subProfile: 'الملف الشخصي',
      subCompanies: 'الشركات',
      subBirthDate: 'تاريخ الميلاد',
      subNationality: 'الجنسية',
      subAddress: 'العنوان',
      subWebsite: 'الموقع',
      subPhone: 'الهاتف',
      deptOverviewTitle: 'نظرة عامة على القسم',
      ddDeptLabel: 'القسم #{id}',
      ddOpenFindings: 'الثغرات المفتوحة',
      ddFindingsHint: '{critical} حرجة · {closed} مغلقة',
      ddFindingsTitle: 'تفصيل الثغرات والمخاطر',
      ddFindingsSub: '{open} ثغرة مفتوحة عبر {assets} أصول مراقبة',
      ddViewAssets: 'عرض الأصول',
      ddManageMembers: 'إدارة الأعضاء',
      ddChangePlan: 'تغيير الباقة',
      ddUsageQuotas: 'الاستخدام والحصص',
      ddQuotaUnlimited: 'حصة بلا حدود',
      ddQuotaOf: 'الحصة {n}',
      ddAssetTotal: 'إجمالي الأصول',
      ddAssetAssignedNote: '{assigned} مسند · {unassigned} غير مسند',
      ddCriticalExposure: 'تعرض حرج',
      ddCriticalAssetsHint: 'أصول فيها نتائج حرجة',
      ddOpenFindingsAssets: 'عبر {n} أصول فيها نتائج',
      ddNoOpenFindings: 'لا نتائج مفتوحة',
      ddView: 'عرض',
      ddShowingAssets: 'عرض {from}–{to} من {total} أصول',
      ddAssetSearchPh: 'ابحث باسم الأصل أو المضيف أو الموقع',
      ddMemberSearchPh: 'ابحث باسم العضو أو المعرف أو الدور',
      ddShowingMembers: 'عرض {shown} من {total} أعضاء',
      ddGrantSearchPh: 'ابحث برمز المنحة أو الدور أو المنشئ',
      ddGrantEmptyTitle: 'لا منح وصول بعد',
      ddGrantEmptyHint: 'أنشئ رمز منحة لمرة واحدة ليتمكن شخص من قسم آخر من الانضمام بالدور والصلاحيات والموعد الذي تختاره.',
      ddPrev: 'السابق',
      ddNext: 'التالي',
      ddActTotal: 'إجمالي الأحداث',
      ddActSucceeded: 'ناجحة',
      ddActFailed: 'فشل / تنبيهات',
      ddActChain: 'سلامة السلسلة',
      ddActChainVerified: 'موثّقة',
      ddActChainUnchecked: 'لم تُفحص',
      ddActChainBroken: 'مكسورة',
      ddActSearchPh: 'ابحث بالمنفّذ أو الإجراء أو السبب',
      ddActFilterAll: 'الكل',
      ddActFilterOk: 'ناجحة',
      ddActFilterFail: 'فاشلة',
      ddActHandling: 'المعالجة',
      ddActInspect: 'فحص',
      ddActInvestigate: 'تحقيق',
      ddActShowing: 'عرض {from}–{to} من {total} أحداث',
      ddActRate: 'نسبة إكمال {n}%',
      ddActMonitorSub: 'مراقبة مباشرة ومسار تدقيق مقاوم للتلاعب',
      ddActBack: 'العودة إلى سجل النشاط',
      ddActDiagnostics: 'تشخيص الفشل والبيانات',
      ddActChainPanel: 'التحقق من سلسلة التدقيق',
      ddActChainIntact: 'السلسلة سليمة',
      ddActPrevHash: 'هاش الحدث السابق',
      ddActCurrHash: 'هاش الحدث الحالي',
      ddActHandlingTitle: 'معالجة الحادثة',
      ddActResolution: 'حالة الحل',
      ddActHandler: 'المسؤول المعيّن',
      ddActNotes: 'ملاحظات المعالجة',
      ddActNotesPh: 'سجّل السبب الجذري أو خطوات التخفيف…',
      ddActSaveHandling: 'حفظ تحديث المعالجة',
      ddActHandlingLocal: 'تُحفظ ملاحظات المعالجة في هذا المتصفح فقط.',
      ddActRelated: 'إخفاقات مرتبطة',
      ddActRelatedCount: '{n} مرتبطة',
      ddActViewing: 'يُعرض',
      ddActNoIncident: 'لا توجد أحداث فشل في نافذة التدقيق الأخيرة.',
      ddActEndpoint: 'المسار',
      ddActLatency: 'الكمون / الحالة',
      ddActPayload: 'طلب وحمولة الخطأ',
      ddActStatusInvestigating: 'قيد التحقيق',
      ddActStatusResolved: 'محلول',
      ddActStatusEscalated: 'مُصعَّد',
      ddActStatusFalse: 'إيجابي كاذب',
      ddRepRecent: 'أحدث التصديرات',
      ddRepRecentEmpty: 'تُنشأ التصديرات عند الطلب. استخدم البطاقات أعلاه لتنزيل ملخص أو حزمة أدلة جديدة.',
      ddRepCsvSnap: 'لقطة CSV',
      ddRepSha: 'موثّق SHA-256',
      ddRepChainScope: 'نطاق السلسلة',
      ddRepEventsGaps: '{n} أحداث في النافذة الأخيرة',
      ddRepLatestDigest: 'آخر ملخص كتلة',
      ddRepUpdated: 'حدّث {date}',
      ddSetNameLogo: 'الاسم والشعار',
      ddSetWorkspaceKey: 'مفتاح مساحة العمل',
      ddSetUploadLogo: 'رفع شعار',
      ddSetLogoHint: 'PNG أو JPEG أو WebP حتى 1.5 ميجابايت.',
      ddSetSave: 'حفظ التغييرات',
      ddSetDanger: 'منطقة الخطر',
      ddSetSuspendTitle: 'إيقاف القسم',
      ddSetActivateTitle: 'تفعيل القسم',
      ddSetDeleteTitle: 'حذف القسم',
      ddSetDeleteHint: 'إزالة هذا القسم نهائياً مع كل أصوله ({assets}) ونتائجه ({findings}). لا يمكن التراجع.',
      ddSetIdLabel: 'المعرّف: {id}',
      ovLedeSubscribers: 'صحة ا��&شترْ�`�  ��ضغط ا��&ساحات ��إ�`راد ا�با�ات ف�` �&ْا�  ��احد.',
      ovStatusSub: 'ت��ز�`ع ا��&شترْ�`�  حسب حا�ة ا�اشتراْ.',
      ovSubscribers: 'أحدث ا��&شترْ�`� ',
      ovSubscribersSub: 'أحدث ا�حسابات ع��0 ا��&� صة.',
      ovViewAll: 'عرض الكل',
      ovWorkspaces: '�&ساحات تحتاج ا� تبا�!ا�9',
      ovWorkspacesSub: '�&رت�بة حسب تجا��ز ا�حد ث�& ا�أص���.',
      ovStatusTotal: '{n} باشتراْ � شط',
      kpiWorkspaces: 'ا��&ساحات',
      kpiAssets: 'ا�أص���',
      kpiFindings: 'ا�ثغرات',
      kpiMembers: 'ا�أعضاء',
      kpiScans: 'فح��صات / 30 �`���&',
      kpiSmtp: 'س�`رفرات SMTP',
      kpiEmails: 'بر�`د / 30 �`���&',
      navCollapse: 'ط�` ا�شر�`ط ا�جا� ب�`',
      navExpand: 'ت��س�`ع ا�شر�`ط ا�جا� ب�`',
      navLanguage: 'ا��غة',
      accountMenu: '�ائ�&ة ا�حساب',
      titleOverview: '� ظرة عا�&ة',
      welcome: '�&رحبا�9 {username}',
      deptHeroTitle: 'ا�أ�سا�&',
      deptListTitle: '�ائ�&ة ا�أ�سا�& ا�تابعة',
      newSub: 'س�&�ِ ا��س�&�R ث�& أضف �&سؤ���ا�9 أ����`ا�9 ف�ط إذا �� ت تعرف�! ا�آ� .',
      newDetailsTitle: 'ا��س�&',
      newAdminTitle: 'ا��&سؤ��� ا�أ����`',
      newRequired: '�&ط���ب',
      newOptional: 'اخت�`ار�`',
      wizPasswordConfirm: 'تأ��`د ���&ة ا��&ر��ر',
      wizPasswordMismatch: '���&تا ا��&ر��ر غ�`ر �&تطاب�ت�`� .',
      newShowPassword: 'إظ�!ار ���&ة ا��&ر��ر',
      newPageTitle: 'تأس�`س �س�&',
      newFoundBack: 'ا�ع��دة إ��0 ا�أ�سا�&',
      newFoundRail: '�&اذا �`ُ� شأ',
      newFoundStep1: '�س�& �&س�&��0 ف�` ���حة ا��&� صة.',
      newFoundStep2: '�&خطط �اعدة ب�`ا� ات �&خصص بعد ا�تج�!�`ز.',
      newFoundStep3: 'حساب �&سؤ��� اخت�`ار�` �&�تصر ع��0 �!ذا ا��س�& ف�ط.',
      newFoundNameLive: 'اس�& ا��س�&',
      newHidePassword: 'إخفاء ���&ة ا��&ر��ر',
      titleDepartments: 'ا�أ�سا�&',
      titleNew: '�س�& جد�`د',
      titleAudit: 'ا�تد��`�',
    navUsers: 'ا��&ستخد�&��� ',
    navAccounts: 'حسابات اللوحة',
    titleAccounts: 'حسابات اللوحة',
    navIdentity: 'هوية الموقع',
    titleIdentity: 'هوية الموقع',
    identityTitle: 'هوية الموقع',
    identitySub: 'العلامة وخيارات الدخول ونصوص النموذج ومحتوى الشريط الجانبي لصفحة تسجيل الدخول.',
    identityProductName: 'اسم المنتج',
    identityProductTag: 'وسم المنتج',
    identityLoginKicker: 'تسمية الشريط الجانبي',
    identityLoginClaim: 'عنوان الشريط الجانبي',
    identityLoginNote: 'النص الداعم للشريط',
    identityLoginFoot: 'تذييل الشريط (يسار)',
    identityLoginFootRight: 'تذييل النموذج (يمين)',
    identitySectionBrand: 'العلامة',
    identitySectionOptions: 'خيارات تسجيل الدخول',
    identitySectionForm: 'نصوص النموذج',
    identitySectionSidebar: 'محتوى الشريط الجانبي',
    identityOptPasskey: 'تسجيل الدخول بمفتاح المرور',
    identityOptForgot: 'رابط نسيت كلمة المرور',
    identityOptSignup: 'رابط إنشاء حساب',
    identityOptPillars: 'أعمدة الشريط الجانبي',
    identityLoginTitle: 'عنوان النموذج',
    identityLoginSub: 'وصف النموذج',
    identityForgotLabel: 'نص نسيت كلمة المرور',
    identityForgotNote: 'ملاحظة نسيت كلمة المرور',
    identityButtonLabel: 'زر تسجيل الدخول',
    identityNoAccount: 'نص لا يوجد حساب',
    identitySignupLink: 'رابط إنشاء حساب',
    identityPasskeyOr: 'فاصل مفتاح المرور',
    identityPasskeyButton: 'زر مفتاح المرور',
    identityPasskeyHint: 'تلميح مفتاح المرور',
    identityPillar1: 'العمود 1',
    identityPillar2: 'العمود 2',
    identityPillar3: 'العمود 3',
    identityLogo: 'الشعار',
    identityLogoHint: 'PNG أو JPEG أو WebP. الأفضل مربع. اتركه فارغاً للإبقاء على علامة الدرع.',
    identityLogoClear: 'إزالة الشعار',
    identitySave: 'حفظ الهوية',
    identitySaved: 'تم حفظ هوية الموقع.',
    identityPreview: 'معاينة مباشرة',
    identityLoading: 'جارٍ تحميل الهوية…',
    identityOn: 'مفعّل',
    identityOff: 'معطّل',
    accountsSub: 'الحسابات التي تستطيع الدخول إلى هذه اللوحة. وهي منفصلة عن مستخدمي الأقسام.',
    accountNew: 'حساب ���حة جد�`د',
    accountDisplay: 'ا�اس�& ا�ظا�!ر',
    accountCreate: 'إ� شاء ا�حساب',
    accountsList: 'حسابات ا����حة',
    accountCreated: 'تار�`خ ا�إ� شاء',
    accountActive: '� شط',
    accountDisabled: '�&عط�',
    accountDisable: 'تعط�`�',
    accountEnable: 'تفع�`�',
    accountPassword: '���&ة ا��&ر��ر',
    accountNewPassword: '���&ة �&ر��ر جد�`دة',
    accountCreatedToast: 'ت�& إ� شاء حساب ا����حة',
    accountUpdatedToast: 'ت�& تحد�`ث حساب ا����حة',
    accountsEmpty: '�ا ت��جد حسابات ���حة بعد.',
    actions: 'إجراءات',
    userManage: 'إدارة',
    userSaveAccount: 'حفظ ا�حساب',
    userBack: '�� ا��&ستخد�&�`� ',
    userNotFound: '�!ذا ا�حساب ��& �`عد �&��ج��د�9ا.',
    userAccount: 'ا�حساب',
    userDisplayName: 'ا�اس�& ا�ظا�!ر',
    userStatus: 'حا�ة ا�حساب',
    userMfaPolicy: 'إ�زا�& ا�تح�� ا�ث� ائ�`',
    userPassword: 'إعادة تع�`�`�  ���&ة ا��&ر��ر',
    userPasswordHint: '���&ة ا��&ر��ر 8 أحرف ع��0 ا�أ��',
    userPasswordSave: 'تع�`�`�  ���&ة ا��&ر��ر',
    userPermissions: 'ا�ص�اح�`ات',
    userPermissionsHint: 'عد�& تحد�`د أ�` ص�اح�`ة �`ع� �` تطب�`� ص�اح�`ات ا�د��ر.',
    userFromPreset: '�&�  د��ر ا��&ستخد�&',
    userPlatformNote: '�&د�`ر�� ا��&� صة ��`س��ا أعضاء ف�` أ�` �س�&�R ��ص�اح�`ات�!�& ثابتة.',
    userAddMembership: 'إضافة إ��0 �س�&',
    userRemoveMembership: 'إزا�ة �&�  ا��س�&',
    userRemoveConfirm: 'إزا�ة عض���`ة �!ذا ا��س�&�x',
    userSuspendConfirm: 'تع��`� �!ذا ا�حساب�x س�`ت�& إ� �!اء ج�ست�!.',
    titleUsers: 'ا��&ستخد�&��� ',
    countUsers: '{n} حساب',
    usersSub: '�� حسابات ا��&� صة �&ع أ�سا�&�!ا ��حا�ت�!ا.',
    usersPlatformAdmins: '�&د�`ر�� ا��&� صة',
    usersActiveSub: 'حسابات مفعّلة ومتحقق منها',
    usersSuspendedSub: 'وصول مقيّد مؤقتاً',
    usersAdminsSub: 'صلاحيات كاملة على الكونسول',
    usersActions: 'إجراءات',
    usersMoreDepts: '+{n} أخرى',
    usersDirectory: 'ا�د��`�',
    usersSearch: 'ابحث باس�& ا��&ستخد�& أ�� ا�اس�& أ�� ا��س�&',
    usersFilterAll: 'ا���',
    usersType: 'ا�� ��ع',
    usersDepartments: 'ا�أ�سا�&',
    usersMfa: 'ا�تح�� ا�ث� ائ�`',
    usersStatus: 'ا�حا�ة',
    usersNoDepartment: 'ب�ا �س�&',
    usersMembershipSuspended: 'معلّق',
    usersMembershipReason: 'سبب تعليق الحساب في هذه المساحة',
    usersMembershipReasonHint: 'أدخل 3 أحرف على الأقل. سيظهر السبب عند محاولة هذا الحساب تسجيل الدخول.',
    usersMembershipExpired: '�&� ت�!ٍ',
    usersUntil: 'حت�0 {date}',
    usersPlatformAdmin: '�&د�`ر �&� صة',
    usersMemberAccount: 'عض�� �س�&',
    usersMfaOn: '�&فع��',
    usersMfaRequired: '�&ط���ب',
    usersMfaOff: '�&عط��',
    usersNoMatch: '�ا �`��جد حساب �`طاب� �!ذا ا�تصف�`ة.',

      refresh: 'تحد�`ث',
      newDepartment: '�س�& جد�`د',
      overviewSub: 'حا�ة �� ا�أ�سا�& ف�` �&�ا�  ��احد.',
      heroKicker: '�&� صة Xeander',
      heroTitle: '�&رحب�9ا�R {name}',
      heroLine: 'أدر أ�سا�&��R را�ب تعر�ض�!ا�R ��د��� �� تغ�`�`ر �`حدث ف�`�!ا.',
      openAudit: 'فتح ا�تد��`�',
      statDepartments: 'ا�أ�سا�&',
      statAssets: 'ا�أص���',
      statCritical: 'حرجة �&فت��حة',
      kpiActive: 'أ�سا�& � شطة',
      kpiHeld: '�&�����فة أ�� �&ؤرشفة',
      kpiMembers: 'ا�أعضاء',
      kpiOpen: '� تائج �&فت��حة',
      attentionTitle: 'أ�سا�& تحتاج ا� تبا�!�9ا',
      attentionSub: '�&رتبة بعدد ا�ثغرات ا�حرجة ا��&فت��حة',
      ovLede: '{critical} � ت�`جة حرجة �&فت��حة ف�` {departments} أ�سا�&.',
      ovThreat: 'ح�� ا��!ج���&',
      ovThreatSub: '�&سارات ��اردة تص� إ��0 ا��&ح�`ط. �!ذا ا�رس�& ��`س حر�ة ح�`ة.',
      ovThreatInbound: '��ارد',
      ovThreatHeld: 'ا��&ح�`ط',
      ovAcross: 'ف�` {n} أ�سا�&',
      ovOtherOpen: '�&فت��حة أخر�0',
      ovReview: '�&راجعة ا�أ�سا�&',
      ovInventory: 'جرد ا��&� صة',
      ovAccountsCount: 'حسابات ا����حة',
      ovAccountsNote: '�&� فص�ة ع�  �&ستخد�&�` ا�أ�سا�&',
      ovAssetsNote: 'ف�` �� ا�أ�سا�&',
      ovActiveCount: '{n} � شط',
      ovSuspendedCount: '{n} �&�����ف',
      ovActivity: 'آخر ا�� شاط',
      ovActivityEmpty: '�ا �`��جد � شاط حد�`ث بعد.',
      ovPlatform: 'ا��&� صة',
      ovUnknownActor: 'غ�`ر �&عر��ف',
      ovShortcuts: 'اختصارات',
      ovSevInfo: '�&ع����&ة',
      ovSevNotice: '�&�احظة',
      ovSevWarning: 'تحذ�`ر',
      ovSevCritical: 'حرج',
      ovRiskAria: '� سبة ا�� تائج ا�حرجة �&�  ا�� تائج ا��&فت��حة',
      ovAffected: '{n} أ�سا�& ف�`�!ا � تائج حرجة',
      ovUpdated: '�&حد�ث {time}',
      ovExposure: 'ا�تعر�ض حسب ا��س�&',
      ovExposureSub: 'ا�� تائج ا��&فت��حة ف�` �� �س�&�R �&ع إبراز ا�حصة ا�حرجة.',
      ovNoExposure: '�ا ت��جد � تائج �&فت��حة ع��0 ا��&� صة.',
      ovOpenOfTotal: '{open} �&�  {total} � ت�`جة �&ا زا�ت �&فت��حة',
      ovStatus: 'حا�ة ا��&� صة',
      ovStatusReady: '�&�!�`�أة',
      ovStatusPending: '��`د ا�ت�!�`ئة',
      ovStatusFailed: 'فش�ت ا�ت�!�`ئة',
      ovStatusSuspended: '�&�����فة',
      ovStatusLast: 'آخر � شاط',
      ovLoading: 'جار ا�تح�&�`�⬦',
      allDepartments: '�� ا�أ�سا�&',
      colDepartment: 'ا��س�&',
      colCritical: 'حرجة',
      colOpen: '�&فت��حة',
      colAssets: 'ا�أص���',
      noCritical: '�ا ت��جد ثغرات حرجة �&فت��حة ا�آ� .',

      departmentsSub: '��� �س�& شعار�! ���&ساحت�! ��أص����!�R �&ع ا�إ�`�اف ��ا�تد��`�.',
      countDepartments: '{n} أ�سا�&',
      departmentsNote: 'فتح ب�`ا� ات �س�& �&�  �!� ا �`حتاج �&� حة ��ص��� �&��ث��ة (break-glass) �&�  تطب�`� ا��&� صة.',
      defaultStayActive: 'ا��س�& ا�افتراض�` �`جب أ�  �`ب��0 � شط�9ا.',
      deptSections: 'أ�سا�& ا��س�&',
      secOverview: '� ظرة عا�&ة',
      secAssets: 'ا�أص���',
      secMembers: 'ا�أعضاء',
      secGrants: '�&� ح ا���ص���',
      grantsSub: 'أ���اد ��&رة ��احدة تس�&ح �شخص �&�  �س�& آخر با�دخ��� با�د��ر ��ا�ص�اح�`ات ��ا��&دة ا�ت�` تحدد�!ا.',
      newGrant: '�&� حة جد�`دة',
      grantRole: 'ا�د��ر',
      grantDuration: 'ا��&دة',
      grantPermissions: 'ا�ص�اح�`ات (اخت�`ار�`)',
      grantPermissionsHint: 'ب�ا تحد�`د تُستخد�& ص�اح�`ات ا�د��ر ا�افتراض�`ة.',
      grantRolePreset: 'ص�اح�`ات ا�د��ر ا�افتراض�`ة',
      grantExpires: 'ت� ت�!�` {date}',
      grantUsedAt: 'استُخد�&ت {date}',
      grantActive: 'فع�ا�ة',
      grantUsed: '�&ستخد�&ة',
      grantRevoked: '�&�غاة',
      grantExpired: '�&� ت�!�`ة',
      grantRevoke: 'إ�غاء',
      grantRevokeConfirm: 'إ�غاء �!ذ�! ا��&� حة�x ��  �`ع�&� ���د�!ا.',
      grantRevokeUsedConfirm: 'إ�غاء �!ذ�! ا��&� حة�x ا�شخص ا�ذ�` استخد�&�!ا س�`ف�د ا���ص��� إ��0 �!ذا ا��س�&.',
      grantNoGrants: '�ا ت��جد �&� ح بعد.',
      grantCodeTitle: '���د ا���ص���',
      grantCodeOnce: '�`ُعرض �&رة ��احدة. شار��! �&ع ا�شخص ا��&�ص��د ف�ط.',
      secExtensions: 'ا�إضافات',
      secSettings: 'ا�إعدادات',
      secActivity: 'أحدث ا�� شاط',
      secReports: 'ا�ت�ار�`ر',
      assetsSub: '�� ا��&��ا�ع ف�` �!ذا ا��س�&�R �&ع �&��ضع�!ا ف�` ا��!�`�� ��ا�� تائج ا��&فت��حة.',
      assetSearch: 'ابحث با�اس�& أ�� ا��&ض�`ف',
      assetViewRegister: 'ا�سج�',
      assetViewTree: 'ا��!�`��',
      assetFilterAll: 'ا���',
      assetFilterCritical: 'حرجة',
      assetFilterOpen: 'ف�`�!ا � تائج',
      assetFilterUnassigned: 'غ�`ر �&س� د',
      assetSortName: 'ا�اس�&',
      assetSortCritical: 'ا�حرجة',
      colName: 'ا�اس�&',
      colHost: 'ا��&ض�`ف',
      colLocation: 'ا��&��ضع',
      assetsShowing: '{shown} �&�  {total}',
      assetNone: '�ا ت��جد أص��� تطاب� �!ذا ا�بحث.',
      noAssetsYet: '�ا ت��جد �&��ا�ع ف�` �!ذا ا��س�& بعد.',
      kvContainers: 'ا�حا���`ات',
      kvServices: 'ا�خد�&ات',
      kvTasks: 'ا��&�!ا�&',
      unassigned: 'غ�`ر �&س� د',
      noStructure: '�ا ت��جد حا���`ات أ�� خد�&ات أ�� �&�!ا�& بعد.',
      noTasks: '�ا ت��جد �&�!ا�& ف�` �!ذ�! ا�خد�&ة.',
      noServices: '�ا ت��جد خد�&ات ف�` �!ذ�! ا�حا���`ة.',
      expandAll: 'ت��س�`ع ا���',
      collapseAll: 'ط�` ا���',
      sevCritical: 'حرجة',
      sevHigh: 'عا��`ة',
      sevMedium: '�&ت��سطة',
      sevInfo: '�&ع����&ات�`ة',
      noAssetsInNode: '�ا ت��جد �&��ا�ع �!� ا.',
      directAssets: 'أص��� �&باشرة',
      notProvisioned: '�ا ت��جد �&ساحة ب�`ا� ات ��!ذا ا��س�& بعد�R �ذ�� �ا �`�&��  �راءة �!�`���!.',
      membersSub: '�� �&�  �`ستط�`ع ا�دخ��� إ��0 �!ذا ا��س�&.',
      memberAdd: 'إضافة عض��',
      memberCreate: 'إ� شاء عض��',
      memberRole: 'ا�د��ر',
      memberStatus: 'ا�حا�ة',
      memberSuspend: 'إ�`�اف',
      memberActivate: 'تفع�`�',
      memberSuspended: '�&�����ف',
      memberAdded: 'أُ� شئ ا�عض�� «{name}».',
      memberSections: 'أ�سا�& ا�عض��',
      memberId: 'ر��& ا�عض��',
      scopeAll: '�� ا�أص���',
      scopeScoped: 'أص��� �&حددة',
      memberNotFound: 'ا�عض�� غ�`ر �&��ج��د ف�` �!ذا ا��س�&.',
      memberIdentity: 'ا��!���`ة',
      memberMfa: 'ا��&صاد�ة ا�ث� ائ�`ة',
      memberPermissions: 'ا�ص�اح�`ات',
      memberScope: '� طا� ا�أص���',
      memberPassword: '���&ة �&ر��ر جد�`دة',
      memberPasswordHint: '8 أحرف ع��0 ا�أ��.',
      memberStatusSub: 'ا�إ�`�اف �`�&� ع ا�دخ��� ���`حفظ �� ع�&��`ة �&د��ة.',
      memberMfaRequired: 'إ�زا�& ا��&صاد�ة ا�ث� ائ�`ة',
      memberReportSub: '�&�خص ا��!���`ة أ�� ا�ع�&��`ات ا��&د��ة ��عض��.',
      memberDownloadActivity: 'ت� ز�`� � شاط CSV',
      memberActivityNote: '{actions} إجراء �&تس�س� ��{reads} �راءة ��!ذا ا�حساب ف�` �!ذا ا��س�&.',
      audDeskTitle: '� شاط ا�حساب',
      audDeskSub: 'راجع �� �تابة ���راءة تر��!ا �!ذا ا�حساب خ�ا� ا�فترة ا��&حددة.',
      audCaseBack: 'ا�ع��دة إ��0 ا��&ستخد�&�`� ',
      audCaseStats: 'إج�&ا��` ا�فترة',
      audCaseInspector: '�&فتش ا�حدث',
      audCaseEmptyInspect: 'اختر صفا�9 �&�  ا�خط ا�ز�&� �` �فتح سج� ا�ط�ب �ا�&�ا�9 �!� ا.',
      audPeriod: 'ا�فترة',
      audPeriodFrom: '�&� ',
      audPeriodTo: 'إ��0',
      audPeriodApply: 'عرض ا�� شاط',
      audPeriodToday: 'ا��`���&',
      audPeriod24h: 'آخر 24 ساعة',
      audPeriod7d: 'آخر 7 أ�`ا�&',
      audPeriod30d: 'آخر 30 �`���&ا�9',
      audPeriodAll: '�� ا����ت',
      audEventsTab: 'ا�أحداث',
      audEventDetail: 'تفاص�`� ا�حدث',
      audCloseDetail: 'إغ�ا� ا�تفاص�`�',
      audSelectEvent: 'اختر حدثا�9 �عرض سج���! با��ا�&�.',
      audAnalyseBehaviour: 'تح��`� ا�س����',
      audAnalysing: 'جارٍ ا�تح��`�⬦',
      audAiPatterns: 'ا�أ� �&اط',
      audAiAnomalies: 'ا�شذ��ذات',
      audAiRisk: '�&تابعات',
      audAiEmpty: '�ا �`��جد تح��`� بعد. حد�د ا�فترة ث�& شغ�� DeepSeek.',
      audAiUnavailable: 'DeepSeek غ�`ر �&�!�`أ ف�` �!ذ�! ا�ب�`ئة.',
      audProfileMeta: 'ا�حساب',
      audActions: 'ا�إجراءات',
      audReads: 'ا��راءات',
      audFailures: 'ا�إخفا�ات',
      audLastSeen: 'آخر ظ�!��ر',
      audIp: 'ع� ��ا�  IP',
      audAgent: 'ا�ع�&�`�',
      audRequest: 'ا�ط�ب',
      audSession: 'ا�ج�سة',
      audChanges: 'ا�تغ�`�`رات',
      audTarget: 'ا��!دف',
      audSummary: 'ا��&�خص',
      audNoChanges: '�ا ت��جد تغ�`�`رات ح���� �&سج��ة.',
      audNoReads: '�ا ت��جد �راءات �&سج��ة ��!ذا ا�حساب.',
      audDomain: '� شاط ا�أص�',
      audWhoChanged: '�&�  غ�`�ر�!',
      audWhoLooked: '�&�  اط��ع ع��`�!',
      audBackAssets: 'ا�ع��دة إ��0 ا�أص���',
      audAssetMissing: '�!ذا ا�أص� غ�`ر �&��ج��د ف�` سج� ا��س�&.',
      colMethod: 'ا�طر�`�ة',
      colPath: 'ا��&سار',
      colStatus: 'ا�حا�ة',
      colDuration: 'ا��&دة',
      memberActivated: 'فُع�� ا�عض��.',
      memberSuspendedToast: 'أُ���ف ا�عض��.',
      role_analyst: '�&ح��',
      role_viewer: '�&شا�!د',
      role_auditor: '�&د��',
      role_manager: '�&سؤ��� �س�&',
      extensionsSub: 'حد��د ا�تح��& ��!ذا ا��س�&: ا�س�`اسة�R ا�� ���R ا��� ��ات ��ا�ذ�اء.',
      extAi: 'ا�تح��`� ا�ذ��`',
      extDelivery: '�� ��ات ا�تس��`�&',
      configured: '�&�!�`�أ',
      notConfigured: 'غ�`ر �&�!�`�أ',
      channelsWord: '�� اة',
      platformWide: '�`ُ�!�`�أ ع��0 �&ست���0 ا��&� صة ���`ُشار� ب�`�  �� ا�أ�سا�&.',
      extensionsNote: '�� �� اة �!� ا تخص �!ذا ا��س�& ��تست�ب� أحداث�! ��حد�!ا. ا��� ��ات ا�عا�&ة ع��0 �&ست���0 ا��&� صة تب��0 تست�ب� �� ش�`ء.',
      extAiTitle: 'إعداد ا�ذ�اء ا�اصط� اع�`',
      extTabPolicy: 'ا�س�`اسة',
      extTabTransports: 'ا�� ��',
      extTabHealth: 'ا�صحة',
      extTabAi: 'ا�ذ�اء',
      extTabSmtp: 'SMTP',
      extSmtpFallbackTitle: 'خاد�& SMTP ا�احت�`اط�`',
      extSmtpFallbackIntro: '�`ُستخد�& ع� د�&ا �ا تختار �� اة ا�بر�`د خاد�&ا�9 �&س�&��0. أضف أ�` عدد �&�  ا�خ��اد�& أد� ا�!.',
      extXeanderEmailTest: 'اختبار بر�`د Xeander',
      extXeanderEmailTestHint: '�`رس� �ا�ب Xeander ا�جا�!ز �اختبار ا�بر�`د. ���ا�ب HTML ا��&خص�صة �ا تُستخد�& �!� ا.',
      extServersLead: 'خ��اد�& SMTP ا��&س�&اة',
      extServersLeadHint: 'أضف خاد�&ا�9 أ�� أ�ثر. ا�اشترا�ات تختار خاد�&ا�9 ع� د ا�إ� شاء.',
      extAddServerLead: 'إضافة خاد�& SMTP',
      extBotsLead: 'ب��تات Telegram',
      extBotsLeadHint: 'أضف ب��تا�9 أ�� أ�ثر. ا�اشترا�ات تختار ب��تا�9 �&��ث��ا�9.',
      extAddBotLead: 'إضافة ب��ت Telegram',
      extXeanderTelegramTest: 'اختبار Telegram �`ستخد�& Markdown بع� ��ا�  Xeander Test integrations.',
      extPolicyTitle: 'س�`اسة ا��درات',
      extPolicyIntro: 'عط�� �درة د���  حذف ا��� ��ات أ�� ا�أسرار. ا�أ� ��اع ا��&عط��ة ترفض ا�إ� شاء/ا�تفع�`� ��تتخط�0 ا�إرسا�.',
      extAllowWebhook: 'ا�س�&اح ب٬ Webhooks',
      extAllowEmail: 'ا�س�&اح ب�� ��ات ا�بر�`د',
      extAllowTelegram: 'ا�س�&اح ب٬ Telegram',
      extAllowAi: 'ا�س�&اح بتجا��ز ا�ذ�اء',
      extPolicySave: 'حفظ ا�س�`اسة',
      extPolicySourceDefault: 'افتراضات �&فت��حة (�ا صف �&حف��ظ)',
      extPolicySourceStored: 'س�`اسة �&حف��ظة',
      extHealthTitle: 'صحة ا�إضافات',
      extHealthIntro: 'ا��� ��ات ا�� شطة ��جا�!ز�`ة ا�� �� ��!ذا ا��س�&. ا�أسرار �ا تُعرض.',
      extHealthWebhook: 'Webhooks � شطة',
      extHealthEmail: '�� ��ات بر�`د � شطة',
      extHealthTelegram: '�� ��ات Telegram � شطة',
      extHealthBots: 'ب��تات Telegram',
      extHealthServers: 'خ��اد�& SMTP �&س�&اة',
      extHealthEmailTransport: '� �� ا�بر�`د',
      extHealthTelegramTransport: '� �� Telegram',
      extHealthAi: 'تجا��ز ا�ذ�اء',
      extAiIntro: 'ع� د تفع�`� ا��&فتاح �`ستخد�& ا�تح��`� �&فتاح ا��س�& ���&��د�`��! ��حد��د�!�R ��ع� د إطفائ�! �`ُستخد�& �&فتاح ا��&� صة.',
      extUseDeptKey: 'استخدا�& إعداد �!ذا ا��س�&',
      extUseDeptKeyHint: 'ع� د ا�إطفاء: �`��رث �&فتاح ا��&� صة ���&��د�`��!ا ��حد��د�!ا�R ��تُ�!�&�}� �&فات�`ح ا��&�`زات أد� ا�!.',
      extModel: 'ا��&��د�`�',
      extBaseUrl: 'ع� ��ا�  ا�خد�&ة',
      extApiKey: '�&فتاح API',
      extApiKeyStored: '�`��جد �&فتاح �&حف��ظ. اتر��! فارغا�9 ��إب�اء ع��`�!.',
      extApiKeyEmpty: '�ا �`��جد �&فتاح �&حف��ظ بعد.',
      extApiKeyHint: '�`ُخز�}��  �&شف�را�9 ���ا �`ُعرض بعد ا�حفظ.',
      extDailyLimit: 'حد ا�ط�بات ا��`���&�`',
      extDailyLimitHint: 'فارغ �`ع� �` ب�ا حد. تُحسب ا�ط�بات ��� �س�&.',
      extFeatureReport: 'ت�ار�`ر DOCX',
      extFeatureVerify: 'خطط ا�تح��',
      extFeaturePoc: 'س�ربتات PoC ب�غة Python',
      extSave: 'حفظ إعدادات ا�ذ�اء',
      extReset: 'ا�ع��دة إ��0 ا��&� صة',
      extResetConfirm: 'حذف إعدادات �!ذا ا��س�& ��ا��&فتاح ا��&حف��ظ�x',
      extSourceDepartment: '�&فتاح ا��س�&',
      extSourcePlatform: '�&فتاح ا��&� صة',
      extSourceNone: 'غ�`ر �&�!�`�أ',
      extUsedToday: 'ا��`���&: {n} ط�با�9',
      extWebhook: 'Webhooks',
      extEmail: 'ا�بر�`د',
      extTelegram: 'Telegram',
      extAdd: 'إضافة',
      extCancel: 'إ�غاء',
      extName: 'ا�اس�&',
      extUrl: 'ع� ��ا�  HTTPS',
      extRecipients: 'ا��&ست��&��� ',
      extRecipientsHint: '�&ست��& ف�` �� سطر�R أ�� �&فص���ة بف��اص� أ�� �&سافات. بحد أ�ص�0 20.',
      extChatIds: '�&عر�فات ا��&حادثات',
      extChatIdsHint: '�&عر�ف ف�` �� سطر�R أ�� �&فص���ة بف��اص� أ�� �&سافات. ا���`�& ا�سا�بة ���&ج�&��عات.',
      extBotToken: 'ت����  ا�ب��ت',
      extBotTokenHint: '�`ُخز�}��  �&شف�را�9 ���ا �`ُعرض بعد�!ا.',
      extEvents: 'ا�أحداث',
      extEventsHint: '�&فص���ة بف��اص�. فارغ �`ع� �` �� ا�أحداث.',
      extTest: 'اختبار',
      extEnable: 'تفع�`�',
      extDisable: 'تعط�`�',
      extDelete: 'حذف',
      extDeleteConfirm: 'حذف �!ذ�! ا��� اة�x �`ب��0 سج� ا�تس��`�& �&حف��ظا�9.',
      extSecretTitle: '�&فتاح ا�ت����`ع',
      extSecretOnce: 'ا� سخ�! ا�آ� : �`ُعرض �&رة ��احدة ���ا �`�&��  استرجاع�!.',
      extNoChannels: '�ا ت��جد �� ��ات بعد.',
      extSmtpMissing: '�ا �`��جد خاد�& SMTP �&�!�`�أ ��!ذا ا��س�& ���ا ���&� صة�R ف�� ��ات ا�بر�`د �ا تستط�`ع ا�تس��`�&.',
      extTelegramMissing: '�ا �`��جد ت����  ب��ت Telegram ع��0 ا��&� صة�R ف�� ��ات Telegram �ا تستط�`ع ا�تس��`�&.',
      extChannelCount: '{n} �� ��ات',
      extChannelOne: '�� اة ��احدة',
      extEventsAll: '�� ا�أحداث',
      extSmtpTitle: 'إرسا� ا�بر�`د (SMTP)',
      extSmtpIntro: 'ا�خاد�& ا�ذ�` ترس� عبر�! �� ��ات بر�`د �!ذا ا��س�&. ع� د إطفاء ا��&فتاح �`ُستخد�& خاد�& ا��&� صة.',
      extUseSmtp: 'استخدا�& خاد�& SMTP ا�خاص با��س�&',
      extUseSmtpHint: 'ع� د ا�إطفاء: �`��رث خاد�& ا��&� صة. ���&ة ا��&ر��ر ا��&حف��ظة �ا تُعرض أبدا�9.',
      extSmtpHost: 'ا��&ض�`ف',
      extSmtpPort: 'ا��&� فذ',
      extSmtpSecure: 'TLS',
      extSmtpSecureLabel: 'TLS �&باشر (ا��&� فذ 465)',
      extSmtpUser: 'اس�& ا��&ستخد�&',
      extSmtpPass: '���&ة ا��&ر��ر',
      extSmtpPassStored: 'ت��جد ���&ة �&ر��ر �&حف��ظة. اتر��! فارغا�9 ��إب�اء ع��`�!ا.',
      extSmtpPassEmpty: '�ا ت��جد ���&ة �&ر��ر �&حف��ظة بعد.',
      extSmtpFrom: 'ع� ��ا�  ا��&رس�',
      extSmtpSave: 'حفظ ا�خاد�&',
      extSmtpTest: 'حفظ ��اختبار ا�خاد�&',
      extSmtpTestOk: 'استجاب ا�خاد�& {host}:{port} ��� جح ا�اتصا�.',
      extTmplTitle: '�ا�ب ا�رسا�ة',
      extTmplOptional: 'اخت�`ار�`',
      extTmplHint: 'اتر��! فارغا�9 �استخدا�& ا�رسا�ة ا�� ص�`ة ا��&د�&جة. ا��&تغ�`رات {{title}} ��{{summary}} ��{{badge}} ��{{facts}} تُترج�& ��� حدث.',
      extTmplSubject: 'ا��&��ض��ع',
      extTmplHtml: '� ص HTML',
      extTmplVarsHint: 'اضغط �&تغ�`را�9 �إدراج�! ف�` ا�ح�� ا�� شط.',
      extTmplSample: '�&حت���0 ا�اختبار',
      extTmplSampleVuln: '�&ثا� ثغرة',
      extTmplSampleEvent: 'حدث عا�&',
      extTmplSendTo: 'إرسا� اختبار إ��0',
      extTmplSend: 'إرسا� بر�`د اختبار�`',
      extTmplSendToRequired: 'أدخ� ع� ��ا�  ا��&ست��& أ���ا�9.',
      extTmplSent: 'أُرس� بر�`د اختبار�` إ��0 {to}.',
      extSmtpReset: 'ا�ع��دة إ��0 ا��&� صة',
      extSmtpResetConfirm: 'حذف خاد�& ا��س�& �����&ة ا��&ر��ر ا��&حف��ظة�x',
      extSmtpSourceDepartment: 'خاد�& ا��س�&',
      extSmtpSourcePlatform: 'خاد�& ا��&� صة',
      extSmtpSourceNone: 'غ�`ر �&�!�`�أ',
      extTgBots: 'ا�ب��تات',
      extOneBot: 'ب��ت ��احد',
      extBotCount: '{n} ب��تات',
      extAddBot: 'إضافة ب��ت',
      extNoUsername: '��& �`ُتح�� بعد',
      extVerified: '�&��ث��',
      extVerifiedShort: '�&��ث��',
      extNotVerified: 'غ�`ر �&��ث��',
      extVerify: 'تح��',
      extNoBots: '�ا ت��جد ب��تات بعد. أضف ت����  ب��ت أ���ا�9.',
      extBotName: 'اس�& ا�ب��ت',
      extBotToken: 'ت����  ا�ب��ت',
      extBotTokenHint: '�`ُتح�� �&� �! �&ع Telegram ع� د ا�حفظ�R ���`ُخز�}��  �&شف�را�9 ���ا �`ُعرض بعد�!ا.',
      extTgSubscriptions: 'ا�اشترا�ات',
      extOneSubscription: 'اشترا� ��احد',
      extSubscriptionCount: '{n} اشترا�ات',
      extNoSubscriptions: '�ا ت��جد اشترا�ات بعد.',
      extNoBotsHint: 'أضف ب��تا�9 أ���ا�9�: �� اشترا� �`رس� عبر ب��ت ��احد.',
      extTgBot: 'ا�ب��ت',
      extTgChats: '�&عر�فات ا��&حادثات',
      extTgNames: 'ا�أس�&اء',
      extTgLookup: 'ج�ب ا�أس�&اء',
      extTgLookupHint: 'تُج�ب ا�أس�&اء ��ا�ص��ر ت��ائ�`ا�9. �`جب أ�  �`����  ا�ب��ت عض��ا�9 ف�` ا��&حادثة.',
      extTgLookupUnknown: '��& �`ُج�ب ا�اس�&',
      extTgLookupNoIds: 'أدخ� �&عر�ف �&حادثة ��احدا�9 ع��0 ا�أ�� أ���ا�9.',
      extTgKnown: 'ا��&حادثات ا��&عر��فة',
      extTgKnownHint: 'ا��&حادثات ا�ت�` تحدثت �&ع �!ذا ا�ب��ت �&ؤخرا�9�: اضغط ��احدة �إضافت�!ا أ�� إزا�ت�!ا.',
      extTgKnownLoading: 'جارٍ تح�&�`� ا��&حادثات⬦',
      extTgKnownEmpty: '�ا �&حادثات حد�`ثة. أرس� رسا�ة ��ب��ت داخ� ا��&ج�&��عة�R أ�� أضف ا��&عر�ف �`د���`ا�9.',
      extTgKnownUnavailable: '��& �`ُرجع Telegram ا��&حادثات ا��&عر��فة (�د �`����  webhook �&فع��ا�9). أضف ا��&عر�فات �`د���`ا�9.',
      extTgSelected: '{n} �&حددة',
      extSecIdentity: 'ا��!���`ة',
      extSecBot: 'ا�ب��ت',
      extSecRecipients: 'ا��&ست��&��� ',
      extSecEvents: 'ا�أحداث',
      extSecEndpoint: 'نقطة النهاية والتوقيع',
      extNewWebhook: 'قناة webhook جديدة',
      extEditWebhook: 'تعديل قناة webhook',
      extWebhookBack: 'Webhooks',
      extWebhookIntro: 'أرسل أحداث القسم والنتائج وتحديثات المزامنة إلى نقطة نهاية HTTPS.',
      extWebhookRequired: 'الاسم وعنوان HTTPS مطلوبان.',
      extSecretAuto: 'يُولَّد تلقائياً عند الحفظ. يُعرض مرة واحدة بعد الإنشاء.',
      extSecretPlaceholder: 'whsec_auto_generated_on_save',
      extSecretHint: 'تُوقَّع الحمولات بـ HMAC-SHA256. يُخزَّن المفتاح مشفراً ولا يُعرض بعد الإنشاء.',
      extSigningAlgo: 'HMAC-SHA256',
      extRetries: 'إعادة المحاولة',
      extRetriesValue: '3 مرات متصاعدة',
      extEndpointSummary: 'نقطة النهاية',
      extSigningSummary: 'التوقيع',
      extSelectAllEvents: 'تحديد الكل',
      extClearEvents: 'مسح',
      extServersTitle: 'خ��اد�& SMTP',
      extServersHint: 'ا�خاد�& أع�ا�! �!�� ا�افتراض�` ���س�&. ا�خ��اد�& ا�إضاف�`ة تظ�!ر �خ�`ارات ع� د إ� شاء اشترا� بر�`د.',
      extAddServer: 'إضافة خاد�&',
      extNoServers: '�ا ت��جد خ��اد�& إضاف�`ة بعد.',
      extServerCount: '{n} خ��اد�&',
      extOneServer: 'خاد�& ��احد',
      extServerName: 'ا�اس�&',
      extServerHost: 'ا��&ض�`ف',
      extServerPort: 'ا��&� فذ',
      extServerFrom: 'ع� ��ا�  ا��&رس�',
      extServerUser: 'اس�& ا��&ستخد�&',
      extServerPass: '���&ة ا��&ر��ر',
      extServerTls: 'TLS �&باشر (ا��&� فذ 465)',
      extServerTest: 'اختبار',
      extServerDeleteConfirm: 'حذف �!ذا ا�خاد�&�x ا�اشترا�ات ا�ت�` تستخد�&�! تع��د إ��0 خاد�& ا��س�& ا�افتراض�`.',
      extServerRequired: 'ا�اس�& ��ا��&ض�`ف ��ع� ��ا�  ا��&رس� �&ط���بة.',
      extEmailSubs: 'اشترا�ات ا�بر�`د',
      extNewEmailSub: 'اشترا� بر�`د جد�`د',
      extEditEmailSub: 'تعد�`� اشترا� ا�بر�`د',
      extEmailBack: 'اشترا�ات ا�بر�`د',
      extSecRelay: 'ا�خاد�&',
      extEmailDefaultRelay: 'افتراض�` ا��س�&',
      extEmailDefaultHint: 'ا�افتراض�` �`ستخد�& خاد�& تب���`ب SMTP�R أ�� خاد�& ا��&� صة.',
      extEmailSubRequired: 'ا�اس�& ���&ست��& ��احد ع��0 ا�أ�� �&ط���با� .',
      extSeverityFilter: 'ا�شدة (��ثغرات)',
      extSeverityHint: 'تُطب�}�� ع��0 أحداث ا�ثغرات ف�ط. ب�ا تحد�`د تع� �` �� ا�شدات.',
      sevLow: '�&� خفض',
      extSummary: 'ا��&�خص',
      extNoBot: 'ت����  �&ض�&�� ',
      extSuspend: 'إ�`�اف ا�إرسا�',
      extResume: 'استئ� اف ا�إرسا�',
      extEdit: 'تعد�`�',
      extBotDeleteConfirm: 'حذف �!ذا ا�ب��ت�x �`جب � �� ا�اشترا�ات ا�ت�` تستخد�&�! أ���ا�9.',
      extTgRequired: 'ا�اس�& ���&عر�ف �&حادثة ��احد ع��0 ا�أ�� �&ط���با� .',
      extTgBotRequired: 'اختر ا�ب��ت ا�ذ�` �`رس� عبر�! �!ذا ا�اشترا�.',
      extBotRequired: 'اس�& ا�ب��ت ��ا�ت����  �&ط���با� .',
      extTgBack: 'اشترا�ات Telegram',
      extNewSubscription: 'اشترا� جد�`د',
      extEditSubscription: 'تعد�`� ا�اشترا�',
      extSubscriptionNotFound: 'ا�اشترا� غ�`ر �&��ج��د.',
      extEventsChipsHint: 'ب�ا تحد�`د تع� �` �� ا�أحداث.',
      extEventsUnavailable: 'كتالوج الأحداث غير متاح.',
      extEventCategoryVulnerability: 'الثغرات',
      extEventCategoryAsset: 'الأصول',
      extEventCategoryFinding: 'الاكتشافات',
      extEventCategorySync: 'المزامنة',
      extEventCategoryAuth: 'المصادقة',
      extEventCategoryUser: 'حساب المستخدم',
      extEventCategoryCorpus: 'مستودع الثغرات',
      extEventCategoryIntegration: 'التكامل',
      extEventCategoryOther: 'أخرى',

      settingsSubDept: 'ا�اس�& ��ا�شعار ��ا�حا�ة ��ا�حذف.',
      renameTitle: 'ا�اس�&',
      savedToast: 'حُفظ.',
      statusTitle: 'ا�حا�ة',
      statusSub: 'ا�إ�`�اف �`حفظ �� ا�أص��� ��ا�� تائج ���`جع� ا��س�& ���راءة ف�ط.',
      reportsSub: 'استخراج �&�خص أ�� أد�ة �&د��ة ��!ذا ا��س�&.',
      reportSummary: '�&�خص ا��س�&',
      reportSummarySub: 'صف ��احد با�عد�ادات ا�حا��`ة ��تار�`خ آخر � شاط.',
      downloadCsv: 'ت� ز�`� CSV',
      manageDepartment: 'إدارة',
      severityMix: 'ت��ز�`ع ا�شدة',
      masterStatus: 'ا�حا�ة',
      totalDepartments: 'إج�&ا��` ا�أ�سا�&',
      registryTitle: 'ا�سج�',
      colActions: 'إجراءات',
      departmentsHeroLine: 'افتح �س�&�9ا �إدارة أص����! ��أعضائ�! ��سج� تد��`��!.',
      departmentsHeroTitle: '�&�ا�  ��احد �إدارة �� ا�أ�سا�&.',
      backToDepartments: '�� ا�أ�سا�&',
      deptNotFound: 'ا��س�& غ�`ر �&��ج��د.',
      detailsTitle: 'ا�تفاص�`�',
      rvId: 'ر��& ا��س�&',
      rvProvision: 'ا�تز���`د',
      rvCreated: 'أُ� شئ',
      membersTitle: 'ا�أعضاء',
      memberDisabled: '�&عط��',
      noMembers: '�ا �`��جد أعضاء ف�` �!ذا ا��س�& بعد.',
      recentActivity: 'أحدث ا�� شاط',
      recentActivitySub: 'آخر ست ع�&��`ات �&د��ة ف�` �!ذا ا��س�&.',
      viewFullAudit: 'فتح سج� ا�تد��`� ا��ا�&�',
      noActivity: '�ا �`��جد � شاط �&سج�� بعد.',
      deptAssets: 'ا�أص���',
      deptFindings: 'ا�ثغرات',
      deptMembers: 'ا��&ستخد�&��� ',
      deptLastActivity: 'آخر � شاط',
      deptAudit: 'تد��`�',
      deptLede: '{total} أ�سا�&�R �&� �!ا {affected} ف�`�!ا � تائج حرجة �&فت��حة.',
      deptSearch: 'ابحث با�اس�& أ�� ا��&خطط',
      deptAll: 'ا���',
      deptAllStatuses: '�� ا�حا�ات',
      deptSort: 'ا�ترت�`ب',
      deptSortCritical: 'ا�حر� أ���ا�9',
      deptSortName: 'ا�اس�&',
      deptSortRecent: 'آخر � شاط',
      deptShowing: '{shown} �&�  {total}',
      deptNoMatch: '�ا �`��جد �س�& �`طاب� �!ذا ا�ف�تر.',
      deptRiskShare: '{share}% �&�  {open} � ت�`جة �&فت��حة',
      deptRiskBarAria: 'ا�� تائج ا�حرجة ��ا��&فت��حة ا�أخر�0 ��ا��&غ��ة',
      deptClosed: '�&غ��ة',
      deptChartTitle: '� شاط ا�تد��`� · 14 �`���&ا�9',
      deptChartMeta: '{n} حدثا�9',
      deptChartAria: 'أحداث ا�تد��`� �`���&�`ا�9 خ�ا� آخر 14 �`���&ا�9',
      deptChartEmpty: '�ا أحداث تد��`� ف�` آخر 14 �`���&ا�9.',
      deptAllMembers: '�� ا�أعضاء',
      deptNoMembers: '�ا �`��جد أعضاء بعد.',
      deptOperations: 'ا�تشغ�`�',
      colFrom: '�&� ',
      colTo: 'إ��0',
      apply: 'تطب�`�',
      reportEvidence: 'أد�ة ا�تد��`�',
      reportEvidenceSub: 'ا�س�س�ة ا��&����عة ��!ذا ا��س�&�R جا�!زة ���&د��.',
      defaultDeptNote: '�ا �`�&��  إ�`�اف ا��س�& ا�افتراض�` أ�� حذف�!.',
      memberManagers: 'ا��&د�`ر��� ',
      memberAll: 'ا���',
      memberExpired: '�&� ت�!�`',
      memberNoMatch: '�ا �`��جد عض�� �`طاب� �!ذا ا�ف�تر.',
      memberFilterLabel: 'تصف�`ة با�حا�ة',
      memberAccountOff: 'ا�حساب �&عط��',
      countMembers: '{n} أعضاء',
      ovInactiveCount: '{n} غ�`ر � شط',
      deptLogoRemove: 'إزا�ة ا�شعار',
      deptLogo: 'ا�شعار',
      deptSuspend: 'إ�`�اف',
      deptActivate: 'تفع�`�',
      deptDelete: 'حذف',
      deptDefault: 'افتراض�`',
      noSchema: 'بد���  �&ساحة',
      noDepartments: '�ا ت��جد أ�سا�& بعد.',
      createFirst: 'أ� شئ أ��� �س�&',
      criticalShort: '{n} حرجة',

      statusActive: '� شط',
      statusSuspended: '�&�����ف',
      statusArchived: '�&ؤرشف',

      deleteConfirm: 'حذف �س�& «{name}» ���&ساحت�! � �!ائ�`�9ا�x',
      deleted: 'حُذف ا��س�&.',
      suspendedToast: 'أُ���ف ا��س�& (�راءة ف�ط).',
      activatedToast: 'أُع�`د تفع�`� ا��س�&.',
      logoUpdated: 'حُد�ث شعار ا��س�&.',

      wizardSub: 'ث�اث خط��ات: ا��!���`ة�R ا��&سؤ����R ث�& ا��&راجعة.',
      cancel: 'إ�غاء',
      save: 'حفظ',
      stepIdentity: '�!���`ة ا��س�&',
      stepManager: '�&سؤ��� ا��س�&',
      stepReview: 'ا��&راجعة',
      wizIdentityTitle: 'اس�& ا��س�&',
      wizIdentitySub: '�`ظ�!ر ف�` ا��ائ�&ة ��ف�` سج� ا�تد��`�.',
      wizName: 'ا�اس�&',
      wizNamePlaceholder: '�&ثا�: �س�& ا��&دف��عات',
      wizNameHint: 'اس�& فر�`د ب�`�  ا�أ�سا�&�R �&�  2 إ��0 120 حرف�9ا.',
      wizNameError: 'أدخ� اس�&�9ا �&�  حرف�`�  ع��0 ا�أ��.',
      next: '�&تابعة',
      back: 'رج��ع',
      wizManagerTitle: '�&سؤ��� ا��س�&',
      wizManagerSub: 'اخت�`ار�` � �`�&�� � تع�`�`� �! �اح��9ا �&�  تطب�`� ا��&� صة.',
      wizUsername: 'اس�& ا��&ستخد�&',
      wizUsernamePlaceholder: '�&ثا�: payments-admin',
      wizPassword: '���&ة ا��&ر��ر',
      wizPasswordPlaceholder: '8 أحرف ع��0 ا�أ��',
      wizManagerHint: '�`ُ�&� ح ا�حساب د��ر «�&سؤ��� �س�&» داخ� �!ذا ا��س�& ف�ط.',
      wizManagerError: 'اس�& ا��&ستخد�& 3 أحرف ع��0 ا�أ���R �����&ة ا��&ر��ر 8 ع��0 ا�أ��.',
      wizReviewTitle: 'ا��&راجعة ��ا�إ� شاء',
      wizReviewSub: 'تح�� �&�  ا�تفاص�`� �ب� ا�ت� ف�`ذ.',
      rvName: 'اس�& ا��س�&',
      rvSchema: '�&ساحة ا�ب�`ا� ات',
      rvSchemaValue: 'تُ� شأ ت��ائ�`�9ا (ws_<ر��&>)',
      rvManager: '�&سؤ��� ا��س�&',
      rvNone: 'بد��� ',
      rvWhat: '�&اذا س�`حدث',
      rvWhatManager: '�`ُ� شأ سج� ا��س�&�R تُج�!�}�ز �&ساحت�!�R ���`ُ� شأ حساب �&سؤ��� ا��س�&.',
      rvWhatNoManager: '�`ُ� شأ سج� ا��س�& ��تُج�!�}�ز �&ساحت�!�R ���`�&�� � إضافة ا�أعضاء �اح��9ا.',
      createDepartment: 'إ� شاء ا��س�&',
      creating: 'جارٍ ا�إ� شاء⬦',
      createdToast: 'أُ� شئ ا��س�& «{name}».',
      provisionWarning: 'أُ� شئ ا��س�&�R ���  تز���`د ا��&ساحة فش�: {error}',
      managerWarning: 'أُ� شئ ا��س�&�R ���  حساب ا��&سؤ��� فش�: {error}',

      auditSub: 'اختر �س�&ا�9.',
      audStepDept: 'ا��س�&',
      audStepLedger: 'ا�سج�',
      audDeptSearch: 'ابحث ع�  �س�&',
      audDeptNone: '�ا �`��جد �س�& �`طاب� �!ذا ا�بحث.',
      audPickDept: 'اختر �س�&ا�9 �فتح �&ساحة ا�تد��`�.',
      audStageNav: 'سج�ات ا�تد��`�',
      audStageSearchUsers: 'ابحث ع�  أشخاص ف�` �!ذا ا��س�&',
      audStageSearchAssets: 'ابحث ع�  أص��� ف�` �!ذا ا��س�&',
      audChangeDept: 'تغ�`�`ر ا��س�&',
      audLedgerTitle: 'أ�` سج��x',
      audLedgerUsers: 'ا��&ستخد�&��� ',
      audLedgerUsersSub: 'اختر حسابا�9 �فتح ���حة � شاط�!.',
      audLedgerAssets: 'ا�أص���',
      audLedgerAssetsSub: '�� �&ا سُج�� ع�  أص�: � شاط�!�R �&�  غ�`�ر�!�R ���&�  اط��ع ع��`�!.',
      audOpenLedger: 'فتح',
      audUserSearch: 'ابحث ع�  عض��',
      audAssetSearch: 'ابحث ع�  أص�',
      audNoUsers: '�ا �`��جد أعضاء ف�` �!ذا ا��س�& بعد.',
      audNoAssets: '�ا ت��جد أص��� ف�` �!ذا ا��س�& بعد.',
      audBackHub: 'ا�تد��`�',
      audBackUsers: 'ا�ع��دة إ��0 ا��&ستخد�&�`� ',
      audRosterCount: 'ف�` �!ذا ا��س�&',
      audAssetsCount: 'أص��� ف�` �!ذا ا��س�&',
      audFilterAll: 'ا���',
      audFilterActive: '� شط',
      audFilterSuspended: '�&�����ف',
      audFilterPlaced: 'ف�` ا�ط��ب�����ج�`ا',
      audFilterUnassigned: 'غ�`ر �&ع�`�� ',
      audUserNoMatch: '�ا �`��جد عض�� �`طاب� �!ذا ا�بحث.',
      audAssetNoMatch: '�ا �`��جد أص� �`طاب� �!ذا ا�بحث.',
      audRosterOpen: 'فتح ا�� شاط',
      audAssetOpen: 'فتح تد��`� ا�أص�',
      audLedgerAssetsSubShort: 'اختر أص�ا�9 �فتح سج� تد��`��!.',
      audDeptMissing: '�!ذا ا��س�& غ�`ر �&��ج��د ف�` �!ذ�! ا����حة.',
      audMethod: 'ا��&�`ث��د',
      audKindAll: 'ا���',
      audKindWrites: 'إجراءات',
      audKindReads: 'عرض',
      audKindDomain: '� شاط',
      audProblems: 'ا��&شا�� ف�ط',
      audSortNewest: 'ا�أحدث',
      audSortOldest: 'ا�أ�د�&',
      audSortAction: 'ا�إجراء',
      audSortPath: 'ا��&سار',
      audSortName: 'ا�اس�&',
      audSortMembers: 'ا�أعضاء',
      audSortAssets: 'ا�أص���',
      audSortRole: 'ا�د��ر',
      audSortStatus: 'ا�حا�ة',
      audSortHost: 'ا��&ض�`ف',
      audFilterKind: '� ��ع ا�حدث',
      audFilterOutcome: 'ا�� ت�`جة',
      audFilterSort: 'ا�ترت�`ب',
      audLogSearch: 'صف�ِ با�إجراء أ�� ا��&سار أ�� ا��&�`ث��د',
      audToday: 'ا��`���&',
      audYesterday: 'أ�&س',
      audNoMatch: '�ا ش�`ء �`طاب� �!ذ�! ا��&رشحات.',
      audEndpoint: 'ا�� �طة ا�� �!ا�`ة',
      audPath: 'ا��&سار',
      audReferer: '�&� ',
      audQuery: 'ا�استع�ا�&',
      audPayload: 'جس�& ا�ط�ب',
      audResponse: 'جس�& ا�استجابة',
      audHeaders: 'تر���`سات ا�ط�ب',
      audFiles: 'ا��&رف�ات',
      audStatus: 'حا�ة HTTP',
      audHost: 'ا��&ض�`ف',
      audOrigin: 'ا�أص�',
      from: '�&� ',
      to: 'إ��0',
      verifyChain: 'تح�� �&�  ا�س�س�ة',
      exportJson: 'تصد�`ر JSON',
      exportCsv: 'تصد�`ر CSV',
      colTime: 'ا����ت',
      colActor: 'ا��&� ف�ذ',
      colEntry: 'ا�إجراء',
      colOutcome: 'ا�� ت�`جة',
      colReason: 'ا�سبب',
      noEntries: '�ا ت��جد �&دخ�ات ف�` �!ذ�! ا�فترة.',
      chooseDepartment: 'اختر �س�&�9ا.',
      chainOk: 'ا�س�س�ة س��`�&ة � {n} �&دخ��9ا',
      chainLegacy: '�&� �!ا {n} �د�`�&ة غ�`ر �اب�ة ��تح��',
      chainBroken: 'ا�س�س�ة �&�س��رة ع� د ا��&دخ� #{id}: {reason}',
      exportFailed: 'فش� ا�تصد�`ر (HTTP {status})',
      outcomeSuccess: '� اجح',
      outcomeDenied: '�&رف��ض',
      outcomeFailure: 'فش�',

      logoInvalidType: 'اختر ص��رة PNG أ�� JPEG أ�� WebP.',
      logoTooLarge: 'حج�& ا�ص��رة أ�بر �&�  1.5 �&�`غابا�`ت.',
      logoUnreadable: 'تعذ�رت �راءة ا��&�ف.',
      logoInvalidImage: '�&�ف ا�ص��رة غ�`ر صا�ح.',

      listSeparator: '�R ',
    },
  };

  Object.assign(STR.ar, {
    usersMembershipReasonTitle: 'تعليق حساب في هذه المساحة',
    usersMembershipReasonCancel: 'إلغاء',
    usersMembershipReasonConfirm: 'تعليق الحساب',
    usersActiveMemberships: 'الحسابات المحلية النشطة',
    usersSuspendedMemberships: 'الحسابات المحلية المعلّقة',
    accountSuspendReasonTitle: 'تعليق هذا الحساب المحلي',
    accountSuspendReasonHint: 'أدخل 3 أحرف على الأقل. سيظهر السبب عند منع صاحب الحساب من الدخول.',
    subStatusReason: 'السبب',
    subCancel: 'إلغاء',
    subscribersSub: 'الأشخاص الذين يملكون مساحة عمل واحدة أو أكثر.',
    subscribersAccounts: 'مشترو مساحات العمل',
    subscribersActiveAccounts: 'المشتركون النشطون',
    subAccountStatus: 'وصول المشترك',
    subDetailEyebrow: 'مشتري مساحة العمل',
    subEditAccount: 'تعديل ملف المشترك',
    subPreview: 'معاينة المشترك',
    subSuspendAccount: 'تعليق المشترك',
    subActivateAccount: 'إعادة تفعيل المشترك',
    subEditTitle: 'تعديل ملف المشترك',
    subStatusTitleSuspend: 'تعليق مساحات المشترك',
    subStatusTitleActivate: 'إعادة تفعيل مساحات المشترك',
    subStatusReasonHint: 'يُحفظ السبب في سجل تدقيق المشترك والمساحات.',
    subStatusConfirmSuspend: 'تعليق مساحات المشترك',
    subStatusConfirmActivate: 'إعادة تفعيل مساحات المشترك',
    subStatusChanged: 'تم تحديث وصول مساحات المشترك.',
    subStatusUnchanged: 'المشترك لديه هذه الحالة بالفعل.',
    subSuspendImpact: 'سيتم قفل كل المساحات النشطة غير الافتراضية التي يملكها هذا المشترك. تبقى الحسابات المحلية والعضويات والاشتراكات والبيانات محفوظة.',
    subActivateImpact: 'ستُعاد المساحات التي عُلّقت بإجراء تعليق المشترك. وتبقى المساحات المعلّقة بإجراء مستقل مقفلة.',
    navSubscribers: 'المشتركون',
    titleSubscribers: 'المشتركون',
    subscribersTitle: 'المشتركون',
    subscribersSub: 'الأشخاص الذين يملكون مساحة عمل واحدة أو أكثر.',
    subscribersAccounts: 'مشترو مساحات العمل',
    subscribersActiveAccounts: 'المشتركون النشطون',
    subscribersSearch: 'ابحث بالاسم أو اسم المستخدم أو البريد أو الخطة',
    subscribersFilter: 'تصفية الاشتراكات حسب الحالة',
    subscribersAll: 'كل المشتركين',
    subscribersNoPlan: 'بلا اشتراك',
    subscribersNoMatch: 'لا يوجد مشترك يطابق عوامل التصفية.',
    subscribersEmpty: 'لا يوجد مشترون لمساحات عمل مسجلون بعد.',
    subscribersLoading: 'جارٍ تحميل المشتركين…',
    subscribersLoadError: 'تعذر تحميل المشتركين. حاول مرة أخرى.',
    subscribersDetails: 'عرض تفاصيل المشترك',
    subscribersRegister: 'سجل المشتركين',
    subscribersShowThese: 'عرض هؤلاء',
    subscribersShowAll: 'عرض الجميع',
    subscribersSuspendedFilter: 'حسابات موقوفة',
    subscribersResult: '{shown} من {total}',
    userStatus: 'حالة الحساب',
    statusActive: 'نشط',
    statusSuspended: 'موقوف',
    statusTrialing: 'تجريبي',
    statusPastDue: 'متأخر السداد',
    statusCanceled: 'ملغى',
    signupPlan: 'الخطة',
    subStatus: 'حالة الاشتراك',
    subscriberMonthly: 'شهرياً',
    subscriberWorkspaces: 'المساحات',
    subView: 'عرض',
    subBack: 'العودة',
    subProfile: 'الملف الشخصي',
    subCompanies: 'بيانات المساحات',
    subBirthDate: 'تاريخ الميلاد',
    subNationality: 'الجنسية',
    subAddress: 'العنوان',
    subWebsite: 'الموقع الإلكتروني',
    subPhone: 'الهاتف',
    subAccountStatus: 'وصول المشترك',
    subDetailEyebrow: 'مشتري مساحة العمل',
    subManageWorkspace: 'إدارة المساحة',
    subNoWorkspaces: 'لا يملك هذا المشتري أي مساحة عمل.',
    subWorkspaceContact: 'بيانات التواصل',
    subPeriodEnd: 'نهاية الفترة',
    subscriberNotFound: 'المشترك غير موجود.',
    signupUser: 'اسم المستخدم',
    signupEmail: 'البريد الإلكتروني',
    signupWorkspace: 'المساحة',
    signupPlan: 'الخطة',
    wsRole: 'الدور',
    wsManage: 'إدارة',
    role_analyst: 'محلل',
    role_viewer: 'مشاهد',
    role_auditor: 'مدقق',
    role_manager: 'مدير المساحة',
    refresh: 'تحديث',
  });

  Object.assign(STR.ar, {
    subNoSuspendableWorkspaces: 'لا توجد مساحة مملوكة نشطة وغير افتراضية يمكن تعليقها.',
    subEditAccount: 'تعديل ملف المشترك',
    subPreview: 'معاينة المشترك',
    subSuspendAccount: 'تعليق المشترك',
    subActivateAccount: 'إعادة تفعيل المشترك',
    subEditTitle: 'تعديل ملف المشترك',
    subSaveProfile: 'حفظ التغييرات',
    subCancel: 'إلغاء',
    subDisplayName: 'الاسم المعروض',
    subFirstName: 'الاسم الأول',
    subLastName: 'اسم العائلة',
    subEditSaved: 'تم تحديث حساب المشترك.',
    subStatusTitleSuspend: 'تعليق مساحات المشترك',
    subStatusTitleActivate: 'إعادة تفعيل مساحات المشترك',
    subStatusReason: 'السبب',
    subStatusReasonHint: 'يُحفظ السبب في سجل تدقيق المشترك والمساحات.',
    subStatusConfirmSuspend: 'تعليق مساحات المشترك',
    subStatusConfirmActivate: 'إعادة تفعيل مساحات المشترك',
    subStatusChanged: 'تم تحديث وصول مساحات المشترك.',
    subStatusUnchanged: 'المشترك لديه هذه الحالة بالفعل.',
    subSuspendImpact: 'سيتم قفل كل المساحات النشطة غير الافتراضية التي يملكها هذا المشترك. تبقى الحسابات المحلية والعضويات والاشتراكات والبيانات محفوظة.',
    subActivateImpact: 'ستُعاد المساحات التي عُلّقت بإجراء تعليق المشترك. وتبقى المساحات المعلّقة بإجراء مستقل مقفلة.',
    subHistory: 'السجل',
    subAccountChanges: 'تغييرات المشترك',
    subActivityHistory: 'تسجيل الدخول والنشاط',
    subHistoryEmpty: 'لا يوجد سجل محفوظ لهذا المشترك حتى الآن.',
    subHistoryLoading: 'جارٍ تحميل السجل…',
    subHistoryError: 'تعذر تحميل السجل.',
    subHistoryRetry: 'إعادة المحاولة',
    subHistoryMore: 'تحميل المزيد من السجل',
    subHistoryActor: 'بواسطة',
    subHistoryReason: 'السبب',
    subHistoryOutcome: 'النتيجة',
    subChangedFrom: 'من',
    subChangedTo: 'إلى',
    subHistoryRead: 'نشاط قراءة',
    subHistoryAction: 'الإجراء',
    subHistoryRequest: 'الطلب',
    subHistoryChanges: 'الحقول التي تغيرت',
    subHistoryTargetHint: 'تغييرات ملف المشترك ووصوله التي أجراها فريق المنصة.',
    subHistoryActivityHint: 'إجراءات المشترك وعمليات القراءة المسجلة.',
    subValueEmpty: 'فارغ',
    subWorkspaceStatus: 'حالة المساحة',
    subWorkspaceOwner: 'مالك المساحة',
    subWorkspaceNoOwner: 'لا يوجد مالك محدد',
    subTransferOwner: 'نقل الملكية',
    subTransferTitle: 'نقل ملكية المساحة',
    subTransferHelp: 'اختر حساباً نشطاً لديه عضوية مدير سارية في هذه المساحة. سيُسجل التغيير في سجل تدقيق المساحة.',
    subTransferNoTarget: 'أضف مديراً نشطاً آخر إلى المساحة قبل نقل الملكية.',
    subTransferConfirm: 'تأكيد نقل الملكية',
    subTransferChanged: 'تم نقل ملكية المساحة.',
    subWorkspaceSuspend: 'تعليق المساحة',
    subWorkspaceResume: 'استئناف المساحة',
    subWorkspaceArchived: 'مؤرشفة',
    subDefaultWorkspaceHint: 'يجب أن تبقى المساحة الافتراضية نشطة.',
    subWorkspaceStatusTitleSuspend: 'تعليق المساحة',
    subWorkspaceStatusTitleActivate: 'استئناف المساحة',
    subWorkspaceSuspendImpact: 'سيُعلّق الوصول إلى هذه المساحة مع الاحتفاظ بالأعضاء والأصول والنتائج وبيانات الاشتراك.',
    subWorkspaceResumeImpact: 'سيُستعاد الوصول إلى هذه المساحة مع الإبقاء على بياناتها واشتراكها الحالي.',
    subWorkspaceStatusChanged: 'تم تحديث حالة المساحة.',
    subWorkspaceStatusReasonHint: 'سيُحفظ السبب في سجل تدقيق المساحة.',
  });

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
    identity: null,
  };

  const DEFAULT_MARK_SVG = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5 20 6v6.2c0 4.6-3.2 7.8-8 9.3-4.8-1.5-8-4.7-8-9.3V6l8-3.5Z" stroke="currentColor" stroke-width="1.6"/><path d="M8.4 12.1l2.5 2.5 4.7-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';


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

  function collectSuspensionReason(title, hint) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      const dialog = document.createElement('dialog');
      dialog.className = 'subscriber-dialog subscriber-status-dialog';
      dialog.setAttribute('aria-labelledby', 'account-suspension-reason-title');
      dialog.innerHTML = `
        <form class="subscriber-dialog-form">
          <header class="subscriber-dialog-head"><div><h2 id="account-suspension-reason-title">${esc(title)}</h2></div></header>
          <label class="field"><span>${esc(t('subStatusReason'))}</span><textarea name="reason" minlength="3" maxlength="500" rows="4" required aria-describedby="account-suspension-reason-hint"></textarea></label>
          <p class="form-hint" id="account-suspension-reason-hint">${esc(hint)}</p>
          <footer class="subscriber-dialog-actions"><button class="btn" type="button" data-reason-cancel>${esc(t('subCancel'))}</button><button class="btn btn-danger" type="submit">${esc(t('accountSuspendReasonTitle'))}</button></footer>
        </form>`;
      const form = dialog.querySelector('form');
      const field = dialog.querySelector('textarea');
      const finish = (value) => {
        if (dialog.open) dialog.close();
        dialog.remove();
        if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
        resolve(value);
      };
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (field.value.trim().length < 3) {
          field.setCustomValidity(t('accountSuspendReasonHint'));
          field.reportValidity();
          return;
        }
        finish(field.value.trim());
      });
      field.addEventListener('input', () => field.setCustomValidity(''));
      dialog.querySelector('[data-reason-cancel]').addEventListener('click', () => finish(null));
      dialog.addEventListener('click', (event) => { if (event.target === dialog) finish(null); });
      dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish(null); });
      document.body.append(dialog);
      dialog.showModal();
      field.focus();
    });
  }

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
  const num = (value) => Number(value ?? 0).toLocaleString('en-US');
  const fmtDate = (value) => value
    ? new Date(value).toLocaleString(state.lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })
    : '�';
  const dateLocale = () => (state.lang === 'ar' ? 'ar-EG' : 'en-GB');
  const fmtTime = (value) => {
    if (!value) return '�';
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
    const label = state.lang === 'en' ? 'ا�عرب�`ة' : 'English';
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
    applyPlatformIdentity(state.identity);
    if (!window.location.hash) window.location.hash = '#/overview';
    void renderRoute();
  }

  async function loadPlatformIdentity() {
    try {
      const identity = await api('/platform/identity');
      state.identity = identity;
      applyPlatformIdentity(identity);
      return identity;
    } catch (failure) {
      console.warn('platform identity unavailable', failure.message);
      return null;
    }
  }

  function applyPlatformIdentity(identity) {
    if (!identity) return;
    const name = identity.productName || 'Xeander';
    const tag = identity.productTag || 'Platform';
    document.title = name + ' ' + tag;
    document.querySelectorAll('.brand-text').forEach((el) => { el.textContent = name; });
    document.querySelectorAll('.auth-side-brand b').forEach((el) => { el.textContent = name; });
    document.querySelectorAll('.brand-tag, .auth-side-brand small').forEach((el) => { el.textContent = tag; });
    const kicker = $('.auth-kicker');
    if (kicker) kicker.textContent = identity.loginKicker || t('loginKicker');
    const claim = $('.auth-claim');
    if (claim) claim.textContent = identity.loginClaim || t('loginClaim');
    const note = $('.auth-note');
    if (note) note.textContent = identity.loginNote || t('loginNote');
    const foot = $('.auth-side-foot');
    if (foot) foot.textContent = identity.loginAsideFoot || t('loginAsideFoot');
    const markHtml = identity.logoDataUrl
      ? '<img src="' + identity.logoDataUrl + '" alt="" width="22" height="22" />'
      : DEFAULT_MARK_SVG;
    document.querySelectorAll('.sidebar-head > .mark, .topbar-brand .mark, .auth-side-mark, .auth-mark').forEach((el) => {
      el.innerHTML = markHtml;
    });
  }

  async function resizeImageFile(file) {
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
    return canvas.toDataURL('image/png');
  }

  async function renderIdentityPage(main) {
    main.innerHTML = '<div class="dash"><p class="muted">' + esc(t('identityLoading')) + '</p></div>';
    const identity = await loadPlatformIdentity() || {
      productName: 'Xeander',
      productTag: 'Platform',
      logoDataUrl: null,
      loginPasskeyEnabled: true,
      loginForgotEnabled: true,
      loginSignupEnabled: true,
      loginPillarsEnabled: true,
      loginKicker: t('loginKicker'),
      loginClaim: t('loginClaim'),
      loginNote: t('loginNote'),
      loginAsideFoot: t('loginAsideFoot'),
      loginFootRight: 'Passkeys · TOTP',
      loginTitle: 'Sign in to workspace',
      loginSub: 'Sign in to access the vulnerability management platform',
      loginForgotLabel: 'Forgot password?',
      loginForgotNote: 'Password resets are issued by your workspace administrator.',
      loginButtonLabel: 'Sign in',
      loginNoAccount: 'New here?',
      loginSignupLink: 'Create an account',
      loginPasskeyOr: 'or',
      loginPasskeyButton: 'Sign in with a passkey',
      loginPasskeyHint: 'Fingerprint, face, or your device PIN.',
      loginPillar1: 'CVE triage',
      loginPillar2: 'Exposure scoring',
      loginPillar3: 'Audit trail',
    };

    const boolOn = (value) => value !== false;
    const logoPreview = identity.logoDataUrl
      ? '<img class="identity-logo-preview" src="' + esc(identity.logoDataUrl) + '" alt="" width="64" height="64" />'
      : '<span class="identity-logo-fallback" aria-hidden="true">' + DEFAULT_MARK_SVG + '</span>';

    const switchRow = (id, labelKey, checked) =>
      '<label class="switch">'
      + '<input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' />'
      + '<span class="track" aria-hidden="true"></span>'
      + '<span class="text"><strong>' + esc(t(labelKey)) + '</strong></span>'
      + '<span class="state" data-switch-state>' + esc(checked ? t('identityOn') : t('identityOff')) + '</span>'
      + '</label>';

    const field = (id, labelKey, value, max, multiline) =>
      '<label class="field"><span>' + esc(t(labelKey)) + '</span>'
      + (multiline
        ? '<textarea id="' + id + '" maxlength="' + max + '" rows="3" required>' + esc(value || '') + '</textarea>'
        : '<input id="' + id + '" maxlength="' + max + '" required value="' + esc(value || '') + '" />')
      + '</label>';

    main.innerHTML =
      '<div class="dash">'
      + '<div class="dash-head"><div class="dash-head-copy">'
      + '<h1 class="dash-title">' + esc(t('identityTitle')) + '</h1>'
      + '<p class="dash-lede">' + esc(t('identitySub')) + '</p>'
      + '</div></div>'
      + '<div class="identity-layout">'
      + '<form class="card card-pad identity-form" id="identity-form" novalidate>'
      + '<section class="identity-section" aria-labelledby="identity-sec-brand">'
      + '<h2 class="block-title" id="identity-sec-brand">' + esc(t('identitySectionBrand')) + '</h2>'
      + field('identity-name', 'identityProductName', identity.productName, 80)
      + field('identity-tag', 'identityProductTag', identity.productTag, 40)
      + '<div class="field"><span>' + esc(t('identityLogo')) + '</span>'
      + '<div class="identity-logo-row"><span id="identity-logo-slot">' + logoPreview + '</span>'
      + '<input id="identity-logo" type="file" accept="image/png,image/jpeg,image/webp" />'
      + '<button class="btn btn-sm" type="button" id="identity-logo-clear">' + esc(t('identityLogoClear')) + '</button></div>'
      + '<p class="hint">' + esc(t('identityLogoHint')) + '</p></div>'
      + '</section>'
      + '<section class="identity-section" aria-labelledby="identity-sec-opts">'
      + '<h2 class="block-title" id="identity-sec-opts">' + esc(t('identitySectionOptions')) + '</h2>'
      + '<div class="identity-switches ext-switches">'
      + switchRow('identity-opt-passkey', 'identityOptPasskey', boolOn(identity.loginPasskeyEnabled))
      + switchRow('identity-opt-forgot', 'identityOptForgot', boolOn(identity.loginForgotEnabled))
      + switchRow('identity-opt-signup', 'identityOptSignup', boolOn(identity.loginSignupEnabled))
      + switchRow('identity-opt-pillars', 'identityOptPillars', boolOn(identity.loginPillarsEnabled))
      + '</div></section>'
      + '<section class="identity-section" aria-labelledby="identity-sec-form">'
      + '<h2 class="block-title" id="identity-sec-form">' + esc(t('identitySectionForm')) + '</h2>'
      + field('identity-title', 'identityLoginTitle', identity.loginTitle, 120)
      + field('identity-sub', 'identityLoginSub', identity.loginSub, 240, true)
      + field('identity-forgot-label', 'identityForgotLabel', identity.loginForgotLabel, 80)
      + field('identity-forgot-note', 'identityForgotNote', identity.loginForgotNote, 240, true)
      + field('identity-btn', 'identityButtonLabel', identity.loginButtonLabel, 60)
      + field('identity-no-account', 'identityNoAccount', identity.loginNoAccount, 80)
      + field('identity-signup-link', 'identitySignupLink', identity.loginSignupLink, 80)
      + field('identity-passkey-or', 'identityPasskeyOr', identity.loginPasskeyOr, 40)
      + field('identity-passkey-btn', 'identityPasskeyButton', identity.loginPasskeyButton, 80)
      + field('identity-passkey-hint', 'identityPasskeyHint', identity.loginPasskeyHint, 160)
      + field('identity-foot-right', 'identityLoginFootRight', identity.loginFootRight, 80)
      + '</section>'
      + '<section class="identity-section" aria-labelledby="identity-sec-side">'
      + '<h2 class="block-title" id="identity-sec-side">' + esc(t('identitySectionSidebar')) + '</h2>'
      + field('identity-kicker', 'identityLoginKicker', identity.loginKicker, 120)
      + field('identity-claim', 'identityLoginClaim', identity.loginClaim, 200)
      + field('identity-note', 'identityLoginNote', identity.loginNote, 400, true)
      + field('identity-foot', 'identityLoginFoot', identity.loginAsideFoot, 120)
      + field('identity-pillar-1', 'identityPillar1', identity.loginPillar1, 60)
      + field('identity-pillar-2', 'identityPillar2', identity.loginPillar2, 60)
      + field('identity-pillar-3', 'identityPillar3', identity.loginPillar3, 60)
      + '</section>'
      + '<p class="form-error" id="identity-error" role="alert" hidden></p>'
      + '<div class="dash-actions"><button class="btn btn-primary" type="submit" id="identity-save">' + esc(t('identitySave')) + '</button></div>'
      + '</form>'
      + '<aside class="card card-pad identity-preview" aria-label="' + esc(t('identityPreview')) + '">'
      + '<h2 class="block-title">' + esc(t('identityPreview')) + '</h2>'
      + '<div class="identity-preview-brand"><span class="mark" id="identity-preview-mark">' + logoPreview + '</span>'
      + '<div><strong id="identity-preview-name">' + esc(identity.productName || '') + '</strong>'
      + '<small id="identity-preview-tag">' + esc(identity.productTag || '') + '</small></div></div>'
      + '<p class="identity-preview-kicker" id="identity-preview-kicker">' + esc(identity.loginKicker || '') + '</p>'
      + '<p class="identity-preview-claim" id="identity-preview-claim">' + esc(identity.loginClaim || '') + '</p>'
      + '<p class="muted" id="identity-preview-note">' + esc(identity.loginNote || '') + '</p>'
      + '<ul class="identity-preview-pillars" id="identity-preview-pillars">'
      + '<li id="identity-preview-p1">' + esc(identity.loginPillar1 || '') + '</li>'
      + '<li id="identity-preview-p2">' + esc(identity.loginPillar2 || '') + '</li>'
      + '<li id="identity-preview-p3">' + esc(identity.loginPillar3 || '') + '</li>'
      + '</ul>'
      + '<p class="identity-preview-foot" id="identity-preview-foot">' + esc(identity.loginAsideFoot || '') + '</p>'
      + '<p class="muted" id="identity-preview-form">' + esc(identity.loginTitle || '') + ' · ' + esc(identity.loginButtonLabel || '') + '</p>'
      + '<p class="muted" id="identity-preview-opts"></p>'
      + '</aside></div></div>';

    let pendingLogo = identity.logoDataUrl || null;
    let clearLogo = false;

    const syncPreview = () => {
      $('#identity-preview-name').textContent = $('#identity-name').value.trim() || 'Xeander';
      $('#identity-preview-tag').textContent = $('#identity-tag').value.trim() || 'Platform';
      $('#identity-preview-kicker').textContent = $('#identity-kicker').value.trim();
      $('#identity-preview-claim').textContent = $('#identity-claim').value.trim();
      $('#identity-preview-note').textContent = $('#identity-note').value.trim();
      $('#identity-preview-foot').textContent = $('#identity-foot').value.trim();
      $('#identity-preview-p1').textContent = $('#identity-pillar-1').value.trim();
      $('#identity-preview-p2').textContent = $('#identity-pillar-2').value.trim();
      $('#identity-preview-p3').textContent = $('#identity-pillar-3').value.trim();
      const pillarsOn = $('#identity-opt-pillars')?.checked !== false;
      const pillars = $('#identity-preview-pillars');
      if (pillars) pillars.hidden = !pillarsOn;
      $('#identity-preview-form').textContent =
        ($('#identity-title').value.trim() || 'Sign in') + ' · ' + ($('#identity-btn').value.trim() || 'Sign in');
      const opts = [];
      if ($('#identity-opt-passkey')?.checked) opts.push(t('identityOptPasskey'));
      if ($('#identity-opt-forgot')?.checked) opts.push(t('identityOptForgot'));
      if ($('#identity-opt-signup')?.checked) opts.push(t('identityOptSignup'));
      if (pillarsOn) opts.push(t('identityOptPillars'));
      $('#identity-preview-opts').textContent = opts.join(' · ') || t('identityOff');
      const mark = pendingLogo && !clearLogo
        ? '<img class="identity-logo-preview" src="' + pendingLogo + '" alt="" width="64" height="64" />'
        : '<span class="identity-logo-fallback" aria-hidden="true">' + DEFAULT_MARK_SVG + '</span>';
      $('#identity-logo-slot').innerHTML = mark;
      $('#identity-preview-mark').innerHTML = mark;
    };

    const wireSwitch = (id) => {
      const input = document.getElementById(id);
      if (!input) return;
      const state = input.closest('.switch')?.querySelector('[data-switch-state]');
      const refresh = () => {
        if (state) state.textContent = input.checked ? t('identityOn') : t('identityOff');
        syncPreview();
      };
      input.addEventListener('change', refresh);
      refresh();
    };

    ['identity-opt-passkey', 'identity-opt-forgot', 'identity-opt-signup', 'identity-opt-pillars']
      .forEach(wireSwitch);

    [
      'identity-name', 'identity-tag', 'identity-kicker', 'identity-claim', 'identity-note', 'identity-foot',
      'identity-title', 'identity-sub', 'identity-forgot-label', 'identity-forgot-note', 'identity-btn',
      'identity-no-account', 'identity-signup-link', 'identity-passkey-or', 'identity-passkey-btn',
      'identity-passkey-hint', 'identity-foot-right', 'identity-pillar-1', 'identity-pillar-2', 'identity-pillar-3',
    ].forEach((id) => document.getElementById(id)?.addEventListener('input', syncPreview));

    $('#identity-logo')?.addEventListener('change', async (event) => {
      const input = event.target;
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        pendingLogo = await resizeImageFile(file);
        clearLogo = false;
        syncPreview();
      } catch (failure) {
        toast(failure.message, 'error');
      } finally {
        input.value = '';
      }
    });

    $('#identity-logo-clear')?.addEventListener('click', () => {
      pendingLogo = null;
      clearLogo = true;
      syncPreview();
    });

    $('#identity-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const error = $('#identity-error');
      const button = $('#identity-save');
      error.hidden = true;
      button.disabled = true;
      try {
        const body = {
          productName: $('#identity-name').value,
          productTag: $('#identity-tag').value,
          loginKicker: $('#identity-kicker').value,
          loginClaim: $('#identity-claim').value,
          loginNote: $('#identity-note').value,
          loginAsideFoot: $('#identity-foot').value,
          loginFootRight: $('#identity-foot-right').value,
          loginPasskeyEnabled: !!$('#identity-opt-passkey')?.checked,
          loginForgotEnabled: !!$('#identity-opt-forgot')?.checked,
          loginSignupEnabled: !!$('#identity-opt-signup')?.checked,
          loginPillarsEnabled: !!$('#identity-opt-pillars')?.checked,
          loginTitle: $('#identity-title').value,
          loginSub: $('#identity-sub').value,
          loginForgotLabel: $('#identity-forgot-label').value,
          loginForgotNote: $('#identity-forgot-note').value,
          loginButtonLabel: $('#identity-btn').value,
          loginNoAccount: $('#identity-no-account').value,
          loginSignupLink: $('#identity-signup-link').value,
          loginPasskeyOr: $('#identity-passkey-or').value,
          loginPasskeyButton: $('#identity-passkey-btn').value,
          loginPasskeyHint: $('#identity-passkey-hint').value,
          loginPillar1: $('#identity-pillar-1').value,
          loginPillar2: $('#identity-pillar-2').value,
          loginPillar3: $('#identity-pillar-3').value,
        };
        if (clearLogo) body.logoDataUrl = null;
        else if (pendingLogo) body.logoDataUrl = pendingLogo;
        const saved = await api('/platform/identity', { method: 'PATCH', body: JSON.stringify(body) });
        state.identity = saved;
        applyPlatformIdentity(saved);
        clearLogo = false;
        pendingLogo = saved.logoDataUrl || null;
        toast(t('identitySaved'));
        syncPreview();
      } catch (failure) {
        error.hidden = false;
        error.textContent = failure.message || 'Request failed';
      } finally {
        button.disabled = false;
      }
    });

    syncPreview();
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
    const ic = {
      refresh: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4M19.5 12a7.5 7.5 0 0 1-12.7 5.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M17.2 4.8V8.5H13.5M6.8 19.2v-3.7H10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21a9 9 0 1 0-9-9 9 9 0 0 0 9 9Z" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12 2.3 2.3 4.7-4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21a9 9 0 1 0-9-9 9 9 0 0 0 9 9Z" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.5v5M14 9.5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      shield: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 5 6v5c0 4.2 2.7 7.8 7 9 4.3-1.2 7-4.8 7-9V6l-7-3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.2" stroke="currentColor" stroke-width="1.4"/><path d="M9.2 15.2c.8-1.2 1.8-1.8 2.8-1.8s2 .6 2.8 1.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    };

    main.innerHTML = `
      <div class="users-isc">
        <header class="users-isc-head">
          <div>
            <div class="users-isc-title-row">
              <h1 class="dash-title">${esc(t('titleUsers'))}</h1>
              <span class="users-isc-count">${esc(t('countUsers', { n: num(rows.length) }))}</span>
            </div>
            <p class="dash-lede">${esc(t('usersSub'))}</p>
          </div>
          <button class="btn users-isc-refresh" id="users-refresh" type="button">${ic.refresh}<span>${esc(t('refresh'))}</span></button>
        </header>

        <section class="users-isc-kpis" aria-label="${esc(t('titleUsers'))}">
          <article class="users-isc-kpi">
            <div>
              <span class="users-isc-kpi-label">${esc(t('statusActive'))}</span>
              <b class="is-ok" dir="ltr">${num(active)}</b>
              <small>${esc(t('usersActiveSub'))}</small>
            </div>
            <span class="users-isc-kpi-icon is-ok" aria-hidden="true">${ic.check}</span>
          </article>
          <article class="users-isc-kpi">
            <div>
              <span class="users-isc-kpi-label">${esc(t('statusSuspended'))}</span>
              <b class="is-warn" dir="ltr">${num(suspended)}</b>
              <small>${esc(t('usersSuspendedSub'))}</small>
            </div>
            <span class="users-isc-kpi-icon is-warn" aria-hidden="true">${ic.pause}</span>
          </article>
          <article class="users-isc-kpi">
            <div>
              <span class="users-isc-kpi-label">${esc(t('usersPlatformAdmins'))}</span>
              <b dir="ltr">${num(admins)}</b>
              <small>${esc(t('usersAdminsSub'))}</small>
            </div>
            <span class="users-isc-kpi-icon is-brand" aria-hidden="true">${ic.shield}</span>
          </article>
        </section>

        <section class="dash-card users-isc-panel">
          <header class="users-isc-panel-head">
            <h2>${esc(t('usersDirectory'))}</h2>
            <div class="users-isc-toolbar">
              <label class="reg-search users-isc-search">
                <span class="visually-hidden">${esc(t('usersSearch'))}</span>
                ${ic.search}
                <input id="users-search" type="search" placeholder="${esc(t('usersSearch'))}" autocomplete="off" />
              </label>
              <div class="users-isc-seg" id="users-status" role="group" aria-label="${esc(t('usersStatus'))}">
                <button type="button" data-filter="all" aria-pressed="true">${esc(t('usersFilterAll'))}</button>
                <button type="button" data-filter="active" aria-pressed="false">${esc(t('statusActive'))}</button>
                <button type="button" data-filter="suspended" aria-pressed="false">${esc(t('statusSuspended'))}</button>
              </div>
            </div>
          </header>
          <div class="dash-scroll">
            <table class="dash-table users-isc-table">
              <thead><tr>
                <th>${esc(t('wizUsername'))}</th>
                <th>${esc(t('usersType'))}</th>
                <th>${esc(t('usersDepartments'))}</th>
                <th>${esc(t('usersMfa'))}</th>
                <th>${esc(t('usersStatus'))}</th>
                <th class="num">${esc(t('usersActions') || 'Actions')}</th>
              </tr></thead>
              <tbody id="users-body"></tbody>
            </table>
          </div>
        </section>
      </div>`;

    const body = $('#users-body');
    const search = $('#users-search');
    let statusFilter = 'all';

    const membershipLine = (row) => {
      const expired = row.expiresAt ? new Date(row.expiresAt).getTime() <= Date.now() : false;
      const flags = [
        !row.isActive ? t('usersMembershipSuspended') : '',
        expired ? t('usersMembershipExpired') : '',
      ].filter(Boolean);
      const meta = `${t(`role_${row.role}`)}${flags.length ? ` · ${flags.join(' · ')}` : ''}${row.expiresAt ? ` · ${t('usersUntil', { date: fmtDate(row.expiresAt) })}` : ''}`;
      return { name: row.workspaceName || '', meta };
    };

    const membershipsFor = (user) => {
      const list = Array.isArray(user.memberships) ? user.memberships : [];
      if (!list.length) return `<span class="muted">${esc(t('usersNoDepartment'))}</span>`;
      const primary = membershipLine(list[0]);
      const extra = list.length - 1;
      const tip = list.map((row) => {
        const line = membershipLine(row);
        return `${line.name} (${line.meta})`;
      }).join('\n');
      return `<span class="users-dept" title="${esc(tip)}">
          <b>${esc(primary.name)}</b>
          <small>${esc(primary.meta)}${extra > 0 ? ` · ${esc(t('usersMoreDepts', { n: num(extra) }))}` : ''}</small>
        </span>`;
    };

    const paint = () => {
      const query = (search.value || '').trim().toLowerCase();
      const filtered = rows.filter((user) => {
        if (statusFilter === 'active' && !user.isActive) return false;
        if (statusFilter === 'suspended' && user.isActive) return false;
        if (!query) return true;
        const haystack = [user.username, user.displayName, ...(user.memberships || []).map((row) => row.workspaceName)]
          .filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(query);
      });

      body.innerHTML = filtered.length ? filtered.map((user) => `
        <tr data-status="${user.isActive ? 'active' : 'suspended'}">
          <td>
            <div class="users-isc-user">
              <b>${esc(user.username)}</b>
              ${user.displayName && user.displayName !== user.username ? `<small>${esc(user.displayName)}</small>` : ''}
            </div>
          </td>
          <td>${user.role === 'admin'
            ? `<span class="users-type-pill">${esc(t('usersPlatformAdmin'))}</span>`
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
          <td class="num">
            <div class="users-isc-actions">
              <a class="users-isc-link" href="#/users/${user.id}">${esc(t('userManage'))}</a>
              <button class="users-isc-toggle ${user.isActive ? 'is-danger' : 'is-brand'}" data-user-toggle="${user.id}" data-active="${user.isActive}" type="button">${esc(user.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
            </div>
          </td>
        </tr>`).join('')
        : `<tr><td colspan="6" class="muted">${esc(t('usersNoMatch'))}</td></tr>`;
    };

    search.addEventListener('input', paint);
    document.querySelectorAll('#users-status [data-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        statusFilter = button.dataset.filter;
        document.querySelectorAll('#users-status [data-filter]').forEach((el) => {
          el.setAttribute('aria-pressed', String(el === button));
        });
        paint();
      });
    });
    $('#users-refresh').addEventListener('click', () => renderUsersPage(main));
    body.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-user-toggle]');
      if (!button) return;
      const next = button.dataset.active !== 'true';
      const reason = next ? undefined : await collectSuspensionReason(t('accountSuspendReasonTitle'), t('accountSuspendReasonHint'));
      if (!next && reason === null) return;
      button.disabled = true;
      try {
        await api(`/users/${button.dataset.userToggle}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: next, ...(reason ? { reason } : {}) }) });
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
   * Full control over one local account: each workspace membership's status,
   * role and explicit permissions, plus its MFA policy and credentials.
   */
  async function renderUserDetail(main, userId) {
    const [directory, catalog, workspaces] = await Promise.all([
      api('/users/directory'),
      api('/users/permissions'),
      api('/workspaces').catch(() => []),
    ]);
    const user = (Array.isArray(directory) ? directory : []).find((row) => row.id === userId);
    if (!user) {
      setActiveNav(currentRoute(), { current: t('userNotFound') });
      main.innerHTML = `<div class="uid-isc"><div class="uid-isc-panel"><div class="uid-isc-panel-head"><h2>${esc(t('titleUsers'))}</h2></div><div class="uid-isc-empty-pad"><p class="uid-isc-empty">${esc(t('userNotFound'))}</p><a class="btn btn-ghost" href="#/users">${esc(t('userBack'))}</a></div></div></div>`;
      return;
    }
    setActiveNav(currentRoute(), { current: user.displayName || user.username });
    const groups = [...new Set((catalog?.permissions || []).map((entry) => entry.group))];
    const presets = catalog?.presets || {};
    const memberships = Array.isArray(user.memberships) ? user.memberships : [];
    const heldIds = new Set(memberships.map((row) => row.workspaceId));
    const available = (Array.isArray(workspaces) ? workspaces : []).filter((row) => !heldIds.has(row.id));
    const backIcon = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>';
    const addIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>';
    const statusPill = user.isActive
      ? `<span class="uid-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('statusActive'))}</span>`
      : `<span class="uid-isc-pill is-danger"><i aria-hidden="true"></i>${esc(t('statusSuspended'))}</span>`;
    const typePill = `<span class="uid-isc-pill">${user.role === 'admin' ? esc(t('usersPlatformAdmin')) : esc(t('usersMemberAccount'))}</span>`;
    const subtitle = user.displayName && user.displayName !== user.username
      ? `${esc(user.displayName)} · ${esc(user.username)}`
      : esc(user.username);

    main.innerHTML = `
      <div class="uid-isc">
        <a class="uid-isc-back" href="#/users">${backIcon}<span>${esc(t('userBack'))}</span></a>
        <header class="uid-isc-hero">
          <div class="uid-isc-hero-copy">
            <h1 class="uid-isc-title">${esc(user.username)}</h1>
            <p class="uid-isc-sub">${subtitle}</p>
          </div>
          <div class="uid-isc-pills">${statusPill}${typePill}</div>
        </header>

        <section class="uid-isc-panel" aria-labelledby="account-title">
          <div class="uid-isc-panel-head">
            <h2 id="account-title">${esc(t('userAccount'))}</h2>
          </div>
          <div class="uid-isc-account">
            <label class="uid-isc-field">
              <span>${esc(t('userDisplayName'))}</span>
              <input id="user-display" maxlength="100" value="${esc(user.displayName || '')}" />
            </label>
            <div class="uid-isc-field">
              <span>${esc(t('userStatus'))}</span>
              <div class="uid-isc-status-row">
                <span class="uid-isc-status-copy">${esc(user.isActive ? t('statusActive') : t('statusSuspended'))}</span>
                <button class="btn ${user.isActive ? 'btn-danger' : 'btn-ghost'} btn-sm" id="user-toggle" type="button">${esc(user.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
              </div>
            </div>
            <div class="uid-isc-field uid-isc-field--full">
              <label class="check-line"><input id="user-mfa-required" type="checkbox" ${user.mfaRequired ? 'checked' : ''} ${user.role === 'admin' ? 'disabled' : ''} /> ${esc(t('userMfaPolicy'))}</label>
            </div>
            <div class="uid-isc-field uid-isc-field--full">
              <span>${esc(t('userPassword'))}</span>
              <div class="uid-isc-password-row">
                <input id="user-password" type="password" maxlength="128" autocomplete="new-password" placeholder="${esc(t('userPasswordHint'))}" />
                <button class="btn btn-ghost" id="user-password-save" type="button">${esc(t('userPasswordSave'))}</button>
              </div>
            </div>
          </div>
          <div class="uid-isc-panel-foot">
            <p class="form-error" id="user-error" hidden></p>
            <button class="btn btn-primary" id="user-save" type="button">${esc(t('userSaveAccount'))}</button>
          </div>
        </section>

        <section class="uid-isc-panel" aria-labelledby="memberships-title">
          <div class="uid-isc-panel-head">
            <h2 id="memberships-title">${esc(t('usersDepartments'))}</h2>
          </div>
          <div class="uid-isc-members">
            ${user.role === 'admin'
              ? `<p class="uid-isc-empty">${esc(t('userPlatformNote'))}</p>`
              : memberships.length
                ? memberships.map((row) => membershipEditor(row, groups, presets)).join('')
                : `<p class="uid-isc-empty">${esc(t('usersNoDepartment'))}</p>`}
            ${user.role !== 'admin' && available.length ? `
              <details class="user-add uid-isc-add">
                <summary>${addIcon}<span>${esc(t('userAddMembership'))}</span></summary>
                <div class="uid-isc-add-body">
                  <div class="uid-isc-field">
                    <span>${esc(t('usersDepartments'))}</span>
                    <div class="chips uid-isc-chips" id="add-department">
                      ${available.map((row, index) => `<label class="chip"><input type="radio" name="add-dept" value="${row.id}" ${index === 0 ? 'checked' : ''} /><span>${esc(row.name)}</span></label>`).join('')}
                    </div>
                  </div>
                  <div class="uid-isc-field">
                    <span>${esc(t('memberRole'))}</span>
                    <div class="chips uid-isc-chips" id="add-role">
                      ${['analyst', 'viewer', 'auditor', 'manager'].map((role, index) => `<label class="chip"><input type="radio" name="add-role" value="${role}" ${index === 0 ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
                    </div>
                  </div>
                  <button class="btn btn-ghost" id="add-membership" type="button">${esc(t('userAddMembership'))}</button>
                </div>
              </details>` : ''}
          </div>
        </section>
      </div>`;

    function membershipEditor(row, permissionGroups, rolePresets) {
      const stored = Array.isArray(row.storedPermissions) ? row.storedPermissions : [];
      const effective = new Set(Array.isArray(row.permissions) ? row.permissions : []);
      const expired = row.expiresAt ? new Date(row.expiresAt).getTime() <= Date.now() : false;
      const meta = `${esc(t(`role_${row.role}`))}${!row.isActive ? ` · ${esc(t('usersMembershipSuspended'))}` : ''}${expired ? ` · ${esc(t('usersMembershipExpired'))}` : ''}${row.expiresAt ? ` · ${esc(t('usersUntil', { date: fmtDate(row.expiresAt) }))}` : ''}`;
      return `<details class="user-membership uid-isc-mem" data-workspace="${row.workspaceId}">
        <summary>
          <b>${esc(row.workspaceName)}</b>
          <span class="uid-isc-mem-meta">${meta}</span>
        </summary>
        <div class="uid-isc-mem-body">
          <div class="uid-isc-field">
            <span>${esc(t('memberRole'))}</span>
            <div class="chips uid-isc-chips" data-role-group>
              ${['analyst', 'viewer', 'auditor', 'manager'].map((role) => `<label class="chip"><input type="radio" name="role-${row.workspaceId}" value="${role}" ${row.role === role ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
            </div>
          </div>
          <div class="uid-isc-field">
            <label class="check-line"><input type="checkbox" data-membership-active data-original-active="${row.isActive}" ${row.isActive ? 'checked' : ''} /> ${esc(t('statusActive'))}</label>
          </div>
          <label class="uid-isc-field" data-membership-reason-wrap hidden>
            <span>${esc(t('usersMembershipReason'))}</span>
            <textarea data-membership-reason minlength="3" maxlength="500" rows="3" aria-describedby="membership-reason-hint-${row.workspaceId}"></textarea>
            <small class="muted" id="membership-reason-hint-${row.workspaceId}">${esc(t('usersMembershipReasonHint'))}</small>
          </label>
          <div class="uid-isc-field">
            <span>${esc(t('userPermissions'))}</span>
            <p class="uid-isc-hint">${esc(t('userPermissionsHint'))}</p>
            <div class="perm-groups uid-isc-perms">
              ${permissionGroups.map((group) => `<fieldset class="perm-group"><legend>${esc(group)}</legend>
                ${(catalog.permissions || []).filter((entry) => entry.group === group).map((entry) => `<label class="check-line"><input type="checkbox" data-perm="${esc(entry.key)}" ${stored.includes(entry.key) ? 'checked' : ''} /> ${esc(entry.label)}${effective.has(entry.key) && !stored.includes(entry.key) ? ` <small class="muted">(${esc(t('userFromPreset'))})</small>` : ''}</label>`).join('')}
              </fieldset>`).join('')}
            </div>
          </div>
          <div class="uid-isc-mem-actions">
            <button class="btn btn-primary" data-membership-save type="button">${esc(t('save'))}</button>
            <button class="btn btn-danger" data-membership-remove type="button">${esc(t('userRemoveMembership'))}</button>
          </div>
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
      const next = !user.isActive;
      const reason = next ? undefined : await collectSuspensionReason(t('accountSuspendReasonTitle'), t('accountSuspendReasonHint'));
      if (!next && reason === null) return;
      try {
        await api(`/users/${user.id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive: next, ...(reason ? { reason } : {}) }) });
        toast(t('saved'));
        await renderUserDetail(main, userId);
      } catch (failure) { flash(failure.message); }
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
      const membershipActive = panel.querySelector('[data-membership-active]');
      const reasonWrap = panel.querySelector('[data-membership-reason-wrap]');
      const reasonInput = panel.querySelector('[data-membership-reason]');
      const syncReasonField = () => {
        const needsReason = membershipActive.dataset.originalActive === 'true' && !membershipActive.checked;
        reasonWrap.hidden = !needsReason;
        reasonInput.required = needsReason;
      };
      membershipActive.addEventListener('change', syncReasonField);
      panel.querySelector('[data-membership-save]')?.addEventListener('click', async () => {
        const role = panel.querySelector('[data-role-group] input:checked')?.value;
        const permissions = [...panel.querySelectorAll('[data-perm]:checked')].map((input) => input.dataset.perm);
        const isActive = membershipActive.checked;
        const reason = !isActive && membershipActive.dataset.originalActive === 'true' ? reasonInput.value.trim() : undefined;
        if (reason !== undefined && reason.length < 3) {
          reasonInput.setCustomValidity(t('usersMembershipReasonHint'));
          reasonInput.reportValidity();
          return;
        }
        reasonInput.setCustomValidity('');
        try {
          await api(`/users/${user.id}/memberships/${workspaceId}`, { method: 'PATCH', body: JSON.stringify({ role, permissions, isActive, ...(reason !== undefined ? { reason } : {}) }) });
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

  const CRUMB_HOME_SVG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/></svg>';
  const CRUMB_SEP_SVG = '<svg class="crumb-sep" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';

  function paintShellCrumbs(segments) {
    const nav = $('#crumbs');
    if (!nav) return;
    const items = Array.isArray(segments) && segments.length
      ? segments
      : [{ label: t('titleOverview') }];
    const html = [
      `<a class="crumb-home" href="#/overview" title="${esc(t('navOverview'))}" aria-label="${esc(t('navOverview'))}">${CRUMB_HOME_SVG}</a>`,
    ];
    items.forEach((segment, index) => {
      const label = String(segment?.label || '').trim() || t('titleOverview');
      const isLast = index === items.length - 1;
      html.push(CRUMB_SEP_SVG);
      if (!isLast && segment.href) {
        html.push(`<a class="crumb-link" href="${esc(segment.href)}">${esc(label)}</a>`);
      } else {
        html.push(`<span class="crumb-current" id="crumb-current">${esc(label)}</span>`);
      }
    });
    nav.innerHTML = html.join('');
  }

  function departmentCrumbLabel(id) {
    const row = (state.departments || []).find((item) => Number(item.id) === Number(id));
    if (row?.name) return row.name;
    return t('ddDeptLabel', { id });
  }

  function shellCrumbsForRoute(route, overrides = {}) {
    const page = route.page || 'overview';
    const param = route.param || '';
    const section = route.section || '';
    const parts = route.parts || [];

    if (page === 'departments' && param === 'new') {
      return [
        { label: t('titleDepartments'), href: '#/departments' },
        { label: overrides.current || t('titleNew') },
      ];
    }
    if (page === 'departments' && /^\d+$/.test(param)) {
      const deptLabel = overrides.department || departmentCrumbLabel(param);
      const crumbs = [
        { label: t('titleWorkspaces'), href: '#/workspaces' },
        { label: deptLabel, href: `#/departments/${param}` },
      ];
      if (parts[2] === 'members' && parts[3]) {
        crumbs.push({ label: t('secMembers'), href: `#/departments/${param}/members` });
        crumbs.push({ label: overrides.member || `#${parts[3]}` });
        return crumbs;
      }
      if (section && section !== 'overview') {
        const sectionKeys = {
          overview: 'secOverview',
          assets: 'secAssets',
          members: 'secMembers',
          grants: 'secGrants',
          extensions: 'secExtensions',
          settings: 'secSettings',
          activity: 'secActivity',
          reports: 'secReports',
        };
        const sectionKey = sectionKeys[section] || null;
        crumbs.push({ label: overrides.section || (sectionKey ? t(sectionKey) : section) });
        return crumbs;
      }
      if (!overrides.keepDeptLink) crumbs[crumbs.length - 1] = { label: deptLabel };
      return crumbs;
    }
    if (page === 'users' && /^\d+$/.test(param)) {
      return [
        { label: t('titleUsers'), href: '#/users' },
        { label: overrides.current || `#${param}` },
      ];
    }
    if (page === 'workspaces' && /^\d+$/.test(param)) {
      return [
        { label: t('titleWorkspaces'), href: '#/workspaces' },
        { label: overrides.current || departmentCrumbLabel(param) },
      ];
    }
    if (page === 'subscribers' && /^\d+$/.test(param)) {
      return [
        { label: t('titleSubscribers'), href: '#/subscribers' },
        { label: overrides.current || `#${param}` },
      ];
    }
    if (page === 'plans' && param === 'new') {
      return [
        { label: t('titlePlans'), href: '#/plans' },
        { label: overrides.current || t('planNewTitle') },
      ];
    }
    if (page === 'plans' && param && section === 'edit') {
      return [
        { label: t('titlePlans'), href: '#/plans' },
        { label: overrides.current || param },
      ];
    }
    if (page === 'audit' && param) {
      return [
        { label: t('titleAudit'), href: '#/audit' },
        { label: overrides.current || departmentCrumbLabel(param) },
      ];
    }

    const titleKey = {
      overview: 'titleOverview',
      departments: 'titleDepartments',
      users: 'titleUsers',
      accounts: 'titleAccounts',
      identity: 'titleIdentity',
      audit: 'titleAudit',
      signups: 'titleSignups',
      plans: 'titlePlans',
      subscriptions: 'titleSubscriptions',
      subscribers: 'titleSubscribers',
      billing: 'titleBilling',
      workspaces: 'titleWorkspaces',
    }[page] || 'titleOverview';
    return [{ label: overrides.current || t(titleKey) }];
  }

  function setActiveNav(route, crumbOverrides) {
    const isDetail = route.page === 'departments' && /^\d+$/.test(route.param);
    const key = route.page === 'departments' && route.param === 'new'
      ? 'departments/new'
      : isDetail ? 'departments' : route.page;
    const map = { overview: 'overview', departments: 'departments', 'departments/new': 'create', users: 'users', accounts: 'accounts', identity: 'identity', audit: 'audit', signups: 'signups', plans: 'plans', subscriptions: 'subscriptions', subscribers: 'subscribers', billing: 'billing', workspaces: 'workspaces' };
    const active = map[key] || 'overview';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === active);
      if (link.dataset.nav === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    paintShellCrumbs(shellCrumbsForRoute(route, crumbOverrides || {}));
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
      if (route.page === 'identity') return await renderIdentityPage(main);
      if (route.page === 'signups') return await renderSignupsPage(main);
      if (route.page === 'workspaces' && /^\d+$/.test(route.param)) return await renderWorkspaceManage(main, Number(route.param));
      if (route.page === 'workspaces') return await renderWorkspacesHub(main);
      if (route.page === 'subscriptions') return await renderSubscriptionsPage(main);
      if (route.page === 'subscribers' && /^\d+$/.test(route.param)) return await renderSubscriberDetail(main, Number(route.param));
      if (route.page === 'subscribers') return await renderSubscribersPage(main);
      if (route.page === 'billing') return await renderBillingPage(main);
      if (route.page === 'plans' && route.param === 'new') return await renderPlanCreatePage(main);
      if (route.page === 'plans' && route.param && route.section === 'edit') return await renderPlanEditPage(main, route.param);
      if (route.page === 'plans') return await renderPlansPage(main);
      if (route.page === 'departments' && route.param === 'new') return await renderCreateWizard(main);
      await loadDepartments();
      if (token !== routeToken) return;
      setActiveNav(route);
      if (route.page === 'audit') return await renderAuditPage(main, route);
      if (route.page === 'departments' && /^\d+$/.test(route.param)) {
        const [, , third, fourth, fifth] = route.parts;
        if (third === 'members' && fourth) {
          return await renderMemberDetail(main, Number(route.param), Number(fourth), fifth || 'overview');
        }
        return await renderDepartmentDetail(main, Number(route.param), route.section || 'overview', route.parts[3] || '', route.parts[4] || '');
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
                  <td><b>${esc(row.username)}</b><br /><span class="muted small">${esc(row.displayName || '')}</span></td>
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

  /* ------------------------- workspaces hub ------------------------- */

const USAGE_METRICS = [
  ['assets', 'kpiAssets', 'maxAssets'],
  ['findings', 'kpiFindings', 'maxFindings'],
  ['members', 'kpiMembers', 'maxMembers'],
  ['scans', 'kpiScans', 'maxScans'],
  ['smtpServers', 'kpiSmtp', 'maxSmtpServers'],
  ['emailSends', 'kpiEmails', 'maxEmailSends'],
];

function usageBar(label, used, limit) {
  const ratio = limit === null || limit === 0 ? 0 : Math.min(100, Math.round((used / limit) * 100));
  const step = Math.round(ratio / 5) * 5;
  const over = limit !== null && used > limit;
  return `<div class="usage-row">
    <span class="usage-label">${esc(label)}</span>
    <span class="usage-value">${num(used)}<i>${limit === null ? ' / ��~' : ` / ${num(limit)}`}</i></span>
    <span class="usage-track${over ? ' is-over' : ''}"><span class="usage-fill w-${step}"></span></span>
  </div>`;
}

async function renderWorkspacesHub(main) {
  const ic = {
    search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>',
    building: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V8l8-4 8 4v12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 20v-6h6v6M9 10h.01M12 10h.01M15 10h.01M9 13h.01M12 13h.01M15 13h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 11a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 16 11Zm-8 0a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 8 11Zm0 2c-2.8 0-5.2 1.4-5.2 3.6V19h10.4v-2.4C13.2 14.4 10.8 13 8 13Zm8 0c-.4 0-.8 0-1.2.1 1.4.8 2.4 2 2.4 3.5V19H21v-2.4c0-2.2-2.4-3.6-5-3.6Z" fill="currentColor"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.4" stroke="currentColor" stroke-width="1.6"/><path d="M7 12h.01M17 12h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5 2.8 19h18.4L12 3.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 10v4M12 16.5h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  };

  main.innerHTML = `
    <div class="ws-isc">
      <header class="ws-isc-head">
        <div>
          <h1 class="dash-title">${esc(t('wsHubTitle'))}</h1>
          <p class="dash-lede">${esc(t('wsHubSub'))}</p>
        </div>
        <div class="ws-isc-controls">
          <label class="reg-search ws-isc-search">
            <span class="visually-hidden">${esc(t('wsSearchPlaceholder'))}</span>
            ${ic.search}
            <input id="ws-search" type="search" placeholder="${esc(t('wsSearchPlaceholder'))}" autocomplete="off" />
          </label>
          <button class="btn ws-isc-refresh" id="ws-refresh" type="button">${ic.refresh}<span>${esc(t('refresh'))}</span></button>
        </div>
      </header>
      <div id="ws-hub-kpis" class="ws-isc-kpis" aria-label="${esc(t('wsHubTitle'))}"></div>
      <section class="dash-card ws-isc-panel">
        <div class="dash-scroll" id="ws-hub-body"></div>
      </section>
    </div>`;

  let rows = [];

  function paintRows() {
    const term = ($('#ws-search')?.value || '').trim().toLowerCase();
    const visible = term
      ? rows.filter((row) =>
        row.name.toLowerCase().includes(term)
        || (row.owner?.displayName || '').toLowerCase().includes(term)
        || (row.owner?.username || '').toLowerCase().includes(term)
        || row.planName.toLowerCase().includes(term))
      : rows;

    if (!visible.length) {
      $('#ws-hub-body').innerHTML = `<div class="aud-roster-empty"><p class="muted">${esc(t('wsNoMatch') || 'No workspace matches this filter.')}</p></div>`;
      return;
    }

    $('#ws-hub-body').innerHTML = `<table class="dash-table ws-isc-table">
      <thead><tr>
        <th>${esc(t('signupWorkspace'))}</th>
        <th>${esc(t('wsOwner'))}</th>
        <th>${esc(t('signupPlan'))}</th>
        <th>${esc(t('subStatus') || t('statusTitle') || 'Status')}</th>
        <th class="num">${esc(t('wsAssets'))}</th>
        <th class="num">${esc(t('wsMembers'))}</th>
        <th class="num">${esc(t('wsMonthly'))}</th>
        <th class="num"><span class="visually-hidden">${esc(t('wsManage'))}</span></th>
      </tr></thead>
      <tbody>${visible.map((row) => {
        const ownerName = row.owner?.displayName || '';
        const ownerUser = row.owner?.username || '';
        const ownerHtml = row.owner
          ? `<div class="ws-isc-owner">${ownerName && ownerName !== ownerUser ? `<b>${esc(ownerName)}</b>` : ''}<small class="mono">@${esc(ownerUser || '—')}</small></div>`
          : '<span class="muted">—</span>';
        return `<tr>
          <td>
            <div class="ws-isc-name">
              <div class="ws-isc-name-line">
                <b>${esc(row.name)}</b>
                ${row.overLimit ? `<span class="ws-over-pill">${esc(t('planOverLimit', { n: row.overLimit }))}</span>` : ''}
              </div>
              <small>${esc(row.status || '—')}</small>
            </div>
          </td>
          <td>${ownerHtml}</td>
          <td>${esc(row.planName)}</td>
          <td>${subscriptionPill(row.subscriptionStatus)}</td>
          <td class="num mono">${num(row.assets)}</td>
          <td class="num mono">${num(row.members)}</td>
          <td class="num mono">$${num(row.monthly)}</td>
          <td class="num"><a class="ws-isc-manage" href="#/workspaces/${row.id}">${esc(t('wsManage'))}</a></td>
        </tr>`;
      }).join('')}</tbody>
    </table>`;
  }

  async function paint() {
    const [directory, analytics] = await Promise.all([
      api('/billing/workspaces').catch(() => []),
      api('/billing/analytics').catch(() => null),
    ]);
    rows = Array.isArray(directory) ? directory : [];
    if (analytics) {
      $('#ws-hub-kpis').innerHTML = `
        <article class="ws-isc-kpi">
          <div class="ws-isc-kpi-copy"><span class="ws-isc-kpi-label">${esc(t('kpiWorkspaces'))}</span><b dir="ltr">${num(analytics.workspaces)}</b></div>
          <span class="ws-isc-kpi-icon is-brand" aria-hidden="true">${ic.building}</span>
        </article>
        <article class="ws-isc-kpi">
          <div class="ws-isc-kpi-copy"><span class="ws-isc-kpi-label">${esc(t('kpiSubscribers'))}</span><b dir="ltr">${num(analytics.subscribers)}</b></div>
          <span class="ws-isc-kpi-icon is-ok" aria-hidden="true">${ic.users}</span>
        </article>
        <article class="ws-isc-kpi">
          <div class="ws-isc-kpi-copy"><span class="ws-isc-kpi-label">${esc(t('kpiMrr'))}</span><b dir="ltr">$${num(analytics.mrr)}</b></div>
          <span class="ws-isc-kpi-icon is-brand" aria-hidden="true">${ic.cash}</span>
        </article>
        <article class="ws-isc-kpi">
          <div class="ws-isc-kpi-copy"><span class="ws-isc-kpi-label">${esc(t('kpiOverLimit'))}</span><b class="is-warn" dir="ltr">${num(analytics.overLimit)}</b></div>
          <span class="ws-isc-kpi-icon is-warn" aria-hidden="true">${ic.alert}</span>
        </article>`;
    } else {
      $('#ws-hub-kpis').innerHTML = '';
    }
    paintRows();
  }

  $('#ws-search').addEventListener('input', paintRows);
  $('#ws-refresh').addEventListener('click', paint);
  await paint();
}

function deptTabs(id, active = '') {
  return `<nav class="section-nav" aria-label="${esc(t('deptSections'))}">${DEPT_SECTIONS.map((key) => {
    const href = `#/departments/${id}${key === 'overview' ? '' : `/${key}`}`;
    return `<a href="${href}"${key === active ? ' aria-current="page"' : ''}>${SECTION_ICONS[key]}<span>${esc(t(SECTION_LABELS[key]))}</span></a>`;
  }).join('')}</nav>`;
}

async function renderWorkspaceManage(main, id) {
  const row = await api(`/billing/workspaces/${id}`).catch(() => null);
  if (!row) {
    setActiveNav(currentRoute(), { current: t('wsNotFound') });
    main.innerHTML = `<div class="dash"><p class="muted">${esc(t('wsNotFound'))}</p><a class="btn btn-sm" href="#/workspaces">${esc(t('wsBack'))}</a></div>`;
    return;
  }
  const plans = await api('/billing/plans').catch(() => []);
  await loadDepartments();
  setActiveNav(currentRoute(), { current: row.name });

  main.innerHTML = `
    <div class="dash">
      <div class="dash-head">
        <div class="dash-head-copy">
          <p class="page-eyebrow">${esc(t('signupWorkspace'))} #${row.id}</p>
          <h1 class="dash-title">${esc(row.name)}</h1>
          <p class="dash-lede">
            ${subscriptionPill(row.subscriptionStatus)}
            <span class="pill">${esc(row.planName)}</span>
            ${row.owner ? ` · ${esc(row.owner.displayName)}` : ''}
          </p>
        </div>
        <div class="dash-actions"><a class="btn btn-sm" href="#/workspaces">${esc(t('wsBack'))}</a></div>
      </div>

      ${deptTabs(row.id)}
      <div class="adm-grid">
        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('wsProperties'))}</h2></div>
          <div class="dash-card-body adm-form">
            <label class="field"><span>${esc(t('wsName'))}</span><input class="input" id="ws-prop-name" value="${esc(row.name)}" maxlength="120" /></label>
            <label class="field"><span>${esc(t('wsAddress'))}</span><input class="input" id="ws-prop-address" value="${esc(row.address || '')}" maxlength="300" /></label>
            <label class="field"><span>${esc(t('wsWebsite'))}</span><input class="input" id="ws-prop-website" value="${esc(row.website || '')}" maxlength="200" dir="ltr" /></label>
            <label class="field"><span>${esc(t('wsPhone'))}</span><input class="input" id="ws-prop-phone" value="${esc(row.phone || '')}" maxlength="32" dir="ltr" /></label>
            <button class="btn btn--primary btn-sm" id="ws-prop-save" type="button">${esc(t('wsSave'))}</button>
          </div>
        </section>

        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('wsPlanBilling'))}</h2></div>
          <div class="dash-card-body adm-form">
            <p class="muted small">${esc(t('planCurrent'))}: <b>${esc(row.planName)}</b> · $${num(row.monthly)}</p>
            <p class="muted small">${esc(t('subPeriodEnd'))}: ${row.periodEnd ? esc(fmtDate(row.periodEnd)) : '—'}${row.trialEndsAt ? ` · ${esc(t('subTrialEnds'))} ${esc(fmtDate(row.trialEndsAt))}` : ''}</p>
            <div class="row row--tight">
              ${plans.filter((plan) => plan.code !== row.planCode).map((plan) => `
                <button class="btn btn-sm" type="button" data-ws-assign="${row.id}" data-plan="${esc(plan.code)}">${esc(plan.name)}</button>`).join('')}
            </div>
            <div class="row row--tight">
              ${row.subscriptionStatus === 'trialing' ? `<button class="btn btn-sm" type="button" data-ws-status="${id}" data-next="active">${esc(t('subActivate'))}</button>` : ''}
              ${row.subscriptionStatus === 'active' ? `<button class="btn btn-sm" type="button" data-ws-status="${id}" data-next="past_due">${esc(t('subPastDue'))}</button>` : ''}
              ${row.subscriptionStatus === 'past_due' ? `<button class="btn btn-sm" type="button" data-ws-status="${id}" data-next="active">${esc(t('subActivate'))}</button>` : ''}
              ${row.subscriptionStatus !== 'canceled' ? `<button class="btn btn-sm" type="button" data-ws-status="${id}" data-next="canceled">${esc(t('subCancel'))}</button>` : ''}
            </div>
          </div>
        </section>

        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('wsUsage'))}</h2></div>
          <div class="dash-card-body">
            ${USAGE_METRICS.map(([metric, labelKey, limitKey]) => usageBar(t(labelKey), row.usage[metric], row.limits[limitKey])).join('')}
          </div>
        </section>

        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('wsMembersList'))}</h2></div>
          <div class="dash-scroll"><table class="dash-table">
            <thead><tr><th>${esc(t('signupUser'))}</th><th>${esc(t('wsRole'))}</th></tr></thead>
            <tbody>${row.membersList.map((member) => `<tr>
              <td><b>${esc(member.displayName)}</b><br /><span class="muted small">@${esc(member.username)}</span></td>
              <td>${esc(member.role)}${member.active ? '' : ` · <span class="muted">inactive</span>`}</td>
            </tr>`).join('') || `<tr><td colspan="2" class="muted small">${esc(t('wsNoMembers'))}</td></tr>`}</tbody>
          </table></div>
        </section>
      </div>
    </div>`;

  const reload = async () => {
    main.innerHTML = '';
    await renderWorkspaceManage(main, id);
  };

  $('#ws-prop-save').addEventListener('click', async () => {
    const button = $('#ws-prop-save');
    button.disabled = true;
    try {
      await api(`/billing/workspaces/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: $('#ws-prop-name').value.trim(),
          address: $('#ws-prop-address').value.trim(),
          website: $('#ws-prop-website').value.trim(),
          phone: $('#ws-prop-phone').value.trim(),
        }),
      });
      toast(t('wsSaved'));
      await reload();
    } catch (failure) {
      toast(failure.message);
      button.disabled = false;
    }
  });

  main.querySelectorAll('[data-ws-assign]').forEach((button) => {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await api('/billing/subscriptions', {
          method: 'POST',
          body: JSON.stringify({ workspaceId: Number(button.dataset.wsAssign), planCode: button.dataset.plan }),
        });
        toast(t('planAssigned'));
        await reload();
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    });
  });

  main.querySelectorAll('[data-ws-status]').forEach((button) => {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        const current = await api('/billing/subscriptions').catch(() => []);
        const mine = current.find((item) => item.workspaceId === Number(button.dataset.wsStatus));
        if (!mine || !mine.id) throw new Error(t('wsNoSubscription'));
        await api(`/billing/subscriptions/${mine.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: button.dataset.next }),
        });
        toast(t('subUpdated'));
        await reload();
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    });
  });
}

/* ------------------------- subscriptions ------------------------- */

const SUB_TONE = { active: 'ok', trialing: 'ok', past_due: 'warn', canceled: 'muted' };
const SUB_LABEL = { active: 'statusActive', trialing: 'statusTrialing', past_due: 'statusPastDue', canceled: 'statusCanceled' };

function subscriptionPill(status) {
  const key = SUB_LABEL[status] || 'statusActive';
  return `<span class="pill ${SUB_TONE[status] || 'muted'}">${esc(t(key))}</span>`;
}

function kpiGrid(items) {
  return `<div class="adm-kpis">${items.map((item) => {
    const label = item[0];
    const value = item[1];
    const tone = item[2] || '';
    const icon = item[3] || '';
    return `<div class="adm-kpi${tone ? ` is-${tone}` : ''}">
      <div class="adm-kpi-top">
        <span class="adm-kpi-label">${esc(label)}</span>
        ${icon ? `<span class="adm-kpi-icon" aria-hidden="true">${icon}</span>` : ''}
      </div>
      <b>${esc(value)}</b>
    </div>`;
  }).join('')}</div>`;
}

function subscriptionActions(row, plans) {
  if (!row.assigned || !row.id) {
    return plans.filter((plan) => plan.code !== row.planCode).map((plan) => `
      <button class="btn btn-sm" type="button" data-assign="${row.workspaceId}" data-plan="${esc(plan.code)}">${esc(plan.name)}</button>`).join('');
  }
  const buttons = [];
  if (row.status === 'trialing') buttons.push(['active', 'subActivate']);
  if (row.status === 'active') buttons.push(['past_due', 'subPastDue']);
  if (row.status === 'past_due') buttons.push(['active', 'subActivate']);
  let markup = buttons.map(([next, key]) => `
    <button class="btn btn-sm" type="button" data-sub="${row.id}" data-next="${next}">${esc(t(key))}</button>`).join('');
  if (row.status !== 'canceled') {
    markup += `<button class="btn btn-sm" type="button" data-sub="${row.id}" data-next="canceled">${esc(t('subCancel'))}</button>`;
  } else {
    return plans.filter((plan) => plan.code !== row.planCode).map((plan) => `
      <button class="btn btn-sm" type="button" data-assign="${row.workspaceId}" data-plan="${esc(plan.code)}">${esc(plan.name)}</button>`).join('');
  }
  return markup;
}

async function renderSubscriptionsPage(main) {
  main.innerHTML = `
    <div class="dash">
      <div class="dash-head">
        <div class="dash-head-copy">
          <h1 class="dash-title">${esc(t('subsTitle'))}</h1>
          <p class="dash-lede">${esc(t('subsSub'))}</p>
        </div>
        <div class="dash-actions"><button class="btn btn-sm" id="subs-refresh" type="button">${esc(t('refresh'))}</button></div>
      </div>
      <div id="subs-kpis"></div>
      <div id="subs-body"></div>
    </div>`;

  async function paint() {
    const [rows, analytics, plans] = await Promise.all([
      api('/billing/subscriptions').catch(() => []),
      api('/billing/analytics').catch(() => null),
      api('/billing/plans').catch(() => []),
    ]);
    if (analytics) {
      $('#subs-kpis').innerHTML = kpiGrid([
        [t('kpiSubscribers'), num(analytics.subscribers)],
        [t('kpiMrr'), `$${num(analytics.mrr)}`],
        [t('kpiTrialing'), num(analytics.trialing)],
        [t('kpiPastDue'), num(analytics.pastDue)],
      ]);
    }
    $('#subs-body').innerHTML = `<section class="dash-card">
      <div class="dash-scroll"><table class="dash-table">
        <thead><tr>
          <th>${esc(t('signupWorkspace'))}</th>
          <th>${esc(t('planCurrent'))}</th>
          <th>${esc(t('subStatus'))}</th>
          <th>${esc(t('subPeriodEnd'))}</th>
          <th>${esc(t('subActions'))}</th>
        </tr></thead>
        <tbody>${rows.map((row) => `<tr>
          <td><b>${esc(row.workspaceName)}</b></td>
          <td>${esc(row.planName)}${row.assigned ? '' : ` <span class="muted small">(${esc(t('planImplicit'))})</span>`}</td>
          <td>${subscriptionPill(row.status)}</td>
          <td>${row.periodEnd ? esc(fmtDate(row.periodEnd)) : '�'}${row.trialEndsAt ? `<br /><span class="muted small">${esc(t('subTrialEnds'))} ${esc(fmtDate(row.trialEndsAt))}</span>` : ''}</td>
          <td><div class="dash-actions">${subscriptionActions(row, plans)}</div></td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>`;

    main.querySelectorAll('[data-sub]').forEach((button) => {
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          await api(`/billing/subscriptions/${button.dataset.sub}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: button.dataset.next }),
          });
          toast(t('subUpdated'));
          await paint();
        } catch (failure) {
          toast(failure.message);
          button.disabled = false;
        }
      });
    });
    main.querySelectorAll('[data-assign]').forEach((button) => {
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          await api('/billing/subscriptions', {
            method: 'POST',
            body: JSON.stringify({ workspaceId: Number(button.dataset.assign), planCode: button.dataset.plan }),
          });
          toast(t('planAssigned'));
          await paint();
        } catch (failure) {
          toast(failure.message);
          button.disabled = false;
        }
      });
    });
  }

  $('#subs-refresh').addEventListener('click', paint);
  await paint();
}

/* -------------------------- subscribers -------------------------- */

async function renderSubscribersPageLegacy(main) {
  main.innerHTML = `
    <div class="dash">
      <div class="dash-head">
        <div class="dash-head-copy">
          <h1 class="dash-title">${esc(t('subscribersTitle'))}</h1>
          <p class="dash-lede">${esc(t('subscribersSub'))}</p>
        </div>
        <div class="dash-actions"><button class="btn btn-sm" id="subs-refresh" type="button">${esc(t('refresh'))}</button></div>
      </div>
      <div id="subscribers-body"></div>
    </div>`;

  async function paint() {
    const rows = await api('/billing/subscribers').catch(() => []);
    $('#subscribers-body').innerHTML = `<section class="dash-card">
      <div class="dash-scroll"><table class="dash-table">
        <thead><tr>
          <th>${esc(t('signupUser'))}</th>
          <th>${esc(t('signupEmail'))}</th>
          <th>${esc(t('signupPlan'))}</th>
          <th>${esc(t('subStatus'))}</th>
          <th>${esc(t('subscriberMonthly'))}</th>
          <th></th>
        </tr></thead>
        <tbody>${rows.map((row) => `<tr>
          <td><b>${esc(row.displayName || row.username)}</b><br /><span class="muted small">@${esc(row.username)}</span></td>
          <td dir="ltr">${esc(row.email || '�')}</td>
          <td>${esc(row.planName || '�')}</td>
          <td>${row.status ? subscriptionPill(row.status) : '<span class="muted">�</span>'}</td>
          <td>$${num(row.monthly)}</td>
          <td><a class="btn btn-sm" href="#/subscribers/${row.id}">${esc(t('subView'))}</a></td>
        </tr>`).join('')}</tbody>
      </table></div>
    </section>`;
  }

  $('#subs-refresh').addEventListener('click', paint);
  await paint();
}

async function renderSubscribersPage(main) {
  main.innerHTML = `
    <div class="dash subscribers-page" aria-busy="true">
      <div class="dash-head">
        <div class="dash-head-copy">
          <h1 class="dash-title">${esc(t('subscribersTitle'))}</h1>
          <p class="dash-lede">${esc(t('subscribersSub'))}</p>
        </div>
        <div class="dash-actions"><button class="btn btn-sm" id="subs-refresh" type="button">${esc(t('refresh'))}</button></div>
      </div>
      <section class="subscribers-attention" id="subscribers-attention" hidden></section>
      <div class="subscribers-tools">
        <div class="subscribers-tools-row">
          <label class="subscribers-search">
            <span class="visually-hidden">${esc(t('subscribersSearch'))}</span>
            <input id="subscribers-search" type="search" autocomplete="off" placeholder="${esc(t('subscribersSearch'))}" />
          </label>
          <p class="subscribers-result" id="subscribers-result-count" aria-live="polite"></p>
        </div>
        <fieldset class="subscribers-filters">
          <legend class="visually-hidden">${esc(t('subscribersFilter'))}</legend>
          <div id="subscribers-filter-options"></div>
        </fieldset>
      </div>
      <section class="subscribers-register" aria-labelledby="subscribers-register-title">
        <h2 id="subscribers-register-title" class="visually-hidden">${esc(t('subscribersRegister'))}</h2>
        <div class="subscriber-columns" aria-hidden="true">
          <span>${esc(t('signupUser'))}</span>
          <span>${esc(t('signupPlan'))}</span>
          <span>${esc(t('subStatus'))}</span>
          <span>${esc(t('userStatus'))}</span>
          <span>${esc(t('subscriberWorkspaces'))}</span>
          <span>${esc(t('subscriberMonthly'))}</span>
        </div>
        <div id="subscribers-body" aria-live="polite"></div>
      </section>
    </div>`;

  const page = $('.subscribers-page', main);
  const refreshButton = $('#subs-refresh', page);
  const search = $('#subscribers-search', page);
  const body = $('#subscribers-body', page);
  const attention = $('#subscribers-attention', page);
  const statusNames = {
    active: 'statusActive',
    trialing: 'statusTrialing',
    past_due: 'statusPastDue',
    canceled: 'statusCanceled',
    none: 'subscribersNoPlan',
  };
  const statusOrder = ['active', 'trialing', 'past_due', 'canceled', 'none'];
  let rows = [];
  let statusFilter = 'all';
  let query = '';

  const rowStatus = (row) => row.status || 'none';
  const statusClass = (status) => status === 'active' ? 'ok'
    : status === 'past_due' ? 'warn'
      : status === 'canceled' || status === 'none' ? 'muted' : 'brand';
  const matchesQuery = (row, needle) => !needle || [row.displayName, row.username, row.email, row.planName]
    .some((value) => String(value ?? '').toLocaleLowerCase().includes(needle));
  const matchesFilter = (row) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'suspended') return !row.active;
    return rowStatus(row) === statusFilter;
  };

  function attentionNames(list) {
    const shown = list.slice(0, 8);
    const links = shown.map((row) => {
      const name = row.displayName || row.username;
      return `<a href="#/subscribers/${row.id}">${esc(name)}</a>`;
    }).join('');
    const rest = list.length - shown.length;
    return `<p class="subscribers-attention-names">${links}${rest > 0 ? `<span class="subscribers-attention-more">+${num(rest)}</span>` : ''}</p>`;
  }

  function attentionBlock(kind, list) {
    const showing = statusFilter === kind;
    const title = kind === 'past_due' ? t('statusPastDue') : t('subscribersSuspendedFilter');
    return `<div class="subscribers-attention-block">
      <div class="subscribers-attention-copy">
        <h2>${esc(title)} <b>${num(list.length)}</b></h2>
        ${attentionNames(list)}
      </div>
      <button class="btn btn-sm" type="button" data-attention-filter="${showing ? 'all' : kind}">${esc(t(showing ? 'subscribersShowAll' : 'subscribersShowThese'))}</button>
    </div>`;
  }

  function renderAttention() {
    const pastDue = rows.filter((row) => rowStatus(row) === 'past_due');
    const suspended = rows.filter((row) => !row.active);
    if (!pastDue.length && !suspended.length) {
      attention.hidden = true;
      attention.innerHTML = '';
      attention.classList.remove('is-held-only');
      return;
    }
    attention.hidden = false;
    attention.classList.toggle('is-held-only', !pastDue.length);
    attention.innerHTML = [
      pastDue.length ? attentionBlock('past_due', pastDue) : '',
      suspended.length ? attentionBlock('suspended', suspended) : '',
    ].join('');
  }

  function renderRows() {
    const needle = query.trim().toLocaleLowerCase();
    const filtered = rows.filter((row) => matchesFilter(row) && matchesQuery(row, needle));
    $('#subscribers-result-count', page).textContent = t('subscribersResult', {
      shown: num(filtered.length),
      total: num(rows.length),
    });
    if (!filtered.length) {
      body.innerHTML = `<div class="subscribers-empty"><strong>${esc(rows.length ? t('subscribersNoMatch') : t('subscribersEmpty'))}</strong></div>`;
      return;
    }

    body.innerHTML = `<ul class="subscriber-list">
      ${filtered.map((row) => {
        const name = row.displayName || row.username;
        const initials = String(name).trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toLocaleUpperCase();
        const status = rowStatus(row);
        const accountKey = row.active ? 'statusActive' : 'statusSuspended';
        return `<li><a class="subscriber-row" href="#/subscribers/${row.id}">
          <span class="subscriber-identity">
            <span class="subscriber-avatar" aria-hidden="true">${esc(initials || '?')}</span>
            <span class="subscriber-identity-copy">
              <span class="subscriber-name">${esc(name)}</span>
              <span class="subscriber-username" dir="ltr">@${esc(row.username)}</span>
              ${row.email ? `<span class="subscriber-email" dir="ltr">${esc(row.email)}</span>` : ''}
            </span>
          </span>
          <span class="subscriber-facts">
            <span class="subscriber-plan"><span class="subscriber-cell-label">${esc(t('signupPlan'))}</span><strong>${esc(row.planName || t('subscribersNoPlan'))}</strong></span>
            <span class="subscriber-status"><span class="subscriber-cell-label">${esc(t('subStatus'))}</span><span class="pill ${statusClass(status)}">${esc(t(statusNames[status] || 'statusActive'))}</span></span>
            <span class="subscriber-account ${row.active ? 'is-quiet' : 'is-held'}"><span class="subscriber-cell-label">${esc(t('userStatus'))}</span><strong>${esc(t(accountKey))}</strong></span>
            <span class="subscriber-metric"><span class="subscriber-cell-label">${esc(t('subscriberWorkspaces'))}</span><strong>${num(row.workspaces)}</strong></span>
            <span class="subscriber-metric subscriber-metric-money"><span class="subscriber-cell-label">${esc(t('subscriberMonthly'))}</span><strong dir="ltr">$${num(row.monthly)}</strong></span>
          </span>
        </a></li>`;
      }).join('')}
    </ul>`;
  }

  function renderSummary() {
    const counts = new Map(statusOrder.map((status) => [status, 0]));
    rows.forEach((row) => counts.set(rowStatus(row), (counts.get(rowStatus(row)) || 0) + 1));
    const suspendedCount = rows.filter((row) => !row.active).length;
    if (statusFilter === 'suspended' ? !suspendedCount : statusFilter !== 'all' && !counts.get(statusFilter)) statusFilter = 'all';

    const filters = [
      ['all', t('subscribersAll'), rows.length],
      ...statusOrder.filter((status) => counts.get(status)).map((status) => [status, t(statusNames[status]), counts.get(status)]),
    ];
    if (suspendedCount) filters.push(['suspended', t('subscribersSuspendedFilter'), suspendedCount]);
    $('#subscribers-filter-options', page).innerHTML = filters.map(([status, label, count]) => `
      <label class="subscriber-filter ${statusFilter === status ? 'is-selected' : ''}">
        <input type="radio" name="subscriber-status" value="${status}" ${statusFilter === status ? 'checked' : ''} />
        <span>${esc(label)}<b>${num(count)}</b></span>
      </label>`).join('');
    renderAttention();
  }

  async function loadSubscribers() {
    refreshButton.disabled = true;
    search.disabled = true;
    page.setAttribute('aria-busy', 'true');
    body.innerHTML = `<div class="subscribers-loading" role="status">${esc(t('subscribersLoading'))}</div>`;
    try {
      const result = await api('/billing/subscribers');
      if (!Array.isArray(result)) throw new Error(t('subscribersLoadError'));
      rows = result;
      renderSummary();
      renderRows();
    } catch {
      attention.hidden = true;
      attention.innerHTML = '';
      $('#subscribers-result-count', page).textContent = '';
      body.innerHTML = `<div class="subscribers-empty subscribers-error" role="alert"><strong>${esc(t('subscribersLoadError'))}</strong><button class="btn btn-sm" id="subscribers-retry" type="button">${esc(t('refresh'))}</button></div>`;
      $('#subscribers-retry', page)?.addEventListener('click', loadSubscribers, { once: true });
    } finally {
      refreshButton.disabled = false;
      search.disabled = false;
      page.removeAttribute('aria-busy');
    }
  }

  refreshButton.addEventListener('click', loadSubscribers);
  search.addEventListener('input', () => {
    query = search.value;
    renderRows();
  });
  $('#subscribers-filter-options', page).addEventListener('change', (event) => {
    const input = event.target.closest('input[name="subscriber-status"]');
    if (!input) return;
    statusFilter = input.value;
    renderSummary();
    renderRows();
  });
  attention.addEventListener('click', (event) => {
    const button = event.target.closest('[data-attention-filter]');
    if (!button) return;
    statusFilter = button.dataset.attentionFilter;
    renderSummary();
    renderRows();
  });
  await loadSubscribers();
}

async function renderSubscriberDetailLegacy(main, id) {
  const row = await api(`/billing/subscribers/${id}`).catch(() => null);
  if (!row) {
    main.innerHTML = `<div class="dash"><p class="muted">${esc(t('subscriberNotFound'))}</p></div>`;
    return;
  }
  const value = (input) => (input ? esc(input) : '<span class="muted">-</span>');
  main.innerHTML = `
    <div class="dash">
      <div class="dash-head">
        <div class="dash-head-copy">
          <p class="page-eyebrow">@${esc(row.username)}</p>
          <h1 class="dash-title">${esc(row.displayName)}</h1>
          <p class="dash-lede">${value(row.email)}${row.phone ? ` � ${esc(row.phone)}` : ''}</p>
        </div>
        <div class="dash-actions"><a class="btn btn-sm" href="#/subscribers">${esc(t('subBack'))}</a></div>
      </div>

      ${kpiGrid([
        [t('subscriberWorkspaces'), num(row.workspaces)],
        [t('signupPlan'), row.planName || '-'],
        [t('subStatus'), row.status ? t(SUB_LABEL[row.status] || 'statusActive') : '-'],
        [t('subscriberMonthly'), `$${num(row.monthly)}`],
      ])}

      <div class="adm-grid">
        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('subProfile'))}</h2></div>
          <div class="dash-card-body">
            <dl class="kv">
              <div><dt>${esc(t('signupUser'))}</dt><dd dir="ltr">@${esc(row.username)}</dd></div>
              <div><dt>${esc(t('signupEmail'))}</dt><dd dir="ltr">${value(row.email)}</dd></div>
              <div><dt>${esc(t('subPhone'))}</dt><dd dir="ltr">${value(row.phone)}</dd></div>
              <div><dt>${esc(t('subBirthDate'))}</dt><dd>${value(row.birthDate)}</dd></div>
              <div><dt>${esc(t('subNationality'))}</dt><dd>${value(row.nationality)}</dd></div>
              <div><dt>${esc(t('subAddress'))}</dt><dd>${value(row.addressLine)}</dd></div>
            </dl>
          </div>
        </section>

        <section class="dash-card">
          <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('subCompanies'))}</h2></div>
          <div class="dash-card-body">
            ${row.memberships.map((item) => `
              <div class="company">
                <p class="company-name">${esc(item.workspaceName)}</p>
                <dl class="kv kv--tight">
                  <div><dt>${esc(t('subAddress'))}</dt><dd>${value(item.address)}</dd></div>
                  <div><dt>${esc(t('subWebsite'))}</dt><dd dir="ltr">${value(item.website)}</dd></div>
                  <div><dt>${esc(t('subPhone'))}</dt><dd dir="ltr">${value(item.phone)}</dd></div>
                </dl>
              </div>`).join('') || `<p class="muted small">${esc(t('wsNoMembers'))}</p>`}
          </div>
        </section>
      </div>

      <section class="dash-card">
        <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('subscriberWorkspaces'))}</h2></div>
        <div class="dash-scroll"><table class="dash-table">
          <thead><tr>
            <th>${esc(t('signupWorkspace'))}</th>
            <th>${esc(t('wsRole'))}</th>
            <th>${esc(t('signupPlan'))}</th>
            <th>${esc(t('subStatus'))}</th>
            <th>${esc(t('subscriberMonthly'))}</th>
            <th></th>
          </tr></thead>
          <tbody>${row.memberships.map((item) => `<tr>
            <td><b>${esc(item.workspaceName)}</b></td>
            <td>${esc(item.role)}</td>
            <td>${esc(item.planName)}</td>
            <td>${subscriptionPill(item.status)}</td>
            <td>$${num(item.monthly)}</td>
            <td><a class="btn btn-sm" href="#/workspaces/${item.workspaceId}">${esc(t('wsManage'))}</a></td>
          </tr>`).join('')}</tbody>
        </table></div>
      </section>
    </div>`;
}

async function renderSubscriberDetail(main, id) {
  const row = await api(`/billing/subscribers/${id}`).catch(() => null);
  if (!row) {
    setActiveNav(currentRoute(), { current: t('subscriberNotFound') });
    main.innerHTML = `<div class="sid-isc"><div class="sid-isc-panel"><div class="sid-isc-panel-head"><h2>${esc(t('subscribersTitle'))}</h2></div><div class="sid-isc-empty-pad"><p class="sid-isc-empty">${esc(t('subscriberNotFound'))}</p><a class="btn btn-ghost" href="#/subscribers">${esc(t('subBack'))}</a></div></div></div>`;
    return;
  }

  const value = (input) => input === null || input === undefined || String(input).trim() === ''
    ? '<span class="muted">—</span>'
    : esc(input);
  const name = row.displayName || row.username;
  setActiveNav(currentRoute(), { current: name });
  const memberships = Array.isArray(row.memberships) ? row.memberships : [];
  const canSuspendSubscriber = memberships.some((workspace) => !workspace.workspaceIsDefault && workspace.workspaceStatus === 'active');
  const backIcon = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>';
  const accountPill = row.active
    ? `<span class="sid-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('statusActive'))}</span>`
    : `<span class="sid-isc-pill is-danger"><i aria-hidden="true"></i>${esc(t('statusSuspended'))}</span>`;
  const planPill = row.status
    ? `<span class="sid-isc-pill ${row.status === 'past_due' ? 'is-warn' : row.status === 'canceled' ? '' : 'is-ok'}"><i aria-hidden="true"></i>${esc(t(SUB_LABEL[row.status] || 'statusActive'))}</span>`
    : `<span class="sid-isc-pill">${esc(t('subscribersNoPlan'))}</span>`;
  const subtitleParts = [
    row.displayName && row.displayName !== row.username ? row.displayName : null,
    row.email || null,
    `@${row.username}`,
  ].filter(Boolean);
  const historyFieldLabels = {
    username: t('signupUser'), displayName: t('subDisplayName'), email: t('signupEmail'), phone: t('subPhone'),
    firstName: t('subFirstName'), lastName: t('subLastName'), birthDate: t('subBirthDate'),
    nationality: t('subNationality'), addressLine: t('subAddress'), isActive: t('userStatus'),
  };
  const targetHistory = [];
  const activityHistory = [];
  let targetBefore = null;
  let activityBefore = null;
  let readsBefore = null;
  let targetLoading = false;
  let activityLoading = false;

  const historyRows = (entries, isActivity = false) => entries.length
    ? `<ol class="sid-isc-history-list">${entries.map((entry) => {
      const action = entry.action || entry.eventName || t('subHistoryAction');
      const actor = entry.actorUsername || entry.actorDisplayName || t('subscribersNoPlan');
      const summary = entry.summary || action;
      const changes = Array.isArray(entry.changes) ? entry.changes : [];
      return `<li class="sid-isc-history-entry">
        <div class="sid-isc-history-entry-head">
          <time datetime="${esc(entry.occurredAt || entry.createdAt || '')}">${esc(fmtDate(entry.occurredAt || entry.createdAt))}</time>
          <span class="sid-isc-history-kind">${esc(isActivity && entry.historyKind === 'read' ? t('subHistoryRead') : entry.category || entry.eventCategory || t('subHistory'))}</span>
        </div>
        <h3>${esc(action)}</h3>
        <p class="sid-isc-history-summary">${esc(summary)}</p>
        <dl class="sid-isc-history-meta">
          <div><dt>${esc(t('subHistoryActor'))}</dt><dd dir="auto">${esc(actor)}</dd></div>
          ${entry.outcome ? `<div><dt>${esc(t('subHistoryOutcome'))}</dt><dd>${esc(entry.outcome)}</dd></div>` : ''}
          ${entry.reason ? `<div class="sid-isc-history-reason"><dt>${esc(t('subHistoryReason'))}</dt><dd>${esc(entry.reason)}</dd></div>` : ''}
        </dl>
          ${changes.length ? `<details class="sid-isc-history-changes"><summary>${esc(t('subHistoryChanges'))}</summary><dl>${changes.map((change) => `<div><dt>${esc(historyFieldLabels[change.field] || change.field || t('subHistoryAction'))}</dt><dd><span>${esc(t('subChangedFrom'))}: ${esc(change.before === null || change.before === undefined ? t('subValueEmpty') : String(change.before))}</span><span>${esc(t('subChangedTo'))}: ${esc(change.after === null || change.after === undefined ? t('subValueEmpty') : String(change.after))}</span></dd></div>`).join('')}</dl></details>` : ''}
      </li>`;
    }).join('')}</ol>`
    : '';

  const paintHistory = (root, entries, cursor, loading, error) => {
    const list = $('[data-history-list]', root);
    const status = $('[data-history-status]', root);
    const more = $('[data-history-more]', root);
    root.setAttribute('aria-busy', String(loading));
    more.disabled = loading;
    more.hidden = !cursor;
    more.textContent = loading ? t('subHistoryLoading') : t('subHistoryMore');
    if (error) {
      list.innerHTML = historyRows(entries, root.dataset.history === 'activity');
      status.innerHTML = `${esc(t('subHistoryError'))} <button class="btn btn-sm" type="button" data-history-retry>${esc(t('subHistoryRetry'))}</button>`;
    } else if (entries.length) {
      list.innerHTML = historyRows(entries, root.dataset.history === 'activity');
      status.textContent = '';
    } else if (loading) {
      list.innerHTML = '';
      status.textContent = t('subHistoryLoading');
    } else {
      list.innerHTML = '';
      status.textContent = t('subHistoryEmpty');
    }
  };

  const workspaceCards = memberships.length
    ? memberships.map((item) => {
      const roleKey = `role_${item.role}`;
      const role = t(roleKey) === roleKey ? item.role : t(roleKey);
      const workspaceStatusKey = item.workspaceStatus === 'archived'
        ? 'subWorkspaceArchived'
        : item.workspaceStatus === 'suspended' ? 'statusSuspended' : 'statusActive';
      const possibleOwners = (item.eligibleOwners || []).filter((candidate) => candidate.id !== item.ownerUserId);
      const workspacePill = item.workspaceStatus === 'active'
        ? `<span class="sid-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t(workspaceStatusKey))}</span>`
        : `<span class="sid-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t(workspaceStatusKey))}</span>`;
      const meta = [
        role,
        item.planName || null,
        item.status ? t(SUB_LABEL[item.status] || 'statusActive') : null,
      ].filter(Boolean).join(' · ');
      return `<details class="sid-isc-mem" open>
          <summary>
            <b>${esc(item.workspaceName)}</b>
            <span class="sid-isc-mem-meta">${esc(meta)}</span>
          </summary>
          <div class="sid-isc-mem-body">
            <dl class="sid-isc-facts">
              <div><dt>${esc(t('subWorkspaceStatus'))}</dt><dd>${workspacePill}</dd></div>
              <div><dt>${esc(t('subWorkspaceOwner'))}</dt><dd>${item.ownerDisplayName ? `${esc(item.ownerDisplayName)} <span class="muted" dir="ltr">@${esc(item.ownerUsername)}</span>` : `<span class="muted">${esc(t('subWorkspaceNoOwner'))}</span>`}</dd></div>
              <div><dt>${esc(t('signupPlan'))}</dt><dd>${esc(item.planName || t('subscribersNoPlan'))}</dd></div>
              <div><dt>${esc(t('subStatus'))}</dt><dd>${subscriptionPill(item.status)}</dd></div>
              <div><dt>${esc(t('subscriberMonthly'))}</dt><dd dir="ltr">$${num(item.monthly)}</dd></div>
              <div><dt>${esc(t('subPeriodEnd'))}</dt><dd dir="ltr">${item.periodEnd ? esc(fmtDate(item.periodEnd)) : '<span class="muted">—</span>'}</dd></div>
            </dl>
            <div class="sid-isc-contact">
              <h3>${esc(t('subWorkspaceContact'))}</h3>
              <dl class="sid-isc-facts">
                <div><dt>${esc(t('subAddress'))}</dt><dd>${value(item.address)}</dd></div>
                <div><dt>${esc(t('subWebsite'))}</dt><dd dir="ltr">${value(item.website)}</dd></div>
                <div><dt>${esc(t('subPhone'))}</dt><dd dir="ltr">${value(item.phone)}</dd></div>
              </dl>
            </div>
            ${item.workspaceIsDefault && item.workspaceStatus === 'active' ? `<p class="sid-isc-note">${esc(t('subDefaultWorkspaceHint'))}</p>` : ''}
            ${possibleOwners.length === 0 ? `<p class="sid-isc-note">${esc(t('subTransferNoTarget'))}</p>` : ''}
            <div class="sid-isc-mem-actions">
              <a class="btn btn-sm" href="#/workspaces/${item.workspaceId}">${esc(t('subManageWorkspace'))}</a>
              <button class="btn btn-sm" type="button" data-workspace-action="transfer" data-workspace-id="${item.workspaceId}" ${possibleOwners.length ? '' : 'disabled'}>${esc(t('subTransferOwner'))}</button>
              ${item.workspaceStatus === 'active' && !item.workspaceIsDefault ? `<button class="btn btn-sm btn-danger" type="button" data-workspace-action="suspend" data-workspace-id="${item.workspaceId}">${esc(t('subWorkspaceSuspend'))}</button>` : ''}
              ${item.workspaceStatus === 'suspended' ? `<button class="btn btn-sm btn-primary" type="button" data-workspace-action="resume" data-workspace-id="${item.workspaceId}">${esc(t('subWorkspaceResume'))}</button>` : ''}
            </div>
          </div>
        </details>`;
    }).join('')
    : `<p class="sid-isc-empty">${esc(t('subNoWorkspaces'))}</p>`;

  main.innerHTML = `
    <div class="sid-isc">
      <a class="sid-isc-back" href="#/subscribers">${backIcon}<span>${esc(t('subBack'))}</span></a>
      <header class="sid-isc-hero">
        <div class="sid-isc-hero-copy">
          <h1 class="sid-isc-title" id="subscriber-detail-name">${esc(name)}</h1>
          <p class="sid-isc-sub" dir="auto">${subtitleParts.map((part) => esc(part)).join(' · ')}</p>
        </div>
        <div class="sid-isc-pills">${accountPill}${planPill}</div>
      </header>

      <div class="sid-isc-toolbar" aria-label="${esc(t('subAccountStatus'))}">
        <button class="btn" id="subscriber-preview-button" type="button">${esc(t('subPreview'))}</button>
        <button class="btn btn-primary" id="subscriber-edit-button" type="button">${esc(t('subEditAccount'))}</button>
        <button class="btn ${row.active ? 'btn-danger' : 'btn-ghost'}" id="subscriber-status-button" type="button" ${row.active && !canSuspendSubscriber ? 'disabled' : ''} ${row.active && !canSuspendSubscriber ? `title="${esc(t('subNoSuspendableWorkspaces'))}"` : ''}>${esc(t(row.active ? 'subSuspendAccount' : 'subActivateAccount'))}</button>
      </div>

      <section class="sid-isc-summary" aria-label="${esc(t('subsTitle'))}">
        <div class="sid-isc-summary-lead">
          <span>${esc(t('subscriberMonthly'))}</span>
          <strong dir="ltr">$${num(row.monthly)}</strong>
        </div>
        <dl class="sid-isc-summary-facts">
          <div><dt>${esc(t('subscriberWorkspaces'))}</dt><dd>${num(row.workspaces)}</dd></div>
          <div><dt>${esc(t('signupPlan'))}</dt><dd>${esc(row.planName || t('subscribersNoPlan'))}</dd></div>
          <div><dt>${esc(t('subStatus'))}</dt><dd>${row.status ? esc(t(SUB_LABEL[row.status] || 'statusActive')) : esc(t('subscribersNoPlan'))}</dd></div>
        </dl>
      </section>

      <div class="sid-isc-columns">
        <section class="sid-isc-panel" id="subscriber-preview" tabindex="-1" aria-labelledby="subscriber-profile-title">
          <div class="sid-isc-panel-head"><h2 id="subscriber-profile-title">${esc(t('subProfile'))}</h2></div>
          <dl class="sid-isc-profile">
            <div><dt>${esc(t('signupUser'))}</dt><dd dir="ltr">@${esc(row.username)}</dd></div>
            <div><dt>${esc(t('signupEmail'))}</dt><dd dir="ltr">${value(row.email)}</dd></div>
            <div><dt>${esc(t('subPhone'))}</dt><dd dir="ltr">${value(row.phone)}</dd></div>
            <div><dt>${esc(t('subBirthDate'))}</dt><dd dir="ltr">${value(row.birthDate)}</dd></div>
            <div><dt>${esc(t('subNationality'))}</dt><dd>${value(row.nationality)}</dd></div>
            <div class="sid-isc-profile-wide"><dt>${esc(t('subAddress'))}</dt><dd>${value(row.addressLine)}</dd></div>
          </dl>
        </section>

        <section class="sid-isc-panel" aria-labelledby="subscriber-workspaces-title">
          <div class="sid-isc-panel-head sid-isc-panel-head--split">
            <h2 id="subscriber-workspaces-title">${esc(t('subscriberWorkspaces'))}</h2>
            <span class="sid-isc-count">${num(memberships.length)}</span>
          </div>
          <div class="sid-isc-members">${workspaceCards}</div>
        </section>
      </div>

      <div class="sid-isc-history-grid">
        <section class="sid-isc-panel sid-isc-history" data-history="target" aria-labelledby="subscriber-account-history-title" aria-busy="true">
          <div class="sid-isc-panel-head">
            <h2 id="subscriber-account-history-title">${esc(t('subAccountChanges'))}</h2>
            <p class="sid-isc-panel-hint">${esc(t('subHistoryTargetHint'))}</p>
          </div>
          <div class="sid-isc-history-body">
            <p class="sid-isc-history-status" data-history-status role="status" aria-live="polite">${esc(t('subHistoryLoading'))}</p>
            <div data-history-list></div>
            <button class="btn sid-isc-history-more" data-history-more type="button" hidden>${esc(t('subHistoryMore'))}</button>
          </div>
        </section>
        <section class="sid-isc-panel sid-isc-history" data-history="activity" aria-labelledby="subscriber-activity-history-title" aria-busy="true">
          <div class="sid-isc-panel-head">
            <h2 id="subscriber-activity-history-title">${esc(t('subActivityHistory'))}</h2>
            <p class="sid-isc-panel-hint">${esc(t('subHistoryActivityHint'))}</p>
          </div>
          <div class="sid-isc-history-body">
            <p class="sid-isc-history-status" data-history-status role="status" aria-live="polite">${esc(t('subHistoryLoading'))}</p>
            <div data-history-list></div>
            <button class="btn sid-isc-history-more" data-history-more type="button" hidden>${esc(t('subHistoryMore'))}</button>
          </div>
        </section>
      </div>

      <dialog class="subscriber-dialog" id="subscriber-edit-dialog" aria-labelledby="subscriber-edit-title">
        <form id="subscriber-edit-form" class="subscriber-dialog-form">
          <header class="subscriber-dialog-head"><div><p class="subscriber-detail-kicker">${esc(t('subPreview'))}</p><h2 id="subscriber-edit-title">${esc(t('subEditTitle'))}</h2></div><button class="icon-btn" type="button" data-dialog-close aria-label="${esc(t('subCancel'))}">×</button></header>
          <div class="subscriber-edit-grid">
            <label class="field"><span>${esc(t('signupUser'))}</span><input name="username" value="${esc(row.username)}" maxlength="32" pattern="[A-Za-z0-9._-]{3,32}" autocomplete="username" required /></label>
            <label class="field"><span>${esc(t('subDisplayName'))}</span><input name="displayName" value="${esc(row.displayName || '')}" maxlength="100" autocomplete="name" required /></label>
            <label class="field"><span>${esc(t('subFirstName'))}</span><input name="firstName" value="${esc(row.firstName || '')}" maxlength="60" autocomplete="given-name" /></label>
            <label class="field"><span>${esc(t('subLastName'))}</span><input name="lastName" value="${esc(row.lastName || '')}" maxlength="60" autocomplete="family-name" /></label>
            <label class="field"><span>${esc(t('signupEmail'))}</span><input name="email" type="email" value="${esc(row.email || '')}" maxlength="254" autocomplete="email" /></label>
            <label class="field"><span>${esc(t('subPhone'))}</span><input name="phone" type="tel" value="${esc(row.phone || '')}" maxlength="32" autocomplete="tel" /></label>
            <label class="field"><span>${esc(t('subBirthDate'))}</span><input name="birthDate" type="date" value="${esc(row.birthDate || '')}" /></label>
            <label class="field"><span>${esc(t('subNationality'))}</span><input name="nationality" value="${esc(row.nationality || '')}" maxlength="60" /></label>
            <label class="field subscriber-edit-address"><span>${esc(t('subAddress'))}</span><input name="addressLine" value="${esc(row.addressLine || '')}" maxlength="300" autocomplete="street-address" /></label>
          </div>
          <footer class="subscriber-dialog-actions"><button class="btn" type="button" data-dialog-close>${esc(t('subCancel'))}</button><button class="btn btn-primary" type="submit">${esc(t('subSaveProfile'))}</button></footer>
        </form>
      </dialog>

      <dialog class="subscriber-dialog subscriber-status-dialog" id="subscriber-status-dialog" aria-labelledby="subscriber-status-title">
        <form id="subscriber-status-form" class="subscriber-dialog-form">
          <header class="subscriber-dialog-head"><div><p class="subscriber-detail-kicker">${esc(t('subAccountStatus'))}</p><h2 id="subscriber-status-title"></h2></div><button class="icon-btn" type="button" data-dialog-close aria-label="${esc(t('subCancel'))}">×</button></header>
          <p class="subscriber-status-impact" id="subscriber-status-impact"></p>
          <label class="field"><span>${esc(t('subStatusReason'))}</span><textarea name="reason" minlength="3" maxlength="500" required aria-describedby="subscriber-status-reason-hint"></textarea></label>
          <p class="form-hint" id="subscriber-status-reason-hint">${esc(t('subStatusReasonHint'))}</p>
          <footer class="subscriber-dialog-actions"><button class="btn" type="button" data-dialog-close>${esc(t('subCancel'))}</button><button class="btn" id="subscriber-status-submit" type="submit"></button></footer>
        </form>
      </dialog>

      <dialog class="subscriber-dialog" id="subscriber-transfer-dialog" aria-labelledby="subscriber-transfer-title">
        <form id="subscriber-transfer-form" class="subscriber-dialog-form">
          <header class="subscriber-dialog-head"><div><p class="subscriber-detail-kicker">${esc(t('subWorkspaceOwner'))}</p><h2 id="subscriber-transfer-title">${esc(t('subTransferTitle'))}</h2></div><button class="icon-btn" type="button" data-dialog-close aria-label="${esc(t('subCancel'))}">×</button></header>
          <p class="form-hint" id="subscriber-transfer-help">${esc(t('subTransferHelp'))}</p>
          <fieldset class="subscriber-owner-options" aria-describedby="subscriber-transfer-help"><legend>${esc(t('subWorkspaceOwner'))}</legend><div id="subscriber-transfer-options"></div></fieldset>
          <footer class="subscriber-dialog-actions"><button class="btn" type="button" data-dialog-close>${esc(t('subCancel'))}</button><button class="btn btn-primary" type="submit">${esc(t('subTransferConfirm'))}</button></footer>
        </form>
      </dialog>

      <dialog class="subscriber-dialog subscriber-status-dialog" id="subscriber-workspace-status-dialog" aria-labelledby="subscriber-workspace-status-title">
        <form id="subscriber-workspace-status-form" class="subscriber-dialog-form">
          <header class="subscriber-dialog-head"><div><p class="subscriber-detail-kicker">${esc(t('subWorkspaceStatus'))}</p><h2 id="subscriber-workspace-status-title"></h2></div><button class="icon-btn" type="button" data-dialog-close aria-label="${esc(t('subCancel'))}">×</button></header>
          <p class="subscriber-status-impact" id="subscriber-workspace-status-impact"></p>
          <label class="field"><span>${esc(t('subStatusReason'))}</span><textarea name="reason" minlength="3" maxlength="500" required aria-describedby="subscriber-workspace-status-reason-hint"></textarea></label>
          <p class="form-hint" id="subscriber-workspace-status-reason-hint">${esc(t('subWorkspaceStatusReasonHint'))}</p>
          <footer class="subscriber-dialog-actions"><button class="btn" type="button" data-dialog-close>${esc(t('subCancel'))}</button><button class="btn" id="subscriber-workspace-status-submit" type="submit"></button></footer>
        </form>
      </dialog>
    </div>`;

  const editDialog = $('#subscriber-edit-dialog');
  const statusDialog = $('#subscriber-status-dialog');
  const transferDialog = $('#subscriber-transfer-dialog');
  const workspaceStatusDialog = $('#subscriber-workspace-status-dialog');
  const openDialog = (dialog) => dialog.showModal();
  document.querySelectorAll('[data-dialog-close]').forEach((button) => button.addEventListener('click', () => button.closest('dialog')?.close()));
  [editDialog, statusDialog].forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }));
  [transferDialog, workspaceStatusDialog].forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  }));

  main.querySelectorAll('[data-workspace-action]').forEach((button) => button.addEventListener('click', () => {
    const workspaceId = Number(button.dataset.workspaceId);
    const workspace = memberships.find((item) => item.workspaceId === workspaceId);
    if (!workspace) return;
    if (button.dataset.workspaceAction === 'transfer') {
      const targets = (workspace.eligibleOwners || []).filter((candidate) => candidate.id !== workspace.ownerUserId);
      if (!targets.length) return;
      transferDialog.dataset.workspaceId = String(workspaceId);
      $('#subscriber-transfer-title').textContent = `${t('subTransferTitle')}: ${workspace.workspaceName}`;
      $('#subscriber-transfer-options').innerHTML = targets.map((candidate, index) => `<label class="subscriber-owner-option"><input type="radio" name="ownerUserId" value="${candidate.id}" ${index === 0 ? 'checked' : ''} required /><span><strong>${esc(candidate.displayName)}</strong><span dir="ltr">@${esc(candidate.username)}</span></span></label>`).join('');
      openDialog(transferDialog);
      return;
    }
    const suspend = button.dataset.workspaceAction === 'suspend';
    workspaceStatusDialog.dataset.workspaceId = String(workspaceId);
    workspaceStatusDialog.dataset.nextStatus = suspend ? 'suspended' : 'active';
    $('#subscriber-workspace-status-title').textContent = `${t(suspend ? 'subWorkspaceStatusTitleSuspend' : 'subWorkspaceStatusTitleActivate')}: ${workspace.workspaceName}`;
    $('#subscriber-workspace-status-impact').textContent = t(suspend ? 'subWorkspaceSuspendImpact' : 'subWorkspaceResumeImpact');
    $('#subscriber-workspace-status-submit').textContent = t(suspend ? 'subWorkspaceSuspend' : 'subWorkspaceResume');
    $('#subscriber-workspace-status-submit').classList.toggle('btn-danger', suspend);
    $('#subscriber-workspace-status-submit').classList.toggle('btn-primary', !suspend);
    openDialog(workspaceStatusDialog);
  }));

  $('#subscriber-preview-button').addEventListener('click', () => {
    $('#subscriber-preview').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    $('#subscriber-preview').focus({ preventScroll: true });
  });
  $('#subscriber-edit-button').addEventListener('click', () => openDialog(editDialog));
  $('#subscriber-status-button').addEventListener('click', () => {
    const active = !row.active;
    $('#subscriber-status-title').textContent = t(active ? 'subStatusTitleActivate' : 'subStatusTitleSuspend');
    $('#subscriber-status-impact').textContent = t(active ? 'subActivateImpact' : 'subSuspendImpact');
    $('#subscriber-status-submit').textContent = t(active ? 'subStatusConfirmActivate' : 'subStatusConfirmSuspend');
    $('#subscriber-status-submit').classList.toggle('btn-danger', !active);
    $('#subscriber-status-submit').classList.toggle('btn-primary', active);
    statusDialog.dataset.nextActive = String(active);
    openDialog(statusDialog);
  });

  $('#subscriber-edit-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const body = Object.fromEntries(new FormData(form).entries());
      await api(`/billing/subscribers/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      toast(t('subEditSaved'));
      await renderSubscriberDetail(main, id);
    } catch (failure) {
      toast(failure.message, 'error');
      submit.disabled = false;
    }
  });

  $('#subscriber-status-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const body = {
        active: statusDialog.dataset.nextActive === 'true',
        reason: String(new FormData(form).get('reason') || '').trim(),
      };
      await api(`/billing/subscribers/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) });
      toast(t('subStatusChanged'));
      await renderSubscriberDetail(main, id);
    } catch (failure) {
      toast(failure.message, 'error');
      submit.disabled = false;
    }
  });

  $('#subscriber-transfer-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    const ownerUserId = Number(new FormData(form).get('ownerUserId'));
    submit.disabled = true;
    try {
      await api(`/billing/workspaces/${transferDialog.dataset.workspaceId}/owner`, {
        method: 'PATCH',
        body: JSON.stringify({ ownerUserId }),
      });
      transferDialog.close();
      toast(t('subTransferChanged'));
      if (ownerUserId !== id) {
        window.location.hash = `#/subscribers/${ownerUserId}`;
        return;
      }
      await renderSubscriberDetail(main, id);
    } catch (failure) {
      toast(failure.message, 'error');
      submit.disabled = false;
    }
  });

  $('#subscriber-workspace-status-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    try {
      const body = {
        status: workspaceStatusDialog.dataset.nextStatus,
        reason: String(new FormData(form).get('reason') || '').trim(),
      };
      await api(`/workspaces/${workspaceStatusDialog.dataset.workspaceId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      workspaceStatusDialog.close();
      toast(t('subWorkspaceStatusChanged'));
      await renderSubscriberDetail(main, id);
    } catch (failure) {
      toast(failure.message, 'error');
      submit.disabled = false;
    }
  });

  const targetRoot = $('[data-history="target"]');
  const activityRoot = $('[data-history="activity"]');
  async function loadTargetHistory(append = false) {
    if (targetLoading) return;
    targetLoading = true;
    paintHistory(targetRoot, targetHistory, targetBefore, true, false);
    try {
      const params = new URLSearchParams({ scope: 'global', targetType: 'user', targetId: String(id), limit: '12' });
      if (append && targetBefore) params.set('before', String(targetBefore));
      const result = await api(`/audit?${params}`);
      targetHistory.push(...(result.entries || []));
      targetBefore = result.nextBefore;
      paintHistory(targetRoot, targetHistory, targetBefore, false, false);
    } catch {
      paintHistory(targetRoot, targetHistory, targetBefore, false, true);
    } finally {
      targetLoading = false;
    }
  }
  async function loadActivityHistory(append = false) {
    if (activityLoading) return;
    activityLoading = true;
    paintHistory(activityRoot, activityHistory, activityBefore || readsBefore, true, false);
    try {
      const params = new URLSearchParams({ scope: 'global', limit: '12' });
      if (append && activityBefore) params.set('before', String(activityBefore));
      if (append && readsBefore) params.set('readsBefore', String(readsBefore));
      const result = await api(`/audit/users/${id}?${params}`);
      const activity = (result.entries || []).map((entry) => ({ ...entry, historyKind: 'activity' }));
      const reads = (result.reads || []).map((entry) => ({ ...entry, historyKind: 'read' }));
      const seen = new Set(activityHistory.map((entry) => `${entry.historyKind}:${entry.id}`));
      for (const entry of [...activity, ...reads]) {
        const key = `${entry.historyKind}:${entry.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        activityHistory.push(entry);
      }
      activityHistory.sort((a, b) => new Date(b.occurredAt || b.createdAt).getTime() - new Date(a.occurredAt || a.createdAt).getTime());
      activityBefore = result.nextBefore;
      readsBefore = result.nextReadBefore;
      paintHistory(activityRoot, activityHistory, activityBefore || readsBefore, false, false);
    } catch {
      paintHistory(activityRoot, activityHistory, activityBefore || readsBefore, false, true);
    } finally {
      activityLoading = false;
    }
  }
  targetRoot.addEventListener('click', (event) => {
    if (event.target.closest('[data-history-more]')) loadTargetHistory(true);
    if (event.target.closest('[data-history-retry]')) loadTargetHistory(targetHistory.length > 0);
  });
  activityRoot.addEventListener('click', (event) => {
    if (event.target.closest('[data-history-more]')) loadActivityHistory(true);
    if (event.target.closest('[data-history-retry]')) loadActivityHistory(activityHistory.length > 0);
  });
  Promise.allSettled([loadTargetHistory(), loadActivityHistory()]);
}

/* ---------------------------- billing ---------------------------- */

async function renderBillingPage(main) {
  main.innerHTML = `
    <div class="dash">
      <div class="dash-head">
        <div class="dash-head-copy">
          <h1 class="dash-title">${esc(t('billingTitle'))}</h1>
          <p class="dash-lede">${esc(t('billingSub'))}</p>
        </div>
        <div class="dash-actions"><button class="btn btn-sm" id="billing-refresh" type="button">${esc(t('refresh'))}</button></div>
      </div>
      <div id="billing-kpis"></div>
      <div id="billing-body"></div>
    </div>`;

  async function paint() {
    const [analytics, invoices, payments] = await Promise.all([
      api('/billing/analytics').catch(() => null),
      api('/billing/invoices').catch(() => []),
      api('/billing/payments').catch(() => []),
    ]);
    if (analytics) {
      $('#billing-kpis').innerHTML = kpiGrid([
        [t('kpiMrr'), `$${num(analytics.mrr)}`],
        [t('kpiArr'), `$${num(analytics.arr)}`],
        [t('kpiCanceled30'), num(analytics.canceled30)],
        [t('kpiOverLimit'), num(analytics.overLimit)],
      ]);
    }
    $('#billing-body').innerHTML = `
      <section class="dash-card">
        <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('invoicesTitle'))}</h2></div>
        <div class="dash-scroll">${invoices.length ? `<table class="dash-table">
          <thead><tr><th>#</th><th>${esc(t('invoiceAmount'))}</th><th>${esc(t('invoiceStatus'))}</th><th>${esc(t('invoiceDate'))}</th></tr></thead>
          <tbody>${invoices.map((row) => `<tr>
            <td>${row.id}</td><td>$${num(row.amount)}</td><td>${esc(row.status)}</td><td>${esc(fmtDate(row.createdAt))}</td>
          </tr>`).join('')}</tbody></table>` : `<p class="muted small">${esc(t('noInvoices'))}</p>`}</div>
      </section>
      <section class="dash-card">
        <div class="dash-card-head"><h2 class="dash-card-title">${esc(t('paymentsTitle'))}</h2></div>
        <div class="dash-scroll">${payments.length ? `<table class="dash-table">
          <thead><tr><th>#</th><th>${esc(t('invoiceAmount'))}</th><th>${esc(t('invoiceStatus'))}</th><th>${esc(t('invoiceDate'))}</th></tr></thead>
          <tbody>${payments.map((row) => `<tr>
            <td>${row.id}</td><td>$${num(row.amount)}</td><td>${esc(row.status)}</td><td>${esc(fmtDate(row.createdAt))}</td>
          </tr>`).join('')}</tbody></table>` : `<p class="muted small">${esc(t('noPayments'))}</p>`}</div>
      </section>
      <p class="muted small">${esc(t('billingProvider'))}: manual � ${esc(t('billingProviderNote'))}</p>`;
  }

  $('#billing-refresh').addEventListener('click', paint);
  await paint();
}

  /* ------------------------------- plans ------------------------------- */

  const PLAN_LIMIT_FIELDS = [
    ['maxWorkspaces', 'limitMaxWorkspaces'],
    ['maxAssets', 'limitMaxAssets'],
    ['maxFindings', 'limitMaxFindings'],
    ['maxMembers', 'limitMaxMembers'],
    ['maxScans', 'limitMaxScans'],
    ['maxSmtpServers', 'limitMaxSmtpServers'],
    ['maxEmailSends', 'limitMaxEmailSends'],
  ];

  function planLimitSummary(plan) {
    const limits = plan.limits || {};
    const keys = ['maxWorkspaces', 'maxAssets', 'maxMembers', 'maxScans'];
    const allUnlimited = PLAN_LIMIT_FIELDS.every(([key]) => limits[key] == null);
    if (allUnlimited) return t('planUnlimitedAll');
    const bits = [];
    if (limits.maxWorkspaces != null) bits.push(`${num(limits.maxWorkspaces)} ws`);
    if (limits.maxAssets != null) bits.push(`${num(limits.maxAssets)} assets`);
    if (limits.maxMembers != null) bits.push(`${num(limits.maxMembers)} members`);
    if (limits.maxScans != null) bits.push(`${num(limits.maxScans)} scans/30d`);
    return bits.join(' · ') || t('planUnlimitedAll');
  }

  function planPriceLabel(plan) {
    if (plan.custom) return t('planCustom') || t('kpiCustomPlans');
    return t('planMonthPrice', { n: num(plan.priceMonthly) });
  }

  function planStatusPill(active) {
    if (active) {
      return `<span class="plans-isc-status is-active"><span class="plans-isc-dot" aria-hidden="true"></span>${esc(t('planStatusActive'))}</span>`;
    }
    return `<span class="plans-isc-status is-disabled"><span class="plans-isc-dot" aria-hidden="true"></span>${esc(t('planStatusDisabled'))}</span>`;
  }

  function readPlanLimitsFrom(root) {
    const limits = {};
    root.querySelectorAll('[data-limit]').forEach((input) => {
      limits[input.dataset.limit] = input.value.trim() === '' ? null : Number(input.value);
    });
    return limits;
  }

  function planLimitInputs(plan) {
    return PLAN_LIMIT_FIELDS.map(([key, label]) => `
      <label class="plans-isc-form-field">
        <span>${esc(t(label))}</span>
        <input type="number" min="0" step="1" inputmode="numeric" data-limit="${key}" value="${plan && plan.limits && plan.limits[key] != null ? plan.limits[key] : ''}" placeholder="${esc(t('planUnlimited'))}" />
      </label>`).join('');
  }

  /** Stitch /plans (Redesigned): KPI strip + table + enable/disable. */
  async function renderPlansPage(main) {
    main.innerHTML = `
      <div class="plans-isc">
        <header class="plans-isc-head">
          <div>
            <div class="plans-isc-title-row">
              <h1 class="plans-isc-title">${esc(t('plansTitle'))}</h1>
              <span class="plans-isc-pill" id="plans-count-pill">—</span>
            </div>
            <p class="plans-isc-lede">${esc(t('plansSub'))}</p>
          </div>
          <div class="plans-isc-head-actions">
            <button class="btn plans-isc-refresh" id="plans-refresh" type="button">${esc(t('refresh'))}</button>
            <a class="btn btn-primary" href="#/plans/new">${esc(t('planNewTitle') || t('planCreate'))}</a>
          </div>
        </header>

        <section class="plans-isc-kpis" aria-label="${esc(t('plansTitle'))}">
          <article class="plans-isc-kpi">
            <div>
              <span class="plans-isc-kpi-label">${esc(t('planKpiTotal'))}</span>
              <b id="kpi-plans-total">—</b>
              <small>${esc(t('planKpiTotalSub'))}</small>
            </div>
            <span class="plans-isc-kpi-icon is-brand" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M4 19V5M4 19h16" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/><path d="M8 15v-3M12 15V8M16 15v-5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>
            </span>
          </article>
          <article class="plans-isc-kpi">
            <div>
              <span class="plans-isc-kpi-label">${esc(t('planKpiActive'))}</span>
              <b class="is-ok" id="kpi-plans-active">—</b>
              <small>${esc(t('planKpiActiveSub'))}</small>
            </div>
            <span class="plans-isc-kpi-icon is-ok" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.5 12.2 2.3 2.3 4.7-4.8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>
            </span>
          </article>
          <article class="plans-isc-kpi">
            <div>
              <span class="plans-isc-kpi-label">${esc(t('planKpiDisabled'))}</span>
              <b class="is-warn" id="kpi-plans-disabled">—</b>
              <small>${esc(t('planKpiDisabledSub'))}</small>
            </div>
            <span class="plans-isc-kpi-icon is-warn" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v6M14 9v6" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>
            </span>
          </article>
        </section>

        <section class="plans-isc-panel" id="plans-body">
          <div class="plans-isc-panel-head plans-isc-panel-head--row">
            <h2>${esc(t('planAllTitle'))}</h2>
            <span class="plans-isc-hint">${esc(t('planAllHint'))}</span>
          </div>
          <div class="dash-scroll">
            <table class="dash-table plans-isc-table">
              <thead><tr>
                <th>${esc(t('planColPlan'))}</th>
                <th>${esc(t('planColPrice'))}</th>
                <th>${esc(t('planColLimits'))}</th>
                <th>${esc(t('planColWorkspaces'))}</th>
                <th>${esc(t('planColStatus'))}</th>
                <th class="plans-isc-actions-col">${esc(t('planColActions'))}</th>
              </tr></thead>
              <tbody id="plans-table-body"></tbody>
            </table>
          </div>
        </section>
      </div>`;

    async function paint() {
      let plans;
      let subscriptions = [];
      try {
        [plans, subscriptions] = await Promise.all([
          api('/billing/plans'),
          api('/billing/subscriptions').catch(() => []),
        ]);
      } catch (failure) {
        $('#plans-table-body').innerHTML = `<tr><td colspan="6"><div class="plans-isc-empty">${esc(failure.message)}</div></td></tr>`;
        return;
      }

      const counts = new Map();
      for (const row of subscriptions) {
        counts.set(row.planCode, (counts.get(row.planCode) || 0) + 1);
      }
      const activeCount = plans.filter((plan) => plan.active !== false).length;
      const disabledCount = plans.length - activeCount;
      $('#plans-count-pill').textContent = t('planCountPill', { n: plans.length });
      $('#kpi-plans-total').textContent = String(plans.length);
      $('#kpi-plans-active').textContent = String(activeCount);
      $('#kpi-plans-disabled').textContent = String(disabledCount);

      $('#plans-table-body').innerHTML = plans.map((plan) => {
        const active = plan.active !== false;
        const ws = counts.get(plan.code) || 0;
        return `<tr data-plan="${esc(plan.code)}" data-plan-active="${active ? 'true' : 'false'}">
          <td>
            <div class="plans-isc-name">${esc(plan.name)}</div>
            <div class="plans-isc-code mono">${esc(plan.code)}</div>
          </td>
          <td>${esc(planPriceLabel(plan))}</td>
          <td class="plans-isc-limits-cell">${esc(planLimitSummary(plan))}</td>
          <td>${esc(t('planWsCount', { n: ws }))}</td>
          <td>${planStatusPill(active)}</td>
          <td class="plans-isc-actions-col">
            <div class="plans-isc-row-actions">
              <a class="plans-isc-link" href="#/plans/${encodeURIComponent(plan.code)}/edit">${esc(t('planEdit'))}</a>
              <button class="plans-isc-toggle ${active ? 'is-danger' : 'is-primary'}" type="button" data-toggle-plan="${esc(plan.code)}" data-active="${active ? '1' : '0'}">${esc(active ? t('planDisable') : t('planActivate'))}</button>
            </div>
          </td>
        </tr>`;
      }).join('');

      $('#plans-table-body').querySelectorAll('[data-toggle-plan]').forEach((button) => {
        button.addEventListener('click', async () => {
          const code = button.dataset.togglePlan;
          const next = button.dataset.active !== '1';
          button.disabled = true;
          try {
            await api(`/billing/plans/${encodeURIComponent(code)}`, {
              method: 'PATCH',
              body: JSON.stringify({ active: next }),
            });
            toast(next ? t('planStatusActive') : t('planStatusDisabled'));
            await paint();
          } catch (failure) {
            toast(failure.message);
            button.disabled = false;
          }
        });
      });
    }

    $('#plans-refresh').addEventListener('click', paint);
    await paint();
  }

  /** Stitch /plans/new (Redesigned). */
  async function renderPlanCreatePage(main) {
    setActiveNav(currentRoute(), { current: t('planNewTitle') || t('planCreateTitle') });
    main.innerHTML = `
      <div class="plans-isc plans-isc--form">
        <header class="plans-isc-form-head">
          <a class="plans-isc-back" href="#/plans">${esc(t('planBack'))}</a>
          <h1 class="plans-isc-title">${esc(t('planCreateTitle'))}</h1>
          <p class="plans-isc-lede">${esc(t('planCreateLede'))}</p>
        </header>
        <form id="plan-create-form" class="plans-isc-form" novalidate>
          <section class="plans-isc-panel">
            <div class="plans-isc-panel-head">
              <div>
                <h2>${esc(t('planDetailsTitle'))}</h2>
                <span class="plans-isc-hint">${esc(t('planDetailsSub'))}</span>
              </div>
            </div>
            <div class="plans-isc-form-grid">
              <label class="plans-isc-form-field">
                <span>${esc(t('planCode'))}</span>
                <input id="plan-code" class="mono" maxlength="31" placeholder="growth" autocomplete="off" required />
                <small>${esc(t('planCodeHint'))}</small>
              </label>
              <label class="plans-isc-form-field">
                <span>${esc(t('planName'))}</span>
                <input id="plan-name" maxlength="60" placeholder="Growth" autocomplete="off" required />
                <small>${esc(t('planNameHint'))}</small>
              </label>
              <label class="plans-isc-form-field">
                <span>${esc(t('planPriceUsd') || t('planPrice'))}</span>
                <span class="plans-isc-price-wrap"><span aria-hidden="true">$</span><input id="plan-price" type="number" min="0" step="1" value="0" /></span>
              </label>
              <div class="plans-isc-checks">
                <label class="plans-isc-check"><input id="plan-custom" type="checkbox" /><span>${esc(t('planCustomPrice'))}</span></label>
                <label class="plans-isc-check"><input id="plan-active" type="checkbox" checked /><span>${esc(t('planActiveOnCreate'))}</span></label>
              </div>
            </div>
          </section>
          <section class="plans-isc-panel">
            <div class="plans-isc-panel-head">
              <div>
                <h2>${esc(t('planLimitsTitle'))}</h2>
                <span class="plans-isc-hint">${esc(t('planLimitsSub'))}</span>
              </div>
            </div>
            <div class="plans-isc-form-grid plans-isc-form-grid--limits">${planLimitInputs(null)}</div>
          </section>
          <p class="form-error plans-isc-form-error" id="plan-form-error" hidden></p>
          <div class="plans-isc-form-actions">
            <a class="btn" href="#/plans">${esc(t('planCancel'))}</a>
            <button class="btn btn-primary" type="submit" id="plan-create-submit">${esc(t('planCreate'))}</button>
          </div>
        </form>
      </div>`;

    const custom = $('#plan-custom');
    const price = $('#plan-price');
    custom.addEventListener('change', () => {
      price.disabled = custom.checked;
      if (custom.checked) price.value = '0';
    });

    $('#plan-create-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const error = $('#plan-form-error');
      const button = $('#plan-create-submit');
      if (error) { error.hidden = true; error.textContent = ''; }
      button.disabled = true;
      try {
        const code = $('#plan-code').value.trim();
        await api('/billing/plans', {
          method: 'POST',
          body: JSON.stringify({
            code,
            name: $('#plan-name').value.trim(),
            priceMonthly: custom.checked ? 0 : Number(price.value || 0),
            custom: custom.checked,
            active: $('#plan-active').checked,
            limits: readPlanLimitsFrom($('#plan-create-form')),
          }),
        });
        toast(t('planCreated'));
        window.location.hash = `#/plans/${encodeURIComponent(code)}/edit`;
      } catch (failure) {
        if (error) {
          error.hidden = false;
          error.textContent = failure.message || t('planCreateErr');
        } else {
          toast(failure.message);
        }
        button.disabled = false;
      }
    });
  }

  /** Stitch /plans/edit (Redesigned). */
  async function renderPlanEditPage(main, code) {
    main.innerHTML = `<div class="plans-isc plans-isc--form"><div class="plans-isc-empty">…</div></div>`;
    let plan;
    try {
      const plans = await api('/billing/plans');
      plan = plans.find((row) => row.code === code);
      if (!plan) throw new Error(t('planCreateErr') || 'Plan not found');
    } catch (failure) {
      setActiveNav(currentRoute(), { current: code });
      main.innerHTML = `<div class="plans-isc"><div class="plans-isc-panel"><div class="plans-isc-empty">${esc(failure.message)}</div><p><a href="#/plans">${esc(t('planBack'))}</a></p></div></div>`;
      return;
    }
    setActiveNav(currentRoute(), { current: plan.name || code });

    const active = plan.active !== false;
    main.innerHTML = `
      <div class="plans-isc plans-isc--form">
        <header class="plans-isc-form-head plans-isc-form-head--split">
          <div>
            <a class="plans-isc-back" href="#/plans">${esc(t('planBack'))}</a>
            <div class="plans-isc-title-row">
              <h1 class="plans-isc-title">${esc(t('planEditTitle', { name: plan.name }))}</h1>
              <span id="plan-edit-status">${planStatusPill(active)}</span>
            </div>
            <p class="plans-isc-lede">${esc(t('planEditLede'))}</p>
          </div>
          <button class="btn plans-isc-toggle ${active ? 'is-danger' : 'is-primary'}" type="button" id="plan-toggle-active" data-active="${active ? '1' : '0'}">${esc(active ? t('planDisable') : t('planActivate'))}</button>
        </header>
        <form id="plan-edit-form" class="plans-isc-form" novalidate>
          <section class="plans-isc-panel">
            <div class="plans-isc-panel-head">
              <div>
                <h2>${esc(t('planDetailsTitle'))}</h2>
                <span class="plans-isc-hint">${esc(t('planDetailsSub'))}</span>
              </div>
            </div>
            <div class="plans-isc-form-grid">
              <label class="plans-isc-form-field">
                <span>${esc(t('planCode'))}</span>
                <input class="mono" value="${esc(plan.code)}" disabled />
                <small>${esc(t('planCodeLocked'))}</small>
              </label>
              <label class="plans-isc-form-field">
                <span>${esc(t('planName'))}</span>
                <input id="plan-name" maxlength="60" value="${esc(plan.name)}" required />
                <small>${esc(t('planNameHint'))}</small>
              </label>
              <label class="plans-isc-form-field">
                <span>${esc(t('planPriceUsd') || t('planPrice'))}</span>
                <span class="plans-isc-price-wrap"><span aria-hidden="true">$</span><input id="plan-price" type="number" min="0" step="1" value="${plan.custom ? 0 : num(plan.priceMonthly)}" ${plan.custom ? 'disabled' : ''} /></span>
              </label>
              <div class="plans-isc-checks">
                <label class="plans-isc-check"><input id="plan-custom" type="checkbox" ${plan.custom ? 'checked' : ''} /><span>${esc(t('planCustomPrice'))}</span></label>
              </div>
            </div>
          </section>
          <section class="plans-isc-panel">
            <div class="plans-isc-panel-head">
              <div>
                <h2>${esc(t('planLimitsTitle'))}</h2>
                <span class="plans-isc-hint">${esc(t('planLimitsSub'))}</span>
              </div>
            </div>
            <div class="plans-isc-form-grid plans-isc-form-grid--limits">${planLimitInputs(plan)}</div>
          </section>
          <p class="form-error plans-isc-form-error" id="plan-form-error" hidden></p>
          <div class="plans-isc-form-actions">
            <a class="btn" href="#/plans">${esc(t('planCancel'))}</a>
            <button class="btn btn-primary" type="submit" id="plan-edit-submit">${esc(t('planSaveChanges') || t('planSave'))}</button>
          </div>
        </form>
      </div>`;

    const custom = $('#plan-custom');
    const price = $('#plan-price');
    custom.addEventListener('change', () => {
      price.disabled = custom.checked;
      if (custom.checked) price.value = '0';
    });

    $('#plan-toggle-active').addEventListener('click', async () => {
      const button = $('#plan-toggle-active');
      const next = button.dataset.active !== '1';
      button.disabled = true;
      try {
        const updated = await api(`/billing/plans/${encodeURIComponent(code)}`, {
          method: 'PATCH',
          body: JSON.stringify({ active: next }),
        });
        toast(next ? t('planStatusActive') : t('planStatusDisabled'));
        await renderPlanEditPage(main, updated.code || code);
      } catch (failure) {
        toast(failure.message);
        button.disabled = false;
      }
    });

    $('#plan-edit-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const error = $('#plan-form-error');
      const button = $('#plan-edit-submit');
      if (error) { error.hidden = true; error.textContent = ''; }
      button.disabled = true;
      try {
        await api(`/billing/plans/${encodeURIComponent(code)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: $('#plan-name').value.trim(),
            priceMonthly: custom.checked ? 0 : Number(price.value || 0),
            custom: custom.checked,
            limits: readPlanLimitsFrom($('#plan-edit-form')),
          }),
        });
        toast(t('planUpdated') || t('planSaved'));
        await renderPlanEditPage(main, code);
      } catch (failure) {
        if (error) {
          error.hidden = false;
          error.textContent = failure.message;
        } else {
          toast(failure.message);
        }
        button.disabled = false;
      }
    });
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
    const username = state.user?.username || '';
    main.innerHTML = `
      <div class="dash ov-isc">
        <p class="ov-crumb">${esc(t('navOverview'))}</p>
        <header class="dash-head ov-head">
          <div class="dash-head-copy">
            <h1 class="dash-title">${esc(t('welcome', { username }))}</h1>
            <p class="dash-lede">${esc(t('ovLedeSubscribers'))}</p>
          </div>
          <div class="ov-seg" role="group" aria-label="${esc(t('navOverview'))}">
            <a class="ov-seg-btn" href="#/workspaces">${esc(t('navWorkspaces'))}</a>
            <a class="ov-seg-btn is-active" href="#/subscribers">${esc(t('navSubscribers'))}</a>
          </div>
        </header>

        <div id="ov-kpis"></div>

        <div class="dash-grid ov-mid">
          <section class="dash-card">
            <header class="dash-card-head">
              <div>
                <h2 class="dash-card-title">${esc(t('ovStatus'))}</h2>
                <p class="dash-card-sub">${esc(t('ovStatusSub') || 'Share of subscribers by subscription state.')}</p>
              </div>
            </header>
            <div class="dash-card-body" id="ov-status"></div>
          </section>
          <section class="dash-card">
            <header class="dash-card-head ov-card-head">
              <div>
                <h2 class="dash-card-title">${esc(t('ovSubscribers'))}</h2>
                <p class="dash-card-sub">${esc(t('ovSubscribersSub'))}</p>
              </div>
              <a class="ov-view-all" href="#/subscribers">${esc(t('ovViewAll') || 'View all')}</a>
            </header>
            <div class="dash-card-body dash-card-body--flush" id="ov-subscribers"></div>
          </section>
        </div>

        <section class="dash-card">
          <header class="dash-card-head">
            <h2 class="dash-card-title">${esc(t('ovWorkspaces'))}</h2>
          </header>
          <div class="dash-card-body" id="ov-workspaces"></div>
        </section>
      </div>`;

    let analytics = null;
    let subscribers = [];
    let workspaces = [];
    try {
      const result = await Promise.all([
        api('/billing/analytics'),
        api('/billing/subscribers'),
        api('/billing/workspaces'),
      ]);
      analytics = result[0];
      subscribers = Array.isArray(result[1]) ? result[1] : [];
      workspaces = Array.isArray(result[2]) ? result[2] : [];
    } catch (failure) {
      $('#ov-kpis').innerHTML = `<p class="muted small">${esc(failure.message)}</p>`;
      return;
    }

    /* Stitch overview icons: group / workspaces / payments / hourglass / warning / error */
    const ic = {
      users: '<svg viewBox="0 0 24 24" fill="none"><path d="M16 11a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 16 11Zm-8 0a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 8 11Zm0 2c-2.8 0-5.2 1.4-5.2 3.6V19h10.4v-2.4C13.2 14.4 10.8 13 8 13Zm8 0c-.4 0-.8 0-1.2.1 1.4.8 2.4 2 2.4 3.5V19H21v-2.4c0-2.2-2.4-3.6-5-3.6Z" fill="currentColor"/></svg>',
      folder: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 7.5 9.5 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9.5a2 2 0 0 0-2-2H12Zm0 1.5h8v9.5H4V7h4.8L12 9Z" fill="currentColor"/></svg>',
      cash: '<svg viewBox="0 0 24 24" fill="none"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V6h16v12ZM8 12a4 4 0 1 1 4 4 4 4 0 0 1-4-4Zm1.5 0A2.5 2.5 0 1 0 12 9.5 2.5 2.5 0 0 0 9.5 12Z" fill="currentColor"/></svg>',
      hour: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 2v2h1v2.2l4.2 4.7L7 15.6V18H6v2h12v-2h-1v-2.4l-4.2-4.7L17 6.2V4h1V2H6Zm3.1 4h5.8L12 9.9 9.1 6ZM12 13.1l2.9 3.3H9.1L12 13.1Z" fill="currentColor"/></svg>',
      warn: '<svg viewBox="0 0 24 24" fill="none"><path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z" fill="currentColor"/></svg>',
      alert: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z" fill="currentColor"/></svg>',
    };

    $('#ov-kpis').innerHTML = kpiGrid([
      [t('kpiSubscribers'), num(analytics.subscribers), 'brand', ic.users],
      [t('kpiWorkspaces'), num(analytics.workspaces), 'brand', ic.folder],
      [t('kpiMrr'), `$${num(analytics.mrr)}`, 'ok', ic.cash],
      [t('kpiTrialing'), num(analytics.trialing), 'brand', ic.hour],
      [t('kpiPastDue'), num(analytics.pastDue), 'warn', ic.warn],
      [t('kpiOverLimit'), num(analytics.overLimit), 'danger', ic.alert],
    ]);

    const total = Math.max(1, analytics.active + analytics.trialing + analytics.pastDue + analytics.canceled30);
    const step = (value) => Math.round((value / total) * 100 / 5) * 5;
    const status = [
      ['ok', 'statusActive', analytics.active],
      ['brand', 'statusTrialing', analytics.trialing],
      ['warn', 'statusPastDue', analytics.pastDue],
      ['muted', 'statusCanceled', analytics.canceled30],
    ];
    const covered = analytics.active + analytics.trialing + analytics.pastDue;
    const pct = Math.round((covered / Math.max(1, analytics.subscribers || covered)) * 1000) / 10;

    $('#ov-status').innerHTML = `
      <div class="split-bar" role="img" aria-label="${esc(t('ovStatus'))}">
        ${status.map(([tone, key, value]) => `<span class="seg is-${tone} w-${step(value)}"></span>`).join('')}
      </div>
      <div class="row row--tight">
        ${status.map(([tone, key, value]) => `<span class="pill ${tone === 'ok' ? 'ok' : tone === 'warn' ? 'warn' : tone === 'muted' ? 'muted' : ''}">${esc(t(key))} ${num(value)}</span>`).join('')}
      </div>
      <div class="ov-status-foot">
        <span class="muted small">${esc(t('ovStatusTotal', { n: num(covered) }))}</span>
        <b class="ov-pct">${esc(String(pct))}%</b>
      </div>`;

    const recent = subscribers.slice(0, 6);
    $('#ov-subscribers').innerHTML = recent.length ? `<div class="dash-scroll"><table class="dash-table">
      <thead><tr>
        <th>${esc(t('signupUser'))}</th>
        <th>${esc(t('signupPlan'))}</th>
        <th>${esc(t('subStatus'))}</th>
        <th>${esc(t('wsMonthly'))}</th>
      </tr></thead>
      <tbody>${recent.map((row) => `<tr>
        <td><b>${esc(row.displayName || row.username)}</b><br /><span class="muted small">@${esc(row.username)} · ${num(row.workspaces)} ${esc(t('kpiWorkspaces'))}</span></td>
        <td>${esc(row.planName || '—')}</td>
        <td>${row.status ? subscriptionPill(row.status) : '<span class="muted">—</span>'}</td>
        <td>$${num(row.monthly)}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : `<p class="muted small">${esc(t('ovEmpty') || 'No subscribers yet.')}</p>`;

    const top = workspaces
      .slice()
      .sort((a, b) => b.overLimit - a.overLimit || b.assets - a.assets)
      .slice(0, 6);
    $('#ov-workspaces').innerHTML = top.length ? `<div class="dash-scroll"><table class="dash-table">
      <thead><tr>
        <th>${esc(t('signupWorkspace'))}</th>
        <th>${esc(t('wsOwner'))}</th>
        <th>${esc(t('signupPlan'))}</th>
        <th>${esc(t('subStatus'))}</th>
        <th>${esc(t('wsAssets'))}</th>
        <th></th>
      </tr></thead>
      <tbody>${top.map((row) => `<tr>
        <td><b>${esc(row.name)}</b>${row.overLimit ? ` <span class="pill warn">${esc(t('planOverLimit', { n: row.overLimit }))}</span>` : ''}</td>
        <td>${row.owner ? esc(row.owner.displayName || row.owner.username || '—') : '<span class="muted">—</span>'}</td>
        <td>${esc(row.planName)}</td>
        <td>${subscriptionPill(row.subscriptionStatus)}</td>
        <td>${num(row.assets)}</td>
        <td><a class="btn btn-sm" href="#/workspaces/${row.id}">${esc(t('wsManage'))}</a></td>
      </tr>`).join('')}</tbody>
    </table></div>` : `<p class="muted small">${esc(t('ovEmpty') || 'No workspaces yet.')}</p>`;
  }

  async function loadOverviewAccounts() {
    const mount = $('#ov-accounts');
    if (!mount) return;
    try {
      const accounts = await api('/console/accounts');
      mount.textContent = num(Array.isArray(accounts) ? accounts.length : 0);
    } catch {
      mount.textContent = '�';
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
  const assetPage = { q: '', filter: 'all', mode: 'register', sort: 'critical', page: 1 };
  let memberQuery = '';
  const grantPage = { q: '', filter: 'all' };

  function renderDepartmentsPage(main) {
    const t0 = totals();
    const count = state.departments.length;
    const suspended = state.departments.filter((row) => row.status === 'suspended').length;
    const affected = state.departments.filter((row) => Number(row.criticalOpen ?? 0) > 0).length;
    const ic = {
      check: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 9.2 16.7 19 6.8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>',
      assets: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M14 10h4a2 2 0 0 1 2 2v8M4 20h16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/></svg>',
      warn: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>',
    };

    main.innerHTML = `
      <div class="dept-isc">
        <header class="dept-isc-head">
          <div>
            <h1 class="dash-title">${esc(t('deptHeroTitle'))}</h1>
            <p class="dash-lede">${esc(t('deptLede', { total: num(count), affected: num(affected) }))}</p>
          </div>
          <a class="btn btn-primary dept-isc-new" href="#/departments/new">${ic.plus}<span>${esc(t('newDepartment'))}</span></a>
        </header>

        <section class="dept-isc-kpis" aria-label="${esc(t('titleDepartments'))}">
          <article class="dept-isc-kpi">
            <div>
              <span class="dept-isc-kpi-label">${esc(t('statusActive'))}</span>
              <b dir="ltr">${num(t0.active)}</b>
              <small>${esc(t('ovSuspendedCount', { n: num(suspended) }))}</small>
            </div>
            <span class="dept-isc-kpi-icon is-ok" aria-hidden="true">${ic.check}</span>
          </article>
          <article class="dept-isc-kpi">
            <div>
              <span class="dept-isc-kpi-label">${esc(t('statAssets'))}</span>
              <b dir="ltr">${num(t0.assets)}</b>
              <small>${esc(t('ovAssetsNote'))}</small>
            </div>
            <span class="dept-isc-kpi-icon is-brand" aria-hidden="true">${ic.assets}</span>
          </article>
          <article class="dept-isc-kpi">
            <div>
              <span class="dept-isc-kpi-label">${esc(t('colCritical'))}</span>
              <b class="is-crit" dir="ltr">${num(t0.critical)}</b>
              <small>${esc(t('ovAffected', { n: num(affected) }))}</small>
            </div>
            <span class="dept-isc-kpi-icon is-danger" aria-hidden="true">${ic.warn}</span>
          </article>
        </section>

        <section class="dash-card dept-isc-panel" aria-labelledby="registry-title">
          <header class="dept-isc-panel-head">
            <div class="dept-isc-panel-title">
              <h2 id="registry-title">${esc(t('deptListTitle'))}</h2>
              <span class="dept-isc-count" id="registry-count"></span>
            </div>
            <div class="dept-isc-toolbar">
              <label class="reg-search dept-isc-search">
                <span class="visually-hidden">${esc(t('deptSearch'))}</span>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
                <input id="dept-search" type="search" value="${esc(deptState.q)}" placeholder="${esc(t('deptSearch'))}" autocomplete="off" />
              </label>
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
          </header>
          <div class="dash-scroll" id="registry-list"></div>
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
    mount.innerHTML = `<table class="dash-table dept-isc-table">
      <thead><tr>
        <th>${esc(t('deptHeroTitle'))}</th>
        <th class="num">${esc(t('deptAssets'))}</th>
        <th class="num">${esc(t('colCritical'))}</th>
        <th class="num">${esc(t('colOpen'))}</th>
        <th class="num">${esc(t('statusTitle') || 'Status')}</th>
      </tr></thead>
      <tbody>${rows.map((row) => {
        const crit = Number(row.criticalOpen ?? 0);
        const href = `#/departments/${row.id}`;
        return `<tr class="dept-isc-row" data-href="${esc(href)}" tabindex="0">
          <td>
            <div class="dept-isc-name">
              <span class="dept-isc-mark${row.status === 'active' ? '' : ' is-warn'}" aria-hidden="true">${logoMarkup(row, 36)}</span>
              <span class="dept-isc-copy">
                <a href="${esc(href)}"><b>${esc(row.name)}</b></a>
                <small class="mono" dir="ltr">${esc(row.schemaName || '—')}</small>
              </span>
            </div>
          </td>
          <td class="num mono">${num(row.assetCount ?? 0)}</td>
          <td class="num">${crit > 0 ? `<span class="crit-badge">${num(crit)}</span>` : `<span class="mono muted">${num(0)}</span>`}</td>
          <td class="num mono muted">${num(row.openFindings ?? 0)}</td>
          <td class="num">
            <span class="dept-isc-state">
              ${row.isDefault ? `<span class="dept-tag">${esc(t('deptDefault'))}</span>` : ''}
              ${statusPill(row)}
            </span>
          </td>
        </tr>`;
      }).join('')}</tbody>
    </table>`;

    mount.querySelectorAll('.dept-isc-row').forEach((row) => {
      const go = () => { window.location.hash = row.dataset.href; };
      row.addEventListener('click', (event) => {
        if (event.target.closest('a')) return;
        go();
      });
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          go();
        }
      });
    });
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
      setActiveNav(currentRoute(), { department: t('deptNotFound') });
      main.innerHTML = `<div class="card empty"><p>${esc(t('deptNotFound'))}</p><a class="btn btn-sm" href="#/departments">${esc(t('backToDepartments'))}</a></div>`;
      return;
    }
    const active = DEPT_SECTIONS.includes(section) ? section : 'overview';
    setActiveNav(currentRoute(), { department: row.name });
    const billing = await api(`/billing/workspaces/${row.id}`).catch(() => null);
    const planName = billing?.planName || '';
    const statusClass = row.status === 'active' ? 'is-ok' : row.status === 'archived' ? 'is-muted' : 'is-warn';
    const statusLabel = row.status === 'active' ? t('statusActive') : row.status === 'archived' ? t('statusArchived') : t('statusSuspended');
    const suspendLabel = row.status === 'active' ? t('deptSuspend') : t('deptActivate');
    const suspendAction = row.status === 'active' ? 'suspend' : 'activate';
    const chevron = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const backIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';

    main.innerHTML = `
      <div class="dd-isc">
        <nav class="dd-isc-crumb" aria-label="${esc(t('titleDepartments'))}">
          <span>${esc(t('brandTag'))}</span>
          ${chevron}
          <a href="#/workspaces">${esc(t('navWorkspaces'))}</a>
          ${chevron}
          <span>${esc(t('ddDeptLabel', { id: row.id }))}</span>
        </nav>

        <a class="dd-isc-back" href="#/workspaces">${backIcon}<span>${esc(t('wsBack'))}</span></a>

        <header class="dd-isc-hero">
          <div class="dd-isc-hero-main">
            <span class="dd-isc-logo" aria-hidden="true">${logoMarkup(row, 56)}</span>
            <div class="dd-isc-hero-copy">
              <div class="dd-isc-title-row">
                <h1 class="dd-isc-title">${esc(row.name)}</h1>
                <span class="dd-isc-pill ${statusClass}" id="dept-status-badge"><i aria-hidden="true"></i>${esc(statusLabel)}</span>
                ${planName ? `<span class="dd-isc-pill is-plan">${esc(planName)}</span>` : ''}
                ${row.isDefault ? `<span class="dd-isc-pill is-muted">${esc(t('deptDefault'))}</span>` : ''}
              </div>
              <p class="dd-isc-sub">
                <span class="mono" dir="ltr">${esc(row.schemaName || t('noSchema'))}</span>
                <span aria-hidden="true">·</span>
                <span>${esc(t('ddDeptLabel', { id: row.id }))}</span>
                <span aria-hidden="true">·</span>
                <span>${esc(t('rvCreated'))} ${fmtDate(row.createdAt)}</span>
                <span aria-hidden="true">·</span>
                <span>${esc(t('deptLastActivity'))} ${fmtDate(row.lastActivityAt)}</span>
              </p>
            </div>
          </div>
          <div class="dd-isc-actions">
            <button class="btn btn-sm${row.status === 'active' ? ' btn-danger' : ''}" data-detail-action="${suspendAction}" type="button" ${row.isDefault && row.status === 'active' ? 'disabled' : ''}>${esc(suspendLabel)}</button>
            <button class="btn btn-sm" id="dept-refresh" type="button">${esc(t('refresh'))}</button>
            <a class="btn btn-sm btn-primary" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
          </div>
        </header>

        <nav class="dd-isc-nav" aria-label="${esc(t('deptSections'))}">
          ${DEPT_SECTIONS.map((key) => `<a class="dd-isc-tab" href="#/departments/${row.id}${key === 'overview' ? '' : `/${key}`}" ${key === active ? 'aria-current="page"' : ''}>
            ${SECTION_ICONS[key]}<span>${esc(t(SECTION_LABELS[key]))}</span>
          </a>`).join('')}
        </nav>

        <div class="dd-isc-body" id="dept-content"></div>
      </div>`;

    $('#dept-refresh')?.addEventListener('click', () => void reloadDepartments());
    main.querySelectorAll('[data-detail-action]').forEach((button) => {
      button.addEventListener('click', () => departmentAction(button.dataset.detailAction, row.id, button));
    });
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
      if (subSection === 'webhook' && subId) {
        return renderWebhookForm(content, row, subId === 'new' ? null : Number(subId));
      }
      return renderDeptExtensions(content, row);
    }
    if (active === 'settings') return renderDeptSettings(content, row);
    if (active === 'activity') {
      if (subSection === 'incident' || /^\d+$/.test(subSection)) {
        return renderDeptActivityIncident(content, row, subSection);
      }
      return renderDeptActivity(content, row);
    }
    if (active === 'reports') return renderDeptReports(content, row);
    return renderDeptOverview(content, row, billing);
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

  async function renderDeptOverview(content, row, billingHint = null) {
    const billing = billingHint || await api(`/billing/workspaces/${row.id}`).catch(() => null);
    const plans = await api('/billing/plans').catch(() => []);
    const usage = billing?.usage || {};
    const limits = billing?.limits || {};
    const members = Array.isArray(billing?.membersList) ? billing.membersList : [];

    const assets = Number(usage.assets ?? row.assetCount ?? 0);
    const open = Math.max(Number(row.openFindings ?? usage.findings ?? 0), 0);
    const total = Math.max(Number(row.findings ?? open), open);
    const critical = Math.max(Number(row.criticalOpen ?? 0), 0);
    const closed = Math.max(total - open, 0);
    const otherOpen = Math.max(open - critical, 0);
    const memberCount = Number(usage.members ?? row.userCount ?? members.length);
    const scans = Number(usage.scans ?? 0);

    const roleCounts = new Map();
    for (const member of members) {
      const role = String(member.role || 'member').toLowerCase();
      roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
    }
    const roleNote = [...roleCounts.entries()]
      .map(([role, count]) => `${num(count)} ${role}`)
      .join(' · ') || t('wsNoMembers');

    const quotaNote = (limit) => (limit == null ? t('ddQuotaUnlimited') : t('ddQuotaOf', { n: num(limit) }));
    const quotaValue = (used, limit) => `${num(used)} / ${limit == null ? t('planUnlimited') : num(limit)}`;

    const riskRows = [
      { key: 'critical', label: t('statCritical'), count: critical, tone: 'is-crit' },
      { key: 'other', label: t('ovOtherOpen'), count: otherOpen, tone: 'is-open' },
      { key: 'closed', label: t('deptClosed'), count: closed, tone: 'is-closed' },
    ].filter((item) => item.count > 0 || item.key === 'critical');
    const riskBase = open || total || 1;

    content.innerHTML = `
      <section class="dd-isc-kpis" aria-label="${esc(t('deptOverviewTitle'))}">
        <article class="dd-isc-kpi">
          <span class="dd-isc-kpi-label">${esc(t('kpiAssets'))}</span>
          <b class="dd-isc-kpi-value" dir="ltr">${num(assets)}</b>
          <small>${esc(quotaNote(limits.maxAssets ?? null))}</small>
        </article>
        <article class="dd-isc-kpi">
          <span class="dd-isc-kpi-label">${esc(t('ddOpenFindings'))}</span>
          <b class="dd-isc-kpi-value is-crit" dir="ltr">${num(open)}</b>
          <small>${esc(t('ddFindingsHint', { critical: num(critical), closed: num(closed) }))}</small>
        </article>
        <article class="dd-isc-kpi">
          <span class="dd-isc-kpi-label">${esc(t('kpiMembers'))}</span>
          <b class="dd-isc-kpi-value" dir="ltr">${num(memberCount)}</b>
          <small>${esc(roleNote)}</small>
        </article>
        <article class="dd-isc-kpi">
          <span class="dd-isc-kpi-label">${esc(t('kpiScans'))}</span>
          <b class="dd-isc-kpi-value" dir="ltr">${num(scans)}</b>
          <small>${esc(quotaNote(limits.maxScans ?? null))}</small>
        </article>
      </section>

      <div class="dd-isc-grid">
        <div class="dd-isc-col dd-isc-col-main">
          <section class="dd-isc-panel" aria-labelledby="dd-findings-title">
            <div class="dd-isc-panel-head">
              <div>
                <h2 class="dd-isc-panel-title" id="dd-findings-title">${esc(t('ddFindingsTitle'))}</h2>
                <p class="dd-isc-panel-sub">${esc(t('ddFindingsSub', { open: num(open), assets: num(assets) }))}</p>
              </div>
              <a class="dd-isc-link" href="#/departments/${row.id}/assets">${esc(t('ddViewAssets'))}</a>
            </div>
            <div class="dd-isc-panel-body dd-isc-risk">
              ${riskRows.map((item) => {
                const pct = Math.round((item.count / riskBase) * 100);
                const step = item.count ? Math.max(5, Math.round(pct / 5) * 5) : 0;
                return `<div class="dd-isc-risk-row">
                  <div class="dd-isc-risk-meta">
                    <span class="dd-isc-risk-label ${item.tone}">${esc(item.label)}</span>
                    <span class="dd-isc-risk-count" dir="ltr">${num(item.count)} <span class="muted">(${num(pct)}%)</span></span>
                  </div>
                  <div class="dd-isc-risk-track" aria-hidden="true"><span class="dd-isc-risk-fill ${item.tone} w-${step}"></span></div>
                </div>`;
              }).join('')}
            </div>
          </section>

          <section class="dd-isc-panel" aria-labelledby="dd-members-title">
            <div class="dd-isc-panel-head">
              <div class="dd-isc-panel-title-row">
                <h2 class="dd-isc-panel-title" id="dd-members-title">${esc(t('deptMembers'))}</h2>
                <span class="dd-isc-count">${num(memberCount)}</span>
              </div>
              <a class="dd-isc-link" href="#/departments/${row.id}/members">${esc(t('ddManageMembers'))}</a>
            </div>
            ${members.length ? `<div class="dd-isc-table-wrap"><table class="dd-isc-table">
              <thead><tr>
                <th>${esc(t('signupUser'))}</th>
                <th>${esc(t('wsRole'))}</th>
                <th class="num">${esc(t('statusTitle'))}</th>
              </tr></thead>
              <tbody>${members.map((member) => {
                const active = member.active !== false;
                return `<tr>
                  <td>
                    <b>${esc(member.displayName || member.username || '—')}</b>
                    <small class="muted" dir="ltr">@${esc(member.username || '')}</small>
                  </td>
                  <td>${esc(member.role || '—')}</td>
                  <td class="num"><span class="dd-isc-pill ${active ? 'is-ok' : 'is-warn'}"><i aria-hidden="true"></i>${esc(active ? t('statusActive') : t('statusSuspended'))}</span></td>
                </tr>`;
              }).join('')}</tbody>
            </table></div>` : `<p class="dd-isc-empty">${esc(t('deptNoMembers'))}</p>`}
          </section>
        </div>

        <div class="dd-isc-col dd-isc-col-side">
          <section class="dd-isc-panel" aria-labelledby="dd-plan-title">
            <div class="dd-isc-panel-head">
              <h2 class="dd-isc-panel-title" id="dd-plan-title">${esc(t('wsPlanBilling'))}</h2>
              <span class="dd-isc-plan-badge">${esc(billing?.planName || t('planCurrent'))}${billing ? ` · $${num(billing.monthly ?? 0)}/mo` : ''}</span>
            </div>
            <div class="dd-isc-panel-body dd-isc-plan">
              <div class="dd-isc-fact"><span>${esc(t('subPeriodEnd'))}</span><b dir="ltr">${billing?.periodEnd ? fmtDate(billing.periodEnd) : '—'}</b></div>
              <div class="dd-isc-fact"><span>${esc(t('subTrialEnds'))}</span><b dir="ltr">${billing?.trialEndsAt ? fmtDate(billing.trialEndsAt) : '—'}</b></div>
              <div class="dd-isc-plan-chooser">
                <span class="dd-isc-chooser-label" id="dd-plan-label">${esc(t('ddChangePlan'))}</span>
                <div class="dd-isc-chips" role="radiogroup" aria-labelledby="dd-plan-label">
                  ${(Array.isArray(plans) ? plans : []).map((plan) => `
                    <label class="chip">
                      <input type="radio" name="dd-plan" value="${esc(plan.code)}" ${plan.code === billing?.planCode ? 'checked' : ''} />
                      <span>${esc(plan.name)} ($${num(plan.priceMonthly ?? 0)}/mo)</span>
                    </label>`).join('') || `<p class="dd-isc-empty">${esc(t('wsNoSubscription'))}</p>`}
                </div>
                <button class="btn btn-sm btn-primary" id="dd-apply-plan" type="button" ${billing ? '' : 'disabled'}>${esc(t('apply'))}</button>
              </div>
            </div>
          </section>

          <section class="dd-isc-panel" aria-labelledby="dd-usage-title">
            <div class="dd-isc-panel-head">
              <h2 class="dd-isc-panel-title" id="dd-usage-title">${esc(t('ddUsageQuotas'))}</h2>
            </div>
            <dl class="dd-isc-quotas">
              ${USAGE_METRICS.map(([metric, labelKey, limitKey]) => `
                <div>
                  <dt>${esc(t(labelKey))}</dt>
                  <dd dir="ltr">${esc(quotaValue(Number(usage[metric] ?? 0), limits[limitKey] ?? null))}</dd>
                </div>`).join('')}
            </dl>
          </section>
        </div>
      </div>`;

    $('#dd-apply-plan')?.addEventListener('click', async () => {
      const selected = content.querySelector('input[name="dd-plan"]:checked');
      if (!selected || !billing) return;
      if (selected.value === billing.planCode) {
        toast(t('planAssigned'));
        return;
      }
      const button = $('#dd-apply-plan');
      button.disabled = true;
      try {
        await api('/billing/subscriptions', {
          method: 'POST',
          body: JSON.stringify({ workspaceId: row.id, planCode: selected.value }),
        });
        toast(t('planAssigned'));
        await renderRoute();
      } catch (failure) {
        toast(failure.message, 'error');
        button.disabled = false;
      }
    });
  }

  async function renderDeptAssets(content, row) {
    content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('ovLoading'))}</p></div></section>`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/structure`);
    } catch (failure) {
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }

    const COUNT_ICONS = {
      services: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3 3 8l9 5 9-5-9-5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m3 13 9 5 9-5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      tasks: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="m8.5 12 2.2 2.2 4.3-4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      assets: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M4 12h16M12 4c2.5 2.4 3.8 5.1 3.8 8S14.5 17.6 12 20c-2.5-2.4-3.8-5.1-3.8-8S9.5 6.4 12 4Z" stroke="currentColor" stroke-width="1.2"/></svg>',
    };
    const ICON_GLOBE = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" stroke-width="1.5"/></svg>';
    const ICON_WARN = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 2.5 19.5h19L12 3Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"/><path d="M12 10v4M12 17h.01" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';
    const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.5v4M12 15.5h.01" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';
    const ICON_FOLDER = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" stroke-width="1.6"/></svg>';
    const ICON_DASH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1.6"/></svg>';
    const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.7"/><path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';

    const chips = (parts) => parts.map(([icon, value, label]) =>
      `<span class="count-chip" title="${esc(label)}"><span class="count-chip-icon" aria-hidden="true">${icon}</span><b>${num(value)}</b></span>`).join('');
    const countText = (services, tasks, assets) => `<span class="tree-counts" aria-label="${esc(t('kvServices'))} ${services}, ${esc(t('kvTasks'))} ${tasks}, ${esc(t('deptAssets'))} ${assets}">${chips([
      [COUNT_ICONS.services, services, t('kvServices')],
      [COUNT_ICONS.tasks, tasks, t('kvTasks')],
      [COUNT_ICONS.assets, assets, t('deptAssets')],
    ])}</span>`;
    const openCount = (severity = {}) => Number(severity.critical || 0) + Number(severity.high || 0) + Number(severity.medium || 0) + Number(severity.low || 0);
    const locationOf = (asset) => [asset.container, asset.service, asset.task].filter(Boolean).join(' · ') || t('unassigned');
    const isUnassigned = (asset) => !asset.container && !asset.service && !asset.task;

    const severityBadges = (severity = {}) => {
      const parts = [
        ['critical', 'C', Number(severity.critical || 0)],
        ['high', 'H', Number(severity.high || 0)],
        ['medium', 'M', Number(severity.medium || 0)],
        ['low', 'L', Number(severity.low || 0)],
      ].filter(([, , count]) => count > 0);
      if (!parts.length) {
        return `<span class="dd-isc-sev-empty">${ICON_OK}<span>${esc(t('ddNoOpenFindings'))}</span></span>`;
      }
      const labels = { critical: 'sevCritical', high: 'sevHigh', medium: 'sevMedium', low: 'sevInfo' };
      return `<div class="dd-isc-sev">${parts.map(([tone, letter, count]) =>
        `<span class="dd-isc-sev-chip is-${tone}" title="${esc(t(labels[tone]))}">${num(count)} ${letter}</span>`).join('')}</div>`;
    };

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
    const PAGE_SIZE = 10;
    const matches = (asset) => {
      const query = assetPage.q.trim().toLowerCase();
      if (query) {
        const hay = [asset.name, asset.host, asset.container, asset.service, asset.task].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (assetPage.filter === 'critical') return Number(asset.severity.critical) > 0;
      if (assetPage.filter === 'open') return openCount(asset.severity) > 0;
      if (assetPage.filter === 'unassigned') return isUnassigned(asset);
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
          ${severityBadges(asset.severity)}
        </li>`).join('')}</ul>`
      : `<p class="tree-empty">${esc(t('noAssetsInNode'))}</p>`);

    const taskRows = (tasks) => (tasks.length
      ? `<ul class="tree-leaves">${tasks.map((task) => {
        const taskAssets = task.assetList || [];
        const summary = `<span class="tree-name">${esc(task.name)}</span>
          <span class="tree-counts">
            ${chips([[COUNT_ICONS.assets, task.assets ?? taskAssets.length, t('deptAssets')]])}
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

    const filterBtn = (value, label, count) => {
      const active = assetPage.filter === value;
      return `<button type="button" class="dd-isc-filter${active ? ' is-on' : ''}" data-asset-filter="${value}" aria-pressed="${active}">${esc(label)} (${num(count)})</button>`;
    };

    const shell = () => {
      const criticalCount = all.filter((asset) => Number(asset.severity.critical) > 0).length;
      const openAssets = all.filter((asset) => openCount(asset.severity) > 0).length;
      const unassignedCount = all.filter(isUnassigned).length;
      const assignedCount = all.length - unassignedCount;
      const totalOpen = all.reduce((sum, asset) => sum + openCount(asset.severity), 0);
      const shown = sorted(all.filter(matches));
      const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE) || 1);
      if (assetPage.page > pageCount) assetPage.page = pageCount;
      if (assetPage.page < 1) assetPage.page = 1;
      const start = (assetPage.page - 1) * PAGE_SIZE;
      const pageRows = shown.slice(start, start + PAGE_SIZE);
      const from = shown.length ? start + 1 : 0;
      const to = Math.min(start + PAGE_SIZE, shown.length);

      const registerBody = !all.length
        ? `<p class="dd-isc-empty">${esc(t('noAssetsYet'))}</p>`
        : !shown.length
          ? `<p class="dd-isc-empty">${esc(t('assetNone'))}</p>`
          : `<div class="dd-isc-table-wrap"><table class="dd-isc-table dd-isc-assets-table">
              <thead><tr>
                <th>${esc(t('colName'))}</th>
                <th>${esc(t('colLocation'))}</th>
                <th>${esc(t('colOpen'))}</th>
                <th class="num">${esc(t('colActions'))}</th>
              </tr></thead>
              <tbody>${pageRows.map((asset) => {
                const critical = Number(asset.severity.critical) > 0;
                const open = openCount(asset.severity) > 0;
                const unassigned = isUnassigned(asset);
                const tone = critical ? 'is-crit' : open ? 'is-open' : 'is-quiet';
                return `<tr class="${tone}" data-critical="${critical}" data-unassigned="${unassigned}">
                  <td>
                    <div class="dd-isc-asset-cell">
                      <span class="dd-isc-asset-icon ${tone}" aria-hidden="true">${ICON_GLOBE}</span>
                      <span class="dd-isc-asset-copy">
                        <b>${esc(asset.name)}</b>
                        <small class="mono" dir="ltr">${asset.host ? esc(asset.host) : '—'}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span class="dd-isc-loc">${unassigned ? ICON_DASH : ICON_FOLDER}<span>${esc(locationOf(asset))}</span></span>
                  </td>
                  <td>${severityBadges(asset.severity)}</td>
                  <td class="num"><a class="dd-isc-link" href="#/departments/${row.id}/assets/${asset.id}">${esc(t('ddView'))}</a></td>
                </tr>`;
              }).join('')}</tbody>
            </table></div>
            <div class="dd-isc-pager">
              <span>${esc(t('ddShowingAssets', { from: num(from), to: num(to), total: num(shown.length) }))}</span>
              <div class="dd-isc-pager-nav">
                <button type="button" class="dd-isc-page-btn" id="asset-prev" ${assetPage.page <= 1 ? 'disabled' : ''}>${esc(t('ddPrev'))}</button>
                <span class="dd-isc-page-ind" dir="ltr">${num(assetPage.page)} / ${num(pageCount)}</span>
                <button type="button" class="dd-isc-page-btn" id="asset-next" ${assetPage.page >= pageCount ? 'disabled' : ''}>${esc(t('ddNext'))}</button>
              </div>
            </div>`;

      return `
        <div class="dd-isc-section dd-isc-assets">
          <section class="dd-isc-kpis is-three" aria-label="${esc(t('secAssets'))}">
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddAssetTotal'))}</span>
                <b class="dd-isc-kpi-value" dir="ltr">${num(all.length)}</b>
                <small>${esc(t('ddAssetAssignedNote', { assigned: num(assignedCount), unassigned: num(unassignedCount) }))}</small>
              </div>
              <span class="dd-isc-kpi-icon is-brand" aria-hidden="true">${ICON_GLOBE}</span>
            </article>
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddCriticalExposure'))}</span>
                <b class="dd-isc-kpi-value is-crit" dir="ltr">${num(criticalCount)}</b>
                <small>${esc(t('ddCriticalAssetsHint'))}</small>
              </div>
              <span class="dd-isc-kpi-icon is-danger" aria-hidden="true">${ICON_WARN}</span>
            </article>
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddOpenFindings'))}</span>
                <b class="dd-isc-kpi-value" dir="ltr">${num(totalOpen)}</b>
                <small>${esc(t('ddOpenFindingsAssets', { n: num(openAssets) }))}</small>
              </div>
              <span class="dd-isc-kpi-icon is-warn" aria-hidden="true">${ICON_SHIELD}</span>
            </article>
          </section>

          ${data.provisioned ? '' : `<p class="note">${esc(t('notProvisioned'))}</p>`}

          <section class="dd-isc-panel dd-isc-list-card">
            <div class="dd-isc-toolbar">
              <label class="dd-isc-search">
                <span class="visually-hidden">${esc(t('assetSearch'))}</span>
                <span class="dd-isc-search-icon" aria-hidden="true">${ICON_SEARCH}</span>
                <input id="asset-q" type="search" maxlength="120" placeholder="${esc(t('ddAssetSearchPh'))}" value="${esc(assetPage.q)}" />
              </label>
              <div class="dd-isc-toolbar-end">
                <div class="dd-isc-filters" role="group" aria-label="${esc(t('secAssets'))}">
                  ${filterBtn('all', t('assetFilterAll'), all.length)}
                  ${filterBtn('critical', t('assetFilterCritical'), criticalCount)}
                  ${filterBtn('open', t('assetFilterOpen'), openAssets)}
                  ${filterBtn('unassigned', t('assetFilterUnassigned'), unassignedCount)}
                </div>
                <div class="dd-isc-toggles">
                  <button class="btn btn-sm" type="button" id="asset-sort-name" aria-pressed="${assetPage.sort === 'name'}">${esc(t('assetSortName'))}</button>
                  <button class="btn btn-sm" type="button" id="asset-sort-critical" aria-pressed="${assetPage.sort === 'critical'}">${esc(t('assetSortCritical'))}</button>
                  <button class="btn btn-sm" type="button" id="asset-mode-register" aria-pressed="${assetPage.mode === 'register'}">${esc(t('assetViewRegister'))}</button>
                  <button class="btn btn-sm" type="button" id="asset-mode-tree" aria-pressed="${assetPage.mode === 'tree'}">${esc(t('assetViewTree'))}</button>
                </div>
              </div>
            </div>
            ${assetPage.mode === 'tree' ? `<div class="dd-isc-panel-head">
              <h2 class="dd-isc-panel-title">${esc(t('assetViewTree'))}</h2>
              <div class="topbar-actions">
                <button class="btn btn-ghost btn-sm" id="tree-expand" type="button">${esc(t('expandAll'))}</button>
                <button class="btn btn-ghost btn-sm" id="tree-collapse" type="button">${esc(t('collapseAll'))}</button>
              </div>
            </div>
            <div class="dd-isc-panel-body dd-isc-tree">${treeMarkup}</div>` : registerBody}
          </section>
        </div>`;
    };

    const bind = () => {
      const search = content.querySelector('#asset-q');
      search?.addEventListener('input', () => {
        assetPage.q = search.value;
        assetPage.page = 1;
        paint();
        const next = content.querySelector('#asset-q');
        if (next) {
          next.focus();
          const end = next.value.length;
          next.setSelectionRange(end, end);
        }
      });
      content.querySelectorAll('[data-asset-filter]').forEach((button) => {
        button.addEventListener('click', () => {
          assetPage.filter = button.dataset.assetFilter;
          assetPage.page = 1;
          paint();
        });
      });
      content.querySelector('#asset-sort-name')?.addEventListener('click', () => { assetPage.sort = 'name'; assetPage.page = 1; paint(); });
      content.querySelector('#asset-sort-critical')?.addEventListener('click', () => { assetPage.sort = 'critical'; assetPage.page = 1; paint(); });
      content.querySelector('#asset-mode-register')?.addEventListener('click', () => { assetPage.mode = 'register'; paint(); });
      content.querySelector('#asset-mode-tree')?.addEventListener('click', () => { assetPage.mode = 'tree'; paint(); });
      content.querySelector('#tree-expand')?.addEventListener('click', () => content.querySelectorAll('details').forEach((node) => { node.open = true; }));
      content.querySelector('#tree-collapse')?.addEventListener('click', () => content.querySelectorAll('details').forEach((node) => { node.open = false; }));
      content.querySelector('#asset-prev')?.addEventListener('click', () => { assetPage.page -= 1; paint(); });
      content.querySelector('#asset-next')?.addEventListener('click', () => { assetPage.page += 1; paint(); });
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
    content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('ovLoading'))}</p></div></section>`;
    let all;
    try {
      all = await api('/users/directory');
    } catch (failure) {
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const ICON_USERS = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.6 19M16 6.5a3 3 0 0 1 0 5.8M17 14.6c2 .5 3.2 2 3.6 4.4" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.5 12.2 2.4 2.4 4.8-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M10 9.5v5M14 9.5v5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_ADD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.6 19M18 6v6M15 9h6" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_GEAR = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" stroke-width="1.6"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" stroke-width="1.5"/></svg>';
    const ICON_ROLE = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M5 19c1.2-3.2 3.6-4.8 7-4.8s5.8 1.6 7 4.8" stroke="currentColor" stroke-linecap="round" stroke-width="1.6"/></svg>';
    const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.7"/></svg>';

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
    const query = memberQuery.trim().toLowerCase();
    const visible = rows.filter((entry) => {
      if (memberFilter !== 'all' && entry.status !== memberFilter) return false;
      if (!query) return true;
      const hay = [entry.user.displayName, entry.user.username, entry.membership.role, t(`role_${entry.membership.role}`)].join(' ').toLowerCase();
      return hay.includes(query);
    });
    const filterOptions = [
      ['all', t('memberAll'), counts.total],
      ['active', t('statusActive'), counts.active],
      ['suspended', t('memberSuspended'), counts.suspended],
      ['expired', t('memberExpired'), counts.expired],
    ];

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-members">
        <div class="dd-isc-section-actions">
          <button class="btn btn-primary" id="member-add" type="button">${ICON_ADD}<span>${esc(t('memberAdd'))}</span></button>
        </div>

        <section class="dd-isc-kpis is-four" aria-label="${esc(t('secMembers'))}">
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('deptMembers'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.total)}</b>
              <small>${esc(t('ovActiveCount', { n: num(counts.active) }))} · ${esc(t('ovInactiveCount', { n: num(counts.suspended + counts.expired) }))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-brand" aria-hidden="true">${ICON_USERS}</span>
          </article>
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('statusActive'))}</span>
              <b class="dd-isc-kpi-value is-ok" dir="ltr">${num(counts.active)}</b>
              <small>${esc(t('statusActive'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-ok" aria-hidden="true">${ICON_OK}</span>
          </article>
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('memberSuspended'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.suspended)}</b>
              <small>${esc(t('memberSuspended'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-muted" aria-hidden="true">${ICON_PAUSE}</span>
          </article>
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('memberExpired'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.expired)}</b>
              <small>${esc(t('memberExpired'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-muted" aria-hidden="true">${ICON_CLOCK}</span>
          </article>
        </section>

        <section class="dd-isc-panel" id="member-form-card" hidden>
          <div class="dd-isc-panel-head"><h2 class="dd-isc-panel-title">${esc(t('memberAdd'))}</h2></div>
          <div class="dd-isc-panel-body">
            <div class="form-grid">
              <label class="field"><span>${esc(t('wizUsername'))}</span><input id="member-username" maxlength="32" /></label>
              <label class="field"><span>${esc(t('wizPassword'))}</span><input id="member-password" type="password" maxlength="128" /></label>
              <label class="field"><span>${esc(t('rvManager'))}</span>
                <div class="chips dd-isc-chips" id="member-role" role="radiogroup">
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

        <section class="dd-isc-panel dd-isc-list-card" aria-labelledby="member-list-title">
          <div class="dd-isc-toolbar">
            <label class="dd-isc-search">
              <span class="visually-hidden">${esc(t('ddMemberSearchPh'))}</span>
              <span class="dd-isc-search-icon" aria-hidden="true">${ICON_SEARCH}</span>
              <input id="member-q" type="search" maxlength="120" placeholder="${esc(t('ddMemberSearchPh'))}" value="${esc(memberQuery)}" />
            </label>
            <div class="dd-isc-filters" role="group" aria-label="${esc(t('memberFilterLabel'))}">
              ${filterOptions.map(([key, label, count]) => `<button type="button" class="dd-isc-filter${memberFilter === key ? ' is-on' : ''}" data-member-filter="${key}" aria-pressed="${String(memberFilter === key)}">${esc(label)} (${num(count)})</button>`).join('')}
            </div>
          </div>
          ${visible.length ? `<div class="dd-isc-table-wrap"><table class="dd-isc-table dd-isc-members-table">
            <thead><tr>
              <th id="member-list-title">${esc(t('secMembers'))}</th>
              <th>${esc(t('memberRole'))}</th>
              <th>${esc(t('memberStatus'))}</th>
              <th class="num">${esc(t('colActions'))}</th>
            </tr></thead>
            <tbody>${visible.map(({ user, membership, status }) => {
              const initial = (user.displayName || user.username || '?').slice(0, 1).toUpperCase();
              const manager = membership.role === 'manager';
              const statusClass = status === 'active' ? 'is-ok' : status === 'expired' ? 'is-muted' : 'is-warn';
              const statusLabel = status === 'active' ? t('statusActive') : status === 'expired' ? t('memberExpired') : t('memberSuspended');
              return `<tr data-status="${esc(status)}">
                <td>
                  <div class="dd-isc-member-cell">
                    <span class="dd-isc-avatar" aria-hidden="true">${esc(initial)}</span>
                    <span class="dd-isc-member-copy">
                      <b><a class="dd-isc-link" href="#/departments/${row.id}/members/${user.id}">${esc(user.displayName || user.username)}</a></b>
                      <small class="mono" dir="ltr">@${esc(user.username)}</small>
                      ${user.isActive === false ? `<span class="dd-isc-note">${esc(t('memberAccountOff'))}</span>` : ''}
                    </span>
                  </div>
                </td>
                <td><span class="dd-isc-role${manager ? ' is-manager' : ''}">${manager ? ICON_SHIELD : ICON_ROLE}<span>${esc(t(`role_${membership.role}`))}</span></span></td>
                <td><span class="dd-isc-pill ${statusClass}"><i aria-hidden="true"></i>${esc(statusLabel)}</span></td>
                <td class="num">
                  <div class="dd-isc-row-actions">
                    <a class="dd-isc-action" href="#/departments/${row.id}/members/${user.id}">${ICON_GEAR}<span>${esc(t('userManage'))}</span></a>
                    ${status !== 'expired' ? `<button class="dd-isc-action is-danger" data-member-toggle="${user.id}" data-member-active="${status === 'active'}" type="button">${ICON_PAUSE}<span>${esc(status === 'active' ? t('memberSuspend') : t('memberActivate'))}</span></button>` : ''}
                  </div>
                </td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>
          <div class="dd-isc-pager">
            <span>${esc(t('ddShowingMembers', { shown: num(visible.length), total: num(counts.total) }))}</span>
            <span class="muted mono" dir="ltr">${esc(row.schemaName || `ws_${row.id}`)}</span>
          </div>` : `<p class="dd-isc-empty">${esc(counts.total ? t('memberNoMatch') : t('noMembers'))}</p>`}
        </section>
      </div>`;

    content.querySelector('#member-add')?.addEventListener('click', () => { $('#member-form-card').hidden = false; $('#member-username').focus(); });
    content.querySelector('#member-cancel')?.addEventListener('click', () => { $('#member-form-card').hidden = true; });
    content.querySelector('#member-q')?.addEventListener('input', (event) => {
      memberQuery = event.target.value;
      void renderDeptMembers(content, row);
      const next = content.querySelector('#member-q');
      if (next) {
        next.focus();
        const end = next.value.length;
        next.setSelectionRange(end, end);
      }
    });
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
        const reason = active
          ? await collectSuspensionReason(t('accountSuspendReasonTitle'), t('usersMembershipReasonHint'))
          : undefined;
        if (active && reason === null) return;
        button.disabled = true;
        try {
          await api(`/users/${button.dataset.memberToggle}/memberships/${row.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive: !active, ...(reason ? { reason } : {}) }),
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

  async function renderMemberDetail(main, workspaceId, userId, section) {
    const department = state.departments.find((item) => item.id === workspaceId);
    const all = await api('/users/directory').catch(() => []);
    const user = (Array.isArray(all) ? all : []).find((item) => item.id === userId);
    const membership = (user?.memberships || []).find((item) => item.workspaceId === workspaceId);
    if (!department || !user || !membership) {
      setActiveNav(currentRoute(), { department: department?.name, member: t('memberNotFound') });
      main.innerHTML = `<div class="card empty"><p>${esc(t('memberNotFound'))}</p><a class="btn btn-ghost btn-sm" href="#/departments/${workspaceId}/members">${esc(t('secMembers'))}</a></div>`;
      return;
    }
    const active = MEMBER_SECTIONS.includes(section) ? section : 'overview';
    const tabs = { overview: 'secOverview', activity: 'secActivity', settings: 'secSettings', reports: 'secReports' };
    const initial = (user.username || '?').slice(0, 1).toUpperCase();
    setActiveNav(currentRoute(), { department: department.name, member: user.displayName || user.username });

    main.innerHTML = `
      <p class="crumb-line"><a href="#/departments/${workspaceId}/members">� � ${esc(t('secMembers'))}</a></p>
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
          <b class="mono" dir="ltr">${esc(ip || '�')}</b>
        </p>
      </header>
      <dl class="kv aud-kv aud-inspect-kv">
        ${auditKv(t('colEntry'), `<span class="mono" dir="ltr">${esc(entry.action)}</span>`)}
        ${route ? auditKv(t('audMethod'), `<span class="mono" dir="ltr">${esc(route)}</span>`) : ''}
        ${entry.endpoint ? auditKv(t('audEndpoint'), `<span class="mono" dir="ltr">${esc(entry.endpoint)}</span>`) : ''}
        ${auditKv(t('audIp'), `<span class="mono" dir="ltr">${esc(ip || '�')}</span>`)}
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
      return `<li><span class="mono" dir="ltr">${esc(field)}</span>: ${esc(change.before ?? '�')} �  ${esc(change.after ?? '�')}</li>`;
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
          <span class="pill ${membership.isActive ? 'ok' : 'warn'}">${esc(membership.isActive ? t('statusActive') : t('statusSuspended'))}</span>
          <button class="btn btn-ghost" id="member-toggle" type="button">${esc(membership.isActive ? t('memberSuspend') : t('memberActivate'))}</button>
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
      const active = membership.isActive;
      const reason = active
        ? await collectSuspensionReason(t('accountSuspendReasonTitle'), t('usersMembershipReasonHint'))
        : undefined;
      if (active && reason === null) return;
      try {
        await api(`/users/${user.id}/memberships/${workspaceId}`, {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !active, ...(reason ? { reason } : {}) }),
        });
        toast(active ? t('memberSuspendedToast') : t('memberActivated'));
        state.loaded = false;
        await loadDepartments(true);
        await renderRoute();
      } catch (failure) { toast(failure.message, 'error'); }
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
    content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('ovLoading'))}</p></div></section>`;
    let grants;
    try {
      grants = await api(`/workspaces/${row.id}/grants`);
    } catch (failure) {
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const pending = pendingGrant;
    pendingGrant = null;
    const ICON_KEY = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="8" cy="15" r="3.5" stroke="currentColor" stroke-width="1.8"/><path d="m10.5 12.5 7.5-7.5M15.5 7.5l2 2M18 5l2 2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.5 12.2 2.4 2.4 4.8-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_X = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m15 9-6 6M9 9l6 6" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';

    const enriched = grants.map((grant) => {
      const status = grantStatus(grant);
      let filterKey = 'active';
      if (status.key === 'grantExpired') filterKey = 'expired';
      else if (status.key === 'grantRevoked') filterKey = 'revoked';
      return { grant, status, filterKey };
    });
    const counts = {
      total: enriched.length,
      active: enriched.filter((entry) => entry.filterKey === 'active').length,
      expired: enriched.filter((entry) => entry.filterKey === 'expired').length,
      revoked: enriched.filter((entry) => entry.filterKey === 'revoked').length,
    };
    const query = grantPage.q.trim().toLowerCase();
    const visible = enriched.filter((entry) => {
      if (grantPage.filter !== 'all' && entry.filterKey !== grantPage.filter) return false;
      if (!query) return true;
      const permissions = Array.isArray(entry.grant.permissions) ? entry.grant.permissions.join(' ') : '';
      const hay = [entry.grant.role, t(`role_${entry.grant.role}`), entry.grant.slug, entry.grant.code, permissions, t(entry.status.key)].join(' ').toLowerCase();
      return hay.includes(query);
    });

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-grants">
        <div class="dd-isc-section-actions">
          <button class="btn btn-primary" id="grant-new" type="button">${ICON_KEY}<span>${esc(t('newGrant'))}</span></button>
        </div>

        <section class="dd-isc-kpis is-three" aria-label="${esc(t('secGrants'))}">
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('grantActive'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.active)}</b>
              <small>${esc(t('grantActive'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-ok" aria-hidden="true">${ICON_OK}</span>
          </article>
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('grantExpired'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.expired)}</b>
              <small>${esc(t('grantExpired'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-muted" aria-hidden="true">${ICON_CLOCK}</span>
          </article>
          <article class="dd-isc-kpi">
            <div>
              <span class="dd-isc-kpi-label">${esc(t('grantRevoked'))}</span>
              <b class="dd-isc-kpi-value" dir="ltr">${num(counts.revoked)}</b>
              <small>${esc(t('grantRevoked'))}</small>
            </div>
            <span class="dd-isc-kpi-icon is-muted" aria-hidden="true">${ICON_X}</span>
          </article>
        </section>

        ${pending ? `<div class="dd-isc-callout" role="status">
          <b>${esc(t('grantCodeTitle'))}</b>
          <p class="hint">${esc(t('grantCodeOnce'))}</p>
          <code class="secret-value">${esc(pending.slug)} · ${esc(pending.code)}</code>
        </div>` : ''}

        <div class="dd-isc-panel" id="grant-form" hidden>
          <div class="dd-isc-panel-body">
            <div class="field">
              <span>${esc(t('grantRole'))}</span>
              <div class="chips dd-isc-chips" id="grant-role" role="radiogroup">
                ${['viewer', 'analyst', 'auditor', 'manager'].map((role, index) => `<label class="chip"><input type="radio" name="grant-role" value="${role}" ${index === 0 ? 'checked' : ''} /><span>${esc(t(`role_${role}`))}</span></label>`).join('')}
              </div>
            </div>
            <div class="field ext-field-block">
              <span>${esc(t('grantDuration'))}</span>
              <div class="chips dd-isc-chips" id="grant-days" role="radiogroup">
                ${[1, 7, 30, 90].map((days) => `<label class="chip"><input type="radio" name="grant-days" value="${days}" ${days === 7 ? 'checked' : ''} /><span>${days}d</span></label>`).join('')}
              </div>
            </div>
            <div class="field ext-field-block">
              <span>${esc(t('grantPermissions'))}</span>
              <div class="chips dd-isc-chips" id="grant-permissions">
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
        </div>

        <section class="dd-isc-panel dd-isc-list-card" aria-labelledby="grant-list-title">
          <div class="dd-isc-toolbar">
            <label class="dd-isc-search">
              <span class="visually-hidden">${esc(t('ddGrantSearchPh'))}</span>
              <span class="dd-isc-search-icon" aria-hidden="true">${ICON_SEARCH}</span>
              <input id="grant-q" type="search" maxlength="120" placeholder="${esc(t('ddGrantSearchPh'))}" value="${esc(grantPage.q)}" />
            </label>
            <div class="dd-isc-filters" role="group" aria-label="${esc(t('secGrants'))}">
              ${[['all', t('memberAll'), counts.total], ['active', t('grantActive'), counts.active], ['expired', t('grantExpired'), counts.expired], ['revoked', t('grantRevoked'), counts.revoked]].map(([key, label, count]) =>
                `<button type="button" class="dd-isc-filter${grantPage.filter === key ? ' is-on' : ''}" data-grant-filter="${key}" aria-pressed="${String(grantPage.filter === key)}">${esc(label)} (${num(count)})</button>`).join('')}
            </div>
          </div>
          ${visible.length ? `<div class="dd-isc-table-wrap"><table class="dd-isc-table dd-isc-grants-table">
            <thead><tr>
              <th id="grant-list-title">${esc(t('secGrants'))}</th>
              <th>${esc(t('grantPermissions'))}</th>
              <th>${esc(t('memberStatus'))}</th>
              <th class="num">${esc(t('colActions'))}</th>
            </tr></thead>
            <tbody>${visible.map(({ grant, status }) => {
              const permissions = Array.isArray(grant.permissions) ? grant.permissions : [];
              const shown = permissions.slice(0, 4);
              const tone = status.tone === 'ok' ? 'is-ok' : status.tone === 'warn' ? 'is-warn' : 'is-muted';
              return `<tr>
                <td>
                  <div class="dd-isc-grant-main">
                    <b>${esc(t(`role_${grant.role}`))}</b>
                    <small>${esc(t('grantExpires', { date: fmtDate(grant.expiresAt) }))}${grant.usedAt ? ` · ${esc(t('grantUsedAt', { date: fmtDate(grant.usedAt) }))}` : ''}</small>
                  </div>
                </td>
                <td>
                  <div class="dd-isc-perm">
                    ${permissions.length
                      ? shown.map((permission) => `<span class="dd-isc-perm-chip">${esc(permission)}</span>`).join('') + (permissions.length > shown.length ? `<span class="dd-isc-perm-chip is-more">+${num(permissions.length - shown.length)}</span>` : '')
                      : `<span class="muted small">${esc(t('grantRolePreset'))}</span>`}
                  </div>
                </td>
                <td><span class="dd-isc-pill ${tone}"><i aria-hidden="true"></i>${esc(t(status.key))}</span></td>
                <td class="num">
                  ${!grant.revokedAt ? `<button class="btn btn-sm btn-danger" data-grant-revoke="${grant.id}" data-used="${grant.usedAt ? '1' : ''}" type="button">${esc(t('grantRevoke'))}</button>` : '—'}
                </td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>` : `<div class="dd-isc-empty-state">
            <span class="dd-isc-empty-icon" aria-hidden="true">${ICON_KEY}</span>
            <h2 class="dd-isc-empty-title">${esc(counts.total ? t('memberNoMatch') : t('ddGrantEmptyTitle'))}</h2>
            <p>${esc(counts.total ? t('memberNoMatch') : t('ddGrantEmptyHint'))}</p>
            ${counts.total ? '' : `<button class="btn btn-primary" id="grant-empty-new" type="button">${ICON_PLUS}<span>${esc(t('newGrant'))}</span></button>`}
          </div>`}
        </section>
      </div>`;

    const openForm = () => {
      $('#grant-form').hidden = false;
      $('#grant-new').hidden = true;
    };
    $('#grant-new')?.addEventListener('click', openForm);
    $('#grant-empty-new')?.addEventListener('click', openForm);
    $('#grant-cancel')?.addEventListener('click', () => {
      $('#grant-form').hidden = true;
      $('#grant-new').hidden = false;
    });
    content.querySelector('#grant-q')?.addEventListener('input', (event) => {
      grantPage.q = event.target.value;
      void renderDeptGrants(content, row);
      const next = content.querySelector('#grant-q');
      if (next) {
        next.focus();
        const end = next.value.length;
        next.setSelectionRange(end, end);
      }
    });
    content.querySelectorAll('[data-grant-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        grantPage.filter = button.dataset.grantFilter;
        void renderDeptGrants(content, row);
      });
    });

    $('#grant-create')?.addEventListener('click', async () => {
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

  const EXT_ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
  const EXT_ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>';
  const EXT_ICON_LINK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.1 1M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>';
  const EXT_ICON_MAIL = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="m4 7 8 6 8-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg>';
  const EXT_ICON_TG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 4 3 11.5l6.5 2.3L18 7l-6.2 8.2 5.4 3.8L21 4Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/></svg>';
  const EXT_ICON_AI = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/></svg>';
  const EXT_ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.8"/></svg>';
  const EXT_ICON_PULSE = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg>';
  const EXT_ICON_SLIDERS = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/><circle cx="8" cy="7" r="1.5" fill="currentColor"/><circle cx="16" cy="12" r="1.5" fill="currentColor"/><circle cx="10" cy="17" r="1.5" fill="currentColor"/></svg>';

  function extSwitch(id, label, checked, disabled = false, hint = '') {
    return `<label class="ext-isc-switch${disabled ? ' is-disabled' : ''}">
      <span class="ext-isc-switch-copy">
        <strong>${esc(label)}</strong>
        ${hint ? `<small>${esc(hint)}</small>` : ''}
      </span>
      <span class="ext-isc-switch-control">
        <span class="state">${checked ? 'On' : 'Off'}</span>
        <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
      </span>
    </label>`;
  }

  function extEmptyState(icon, title, body) {
    return `<div class="dd-isc-empty-state ext-isc-empty">
      <span class="dd-isc-empty-icon" aria-hidden="true">${icon}</span>
      <h3 class="dd-isc-empty-title">${esc(title)}</h3>
      <p>${esc(body)}</p>
    </div>`;
  }

  function extAiPanel(data) {
    const ai = data.ai;
    const sourceLabel = ai.source === 'department'
      ? t('extSourceDepartment')
      : ai.source === 'platform' ? t('extSourcePlatform') : t('extSourceNone');
    const pillClass = ai.source === 'none' ? 'is-warn' : 'is-ok';
    return `<section class="dd-isc-panel ext-isc-panel" aria-labelledby="ext-ai-title" data-ext-panel="ai">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title" id="ext-ai-title">${esc(t('extAiTitle'))}</h2>
          <p class="dd-isc-panel-sub">${esc(t('extAiIntro'))}</p>
        </div>
        <span class="dd-isc-pill ${pillClass}"><i aria-hidden="true"></i>${esc(sourceLabel)}</span>
      </div>
      <div class="dd-isc-panel-body ext-isc-stack">
        ${extSwitch('ext-ai-enabled', t('extUseDeptKey'), ai.enabled, false, t('extUseDeptKeyHint'))}
        <div class="ext-isc-grid">
          <label class="field"><span>${esc(t('extModel'))}</span><input id="ext-ai-model" maxlength="120" value="${esc(ai.model)}" /></label>
          <label class="field"><span>${esc(t('extBaseUrl'))}</span><input id="ext-ai-base" maxlength="300" value="${esc(ai.baseUrl)}" /></label>
          <label class="field"><span>${esc(t('extApiKey'))}</span><input id="ext-ai-key" type="password" autocomplete="new-password" maxlength="512" placeholder="${esc(ai.hasKey ? t('extApiKeyStored') : t('extApiKeyEmpty'))}" /><small class="hint">${esc(t('extApiKeyHint'))}</small></label>
          <label class="field"><span>${esc(t('extDailyLimit'))}</span><input id="ext-ai-limit" type="number" min="0" max="1000000" value="${ai.dailyRequestLimit ?? ''}" /><small class="hint">${esc(t('extDailyLimitHint'))}</small></label>
        </div>
        <div class="ext-isc-feature-row ext-switches">
          ${extSwitch('ext-ai-report', t('extFeatureReport'), ai.allowReport, !ai.enabled)}
          ${extSwitch('ext-ai-verify', t('extFeatureVerify'), ai.allowVerify, !ai.enabled)}
          ${extSwitch('ext-ai-poc', t('extFeaturePoc'), ai.allowPoc, !ai.enabled)}
        </div>
        <p class="hint">
          ${esc(t('extUsedToday', { n: num(ai.requestsToday) }))}
          ${ai.updatedBy ? ` · ${esc(ai.updatedBy)} · ${fmtDate(ai.updatedAt)}` : ''}
        </p>
      </div>
      <div class="dd-isc-panel-foot">
        <span class="muted small">${esc(t('extUsedToday', { n: num(ai.requestsToday) }))}</span>
        <div class="dd-isc-row-actions">
          ${ai.hasKey || ai.updatedAt ? `<button class="btn btn-ghost" id="ext-ai-reset" type="button">${esc(t('extReset'))}</button>` : ''}
          <button class="btn btn-primary" id="ext-ai-save" type="button">${esc(t('extSave'))}</button>
        </div>
      </div>
    </section>`;
  }

  function extSmtpPanel(data) {
    const smtp = data.smtp;
    const sourceLabel = smtp.source === 'department'
      ? t('extSmtpSourceDepartment')
      : smtp.source === 'platform' ? t('extSmtpSourcePlatform') : t('extSmtpSourceNone');
    const pillClass = smtp.source === 'none' ? 'is-warn' : 'is-ok';
    return `<section class="dd-isc-panel ext-isc-panel" aria-labelledby="ext-smtp-title" data-ext-panel="smtp">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title" id="ext-smtp-title">${esc(t('extSmtpFallbackTitle'))}</h2>
          <p class="dd-isc-panel-sub">${esc(t('extSmtpFallbackIntro'))}</p>
        </div>
        <span class="dd-isc-pill ${pillClass}"><i aria-hidden="true"></i>${esc(sourceLabel)}</span>
      </div>
      <div class="dd-isc-panel-body ext-isc-stack">
        ${extSwitch('ext-smtp-enabled', t('extUseSmtp'), smtp.enabled, false, t('extUseSmtpHint'))}
        <div class="ext-isc-grid">
          <label class="field"><span>${esc(t('extSmtpHost'))}</span><input id="ext-smtp-host" maxlength="255" value="${esc(smtp.host ?? '')}" placeholder="smtp.example.com" autocomplete="off" /></label>
          <label class="field"><span>${esc(t('extSmtpPort'))}</span><input id="ext-smtp-port" type="number" min="1" max="65535" value="${smtp.port}" /></label>
          <label class="field"><span>${esc(t('extSmtpUser'))}</span><input id="ext-smtp-user" autocomplete="off" maxlength="320" value="${esc(smtp.username ?? '')}" /></label>
          <label class="field"><span>${esc(t('extSmtpPass'))}</span><input id="ext-smtp-pass" type="password" autocomplete="new-password" maxlength="512" placeholder="${esc(smtp.hasPassword ? t('extSmtpPassStored') : t('extSmtpPassEmpty'))}" /></label>
          <label class="field"><span>${esc(t('extSmtpFrom'))}</span><input id="ext-smtp-from" type="email" maxlength="320" value="${esc(smtp.fromAddress ?? '')}" placeholder="alerts@example.com" autocomplete="off" /></label>
          <div class="field">${extSwitch('ext-smtp-secure', t('extSmtpSecureLabel'), smtp.secure)}</div>
          <label class="field"><span>${esc(t('extTmplSendTo'))}</span><input id="ext-smtp-to" type="email" maxlength="320" placeholder="you@example.com" autocomplete="off" /></label>
          <div class="field">
            <span>${esc(t('extXeanderEmailTest'))}</span>
            <button class="btn btn-ghost" id="ext-smtp-send" type="button">${esc(t('extTmplSend'))}</button>
            <small class="hint">${esc(t('extXeanderEmailTestHint'))}</small>
          </div>
        </div>
        ${smtp.updatedBy ? `<p class="hint">${esc(smtp.updatedBy)} · ${fmtDate(smtp.updatedAt)}</p>` : ''}
      </div>
      <div class="dd-isc-panel-foot">
        <span class="muted small">${esc(t('extXeanderEmailTestHint'))}</span>
        <div class="dd-isc-row-actions">
          <button class="btn btn-ghost" id="ext-smtp-test" type="button">${esc(t('extSmtpTest'))}</button>
          ${smtp.updatedAt ? `<button class="btn btn-ghost" id="ext-smtp-reset" type="button">${esc(t('extSmtpReset'))}</button>` : ''}
          <button class="btn btn-primary" id="ext-smtp-save" type="button">${esc(t('extSmtpSave'))}</button>
        </div>
      </div>
    </section>`;
  }

  function extTransportNote(kind, data) {
    if (kind === 'email' && !data.transports.email.configured) {
      return `<p class="ext-isc-callout">${esc(t('extSmtpMissing'))}</p>`;
    }
    if (kind === 'telegram' && !data.transports.telegram.configured) {
      return `<p class="ext-isc-callout">${esc(t('extTelegramMissing'))}</p>`;
    }
    return '';
  }

  function extChannelRow(kind, channel) {
    const target = kind === 'webhook'
      ? channel.url
      : kind === 'email' ? (channel.recipients || []).join(', ') : (channel.chatIds || []).join(', ');
    const events = `${channel.events && channel.events.length ? channel.events.join(', ') : t('extEventsAll')}${channel.severities && channel.severities.length ? ` · ${channel.severities.join(', ')}` : ''}`;
    return `<li class="ext-isc-chan">
      <div class="ext-isc-chan-main">
        <b>${esc(channel.name)}</b>
        <span class="ext-isc-chan-target mono">${esc(target)}</span>
        <small class="ext-isc-chan-events">${esc(events)}</small>
      </div>
      <div class="ext-isc-chan-actions">
        ${channel.active ? `<span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('statusActive'))}</span>` : `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t('statusSuspended'))}</span>`}
        <button class="dd-isc-action" type="button" data-ext-action="test" data-ext="${kind}" data-id="${channel.id}">${esc(t('extTest'))}</button>
        <button class="dd-isc-action" type="button" data-ext-action="${channel.active ? 'disable' : 'enable'}" data-ext="${kind}" data-id="${channel.id}">${esc(channel.active ? t('extDisable') : t('extEnable'))}</button>
        <button class="dd-isc-action is-danger" type="button" data-ext-action="delete" data-ext="${kind}" data-id="${channel.id}">${esc(t('extDelete'))}</button>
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
    return `<div class="ext-isc-form" id="ext-form-${kind}" hidden>
      <div class="ext-isc-grid">${nameField}${target}</div>
      ${eventField}
      ${kind === 'webhook' ? `<div class="field ext-field-block"><span>${esc(t('extSeverityFilter'))}</span>${extSeverityChips('ext-webhook-severities', [])}<small class="hint">${esc(t('extSeverityHint'))}</small></div>` : ''}
      <div class="dd-isc-row-actions">
        <button class="btn btn-primary btn-sm" type="button" data-ext-create="${kind}">${esc(t('extAdd'))}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-ext-cancel="${kind}">${esc(t('extCancel'))}</button>
      </div>
    </div>`;
  }

  function extEventCategoryLabel(category) {
    const keys = {
      vulnerability: 'extEventCategoryVulnerability',
      asset: 'extEventCategoryAsset',
      finding: 'extEventCategoryFinding',
      sync: 'extEventCategorySync',
      auth: 'extEventCategoryAuth',
      user: 'extEventCategoryUser',
      corpus: 'extEventCategoryCorpus',
      integration: 'extEventCategoryIntegration',
    };
    const key = keys[category];
    return key ? t(key) : (t('extEventCategoryOther') || category || 'other');
  }

  function extEventCategoryOf(event) {
    if (event && event.category) return String(event.category);
    const name = String(event?.name || '');
    const dot = name.indexOf('.');
    return dot > 0 ? name.slice(0, dot) : 'other';
  }

  /** Flat chips — still used by email/telegram create forms. */
  function extEventChips(id, events, selected) {
    return `<div class="chips dd-isc-chips" id="${id}">
      ${events.map((event) => `<label class="chip"><input type="checkbox" value="${esc(event.name)}" ${selected.includes(event.name) ? 'checked' : ''} /><span>${esc(event.name)}</span></label>`).join('')}
    </div>`;
  }

  /**
   * Grouped event cards (name + description) matching the department console
   * webhook create page — not bare name chips.
   */
  function extEventGroups(id, events, selected) {
    const selectedSet = new Set(selected || []);
    const categories = [];
    const byCategory = new Map();
    for (const event of events) {
      const category = extEventCategoryOf(event);
      if (!byCategory.has(category)) {
        byCategory.set(category, []);
        categories.push(category);
      }
      byCategory.get(category).push(event);
    }
    const groups = categories.map((category) => {
      const items = byCategory.get(category) || [];
      const picked = items.filter((event) => selectedSet.has(event.name)).length;
      return `<section class="ext-event-group" data-category="${esc(category)}">
        <header class="ext-event-group-head">
          <h3>${esc(extEventCategoryLabel(category))}</h3>
          <span class="ext-event-group-count"><span data-group-count>${picked}</span>/${items.length}</span>
        </header>
        <div class="ext-event-cards">
          ${items.map((event) => {
            const desc = event.description ? String(event.description) : '';
            return `<label class="ext-event-card" title="${esc(desc)}">
              <input type="checkbox" value="${esc(event.name)}" ${selectedSet.has(event.name) ? 'checked' : ''} />
              <span class="ext-event-card-mark" aria-hidden="true"></span>
              <span class="ext-event-card-text">
                <code dir="ltr">${esc(event.name)}</code>
                ${desc ? `<small>${esc(desc)}</small>` : ''}
              </span>
            </label>`;
          }).join('')}
        </div>
      </section>`;
    }).join('');
    return `<div class="ext-event-groups" id="${id}">${groups}</div>`;
  }

  const SUBSCRIPTION_SEVERITIES = ['critical', 'high', 'medium', 'low'];

  function extSeverityChips(id, selected) {
    const labels = { critical: 'sevCritical', high: 'sevHigh', medium: 'sevMedium', low: 'sevLow' };
    return `<div class="chips dd-isc-chips" id="${id}">
      ${SUBSCRIPTION_SEVERITIES.map((level) => `<label class="chip"><input type="checkbox" value="${level}" ${selected.includes(level) ? 'checked' : ''} /><span>${esc(t(labels[level]))}</span></label>`).join('')}
    </div>`;
  }

  function extBotChips(id, bots, selected) {
    return `<div class="chips dd-isc-chips" id="${id}">
      ${bots.map((bot) => `<label class="chip"><input type="radio" name="${id}" value="${bot.id}" ${selected === bot.id ? 'checked' : ''} /><span>${esc(bot.name)}${bot.username ? ` · ${esc(bot.username)}` : ''}</span></label>`).join('')}
    </div>`;
  }

  function extTelegramBotsPanel(data) {
    const bots = data.telegramBots || [];
    return `
      <section class="dd-isc-panel ext-isc-panel" data-ext-panel="telegram">
        <div class="dd-isc-panel-head">
          <div>
            <h2 class="dd-isc-panel-title">${esc(t('extBotsLead'))}</h2>
            <p class="dd-isc-panel-sub">${esc(t('extBotsLeadHint'))}</p>
          </div>
          <span class="dd-isc-panel-meta">${esc(bots.length === 1 ? t('extOneBot') : t('extBotCount', { n: num(bots.length) }))}</span>
        </div>
        <div class="dd-isc-panel-body ext-isc-stack">
          <p class="hint">${esc(t('extXeanderTelegramTest'))}</p>
          ${bots.length ? `<ul class="ext-isc-chan-list">${bots.map((bot) => `<li class="ext-isc-chan">
            <div class="ext-isc-chan-main">
              <b>${esc(bot.name)}</b>
              <span class="ext-isc-chan-target mono">${esc(bot.username || t('extNoUsername'))}</span>
              <small class="ext-isc-chan-events">${bot.verifiedAt ? `${esc(t('extVerified'))} · ${fmtDate(bot.verifiedAt)}` : esc(t('extNotVerified'))}</small>
            </div>
            <div class="ext-isc-chan-actions">
              ${bot.verifiedAt ? `<span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('extVerifiedShort'))}</span>` : `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t('extNotVerified'))}</span>`}
              <button class="dd-isc-action" type="button" data-tg-bot="verify" data-id="${bot.id}">${esc(t('extVerify'))}</button>
              <button class="dd-isc-action is-danger" type="button" data-tg-bot="delete" data-id="${bot.id}">${esc(t('extDelete'))}</button>
            </div>
          </li>`).join('')}</ul>` : `<p class="dd-isc-empty">${esc(t('extNoBots'))}</p>`}
          <div class="ext-isc-form is-open" id="ext-form-bot">
            <h3 class="ext-isc-form-title">${esc(t('extAddBotLead'))}</h3>
            <div class="ext-isc-grid">
              <label class="field"><span>${esc(t('extBotName'))}</span><input id="ext-bot-name" maxlength="200" autocomplete="off" /></label>
              <label class="field"><span>${esc(t('extBotToken'))}</span><input id="ext-bot-token" type="password" autocomplete="new-password" maxlength="512" placeholder="123456789:AA..." /></label>
            </div>
            <p class="hint">${esc(t('extBotTokenHint'))}</p>
          </div>
        </div>
        <div class="dd-isc-panel-foot is-end">
          <button class="btn btn-primary btn-sm" type="button" id="ext-bot-create">${esc(t('extAddBot'))}</button>
        </div>
      </section>`;
  }

  function extTelegramPanel(data, row) {
    const bots = data.telegramBots || [];
    const subscriptions = data.channels.telegram || [];
    const botOf = (id) => bots.find((bot) => bot.id === id);
    const base = `#/departments/${row.id}/extensions/telegram`;
    return `
      <section class="dd-isc-panel ext-isc-panel" data-ext-panel="telegram-subs">
        <div class="dd-isc-panel-head">
          <div>
            <h2 class="dd-isc-panel-title">${esc(t('extTgSubscriptions'))}</h2>
            <p class="dd-isc-panel-sub">${esc(subscriptions.length === 1 ? t('extOneSubscription') : t('extSubscriptionCount', { n: num(subscriptions.length) }))}</p>
          </div>
          ${bots.length
            ? `<a class="btn btn-primary btn-sm" href="${base}/new">${EXT_ICON_PLUS}<span>${esc(t('extAdd'))}</span></a>`
            : `<button class="btn btn-primary btn-sm" type="button" disabled>${EXT_ICON_PLUS}<span>${esc(t('extAdd'))}</span></button>`}
        </div>
        <div class="dd-isc-panel-body">
          ${bots.length ? '' : `<p class="ext-isc-callout">${esc(t('extNoBotsHint'))}</p>`}
          ${subscriptions.length ? `<ul class="ext-isc-chan-list">${subscriptions.map((sub) => {
            const bot = botOf(sub.botId);
            return `<li class="ext-isc-chan">
              <div class="ext-isc-chan-main">
                <b>${esc(sub.name)}</b>
                <span class="ext-isc-chan-target mono">${esc((sub.chatIds || []).map((id) => (sub.chatTitles && sub.chatTitles[id] ? `${sub.chatTitles[id]} (${id})` : id)).join(' · '))}</span>
                <small class="ext-isc-chan-events">${esc(bot ? `${t('extTgBot')}: ${bot.name}` : t('extNoBot'))} · ${esc(sub.events && sub.events.length ? sub.events.join(', ') : t('extEventsAll'))}${sub.severities && sub.severities.length ? ` · ${esc(sub.severities.join(', '))}` : ''}</small>
              </div>
              <div class="ext-isc-chan-actions">
                ${sub.active ? `<span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('statusActive'))}</span>` : `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t('statusSuspended'))}</span>`}
                <a class="dd-isc-action" href="${base}/${sub.id}">${esc(t('extEdit'))}</a>
                <button class="dd-isc-action" type="button" data-ext-action="test" data-ext="telegram" data-id="${sub.id}">${esc(t('extTest'))}</button>
                <button class="dd-isc-action" type="button" data-ext-action="${sub.active ? 'disable' : 'enable'}" data-ext="telegram" data-id="${sub.id}">${esc(sub.active ? t('extSuspend') : t('extResume'))}</button>
                <button class="dd-isc-action is-danger" type="button" data-ext-action="delete" data-ext="telegram" data-id="${sub.id}">${esc(t('extDelete'))}</button>
              </div>
            </li>`;
          }).join('')}</ul>` : extEmptyState(EXT_ICON_TG, t('extNoSubscriptions'), t('extNoBotsHint'))}
        </div>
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
    const rows = [
      { id: 'ext-policy-webhook', label: t('extAllowWebhook'), checked: policy.allowWebhook, icon: EXT_ICON_LINK },
      { id: 'ext-policy-email', label: t('extAllowEmail'), checked: policy.allowEmail, icon: EXT_ICON_MAIL },
      { id: 'ext-policy-telegram', label: t('extAllowTelegram'), checked: policy.allowTelegram, icon: EXT_ICON_TG },
      { id: 'ext-policy-ai', label: t('extAllowAi'), checked: policy.allowAi, icon: EXT_ICON_AI },
    ];
    return `<section class="dd-isc-panel ext-isc-panel" data-ext-panel="policy">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title">${esc(t('extPolicyTitle'))}</h2>
          <p class="dd-isc-panel-sub">${esc(t('extPolicyIntro'))}</p>
        </div>
        <span class="dd-isc-pill is-muted"><i aria-hidden="true"></i>${esc(policy.source === 'stored' ? t('extPolicySourceStored') : t('extPolicySourceDefault'))}</span>
      </div>
      <div class="ext-isc-policy-list">
        ${rows.map((row) => `<label class="ext-isc-policy-row switch" for="${row.id}">
          <span class="ext-isc-policy-lead">
            <span class="ext-isc-policy-icon" aria-hidden="true">${row.icon}</span>
            <span class="ext-isc-policy-label">${esc(row.label)}</span>
          </span>
          <span class="ext-isc-switch-control">
            <span class="state">${row.checked ? 'On' : 'Off'}</span>
            <input id="${row.id}" type="checkbox" ${row.checked ? 'checked' : ''} />
          </span>
        </label>`).join('')}
      </div>
      <div class="dd-isc-panel-foot is-end">
        <button class="btn btn-primary" type="button" id="ext-policy-save">${esc(t('extPolicySave'))}</button>
      </div>
    </section>`;
  }

  function extHealthPanel(data) {
    const health = data.health || {};
    const policy = data.policy || {};
    const enabledCount = [policy.allowWebhook !== false, policy.allowEmail !== false, policy.allowTelegram !== false, policy.allowAi !== false].filter(Boolean).length;
    const cards = [
      {
        label: t('extPolicyTitle'),
        value: policy.source === 'stored' ? t('extPolicySourceStored') : t('extPolicySourceDefault'),
        detail: `${num(enabledCount)} / 4`,
        tone: enabledCount === 4 ? 'is-ok' : 'is-warn',
        status: enabledCount === 4 ? t('statusActive') : t('extNotVerified'),
      },
      {
        label: t('extHealthEmailTransport'),
        value: health.emailTransportConfigured ? t('configured') : t('notConfigured'),
        detail: `${esc(t('extHealthEmail'))}: ${num(health.emailActive ?? 0)} · ${esc(t('extHealthServers'))}: ${num(health.emailServers ?? 0)}`,
        tone: health.emailTransportConfigured ? 'is-ok' : 'is-warn',
        status: health.emailTransportConfigured ? t('configured') : t('notConfigured'),
      },
      {
        label: t('extHealthTelegramTransport'),
        value: health.telegramTransportConfigured ? t('configured') : t('notConfigured'),
        detail: `${esc(t('extHealthTelegram'))}: ${num(health.telegramActive ?? 0)} · ${esc(t('extHealthBots'))}: ${num(health.telegramBots ?? 0)}`,
        tone: health.telegramTransportConfigured ? 'is-ok' : 'is-warn',
        status: health.telegramTransportConfigured ? t('configured') : t('notConfigured'),
      },
      {
        label: t('extHealthAi'),
        value: health.aiEnabled ? (health.aiHasKey ? t('configured') : t('extSourceNone')) : t('extSourcePlatform'),
        detail: `${esc(t('extHealthWebhook'))}: ${num(health.webhookActive ?? 0)}`,
        tone: health.aiEnabled && health.aiHasKey ? 'is-ok' : 'is-muted',
        status: health.aiEnabled ? (health.aiHasKey ? t('configured') : t('extSourceNone')) : t('extSourcePlatform'),
      },
    ];
    return `<section class="dd-isc-panel ext-isc-panel" data-ext-panel="health">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title">${esc(t('extHealthTitle'))}</h2>
          <p class="dd-isc-panel-sub">${esc(t('extHealthIntro'))}</p>
        </div>
      </div>
      <div class="dd-isc-panel-body">
        <div class="ext-isc-health-grid">
          ${cards.map((card) => `<article class="ext-isc-health-card">
            <div>
              <div class="ext-isc-health-label">${esc(card.label)}</div>
              <div class="ext-isc-health-value">${esc(card.value)}</div>
              <p class="ext-isc-health-detail">${card.detail}</p>
            </div>
            <span class="dd-isc-pill ${card.tone}"><i aria-hidden="true"></i>${esc(card.status)}</span>
          </article>`).join('')}
        </div>
      </div>
      <div class="dd-isc-panel-foot">
        <p class="note">${esc(t('extensionsNote'))}</p>
      </div>
    </section>`;
  }

  function extServersPanel(data) {
    const servers = data.emailServers || [];
    return `<section class="dd-isc-panel ext-isc-panel" data-ext-panel="smtp-servers">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title">${esc(t('extServersLead'))}</h2>
          <p class="dd-isc-panel-sub">${esc(t('extServersLeadHint'))}</p>
        </div>
        <span class="dd-isc-panel-meta">${esc(servers.length === 1 ? t('extOneServer') : t('extServerCount', { n: num(servers.length) }))}</span>
      </div>
      <div class="dd-isc-panel-body ext-isc-stack">
        ${servers.length ? `<ul class="ext-isc-chan-list">${servers.map((server) => `<li class="ext-isc-chan">
          <div class="ext-isc-chan-main">
            <b>${esc(server.name)}</b>
            <span class="ext-isc-chan-target mono">${esc(server.host)}:${server.port}</span>
            <small class="ext-isc-chan-events">${esc(server.fromAddress)}${server.verifiedAt ? ` · ${esc(t('extVerified'))} ${fmtDate(server.verifiedAt)}` : ''}</small>
          </div>
          <div class="ext-isc-chan-actions">
            ${server.verifiedAt ? `<span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('extVerifiedShort'))}</span>` : `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t('extNotVerified'))}</span>`}
            <button class="dd-isc-action" type="button" data-server-action="test" data-id="${server.id}">${esc(t('extServerTest'))}</button>
            <button class="dd-isc-action is-danger" type="button" data-server-action="delete" data-id="${server.id}">${esc(t('extDelete'))}</button>
          </div>
        </li>`).join('')}</ul>` : `<p class="dd-isc-empty">${esc(t('extNoServers'))}</p>`}
        <div class="ext-isc-form is-open" id="ext-form-smtp-server">
          <h3 class="ext-isc-form-title">${esc(t('extAddServerLead'))}</h3>
          <div class="ext-isc-grid">
            <label class="field"><span>${esc(t('extServerName'))}</span><input id="ext-server-name" maxlength="120" autocomplete="off" /></label>
            <label class="field"><span>${esc(t('extServerHost'))}</span><input id="ext-server-host" maxlength="255" placeholder="smtp.example.com" autocomplete="off" /></label>
            <label class="field"><span>${esc(t('extServerPort'))}</span><input id="ext-server-port" type="number" min="1" max="65535" value="587" /></label>
            <label class="field"><span>${esc(t('extServerFrom'))}</span><input id="ext-server-from" type="email" maxlength="320" placeholder="alerts@example.com" autocomplete="off" /></label>
            <label class="field"><span>${esc(t('extServerUser'))}</span><input id="ext-server-user" autocomplete="off" maxlength="320" /></label>
            <label class="field"><span>${esc(t('extServerPass'))}</span><input id="ext-server-pass" type="password" autocomplete="new-password" maxlength="512" /></label>
          </div>
          <label class="check-label"><input type="checkbox" id="ext-server-secure" /> ${esc(t('extServerTls'))}</label>
        </div>
      </div>
      <div class="dd-isc-panel-foot is-end">
        <button class="btn btn-primary btn-sm" type="button" id="ext-server-create">${esc(t('extAddServer'))}</button>
      </div>
    </section>`;
  }

  function extEmailPanel(data, row) {
    const list = data.channels.email || [];
    const servers = data.emailServers || [];
    const base = `#/departments/${row.id}/extensions/email`;
    const serverName = (id) => (servers.find((server) => server.id === id)?.name) || t('extEmailDefaultRelay');
    return `<section class="dd-isc-panel ext-isc-panel" data-ext-panel="email-subs">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title">${esc(t('extEmailSubs'))}</h2>
          <p class="dd-isc-panel-sub">${esc(list.length === 1 ? t('extOneSubscription') : t('extSubscriptionCount', { n: num(list.length) }))}</p>
        </div>
        <a class="btn btn-primary btn-sm" href="${base}/new">${EXT_ICON_PLUS}<span>${esc(t('extAdd'))}</span></a>
      </div>
      <div class="dd-isc-panel-body">
        ${data.transports.email.configured ? '' : `<p class="ext-isc-callout">${esc(t('extSmtpMissing'))}</p>`}
        ${list.length ? `<ul class="ext-isc-chan-list">${list.map((sub) => `<li class="ext-isc-chan">
          <div class="ext-isc-chan-main">
            <b>${esc(sub.name)}</b>
            <span class="ext-isc-chan-target mono">${esc((sub.recipients || []).join(' · '))}</span>
            <small class="ext-isc-chan-events">${esc(serverName(sub.serverId))} · ${esc(sub.events && sub.events.length ? sub.events.join(', ') : t('extEventsAll'))}${sub.severities && sub.severities.length ? ` · ${esc(sub.severities.join(', '))}` : ''}</small>
          </div>
          <div class="ext-isc-chan-actions">
            ${sub.active ? `<span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('statusActive'))}</span>` : `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(t('statusSuspended'))}</span>`}
            <a class="dd-isc-action" href="${base}/${sub.id}">${esc(t('extEdit'))}</a>
            <button class="dd-isc-action" type="button" data-ext-action="test" data-ext="email" data-id="${sub.id}">${esc(t('extTest'))}</button>
            <button class="dd-isc-action" type="button" data-ext-action="${sub.active ? 'disable' : 'enable'}" data-ext="email" data-id="${sub.id}">${esc(sub.active ? t('extSuspend') : t('extResume'))}</button>
            <button class="dd-isc-action is-danger" type="button" data-ext-action="delete" data-ext="email" data-id="${sub.id}">${esc(t('extDelete'))}</button>
          </div>
        </li>`).join('')}</ul>` : extEmptyState(EXT_ICON_MAIL, t('extNoSubscriptions'), t('extSmtpMissing'))}
      </div>
    </section>`;
  }


  async function renderWebhookForm(content, row, subId) {
    const back = `#/departments/${row.id}/extensions`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/extensions`);
    } catch (failure) {
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const catalog = Array.isArray(data.events) ? data.events : [];
    const sub = subId === null ? null : (data.channels.webhook || []).find((item) => item.id === subId);
    if (subId !== null && !sub) {
      content.innerHTML = `
        <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
          <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extWebhookBack'))}</span></a>
          <section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('extSubscriptionNotFound'))}</p></div></section>
        </div>`;
      return;
    }
    extensionTab = 'webhook';
    const eventTotal = catalog.length;

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
        <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extWebhookBack'))}</span></a>
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(sub ? t('extEditWebhook') : t('extNewWebhook'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('extWebhookIntro'))}</p>
          </div>
        </header>

        <div class="ext-isc-form-layout">
          <div class="ext-isc-form-sections">
            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">1</span>${esc(t('extSecIdentity'))}</h2>
              </div>
              <div class="dd-isc-panel-body">
                <label class="field">
                  <span>${esc(t('extName'))}</span>
                  <input id="wh-name" maxlength="200" value="${sub ? esc(sub.name) : ''}" placeholder="e.g. SIEM Security Collector" autocomplete="off" />
                </label>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">2</span>${esc(t('extSecEndpoint'))}</h2>
              </div>
              <div class="dd-isc-panel-body ext-isc-stack">
                <label class="field">
                  <span>${esc(t('extUrl'))}</span>
                  <input id="wh-url" class="mono" type="url" maxlength="2048" value="${sub ? esc(sub.url) : ''}" placeholder="https://siem.example/v1/webhooks/ingest" autocomplete="off" />
                </label>
                <label class="field">
                  <span>${esc(t('extSecretTitle'))}</span>
                  <input id="wh-secret" class="mono" type="text" value="" placeholder="${esc(t('extSecretPlaceholder'))}" readonly disabled />
                  <small class="hint">${esc(sub ? t('extSecretHint') : `${t('extSecretAuto')} ${t('extSecretHint')}`)}</small>
                </label>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">3</span>${esc(t('extSecEvents'))}</h2>
                <span class="dd-isc-pill is-muted" id="wh-events-pill">${esc(t('extEventsAll'))}</span>
              </div>
              <div class="dd-isc-panel-body ext-isc-stack">
                <div class="dd-isc-row-actions">
                  <button class="btn btn-ghost btn-sm" type="button" id="wh-events-all">${esc(t('extSelectAllEvents'))}</button>
                  <button class="btn btn-ghost btn-sm" type="button" id="wh-events-clear">${esc(t('extClearEvents'))}</button>
                </div>
                ${catalog.length
                  ? extEventGroups('wh-events', catalog, sub ? (sub.events || []) : [])
                  : `<p class="muted">${esc(t('extEventsUnavailable') || 'Event catalog unavailable.')}</p>`}
                <small class="hint">${esc(t('extEventsChipsHint'))}</small>
                <div class="field ext-field-block">
                  <span>${esc(t('extSeverityFilter'))}</span>
                  ${extSeverityChips('wh-severities', sub ? (sub.severities || []) : [])}
                  <small class="hint">${esc(t('extSeverityHint'))}</small>
                </div>
              </div>
            </section>
          </div>

          <aside class="ext-isc-summary dd-isc-panel">
            <div class="dd-isc-panel-head"><h2 class="dd-isc-panel-title">${esc(t('extSummary'))}</h2></div>
            <div class="dd-isc-panel-body">
              <div class="ext-isc-summary-row"><span>${esc(t('extEndpointSummary'))}</span><b id="wh-sum-endpoint">—</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extSigningSummary'))}</span><b>${esc(t('extSigningAlgo'))}</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extEvents'))}</span><b id="wh-sum-events">${esc(t('extEventsAll'))}</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extRetries'))}</span><b>${esc(t('extRetriesValue'))}</b></div>
              <p class="form-error" id="wh-error" role="alert" hidden></p>
            </div>
            <div class="dd-isc-panel-foot">
              <div class="ext-isc-summary-actions">
                <button class="btn btn-primary" id="wh-save" type="button">${esc(sub ? t('save') : t('extAdd'))}</button>
                <a class="btn btn-ghost" href="${back}">${esc(t('cancel'))}</a>
              </div>
            </div>
          </aside>
        </div>
      </div>`;

    const error = $('#wh-error');
    const fail = (message) => {
      error.hidden = false;
      error.textContent = message;
    };

    function updateSummary() {
      const url = ($('#wh-url')?.value || '').trim();
      let endpointLabel = '—';
      if (url) {
        try { endpointLabel = new URL(url).host || url; }
        catch { endpointLabel = url.slice(0, 28) || '—'; }
      }
      const selected = content.querySelectorAll('#wh-events input:checked').length;
      const set = (selector, value) => {
        const node = $(selector);
        if (node) node.textContent = value;
      };
      set('#wh-sum-endpoint', endpointLabel);
      set('#wh-sum-events', selected ? String(selected) : t('extEventsAll'));
      set('#wh-events-pill', selected
        ? `${selected} / ${eventTotal}`
        : `${t('extEventsAll')}${eventTotal ? ` (${eventTotal})` : ''}`);
      content.querySelectorAll('#wh-events .ext-event-group').forEach((group) => {
        const count = group.querySelectorAll('input:checked').length;
        const node = group.querySelector('[data-group-count]');
        if (node) node.textContent = String(count);
        group.dataset.state = count ? 'has-selection' : '';
      });
    }
    updateSummary();

    content.querySelectorAll('#wh-events input').forEach((input) => {
      input.addEventListener('change', updateSummary);
    });
    $('#wh-url')?.addEventListener('input', updateSummary);
    $('#wh-events-all')?.addEventListener('click', () => {
      content.querySelectorAll('#wh-events input').forEach((box) => { box.checked = true; });
      updateSummary();
    });
    $('#wh-events-clear')?.addEventListener('click', () => {
      content.querySelectorAll('#wh-events input').forEach((box) => { box.checked = false; });
      updateSummary();
    });

    $('#wh-save').addEventListener('click', async () => {
      const name = $('#wh-name').value.trim();
      const url = $('#wh-url').value.trim();
      const events = Array.from(content.querySelectorAll('#wh-events input:checked')).map((box) => box.value);
      const severities = Array.from(content.querySelectorAll('#wh-severities input:checked')).map((box) => box.value);
      error.hidden = true;
      if (!name || !url) {
        fail(t('extWebhookRequired'));
        return;
      }
      const button = $('#wh-save');
      button.disabled = true;
      try {
        const result = await api(`/workspaces/${row.id}/extensions/webhooks${sub ? `/${sub.id}` : ''}`, {
          method: sub ? 'PATCH' : 'POST',
          body: JSON.stringify({ name, url, events, severities }),
        });
        if (!sub && result?.secret) {
          extensionSecret = { secret: result.secret };
        }
        extensionTab = 'webhook';
        toast(t('savedToast'));
        window.location.hash = back;
      } catch (failure) {
        fail(failure.message);
        button.disabled = false;
      }
    });

    content.querySelectorAll('#wh-name, #wh-url').forEach((input) => {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          $('#wh-save').click();
        }
      });
    });
  }


  async function renderEmailForm(content, row, subId) {
    const back = `#/departments/${row.id}/extensions`;
    let data;
    try {
      data = await api(`/workspaces/${row.id}/extensions`);
    } catch (failure) {
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const servers = data.emailServers || [];
    const sub = subId === null ? null : (data.channels.email || []).find((item) => item.id === subId);
    if (subId !== null && !sub) {
      content.innerHTML = `
        <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
          <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extEmailBack'))}</span></a>
          <section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('extSubscriptionNotFound'))}</p></div></section>
        </div>`;
      return;
    }
    extensionTab = 'email';

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
        <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extEmailBack'))}</span></a>
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(sub ? t('extEditEmailSub') : t('extNewEmailSub'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('extEmailSubs'))}</p>
          </div>
        </header>

        <div class="ext-isc-form-layout">
          <div class="ext-isc-form-sections">
            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">1</span>${esc(t('extSecIdentity'))}</h2>
              </div>
              <div class="dd-isc-panel-body">
                <label class="field">
                  <span>${esc(t('extName'))}</span>
                  <input id="email-name" maxlength="200" value="${sub ? esc(sub.name) : ''}" />
                </label>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">2</span>${esc(t('extSecRelay'))}</h2>
              </div>
              <div class="dd-isc-panel-body">
                <div class="chips dd-isc-chips" id="email-server">
                  <label class="chip"><input type="radio" name="email-server" value="" ${!sub || !sub.serverId ? 'checked' : ''} /><span>${esc(t('extEmailDefaultRelay'))}</span></label>
                  ${servers.map((server) => `<label class="chip"><input type="radio" name="email-server" value="${server.id}" ${sub && sub.serverId === server.id ? 'checked' : ''} /><span>${esc(server.name)} · ${esc(server.host)}</span></label>`).join('')}
                </div>
                <p class="hint">${esc(t('extEmailDefaultHint'))}</p>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">3</span>${esc(t('extSecRecipients'))}</h2>
                <span class="dd-isc-pill is-muted" id="email-recipients-pill">${num(sub ? (sub.recipients || []).length : 0)}</span>
              </div>
              <div class="dd-isc-panel-body">
                <label class="field">
                  <span>${esc(t('extRecipients'))}</span>
                  <textarea id="email-recipients" rows="3" maxlength="2000">${sub ? esc((sub.recipients || []).join('\n')) : ''}</textarea>
                  <small class="hint">${esc(t('extRecipientsHint'))}</small>
                </label>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">4</span>${esc(t('extSecEvents'))}</h2>
              </div>
              <div class="dd-isc-panel-body ext-isc-stack">
                ${extEventChips('email-events', data.events, sub ? (sub.events || []) : [])}
                <small class="hint">${esc(t('extEventsChipsHint'))}</small>
                <div class="field ext-field-block">
                  <span>${esc(t('extSeverityFilter'))}</span>
                  ${extSeverityChips('email-severities', sub ? (sub.severities || []) : [])}
                  <small class="hint">${esc(t('extSeverityHint'))}</small>
                </div>
              </div>
            </section>
          </div>

          <aside class="ext-isc-summary dd-isc-panel">
            <div class="dd-isc-panel-head"><h2 class="dd-isc-panel-title">${esc(t('extSummary'))}</h2></div>
            <div class="dd-isc-panel-body">
              <div class="ext-isc-summary-row"><span>${esc(t('extSecRelay'))}</span><b id="email-sum-server">—</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extSecRecipients'))}</span><b id="email-sum-recipients">0</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extEvents'))}</span><b id="email-sum-events">${esc(t('extEventsAll'))}</b></div>
              <p class="form-error" id="email-error" role="alert" hidden></p>
            </div>
            <div class="dd-isc-panel-foot">
              <div class="ext-isc-summary-actions">
                <button class="btn btn-primary" id="email-save" type="button">${esc(sub ? t('save') : t('extAdd'))}</button>
                <a class="btn btn-ghost" href="${back}">${esc(t('cancel'))}</a>
              </div>
            </div>
          </aside>
        </div>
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

  function extChannelPanel(kind, data, secret, row) {
    const labels = { webhook: t('extWebhook'), email: t('extEmail'), telegram: t('extTelegram') };
    const icons = { webhook: EXT_ICON_LINK, email: EXT_ICON_MAIL, telegram: EXT_ICON_TG };
    const list = data.channels[kind] || [];
    const count = list.length === 1 ? t('extChannelOne') : t('extChannelCount', { n: num(list.length) });
    const webhookBase = row ? `#/departments/${row.id}/extensions/webhook` : '';
    const addControl = kind === 'webhook' && webhookBase
      ? `<a class="btn btn-primary btn-sm" href="${webhookBase}/new">${EXT_ICON_PLUS}<span>${esc(t('extAdd'))}</span></a>`
      : `<button class="btn btn-primary btn-sm" type="button" data-ext-add="${kind}">${EXT_ICON_PLUS}<span>${esc(t('extAdd'))}</span></button>`;
    return `<section class="dd-isc-panel ext-isc-panel" data-ext-panel="${kind}">
      <div class="dd-isc-panel-head">
        <div>
          <h2 class="dd-isc-panel-title">${esc(labels[kind])}</h2>
          <p class="dd-isc-panel-sub">${esc(count)} · ${esc(t('extensionsNote'))}</p>
        </div>
        ${addControl}
      </div>
      <div class="dd-isc-panel-body ext-isc-stack">
        ${extTransportNote(kind, data)}
        ${kind === 'webhook' && secret ? `<div class="ext-isc-callout" role="status">
          <b>${esc(t('extSecretTitle'))}</b>
          <p class="hint">${esc(t('extSecretOnce'))}</p>
          <code class="secret-value">${esc(secret.secret)}</code>
        </div>` : ''}
        ${list.length ? `<ul class="ext-isc-chan-list">${list.map((channel) => {
          const rowHtml = extChannelRow(kind, channel);
          if (kind !== 'webhook' || !webhookBase) return rowHtml;
          return rowHtml.replace(
            '<div class="ext-isc-chan-actions">',
            `<div class="ext-isc-chan-actions"><a class="dd-isc-action" href="${webhookBase}/${channel.id}">${esc(t('extEdit'))}</a>`,
          );
        }).join('')}</ul>` : extEmptyState(icons[kind], t('extNoChannels'), t('extensionsNote'))}
        ${kind === 'webhook' ? '' : extChannelForm(kind)}
      </div>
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
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const pendingSecret = extensionSecret;
    extensionSecret = null;
    const tabIcons = {
      policy: EXT_ICON_SHIELD,
      transports: EXT_ICON_SLIDERS,
      webhook: EXT_ICON_LINK,
      email: EXT_ICON_MAIL,
      telegram: EXT_ICON_TG,
      ai: EXT_ICON_AI,
      health: EXT_ICON_PULSE,
    };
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
      <div class="dd-isc-section dd-isc-extensions">
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(t('secExtensions'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('extensionsSub'))}</p>
          </div>
        </header>

        <div class="ext-isc-tabs" role="tablist" aria-label="${esc(t('secExtensions'))}">
          ${tabs.map((tab) => `<button class="ext-isc-tab${tab.key === activeTab ? ' is-on' : ''}" type="button" role="tab" id="ext-tab-${tab.key}" aria-controls="ext-panel-${tab.key}" aria-selected="${tab.key === activeTab}" tabindex="${tab.key === activeTab ? 0 : -1}">${tabIcons[tab.key] || ''}<span>${esc(t(tab.label))}</span>${tab.count ? `<span class="ext-isc-tab-count">${num(tab.count)}</span>` : ''}</button>`).join('')}
        </div>

        <div class="ext-isc-panels">
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-policy" aria-labelledby="ext-tab-policy" tabindex="0" ${activeTab === 'policy' ? '' : 'hidden'}>
            ${extPolicyPanel(data)}
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-transports" aria-labelledby="ext-tab-transports" tabindex="0" ${activeTab === 'transports' ? '' : 'hidden'}>
            <div class="ext-isc-stack">
              ${extServersPanel(data)}
              ${extSmtpPanel(data)}
              ${extTelegramBotsPanel(data)}
            </div>
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-webhook" aria-labelledby="ext-tab-webhook" tabindex="0" ${activeTab === 'webhook' ? '' : 'hidden'}>
            ${extChannelPanel('webhook', data, pendingSecret, row)}
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-email" aria-labelledby="ext-tab-email" tabindex="0" ${activeTab === 'email' ? '' : 'hidden'}>
            ${extEmailPanel(data, row)}
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-telegram" aria-labelledby="ext-tab-telegram" tabindex="0" ${activeTab === 'telegram' ? '' : 'hidden'}>
            ${extTelegramPanel(data, row)}
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-ai" aria-labelledby="ext-tab-ai" tabindex="0" ${activeTab === 'ai' ? '' : 'hidden'}>
            ${extAiPanel(data)}
          </div>
          <div class="tabpanel ext-isc-tabpanel" role="tabpanel" id="ext-panel-health" aria-labelledby="ext-tab-health" tabindex="0" ${activeTab === 'health' ? '' : 'hidden'}>
            ${extHealthPanel(data)}
          </div>
        </div>
      </div>`;

    const selectTab = (key, focus = false) => {
      extensionTab = key;
      content.querySelectorAll('[role="tab"]').forEach((tab) => {
        const isActive = tab.id === `ext-tab-${key}`;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.tabIndex = isActive ? 0 : -1;
        tab.classList.toggle('is-on', isActive);
        if (isActive && focus) tab.focus();
      });
      content.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
        panel.hidden = panel.id !== `ext-panel-${key}`;
      });
    };

    content.querySelectorAll('[role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab.id.replace('ext-tab-', '')));
    });

    content.querySelector('.ext-isc-tabs')?.addEventListener('keydown', (event) => {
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

    content.querySelectorAll('.switch input, .ext-isc-switch input').forEach((input) => {
      input.addEventListener('change', () => {
        const state = input.closest('label')?.querySelector('.state');
        if (state) state.textContent = input.checked ? 'On' : 'Off';
        if (input.id === 'ext-ai-enabled') {
          content.querySelectorAll('#ext-panel-ai .ext-switches input').forEach((feature) => {
            feature.disabled = !input.checked;
            feature.closest('label')?.classList.toggle('is-disabled', !input.checked);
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
      content.innerHTML = `<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section>`;
      return;
    }
    const bots = data.telegramBots || [];
    const sub = subId === null ? null : (data.channels.telegram || []).find((item) => item.id === subId);
    if (subId !== null && !sub) {
      content.innerHTML = `
        <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
          <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extTgBack'))}</span></a>
          <section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('extSubscriptionNotFound'))}</p></div></section>
        </div>`;
      return;
    }
    // Returning through the back link lands on the Telegram tab, not on whichever
    // tab the operator last used.
    extensionTab = 'telegram';

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-extensions ext-isc-form-page">
        <a class="dd-isc-back ext-isc-back" href="${back}">${EXT_ICON_BACK}<span>${esc(t('extTgBack'))}</span></a>
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(sub ? t('extEditSubscription') : t('extNewSubscription'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('extTgSubscriptions'))}</p>
          </div>
        </header>

        <div class="ext-isc-form-layout">
          <div class="ext-isc-form-sections">
            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">1</span>${esc(t('extSecIdentity'))}</h2>
              </div>
              <div class="dd-isc-panel-body">
                <label class="field">
                  <span>${esc(t('extName'))}</span>
                  <input id="tg-name" maxlength="200" value="${sub ? esc(sub.name) : ''}" />
                </label>
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">2</span>${esc(t('extSecBot'))}</h2>
              </div>
              <div class="dd-isc-panel-body">
                ${bots.length ? extBotChips('tg-bot', bots, sub ? sub.botId : (bots[0]?.id ?? null)) : `<p class="ext-isc-callout">${esc(t('extNoBotsHint'))}</p>`}
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">3</span>${esc(t('extSecRecipients'))}</h2>
                <span class="dd-isc-pill is-muted" id="tg-recipients-pill">${num(sub ? (sub.chatIds || []).length : 0)}</span>
              </div>
              <div class="dd-isc-panel-body ext-isc-stack">
                <div class="field">
                  <span>${esc(t('extTgKnown'))}</span>
                  <div id="tg-picker" class="chat-picker"><p class="hint">${esc(t('extTgKnownLoading'))}</p></div>
                  <small class="hint" id="tg-selected"></small>
                  <small class="hint">${esc(t('extTgKnownHint'))}</small>
                </div>
                <div class="ext-divider"></div>
                <div class="ext-isc-grid">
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
              </div>
            </section>

            <section class="dd-isc-panel">
              <div class="dd-isc-panel-head">
                <h2 class="dd-isc-panel-title ext-isc-step"><span class="ext-isc-step-num">4</span>${esc(t('extSecEvents'))}</h2>
              </div>
              <div class="dd-isc-panel-body ext-isc-stack">
                ${extEventChips('tg-events', data.events, sub ? (sub.events || []) : [])}
                <small class="hint">${esc(t('extEventsChipsHint'))}</small>
                <div class="field ext-field-block">
                  <span>${esc(t('extSeverityFilter'))}</span>
                  ${extSeverityChips('tg-severities', sub ? (sub.severities || []) : [])}
                  <small class="hint">${esc(t('extSeverityHint'))}</small>
                </div>
              </div>
            </section>
          </div>

          <aside class="ext-isc-summary dd-isc-panel">
            <div class="dd-isc-panel-head"><h2 class="dd-isc-panel-title">${esc(t('extSummary'))}</h2></div>
            <div class="dd-isc-panel-body">
              <div class="ext-isc-summary-row"><span>${esc(t('extTgBot'))}</span><b id="tg-sum-bot">—</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extSecRecipients'))}</span><b id="tg-sum-chats">0</b></div>
              <div class="ext-isc-summary-row"><span>${esc(t('extEvents'))}</span><b id="tg-sum-events">${esc(t('extEventsAll'))}</b></div>
              <p class="form-error" id="tg-error" role="alert" hidden></p>
            </div>
            <div class="dd-isc-panel-foot">
              <div class="ext-isc-summary-actions">
                <button class="btn btn-primary" id="tg-save" type="button" ${bots.length ? '' : 'disabled'}>${esc(sub ? t('save') : t('extAdd'))}</button>
                <a class="btn btn-ghost" href="${back}">${esc(t('cancel'))}</a>
              </div>
            </div>
          </aside>
        </div>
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
          picker.innerHTML = `<p class="ext-isc-callout">${esc(t('extTgKnownUnavailable'))}</p>`;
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
        picker.innerHTML = `<p class="ext-isc-callout">${esc(failure.message)}</p>`;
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
    const ICON_UPLOAD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_TRASH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const workspaceKey = row.schemaName || `ws_${row.id}`;
    const suspendActive = row.status === 'active';
    content.innerHTML = `
      <div class="dd-isc-section dd-isc-settings">
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(t('secSettings'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('settingsSubDept'))}</p>
          </div>
        </header>

        <div class="dd-isc-settings-stack">
          <section class="dd-isc-panel" aria-label="${esc(t('ddSetNameLogo'))}">
            <div class="dd-isc-panel-head">
              <h3 class="dd-isc-panel-title">${esc(t('ddSetNameLogo'))}</h3>
              <span class="dd-isc-panel-meta mono" dir="ltr">${esc(t('ddSetIdLabel', { id: workspaceKey }))}</span>
            </div>
            <div class="dd-isc-panel-body dd-isc-settings-identity">
              <div class="dd-isc-logo-row">
                <span class="dd-isc-logo is-lg" aria-hidden="true">${logoMarkup(row, 64)}</span>
                <div class="dd-isc-logo-actions">
                  <div class="dd-isc-logo-label">${esc(t('deptLogo'))}</div>
                  <div class="dd-isc-row-actions">
                    <button class="dd-isc-action" data-detail-action="logo" type="button">${ICON_UPLOAD}<span>${esc(t('ddSetUploadLogo'))}</span></button>
                    ${row.logoDataUrl ? `<button class="dd-isc-action" id="dept-logo-clear" type="button">${esc(t('deptLogoRemove'))}</button>` : ''}
                  </div>
                  <p class="muted small">${esc(t('ddSetLogoHint'))}</p>
                </div>
              </div>
              <div class="dd-isc-settings-fields">
                <label class="field dd-isc-field-grow"><span>${esc(t('rvName'))}</span><input id="dept-name" maxlength="120" value="${esc(row.name)}" /></label>
                <label class="field"><span>${esc(t('ddSetWorkspaceKey'))}</span><input class="mono" id="dept-slug" readonly value="${esc(workspaceKey)}" /></label>
              </div>
            </div>
            <div class="dd-isc-panel-foot is-end">
              <button class="btn btn-primary" id="dept-rename" type="button">${esc(t('ddSetSave'))}</button>
            </div>
            <input type="file" accept="image/png,image/jpeg,image/webp" id="detail-logo-input" hidden />
          </section>

          <section class="dd-isc-panel" aria-label="${esc(t('statusTitle'))}">
            <div class="dd-isc-panel-head">
              <h3 class="dd-isc-panel-title">${esc(t('statusTitle'))}</h3>
              ${statusPill(row)}
            </div>
            <div class="dd-isc-panel-body dd-isc-settings-row">
              <div>
                <div class="dd-isc-settings-lead">${esc(suspendActive ? t('ddSetSuspendTitle') : t('ddSetActivateTitle'))}</div>
                <p class="muted small">${esc(t('statusSub'))}</p>
                ${row.isDefault ? `<p class="dd-isc-empty">${esc(t('defaultDeptNote'))}</p>` : ''}
              </div>
              <button class="btn${suspendActive ? '' : ' btn-primary'}" data-detail-action="${suspendActive ? 'suspend' : 'activate'}" type="button" ${row.isDefault && suspendActive ? 'disabled' : ''}>${esc(suspendActive ? t('deptSuspend') : t('deptActivate'))}</button>
            </div>
          </section>

          <section class="dd-isc-panel is-danger" aria-label="${esc(t('ddSetDanger'))}">
            <div class="dd-isc-panel-head is-danger">
              <h3 class="dd-isc-panel-title">${esc(t('ddSetDanger'))}</h3>
            </div>
            <div class="dd-isc-panel-body dd-isc-settings-row">
              <div>
                <div class="dd-isc-settings-lead">${esc(t('ddSetDeleteTitle'))}</div>
                <p class="muted small">${esc(t('ddSetDeleteHint', { assets: num(row.assetCount), findings: num(row.findings) }))}</p>
                ${row.isDefault ? `<p class="dd-isc-empty">${esc(t('defaultDeptNote'))}</p>` : ''}
              </div>
              <button class="btn btn-danger" data-detail-action="delete" type="button" ${row.isDefault ? 'disabled' : ''}>${ICON_TRASH}<span>${esc(t('deptDelete'))}</span></button>
            </div>
          </section>
        </div>
      </div>`;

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

  function deptAuditOutcomeTone(outcome) {
    if (outcome === 'success') return 'ok';
    if (outcome === 'denied') return 'warn';
    return 'fail';
  }

  function deptAuditOutcomeLabel(outcome) {
    if (outcome === 'success') return t('outcomeSuccess');
    if (outcome === 'denied') return t('outcomeDenied');
    return t('outcomeFailure');
  }

  function deptAuditIsFailure(entry) {
    return entry && entry.outcome && entry.outcome !== 'success';
  }

  function deptAuditShortHash(value) {
    const text = String(value || '');
    if (!text) return '—';
    if (text.length <= 28) return text;
    return `${text.slice(0, 18)}…${text.slice(-6)}`;
  }

  async function renderDeptActivity(content, row) {
    const ICON_ACT = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.5 12.2 2.4 2.4 4.8-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_WARN = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 2.5 19.5h19L12 3Z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8"/><path d="M12 10v4M12 17h.01" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg>';
    const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.8"/><path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_DL = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const PAGE_SIZE = 10;
    const ui = { from: '', to: '', q: '', filter: 'all', page: 1, entries: [], chain: null, loading: false, error: '' };

    const query = (extra = {}) => {
      const params = new URLSearchParams({ limit: '50', workspaceId: String(row.id), ...extra });
      if (ui.from) params.set('from', new Date(`${ui.from}T00:00:00`).toISOString());
      if (ui.to) params.set('to', new Date(`${ui.to}T23:59:59`).toISOString());
      return params.toString();
    };

    const filtered = () => {
      const q = ui.q.trim().toLowerCase();
      return ui.entries.filter((entry) => {
        if (ui.filter === 'ok' && entry.outcome !== 'success') return false;
        if (ui.filter === 'fail' && !deptAuditIsFailure(entry)) return false;
        if (!q) return true;
        const hay = [
          entry.actorUsername,
          entry.action,
          entry.summary,
          entry.reason,
          entry.targetType,
          entry.targetId,
          entry.outcome,
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });
    };

    const paint = () => {
      const list = filtered();
      const okCount = ui.entries.filter((entry) => entry.outcome === 'success').length;
      const failCount = ui.entries.filter(deptAuditIsFailure).length;
      const rate = ui.entries.length ? Math.round((okCount / ui.entries.length) * 100) : 0;
      const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE) || 1);
      if (ui.page > pageCount) ui.page = pageCount;
      if (ui.page < 1) ui.page = 1;
      const start = (ui.page - 1) * PAGE_SIZE;
      const pageRows = list.slice(start, start + PAGE_SIZE);
      const from = list.length ? start + 1 : 0;
      const to = Math.min(start + PAGE_SIZE, list.length);
      let chainLabel = t('ddActChainUnchecked');
      let chainTone = '';
      let chainHint = t('verifyChain');
      if (ui.chain) {
        if (ui.chain.ok) {
          chainLabel = t('ddActChainVerified');
          chainTone = 'is-ok';
          chainHint = t('chainOk', { n: num(ui.chain.checked) });
        } else {
          chainLabel = t('ddActChainBroken');
          chainTone = 'is-crit';
          chainHint = t('chainBroken', { id: ui.chain.brokenAt, reason: ui.chain.reason || '' });
        }
      }
      const rangeLabel = [ui.from, ui.to].filter(Boolean).join(' – ') || t('deptAll');

      content.innerHTML = `
        <div class="dd-isc-section dd-isc-activity">
          <header class="dd-isc-section-head">
            <div>
              <h2 class="dd-isc-section-title">${esc(t('secActivity'))}</h2>
              <p class="dd-isc-section-sub">${esc(t('ddActMonitorSub'))}</p>
            </div>
            <div class="dd-isc-section-actions">
              <button class="btn btn-sm" id="dept-audit-verify" type="button">${ICON_SHIELD}<span>${esc(t('verifyChain'))}</span></button>
              <button class="btn btn-sm" id="dept-audit-json" type="button">${ICON_DL}<span>${esc(t('exportJson'))}</span></button>
              <button class="btn btn-sm btn-primary" id="dept-audit-csv" type="button">${ICON_DL}<span>${esc(t('exportCsv'))}</span></button>
            </div>
          </header>

          <section class="dd-isc-kpis is-four" aria-label="${esc(t('secActivity'))}">
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddActTotal'))}</span>
                <b class="dd-isc-kpi-value" dir="ltr">${ui.loading ? '…' : num(ui.entries.length)}</b>
                <small>${esc(rangeLabel)}</small>
              </div>
              <span class="dd-isc-kpi-icon is-brand" aria-hidden="true">${ICON_ACT}</span>
            </article>
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddActSucceeded'))}</span>
                <b class="dd-isc-kpi-value is-ok" dir="ltr">${ui.loading ? '…' : num(okCount)}</b>
                <small>${esc(t('ddActRate', { n: num(rate) }))}</small>
              </div>
              <span class="dd-isc-kpi-icon is-ok" aria-hidden="true">${ICON_OK}</span>
            </article>
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddActFailed'))}</span>
                <b class="dd-isc-kpi-value is-crit" dir="ltr">${ui.loading ? '…' : num(failCount)}</b>
                <small>${esc(failCount ? t('ddActInvestigate') : t('outcomeSuccess'))}</small>
              </div>
              <span class="dd-isc-kpi-icon is-danger" aria-hidden="true">${ICON_WARN}</span>
            </article>
            <article class="dd-isc-kpi">
              <div>
                <span class="dd-isc-kpi-label">${esc(t('ddActChain'))}</span>
                <b class="dd-isc-kpi-value ${chainTone}">${esc(chainLabel)}</b>
                <small>${esc(chainHint)}</small>
              </div>
              <span class="dd-isc-kpi-icon ${ui.chain?.ok ? 'is-ok' : ''}" aria-hidden="true">${ICON_SHIELD}</span>
            </article>
          </section>

          <section class="dd-isc-panel" aria-labelledby="dept-audit-title">
            <div class="dd-isc-toolbar">
              <div class="dd-isc-toolbar-start">
                <label class="dd-isc-search">
                  <span class="dd-isc-search-icon" aria-hidden="true">${ICON_SEARCH}</span>
                  <input id="dept-audit-q" type="search" placeholder="${esc(t('ddActSearchPh'))}" value="${esc(ui.q)}" autocomplete="off" />
                </label>
                <label class="field reg-date"><span>${esc(t('colFrom'))}</span><input id="dept-audit-from" type="date" value="${esc(ui.from)}" /></label>
                <label class="field reg-date"><span>${esc(t('colTo'))}</span><input id="dept-audit-to" type="date" value="${esc(ui.to)}" /></label>
                <button class="btn btn-sm" id="dept-audit-refresh" type="button">${esc(t('apply'))}</button>
              </div>
              <div class="dd-isc-toolbar-end">
                <div class="dd-isc-filters" role="group" aria-label="${esc(t('secActivity'))}">
                  <button type="button" class="dd-isc-filter${ui.filter === 'all' ? ' is-on' : ''}" data-act-filter="all" aria-pressed="${ui.filter === 'all'}">${esc(t('ddActFilterAll'))} (${num(ui.entries.length)})</button>
                  <button type="button" class="dd-isc-filter${ui.filter === 'ok' ? ' is-on' : ''}" data-act-filter="ok" aria-pressed="${ui.filter === 'ok'}">${esc(t('ddActFilterOk'))} (${num(okCount)})</button>
                  <button type="button" class="dd-isc-filter${ui.filter === 'fail' ? ' is-on' : ''}" data-act-filter="fail" aria-pressed="${ui.filter === 'fail'}">${esc(t('ddActFilterFail'))} (${num(failCount)})</button>
                </div>
                <a class="dd-isc-link" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
              </div>
            </div>
            <div class="dd-isc-table-wrap">
              <table class="dd-isc-table dd-isc-activity-table">
                <thead>
                  <tr>
                    <th>${esc(t('colTime'))}</th>
                    <th>${esc(t('colActor'))}</th>
                    <th>${esc(t('colEntry'))}</th>
                    <th>${esc(t('colOutcome'))}</th>
                    <th>${esc(t('colReason'))}</th>
                    <th class="num">${esc(t('ddActHandling'))}</th>
                  </tr>
                </thead>
                <tbody id="dept-audit-body">
                  ${ui.loading
                    ? `<tr><td colspan="6" class="muted">${esc(t('ovLoading'))}</td></tr>`
                    : ui.error
                      ? `<tr><td colspan="6" class="muted">${esc(ui.error)}</td></tr>`
                      : pageRows.length
                        ? pageRows.map((entry) => {
                          const fail = deptAuditIsFailure(entry);
                          const href = `#/departments/${row.id}/activity/${entry.id}`;
                          const target = entry.targetType
                            ? `${entry.targetType}${entry.targetId ? `#${entry.targetId}` : ''}`
                            : '';
                          return `<tr class="${fail ? 'is-fail' : ''}">
                            <td class="mono muted" dir="ltr">${esc(fmtDate(entry.occurredAt || entry.createdAt))}</td>
                            <td><b>${esc(entry.actorUsername || '—')}</b></td>
                            <td>
                              <span class="mono ${fail ? 'is-fail-text' : ''}">${esc(entry.action)}</span>
                              ${target ? `<span class="muted"> ${esc(target)}</span>` : ''}
                              ${entry.summary ? `<div class="entry-summary">${esc(entry.summary)}</div>` : ''}
                            </td>
                            <td><span class="dd-isc-pill ${deptAuditOutcomeTone(entry.outcome) === 'ok' ? 'is-ok' : deptAuditOutcomeTone(entry.outcome) === 'warn' ? 'is-warn' : 'is-fail'}"><i aria-hidden="true"></i>${esc(deptAuditOutcomeLabel(entry.outcome))}</span></td>
                            <td class="muted">${esc(entry.reason || '—')}</td>
                            <td class="num"><a class="dd-isc-link ${fail ? 'is-fail-link' : ''}" href="${esc(href)}">${esc(fail ? t('ddActInvestigate') : t('ddActInspect'))}</a></td>
                          </tr>`;
                        }).join('')
                        : `<tr><td colspan="6" class="muted">${esc(t('noEntries'))}</td></tr>`}
                </tbody>
              </table>
            </div>
            <div class="dd-isc-pager">
              <span>${esc(t('ddActShowing', { from: num(from), to: num(to), total: num(list.length) }))}</span>
              <div class="dd-isc-pager-nav">
                <button type="button" class="dd-isc-page-btn" id="dept-audit-prev" ${ui.page <= 1 ? 'disabled' : ''}>${esc(t('ddPrev'))}</button>
                <span class="dd-isc-page-ind" dir="ltr">${num(ui.page)} / ${num(pageCount)}</span>
                <button type="button" class="dd-isc-page-btn" id="dept-audit-next" ${ui.page >= pageCount ? 'disabled' : ''}>${esc(t('ddNext'))}</button>
              </div>
            </div>
            <p class="dd-isc-note-line" id="dept-audit-note"></p>
          </section>
        </div>`;

      const bind = () => {
        const search = content.querySelector('#dept-audit-q');
        search?.addEventListener('input', () => {
          ui.q = search.value;
          ui.page = 1;
          paint();
          const next = content.querySelector('#dept-audit-q');
          if (next) {
            next.focus();
            const end = next.value.length;
            next.setSelectionRange(end, end);
          }
        });
        $('#dept-audit-from')?.addEventListener('change', (event) => { ui.from = event.target.value; });
        $('#dept-audit-to')?.addEventListener('change', (event) => { ui.to = event.target.value; });
        $('#dept-audit-refresh')?.addEventListener('click', () => { ui.page = 1; void load(); });
        content.querySelectorAll('[data-act-filter]').forEach((button) => {
          button.addEventListener('click', () => {
            ui.filter = button.dataset.actFilter;
            ui.page = 1;
            paint();
          });
        });
        $('#dept-audit-prev')?.addEventListener('click', () => { ui.page -= 1; paint(); });
        $('#dept-audit-next')?.addEventListener('click', () => { ui.page += 1; paint(); });
        $('#dept-audit-verify')?.addEventListener('click', async () => {
          try {
            const result = await api(`/audit/verify?${query()}`);
            ui.chain = result;
            paint();
            const note = $('#dept-audit-note');
            if (note) {
              note.textContent = result.ok
                ? t('chainOk', { n: num(result.checked) })
                : t('chainBroken', { id: result.brokenAt, reason: result.reason || '' });
            }
          } catch (failure) {
            const note = $('#dept-audit-note');
            if (note) note.textContent = failure.message;
          }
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
        $('#dept-audit-json')?.addEventListener('click', () => void download(''));
        $('#dept-audit-csv')?.addEventListener('click', () => void download('csv'));
      };
      bind();
    };

    const load = async () => {
      ui.loading = true;
      ui.error = '';
      paint();
      try {
        const result = await api(`/audit?${query()}`);
        ui.entries = result.entries || [];
      } catch (failure) {
        ui.entries = [];
        ui.error = failure.message;
      } finally {
        ui.loading = false;
        paint();
      }
    };

    await load();
  }

  async function renderDeptActivityIncident(content, row, selector) {
    const back = `<a class="dd-isc-back" href="#/departments/${row.id}/activity"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg><span>${esc(t('ddActBack'))}</span></a>`;
    content.innerHTML = `<div class="dd-isc-section dd-isc-incident">${back}<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('ovLoading'))}</p></div></section></div>`;
    let entries = [];
    try {
      const result = await api(`/audit?${new URLSearchParams({ limit: '50', workspaceId: String(row.id) })}`);
      entries = result.entries || [];
    } catch (failure) {
      content.innerHTML = `<div class="dd-isc-section dd-isc-incident">${back}<section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(failure.message)}</p></div></section></div>`;
      return;
    }

    const failures = entries.filter(deptAuditIsFailure);
    let entry = null;
    if (/^\d+$/.test(selector)) {
      const id = Number(selector);
      entry = entries.find((item) => Number(item.id) === id) || null;
      if (!entry) {
        try {
          const rich = await api(`/audit/events/${id}?workspaceId=${row.id}`);
          entry = asAuditLogItem(rich, 'domain');
        } catch {
          entry = null;
        }
      }
    } else {
      entry = failures[0] || null;
    }

    if (!entry) {
      content.innerHTML = `
        <div class="dd-isc-section dd-isc-incident">
          ${back}
          <section class="dd-isc-panel"><div class="dd-isc-panel-body"><p class="muted">${esc(t('ddActNoIncident'))}</p></div></section>
        </div>`;
      return;
    }

    let rich = entry;
    try {
      const event = await api(`/audit/events/${entry.id}?workspaceId=${row.id}`);
      rich = { ...entry, ...asAuditLogItem(event, 'domain'), prevHash: entry.prevHash, hash: entry.hash || event.hash };
    } catch {
      rich = entry;
    }

    const related = failures.length ? failures : entries.filter((item) => item.action === entry.action).slice(0, 8);
    const storageKey = `cvem-incident-handling:${row.id}:${entry.id}`;
    let handling = { status: 'investigating', handler: '', notes: '' };
    try {
      handling = { ...handling, ...JSON.parse(sessionStorage.getItem(storageKey) || '{}') };
    } catch { /* ignore */ }

    let handlers = [];
    try {
      const directory = await api('/users/directory');
      handlers = (Array.isArray(directory) ? directory : [])
        .map((user) => {
          const membership = (user.memberships || []).find((m) => m.workspaceId === row.id);
          return membership ? { id: user.id, username: user.username, displayName: user.displayName || user.username, role: membership.role } : null;
        })
        .filter(Boolean);
    } catch { handlers = []; }
    if (!handling.handler && handlers[0]) handling.handler = String(handlers[0].id);

    const title = [rich.action, rich.targetType].filter(Boolean).join(' · ') || rich.action || t('secActivity');
    const when = fmtDate(rich.occurredAt || rich.createdAt);
    const endpoint = [rich.httpMethod, rich.requestPath || rich.endpoint].filter(Boolean).join(' ')
      || (rich.targetType ? `${rich.targetType}${rich.targetId ? `#${rich.targetId}` : ''}` : '—');
    const latency = [
      rich.durationMs != null ? `${num(rich.durationMs)} ms` : null,
      rich.httpStatus != null ? `HTTP ${rich.httpStatus}` : null,
      rich.outcome && rich.outcome !== 'success' ? deptAuditOutcomeLabel(rich.outcome) : null,
    ].filter(Boolean).join(' · ') || '—';
    const payloadObject = {
      eventId: rich.id,
      workspaceId: row.id,
      actor: rich.actorUsername || null,
      action: rich.action,
      target: rich.targetType,
      targetId: rich.targetId,
      outcome: rich.outcome,
      reason: rich.reason,
      summary: rich.summary,
      requestId: rich.requestId,
      httpStatus: rich.httpStatus ?? null,
      durationMs: rich.durationMs ?? null,
      requestPayload: rich.requestPayload ?? null,
      responsePayload: rich.responsePayload ?? null,
      metadata: rich.metadata ?? null,
    };
    const payloadText = JSON.stringify(payloadObject, null, 2);
    const initial = String(rich.actorUsername || '?').trim().slice(0, 1).toUpperCase();
    const statusOptions = [
      ['investigating', t('ddActStatusInvestigating')],
      ['resolved', t('ddActStatusResolved')],
      ['escalated', t('ddActStatusEscalated')],
      ['false', t('ddActStatusFalse')],
    ];

    const paint = () => {
      content.innerHTML = `
        <div class="dd-isc-section dd-isc-incident">
          ${back}
          <header class="dd-isc-incident-hero">
            <div>
              <div class="dd-isc-title-row">
                <h2 class="dd-isc-incident-title mono">${esc(title)}</h2>
                <span class="dd-isc-pill ${deptAuditOutcomeTone(rich.outcome) === 'ok' ? 'is-ok' : 'is-fail'}"><i aria-hidden="true"></i>${esc(deptAuditOutcomeLabel(rich.outcome))}</span>
                ${rich.reason ? `<span class="dd-isc-pill is-warn"><i aria-hidden="true"></i>${esc(rich.reason)}</span>` : ''}
              </div>
              <p class="dd-isc-sub">
                <span>${esc(t('colEntry'))} <b class="mono" dir="ltr">#${esc(String(rich.id))}</b></span>
                <span aria-hidden="true">·</span>
                <span>${esc(t('colActor'))} <b>${esc(rich.actorUsername || '—')}</b></span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">${esc(when)}</span>
              </p>
            </div>
          </header>

          <div class="dd-isc-incident-grid">
            <div class="dd-isc-col dd-isc-col-main">
              <section class="dd-isc-panel" aria-labelledby="dd-inc-diag">
                <div class="dd-isc-panel-head">
                  <h3 class="dd-isc-panel-title" id="dd-inc-diag">${esc(t('ddActDiagnostics'))}</h3>
                  <span class="dd-isc-panel-meta mono" dir="ltr">${esc(row.schemaName || `ws_${row.id}`)} · ${esc(row.name)}</span>
                </div>
                <div class="dd-isc-panel-body">
                  <div class="dd-isc-facts-3">
                    <div>
                      <span class="dd-isc-kpi-label">${esc(t('ddActActor'))}</span>
                      <div class="dd-isc-actor-line">
                        <span class="dd-isc-avatar" aria-hidden="true">${esc(initial)}</span>
                        <b>${esc(rich.actorUsername || '—')}</b>
                      </div>
                    </div>
                    <div>
                      <span class="dd-isc-kpi-label">${esc(t('ddActEndpoint'))}</span>
                      <div class="mono">${esc(endpoint)}</div>
                    </div>
                    <div>
                      <span class="dd-isc-kpi-label">${esc(t('ddActLatency'))}</span>
                      <div class="mono ${deptAuditIsFailure(rich) ? 'is-fail-text' : ''}">${esc(latency)}</div>
                    </div>
                  </div>
                  <div class="dd-isc-payload">
                    <div class="dd-isc-kpi-label">${esc(t('ddActPayload'))}</div>
                    <pre class="dd-isc-pre" dir="ltr">${esc(payloadText)}</pre>
                  </div>
                </div>
              </section>

              <section class="dd-isc-panel" aria-labelledby="dd-inc-chain">
                <div class="dd-isc-panel-head">
                  <h3 class="dd-isc-panel-title" id="dd-inc-chain">${esc(t('ddActChainPanel'))}</h3>
                  <span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('ddActChainIntact'))}</span>
                </div>
                <div class="dd-isc-panel-body dd-isc-hash-grid">
                  <div class="dd-isc-hash-card">
                    <span class="dd-isc-kpi-label">${esc(t('ddActPrevHash'))}</span>
                    <div class="mono" dir="ltr" title="${esc(rich.prevHash || '')}">${esc(deptAuditShortHash(rich.prevHash))}</div>
                  </div>
                  <div class="dd-isc-hash-card">
                    <span class="dd-isc-kpi-label">${esc(t('ddActCurrHash'))}</span>
                    <div class="mono" dir="ltr" title="${esc(rich.hash || '')}">${esc(deptAuditShortHash(rich.hash))}</div>
                  </div>
                </div>
              </section>
            </div>

            <div class="dd-isc-col dd-isc-col-side">
              <section class="dd-isc-panel" aria-labelledby="dd-inc-handle">
                <div class="dd-isc-panel-head">
                  <h3 class="dd-isc-panel-title" id="dd-inc-handle">${esc(t('ddActHandlingTitle'))}</h3>
                </div>
                <div class="dd-isc-panel-body dd-isc-handling">
                  <div>
                    <span class="dd-isc-chooser-label" id="dd-inc-status-label">${esc(t('ddActResolution'))}</span>
                    <div class="dd-isc-chips" role="radiogroup" aria-labelledby="dd-inc-status-label">
                      ${statusOptions.map(([value, label]) => `
                        <label class="chip">
                          <input type="radio" name="inc-status" value="${esc(value)}" ${handling.status === value ? 'checked' : ''} />
                          <span>${esc(label)}</span>
                        </label>`).join('')}
                    </div>
                  </div>
                  <div>
                    <span class="dd-isc-chooser-label" id="dd-inc-handler-label">${esc(t('ddActHandler'))}</span>
                    <div class="dd-isc-chips" role="radiogroup" aria-labelledby="dd-inc-handler-label">
                      ${(handlers.length ? handlers : [{ id: '', username: rich.actorUsername || '—', displayName: rich.actorUsername || '—', role: '' }]).map((user) => `
                        <label class="chip">
                          <input type="radio" name="inc-handler" value="${esc(String(user.id))}" ${String(handling.handler) === String(user.id) ? 'checked' : ''} />
                          <span>${esc(user.displayName || user.username)}${user.role ? ` (${esc(t(`role_${user.role}`))})` : ''}</span>
                        </label>`).join('')}
                    </div>
                  </div>
                  <label class="field">
                    <span>${esc(t('ddActNotes'))}</span>
                    <textarea id="inc-notes" rows="3" placeholder="${esc(t('ddActNotesPh'))}">${esc(handling.notes || '')}</textarea>
                  </label>
                  <button class="btn btn-primary" id="inc-save" type="button">${esc(t('ddActSaveHandling'))}</button>
                  <p class="muted small">${esc(t('ddActHandlingLocal'))}</p>
                </div>
              </section>

              <section class="dd-isc-panel" aria-labelledby="dd-inc-related">
                <div class="dd-isc-panel-head">
                  <h3 class="dd-isc-panel-title" id="dd-inc-related">${esc(t('ddActRelated'))}</h3>
                  <span class="dd-isc-count">${esc(t('ddActRelatedCount', { n: num(related.length) }))}</span>
                </div>
                <div class="dd-isc-related">
                  ${related.length
                    ? related.map((item) => {
                      const current = Number(item.id) === Number(rich.id);
                      return `<a class="dd-isc-related-row${current ? ' is-current' : ''}" href="#/departments/${row.id}/activity/${item.id}">
                        <span>
                          <b class="mono" dir="ltr">${esc(fmtDate(item.occurredAt || item.createdAt))}</b>
                          <small>${esc(item.action)}${item.reason ? ` · ${esc(item.reason)}` : ''}</small>
                        </span>
                        <span class="${current ? 'is-brand-text' : 'is-fail-text'}">${esc(current ? t('ddActViewing') : deptAuditOutcomeLabel(item.outcome))}</span>
                      </a>`;
                    }).join('')
                    : `<p class="dd-isc-empty">${esc(t('noEntries'))}</p>`}
                </div>
              </section>
            </div>
          </div>
        </div>`;

      $('#inc-save')?.addEventListener('click', () => {
        const status = content.querySelector('input[name="inc-status"]:checked')?.value || 'investigating';
        const handler = content.querySelector('input[name="inc-handler"]:checked')?.value || '';
        const notes = $('#inc-notes')?.value || '';
        handling = { status, handler, notes };
        sessionStorage.setItem(storageKey, JSON.stringify(handling));
        toast(t('savedToast'));
      });
    };

    paint();
  }

  async function renderDeptReports(content, row) {
    const ICON_CHART = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19V5M4 19h16M8 15v-3M12 15V8M16 15v-5" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"/></svg>';
    const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6v5.6c0 4.4 3 7.6 7.5 9.4 4.5-1.8 7.5-5 7.5-9.4V6L12 3Z" stroke="currentColor" stroke-width="1.7"/><path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    const ICON_DL = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
    let eventCount = null;
    let latestHash = '';
    try {
      const result = await api(`/audit?${new URLSearchParams({ limit: '50', workspaceId: String(row.id) })}`);
      const entries = result.entries || [];
      eventCount = entries.length;
      latestHash = entries[0]?.hash || '';
    } catch {
      eventCount = null;
    }

    content.innerHTML = `
      <div class="dd-isc-section dd-isc-reports">
        <header class="dd-isc-section-head">
          <div>
            <h2 class="dd-isc-section-title">${esc(t('secReports'))}</h2>
            <p class="dd-isc-section-sub">${esc(t('reportsSub'))}</p>
          </div>
        </header>

        <section class="dd-isc-report-grid" aria-label="${esc(t('secReports'))}">
          <article class="dd-isc-panel dd-isc-report-card">
            <div class="dd-isc-panel-head">
              <div class="dd-isc-report-title">
                <span class="dd-isc-kpi-icon is-brand" aria-hidden="true">${ICON_CHART}</span>
                <h3 class="dd-isc-panel-title">${esc(t('reportSummary'))}</h3>
              </div>
              <span class="dd-isc-panel-meta">${esc(t('ddRepCsvSnap'))}</span>
            </div>
            <div class="dd-isc-panel-body">
              <p class="muted small">${esc(t('reportSummarySub'))}</p>
              <div class="dd-isc-facts-3">
                <div class="dd-isc-fact-tile">
                  <span class="dd-isc-kpi-label">${esc(t('deptAssets'))}</span>
                  <b class="dd-isc-kpi-value" dir="ltr">${num(row.assetCount)}</b>
                </div>
                <div class="dd-isc-fact-tile">
                  <span class="dd-isc-kpi-label">${esc(t('deptFindings'))}</span>
                  <b class="dd-isc-kpi-value" dir="ltr">${num(row.findings)}</b>
                </div>
                <div class="dd-isc-fact-tile is-crit">
                  <span class="dd-isc-kpi-label">${esc(t('statCritical'))}</span>
                  <b class="dd-isc-kpi-value is-crit" dir="ltr">${num(row.criticalOpen)}</b>
                </div>
              </div>
            </div>
            <div class="dd-isc-panel-foot">
              <span class="muted small">${esc(t('ddRepUpdated', { date: fmtDate(row.lastActivityAt) }))}</span>
              <button class="btn btn-primary" id="report-csv" type="button">${ICON_DL}<span>${esc(t('downloadCsv'))}</span></button>
            </div>
          </article>

          <article class="dd-isc-panel dd-isc-report-card">
            <div class="dd-isc-panel-head">
              <div class="dd-isc-report-title">
                <span class="dd-isc-kpi-icon is-ok" aria-hidden="true">${ICON_SHIELD}</span>
                <h3 class="dd-isc-panel-title">${esc(t('reportEvidence'))}</h3>
              </div>
              <span class="dd-isc-pill is-ok"><i aria-hidden="true"></i>${esc(t('ddRepSha'))}</span>
            </div>
            <div class="dd-isc-panel-body">
              <p class="muted small">${esc(t('reportEvidenceSub'))}</p>
              <div class="dd-isc-evidence-box">
                <div class="dd-isc-fact"><span>${esc(t('ddRepChainScope'))}</span><b dir="ltr">${eventCount == null ? '—' : esc(t('ddRepEventsGaps', { n: num(eventCount) }))}</b></div>
                <div class="dd-isc-fact"><span>${esc(t('ddRepLatestDigest'))}</span><b class="mono" dir="ltr">${esc(deptAuditShortHash(latestHash))}</b></div>
              </div>
              <div class="dd-isc-row-actions">
                <button class="btn" id="report-evidence" type="button">${ICON_DL}<span>${esc(t('exportJson'))}</span></button>
                <button class="btn btn-ghost" id="report-evidence-csv" type="button">${ICON_DL}<span>${esc(t('exportCsv'))}</span></button>
              </div>
            </div>
            <div class="dd-isc-panel-foot">
              <span class="muted small">${esc(t('openAudit'))}</span>
              <a class="dd-isc-link" href="#/audit/${row.id}">${esc(t('openAudit'))}</a>
            </div>
          </article>
        </section>

        <section class="dd-isc-panel" aria-labelledby="dd-rep-recent">
          <div class="dd-isc-panel-head">
            <h3 class="dd-isc-panel-title" id="dd-rep-recent">${esc(t('ddRepRecent'))}</h3>
            <span class="dd-isc-panel-meta mono" dir="ltr">${esc(row.schemaName || `ws_${row.id}`)}</span>
          </div>
          <div class="dd-isc-panel-body">
            <div class="dd-isc-empty-state">
              <p class="dd-isc-empty-title">${esc(t('ddRepRecent'))}</p>
              <p>${esc(t('ddRepRecentEmpty'))}</p>
            </div>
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
            <b data-found-name>�</b>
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
      liveName.textContent = value || '�';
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
      toast(warnings.length ? warnings.join(' � ') : t('createdToast', { name }), warnings.length ? 'error' : '');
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
    if (row) setActiveNav(route, { current: row.name });
    else if (!deptId) setActiveNav(route);

    if (deptId && !row) {
      setActiveNav(route, { current: t('audDeptMissing') });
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
              <small class="mono" dir="ltr">${esc(asset.host || '�')}</small>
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
    body.innerHTML = '<tr><td colspan="5" class="muted">⬦</td></tr>';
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
        <td>${esc(entry.actorUsername || '�')}</td>
        <td><span class="mono">${esc(entry.action)}</span>${entry.targetType ? ` <span class="muted">${esc(entry.targetType)}${entry.targetId ? '#' + esc(entry.targetId) : ''}</span>` : ''}</td>
        <td><span class="pill ${entry.outcome === 'success' ? 'ok' : 'warn'}">${esc(outcome(entry.outcome))}</span></td>
        <td class="muted">${esc(entry.reason || '�')}</td>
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
    void loadPlatformIdentity().finally(() => {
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
    });
  }

  wire();
  restore();
})();
