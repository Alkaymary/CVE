/* Webhook management and creation flow. Uses the existing authenticated API and shared UI helpers. */
const WH_TEXT = {
  ar: {
    title: 'Webhooks', subtitle: 'أرسل أحداث CVEM إلى أنظمتك عبر طلبات HTTP موقّعة.',
    add: 'إضافة Webhook', endpoints: 'نقاط الاتصال', activity: 'سجل التسليم',
    all: 'الكل', active: 'مفعّل', paused: 'موقوف', search: 'ابحث بالاسم أو عنوان الوجهة',
    endpoint: 'الاسم والوجهة', events: 'الأحداث', state: 'الحالة', last: 'أحدث رسالة مسجّلة',
    actions: 'الإجراءات', more: 'إجراءات الاتصال', history: 'عرض السجل', edit: 'تعديل',
    enable: 'تفعيل', disable: 'إيقاف', rotate: 'تدوير مفتاح التوقيع', test: 'إرسال اختبار',
    empty: 'لم تُضف أي Webhook بعد', emptyHint: 'أضف عنوان الاستقبال واختر الأحداث التي يحتاجها نظامك.',
    noResults: 'لا توجد اتصالات مطابقة', noResultsHint: 'جرّب اسمًا آخر أو أزل تصفية الحالة.',
    clear: 'مسح التصفية', never: 'لا توجد رسالة في السجل الأخير', allEvents: 'كل الأحداث الحالية والمستقبلية',
    selectedEvents: 'حدث محدد', activeCount: 'مفعّل', pausedCount: 'موقوف',
    deliverySummary: 'التسليم عبر القناة', delivered: 'تم التسليم', waiting: 'قيد الانتظار', dead: 'تعذّر التسليم',
    recent: 'آخر 100 رسالة كحد أقصى. عدد المحاولات يشمل إعادة الإرسال.',
    recentEndpoint: 'أحدث رسالة ضمن آخر 100 رسالة محمّلة، وليس فحصًا مباشرًا للوجهة.',
    noActivity: 'لا توجد رسائل في السجل', noActivityHint: 'ستظهر الرسائل عند حدوث حدث مشترك به أو إرسال اختبار.',
    event: 'الحدث', attempt: 'المحاولات', response: 'استجابة HTTP', when: 'وقت التسجيل',
    error: 'تفاصيل الخطأ', showAll: 'كل نقاط الاتصال', filteredFor: 'محاولات الاتصال',
    loadError: 'تعذر تحميل بيانات Webhooks', retry: 'إعادة المحاولة',
    destination: 'الوجهة', chooseEvents: 'الأحداث', review: 'المراجعة',
    newTitle: 'إضافة Webhook', editTitle: 'تعديل Webhook',
    newHint: 'حدّد الوجهة، ثم اختر الأحداث وراجع الإعدادات قبل الإنشاء.',
    editHint: 'راجع وجهة الاستقبال والأحداث المشترك بها قبل حفظ التعديل.',
    destinationTitle: 'أين تُرسل الأحداث؟', destinationHint: 'استخدم عنوانًا عامًا يستطيع CVEM الوصول إليه.',
    name: 'اسم الاتصال', nameHint: 'اسم يوضح الغرض، مثل ربط نظام التذاكر.',
    url: 'عنوان الاستقبال', urlHint: 'يدعم HTTP وHTTPS. يُفضّل HTTPS؛ العناوين الداخلية تخضع لسياسة الخادم.',
    nameError: 'أدخل اسمًا للاتصال، حتى 200 حرف.', urlError: 'أدخل عنوان HTTP أو HTTPS صالحًا، دون اسم مستخدم أو كلمة مرور.',
    next: 'متابعة', previous: 'السابق', cancel: 'إلغاء',
    eventsTitle: 'ما الأحداث التي يحتاجها نظامك؟', eventsHint: 'اختر ما ستعالجه الوجهة فعليًا لتجنّب الرسائل غير الضرورية.',
    specific: 'أحداث محددة', specificHint: 'حدّد الأحداث والعمليات لكل مورد.',
    everything: 'كل الأحداث', everythingHint: 'يشمل أي أحداث تُضاف لاحقًا، وقد ينتج عنه عدد كبير من الرسائل أثناء المزامنة.',
    eventSearch: 'ابحث عن حدث أو عملية', groupSelect: 'تحديد المجموعة', groupClear: 'إلغاء تحديد المجموعة',
    selected: 'أحداث محددة', noEvent: 'اختر حدثًا واحدًا على الأقل، أو اختر كل الأحداث صراحةً.',
    noEventResults: 'لا توجد أحداث تطابق البحث.', catalogError: 'تعذر تحميل كتالوج الأحداث. أعد المحاولة قبل المتابعة.',
    reviewTitle: 'راجع الاتصال قبل الحفظ', reviewHint: 'لن يُرسل طلب اختبار تلقائيًا. يمكنك إرساله بعد الإنشاء.',
    change: 'تغيير', method: 'طريقة الطلب', signing: 'توقيع الرسائل',
    sample: 'مثال بيانات من كتالوج الأحداث', create: 'إنشاء Webhook', save: 'حفظ التعديلات',
    saving: 'جارٍ الحفظ…', securityTitle: 'الاستقبال الآمن',
    securityBody: 'تحقق من توقيع HMAC-SHA256 على جسم الطلب الخام قبل معالجة الحدث.',
    retriesTitle: 'كيف يعمل التسليم؟', retriesBody: 'تُحفظ الرسائل في قائمة تسليم دائمة. قد تتكرر الرسالة عند إعادة المحاولة؛ استخدم deliveryId لمنع تكرار المعالجة.',
    draftTitle: 'إعداد الاتصال', draftHint: 'لا تُحفظ هذه المسودة قبل تأكيد الخطوة الأخيرة.',
    permission: 'ليس لديك صلاحية إدارة Webhooks.', discard: 'هل تريد مغادرة الصفحة وإلغاء هذه المسودة؟',
    created: 'تم إنشاء Webhook', createdHint: 'الاتصال مفعّل. احفظ مفتاح التوقيع في نظام الاستقبال قبل معالجة الرسائل.',
    secret: 'مفتاح التوقيع', secretHint: 'يظهر مرة واحدة فقط. لا ترسله عبر البريد أو تضفه إلى الشيفرة المصدرية.',
    copy: 'نسخ المفتاح', reveal: 'إظهار المفتاح', conceal: 'إخفاء المفتاح', secretMissing: 'لم يُرجع الخادم مفتاحًا. استخدم تدوير المفتاح من قائمة الاتصال.',
    backList: 'العودة إلى Webhooks', copyFailed: 'تعذر النسخ. حدّد المفتاح وانسخه يدويًا.',
    pending: 'قيد الانتظار', delivering: 'جارٍ التسليم', total: 'اتصال', unknown: 'بيانات غير متاحة',
  },
  en: {
    title: 'Webhooks', subtitle: 'Send CVEM events to your systems with signed HTTP requests.',
    add: 'Add webhook', endpoints: 'Endpoints', activity: 'Delivery log',
    all: 'All', active: 'Enabled', paused: 'Paused', search: 'Search by name or destination URL',
    endpoint: 'Name and destination', events: 'Events', state: 'Status', last: 'Latest recorded message',
    actions: 'Actions', more: 'Endpoint actions', history: 'View deliveries', edit: 'Edit',
    enable: 'Enable', disable: 'Pause', rotate: 'Rotate signing secret', test: 'Send test',
    empty: 'No webhooks yet', emptyHint: 'Add a receiving endpoint and choose the events your system needs.',
    noResults: 'No matching endpoints', noResultsHint: 'Try another name or remove the status filter.',
    clear: 'Clear filters', never: 'No message in recent log', allEvents: 'All current and future events',
    selectedEvents: 'selected events', activeCount: 'enabled', pausedCount: 'paused',
    deliverySummary: 'Channel deliveries', delivered: 'Delivered', waiting: 'Pending', dead: 'Failed',
    recent: 'Up to 100 recent messages. Attempt counts include retries.',
    recentEndpoint: 'Latest message in the 100-message log, not a live endpoint health check.',
    noActivity: 'No messages in the log', noActivityHint: 'Messages appear when a subscribed event occurs or you send a test.',
    event: 'Event', attempt: 'Attempts', response: 'HTTP response', when: 'Recorded',
    error: 'Error details', showAll: 'All endpoints', filteredFor: 'Deliveries for',
    loadError: 'Could not load webhooks', retry: 'Try again',
    destination: 'Destination', chooseEvents: 'Events', review: 'Review',
    newTitle: 'Add webhook', editTitle: 'Edit webhook',
    newHint: 'Set the destination, choose events, then review before creating.',
    editHint: 'Review the receiving endpoint and subscribed events before saving.',
    destinationTitle: 'Where should events be sent?', destinationHint: 'Use a public endpoint reachable by CVEM.',
    name: 'Endpoint name', nameHint: 'A recognizable purpose, such as your ticketing integration.',
    url: 'Destination URL', urlHint: 'HTTP and HTTPS are supported. Prefer HTTPS; internal addresses follow server policy.',
    nameError: 'Enter an endpoint name of up to 200 characters.', urlError: 'Enter a valid HTTP or HTTPS URL without embedded credentials.',
    next: 'Continue', previous: 'Back', cancel: 'Cancel',
    eventsTitle: 'Which events does your system need?', eventsHint: 'Subscribe only to events the receiver will process.',
    specific: 'Selected events', specificHint: 'Choose events and operations for each resource.',
    everything: 'All events', everythingHint: 'Includes events added in the future and can produce high message volume during synchronization.',
    eventSearch: 'Search events or operations', groupSelect: 'Select group', groupClear: 'Clear group',
    selected: 'events selected', noEvent: 'Select at least one event, or explicitly choose all events.',
    noEventResults: 'No events match your search.', catalogError: 'Could not load the event catalog. Try again before continuing.',
    reviewTitle: 'Review this endpoint', reviewHint: 'No test request is sent automatically. You can send one after creation.',
    change: 'Change', method: 'Request method', signing: 'Message signing',
    sample: 'Example data from the event catalog', create: 'Create webhook', save: 'Save changes',
    saving: 'Saving…', securityTitle: 'Receive securely',
    securityBody: 'Verify the HMAC-SHA256 signature against the raw request body before processing an event.',
    retriesTitle: 'How delivery works', retriesBody: 'Messages are stored in a durable outbox. Retries can deliver a message more than once; use deliveryId to de-duplicate processing.',
    draftTitle: 'Endpoint setup', draftHint: 'This draft is not saved until you confirm the last step.',
    permission: 'You do not have permission to manage webhooks.', discard: 'Leave this page and discard the draft?',
    created: 'Webhook created', createdHint: 'The endpoint is enabled. Store the signing secret in your receiver before processing messages.',
    secret: 'Signing secret', secretHint: 'Shown only once. Do not email it or put it in source code.',
    copy: 'Copy secret', reveal: 'Show secret', conceal: 'Hide secret', secretMissing: 'The server did not return a secret. Rotate it from the endpoint actions.',
    backList: 'Back to webhooks', copyFailed: 'Could not copy. Select the secret and copy it manually.',
    pending: 'Pending', delivering: 'Delivering', total: 'endpoints', unknown: 'Unavailable',
  },
};

let whPage = null;
const wh = (key) => WH_TEXT[LANG][key] || key;
const whBase = '#integrations/webhooks';
const whApi = '/api/delivery/subscriptions';

function whButton(label, action, options = '') {
  return `<button type="button" class="wh-button" data-wh="${action}" ${options}>${esc(label)}</button>`;
}

function whHeader(title, hint, action = '') {
  return `<nav class="wh-breadcrumb" aria-label="${esc(t('integrationsTitle'))}"><a href="#integrations">${t('integrationsTitle')}</a><span aria-hidden="true">/</span><a href="${whBase}">Webhooks</a></nav>
    <header class="wh-header"><div><h1 tabindex="-1">${esc(title)}</h1><p>${esc(hint)}</p></div><div class="wh-header-actions">${action}</div></header>`;
}

function whStatus(status) {
  const key = status === 'delivered' ? 'delivered' : status === 'delivering' ? 'delivering' : status === 'pending' ? 'pending' : 'dead';
  const icon = status === 'delivered' ? I.check : status === 'dead' ? I.alert : I.activity;
  return `<span class="wh-status wh-status-${key}">${icon}${esc(wh(key))}</span>`;
}

async function renderWebhooksPage(parts = []) {
  const view = $('#view');
  const mode = parts[0] === 'new' ? 'new' : parts[0] === 'edit' && /^\d+$/.test(parts[1] || '') ? 'edit' : 'list';
  const page = whPage = {
    mode, view, route: window.location.hash, canManage: ['admin', 'analyst'].includes(authUser()?.role),
    items: null, deliveries: [], stats: null, loading: true, error: '', query: '', status: 'all', tab: 'endpoints', filter: null,
    busy: new Set(), catalog: [], step: 0, reached: 0, saving: false, dirty: false,
    draft: { name: '', url: '', mode: 'specific', events: new Set() }, id: mode === 'edit' ? Number(parts[1]) : null,
  };
  view.classList.add('wh-page');
  // Scope is the page root, so no global listeners or unsaved secrets survive navigation.
  view.innerHTML = `${whHeader(wh(mode === 'list' ? 'title' : mode === 'edit' ? 'editTitle' : 'newTitle'), wh(mode === 'list' ? 'subtitle' : 'newHint'))}<div class="wh-loading" role="status">${esc(t('loading'))}</div>`;
  if (mode !== 'list' && !page.canManage) {
    view.innerHTML = `${whHeader(wh('title'), wh('permission'))}<a class="wh-button" href="${whBase}">${esc(wh('backList'))}</a>`;
    return;
  }
  await whLoad(page);
}

function whCurrent(page) {
  return whPage === page && window.location.hash === page.route;
}

async function whLoad(page) {
  page.loading = true;
  page.error = '';
  try {
    if (page.mode === 'list') {
      const [items, stats, deliveries] = await Promise.all([
        api(whApi), api('/api/delivery/stats?channel=http-webhook'),
        api('/api/delivery/deliveries?channel=http-webhook&limit=100'),
      ]);
      if (!whCurrent(page)) return;
      Object.assign(page, { items, stats, deliveries });
    } else {
      const [catalog, item] = await Promise.all([
        api('/api/delivery/events'), page.id ? api(`${whApi}/${page.id}`) : Promise.resolve(null),
      ]);
      if (!whCurrent(page)) return;
      page.catalog = catalog.filter((event) => event.subscribable);
      if (!page.catalog.length) throw new Error(wh('catalogError'));
      if (item) page.draft = { name: item.name, url: item.url, mode: item.events?.length ? 'specific' : 'all', events: new Set(item.events || []) };
    }
  } catch (error) {
    if (!whCurrent(page)) return;
    page.error = error.message;
  } finally {
    if (whCurrent(page)) {
      page.loading = false;
      if (page.mode === 'list') whPaintList(page);
      else whPaintWizard(page);
    }
  }
}

function whFailure(message) {
  return `<div class="wh-error" role="alert">${I.alert}<div><strong>${esc(wh('loadError'))}</strong><p>${esc(message)}</p></div>${whButton(wh('retry'), 'reload')}</div>`;
}

function whPaintList(page) {
  const items = page.items || [];
  const active = items.filter((item) => item.active).length;
  page.view.innerHTML = `${whHeader(wh('title'), wh('subtitle'), `${whButton(t('refresh'), 'reload')}${page.canManage ? `<a class="wh-button wh-primary" href="${whBase}/new">${I.plus}${esc(wh('add'))}</a>` : ''}`)}
    ${page.error ? whFailure(page.error) : ''}
    ${page.items ? `<div class="wh-overview"><p><strong>${fmtNum(items.length)}</strong> ${esc(wh('total'))}<span>${fmtNum(active)} ${esc(wh('activeCount'))} / ${fmtNum(items.length - active)} ${esc(wh('pausedCount'))}</span></p>
      <dl aria-label="${esc(wh('deliverySummary'))}">${['delivered', 'pending', 'dead'].map((key) => `<div><dt>${esc(wh(key === 'pending' ? 'waiting' : key))}</dt><dd>${fmtNum(page.stats?.[key] ?? 0)}</dd></div>`).join('')}</dl></div>
    <div class="wh-tabs" role="tablist" aria-label="Webhooks">
      ${['endpoints', 'activity'].map((tab) => `<button class="wh-tab" id="wh-tab-${tab}" type="button" role="tab" aria-selected="${page.tab === tab}" aria-controls="wh-panel" tabindex="${page.tab === tab ? '0' : '-1'}" data-wh="tab" data-tab="${tab}">${esc(wh(tab))}</button>`).join('')}
    </div><section id="wh-panel" role="tabpanel" aria-labelledby="wh-tab-${page.tab}"></section>` : ''}`;
  whBind(page);
  if (page.items) whPaintPanel(page);
}

function whPaintPanel(page) {
  const panel = $('#wh-panel', page.view);
  panel.setAttribute('aria-labelledby', `wh-tab-${page.tab}`);
  if (page.tab === 'activity') {
    const item = page.items.find((entry) => entry.id === page.filter);
    const rows = page.filter ? page.deliveries.filter((row) => row.subscriptionId === page.filter) : page.deliveries;
    panel.innerHTML = `<div class="wh-panel-head"><div><h2>${esc(wh('activity'))}${item ? `: ${esc(item.name)}` : ''}</h2><p>${esc(wh('recent'))}</p></div>${page.filter ? whButton(wh('showAll'), 'all-deliveries') : ''}</div>
      ${rows.length ? `<div class="wh-log">${rows.map((row) => {
        const endpoint = page.items.find((entry) => entry.id === row.subscriptionId);
        return `<article class="wh-log-row"><div class="wh-log-main"><code dir="ltr">${esc(row.event)}</code><span>${esc(endpoint?.name || `#${row.subscriptionId}`)}</span><small><time datetime="${esc(row.createdAt)}">${esc(fmtDateTime(row.createdAt))}</time></small></div>
          <div class="wh-log-result">${whStatus(row.status)}<span>${esc(wh('attempt'))}: ${fmtNum(row.attempts)} / ${fmtNum(row.maxAttempts)}${row.responseStatus == null ? '' : ` · HTTP ${esc(row.responseStatus)}`}</span></div>
          <details class="wh-log-details"><summary>${esc(wh('error'))} / Delivery ID</summary><code dir="ltr">${esc(row.deliveryId)}</code>${row.lastError ? `<p>${esc(row.lastError)}</p>` : ''}</details>
          ${row.status === 'dead' && page.canManage ? whButton(t('integRetry'), 'retry-delivery', `data-delivery="${esc(row.deliveryId)}"`) : ''}</article>`;
      }).join('')}</div>` : whEmpty('noActivity', 'noActivityHint')}`;
    return;
  }
  panel.innerHTML = `<div class="wh-toolbar"><div class="wh-filters" role="group" aria-label="${esc(wh('state'))}">${['all', 'active', 'paused'].map((key) => `<button type="button" class="wh-filter" data-wh="filter" data-filter="${key}" aria-pressed="${page.status === key}">${esc(wh(key))}</button>`).join('')}</div><div class="wh-search"><label class="sr-only" for="wh-search">${esc(wh('search'))}</label>${I.search}<input id="wh-search" type="search" value="${esc(page.query)}" placeholder="${esc(wh('search'))}"></div></div><div id="wh-endpoints"></div>`;
  $('#wh-search', panel).addEventListener('input', (event) => { page.query = event.target.value; whPaintRows(page); });
  whPaintRows(page);
}

function whEmpty(title, hint, action = '') {
  return `<div class="wh-empty">${I.external}<h2>${esc(wh(title))}</h2><p>${esc(wh(hint))}</p>${action}</div>`;
}

function whPaintRows(page) {
  const query = page.query.trim().toLocaleLowerCase();
  const items = page.items.filter((item) => (page.status === 'all' || item.active === (page.status === 'active')) && `${item.name} ${item.url}`.toLocaleLowerCase().includes(query));
  const target = $('#wh-endpoints', page.view);
  if (!page.items.length) {
    target.innerHTML = whEmpty('empty', 'emptyHint', page.canManage ? `<a href="${whBase}/new" class="wh-button wh-primary">${I.plus}${esc(wh('add'))}</a>` : '');
    return;
  }
  if (!items.length) {
    target.innerHTML = whEmpty('noResults', 'noResultsHint', whButton(wh('clear'), 'clear'));
    return;
  }
  target.innerHTML = `<div class="wh-table-wrap"><table class="wh-table"><caption class="sr-only">${esc(wh('endpoints'))}</caption><thead><tr>${['endpoint', 'events', 'state', 'last', 'actions'].map((key) => `<th scope="col">${esc(wh(key))}</th>`).join('')}</tr></thead><tbody>${items.map((item) => {
    const last = page.deliveries.find((row) => row.subscriptionId === item.id);
    const busy = page.busy.has(item.id);
    return `<tr aria-busy="${busy}"><td><div class="wh-endpoint"><span class="wh-endpoint-icon" aria-hidden="true">${I.external}</span><div><strong>${esc(item.name)}</strong><code dir="ltr" class="wh-url">${esc(item.url)}</code></div></div></td>
      <td>${item.events?.length ? `<span>${fmtNum(item.events.length)} ${esc(wh('selectedEvents'))}</span><code class="wh-event-preview" dir="ltr">${esc(item.events[0])}${item.events.length > 1 ? ` +${item.events.length - 1}` : ''}</code>` : `<span>${esc(wh('allEvents'))}</span>`}</td>
      <td><span class="wh-status ${item.active ? 'wh-status-delivered' : 'wh-status-paused'}">${item.active ? I.check : I.pause}${esc(wh(item.active ? 'active' : 'paused'))}</span>${item.disabledReason ? `<small class="wh-disabled-reason">${esc(item.disabledReason)}</small>` : ''}</td>
      <td title="${esc(wh('recentEndpoint'))}">${last ? `${whStatus(last.status)}<small class="wh-last-time">${esc(fmtDateTime(last.createdAt))}</small>` : `<span class="wh-muted">${esc(wh('never'))}</span>`}</td>
      <td><div class="wh-row-actions">${whButton(wh('history'), 'history', `data-id="${item.id}"`)}${page.canManage ? `<details class="wh-menu"><summary aria-label="${esc(`${wh('more')}: ${item.name}`)}">${I.more}</summary><div class="wh-menu-body">${whButton(wh('edit'), 'edit', `data-id="${item.id}" ${busy ? 'disabled' : ''}`)}${whButton(wh('test'), 'test', `data-id="${item.id}" ${busy || !item.active ? 'disabled' : ''}`)}${whButton(wh(item.active ? 'disable' : 'enable'), 'toggle', `data-id="${item.id}" ${busy ? 'disabled' : ''}`)}${whButton(wh('rotate'), 'rotate', `data-id="${item.id}" ${busy ? 'disabled' : ''}`)}${whButton(t('delete'), 'delete', `data-danger="true" data-id="${item.id}" ${busy ? 'disabled' : ''}`)}</div></details>` : ''}</div></td></tr>`;
  }).join('')}</tbody></table></div>`;
}

function whBind(page) {
  page.view.onclick = (event) => {
    const activeMenu = event.target.closest('.wh-menu');
    $$('details.wh-menu[open]', page.view).forEach((menu) => { if (menu !== activeMenu) menu.open = false; });
    const button = event.target.closest('[data-wh]');
    if (button && !button.disabled) whAction(page, button);
  };
  page.view.onkeydown = (event) => {
    if (event.key === 'Escape') $$('details.wh-menu[open]', page.view).forEach((menu) => { menu.open = false; $('summary', menu).focus(); });
    if (event.target.matches('[role="tab"]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const tab = event.key === 'Home' ? 'endpoints' : event.key === 'End' ? 'activity' : page.tab === 'endpoints' ? 'activity' : 'endpoints';
      whSetTab(page, tab);
      $(`#wh-tab-${tab}`, page.view).focus();
    }
  };
}

function whSetTab(page, tab) {
  page.tab = tab;
  $$('[role="tab"]', page.view).forEach((button) => {
    button.setAttribute('aria-selected', String(button.dataset.tab === tab));
    button.tabIndex = button.dataset.tab === tab ? 0 : -1;
  });
  whPaintPanel(page);
}

async function whAction(page, button) {
  const action = button.dataset.wh;
  const id = Number(button.dataset.id);
  const item = page.items?.find((entry) => entry.id === id);
  if (action === 'reload') {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    await whLoad(page);
    return;
  }
  if (action === 'tab') { whSetTab(page, button.dataset.tab); return; }
  if (action === 'filter') {
    page.status = button.dataset.filter;
    $$('[data-wh="filter"]', page.view).forEach((entry) => entry.setAttribute('aria-pressed', String(entry === button)));
    whPaintRows(page); return;
  }
  if (action === 'clear') { page.query = ''; page.status = 'all'; whPaintPanel(page); return; }
  if (action === 'history') { page.filter = id; whSetTab(page, 'activity'); $('#wh-panel h2', page.view).setAttribute('tabindex', '-1'); $('#wh-panel h2', page.view).focus(); return; }
  if (action === 'all-deliveries') { page.filter = null; whPaintPanel(page); return; }
  if (action === 'edit') { window.location.hash = `${whBase}/edit/${id}`; return; }
  if (!page.canManage || page.busy.has(id)) return;
  if (action === 'delete' && !window.confirm(t('integDeleteWebhook'))) return;
  if (action === 'rotate' && !window.confirm(t('integRotateConfirm'))) return;
  page.busy.add(id);
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    let result;
    if (action === 'retry-delivery') {
      result = await api(`/api/delivery/deliveries/${encodeURIComponent(button.dataset.delivery)}/retry`, { method: 'POST' });
      if (!result.retried) throw new Error(t('integRetryUnavailable'));
      toast(t('integRetried'));
    } else if (item && ['test', 'toggle', 'rotate', 'delete'].includes(action)) {
      const suffix = action === 'toggle' ? item.active ? '/disable' : '/enable' : action === 'rotate' ? '/rotate-secret' : action === 'test' ? '/test' : '';
      result = await api(`${whApi}/${id}${suffix}`, { method: action === 'delete' ? 'DELETE' : 'POST' });
      toast(t(action === 'test' ? 'integTestQueued' : action === 'delete' ? 'deleted' : 'integUpdated'));
    } else return;
    if (!whCurrent(page)) return;
    page.busy.delete(id);
    await whLoad(page);
    if (action === 'rotate' && result?.secret && whCurrent(page)) openIntegrationSecret(result.secret);
  } catch (error) {
    if (whCurrent(page)) toast(error.message, true);
  } finally {
    page.busy.delete(id);
    if (button.isConnected) { button.disabled = false; button.removeAttribute('aria-busy'); }
  }
}

function whPaintWizard(page) {
  if (page.created) { whPaintCreated(page); return; }
  const steps = ['destination', 'chooseEvents', 'review'];
  const draft = page.draft;
  page.view.innerHTML = `${whHeader(wh(page.id ? 'editTitle' : 'newTitle'), wh(page.id ? 'editHint' : 'newHint'))}
    ${page.error && !page.catalog.length ? whFailure(page.error) : ''}
    ${page.catalog.length ? `<ol class="wh-steps" aria-label="${esc(wh('draftTitle'))}">${steps.map((key, index) => `<li${index === page.step ? ' aria-current="step"' : ''}><button type="button" data-step="${index}"${index > page.reached || page.saving ? ' disabled' : ''}><span class="wh-step-number" aria-hidden="true">${index < page.step ? I.check : index + 1}</span><span>${esc(wh(key))}</span></button></li>`).join('')}</ol>
    <div class="wh-wizard-layout"><form id="wh-form" novalidate class="wh-form" aria-busy="${page.saving}"><div id="wh-step-content"></div><div id="wh-form-error" class="wh-error" role="alert" hidden></div><footer class="wh-form-footer"><button type="button" class="wh-button" data-cancel>${esc(wh('cancel'))}</button><div>${page.step ? whButton(wh('previous'), 'previous') : ''}<button type="submit" class="wh-button wh-primary"${page.saving ? ' disabled' : ''}>${esc(wh(page.step === 2 ? page.id ? 'save' : 'create' : 'next'))}</button></div></footer></form>
      <aside class="wh-guide"><h2>${esc(wh('draftTitle'))}</h2><p>${esc(wh('draftHint'))}</p><dl><dt>${esc(wh('name'))}</dt><dd id="wh-draft-name">${esc(draft.name || '—')}</dd><dt>${esc(wh('events'))}</dt><dd id="wh-draft-events">${esc(draft.mode === 'all' ? wh('allEvents') : `${draft.events.size} ${wh('selected')}`)}</dd></dl><section><h3>${I.shield}${esc(wh('securityTitle'))}</h3><p>${esc(wh('securityBody'))}</p></section><section><h3>${I.refresh}${esc(wh('retriesTitle'))}</h3><p>${esc(wh('retriesBody'))}</p></section></aside></div>` : ''}`;
  if (!page.catalog.length) { whBind(page); return; }
  const content = $('#wh-step-content', page.view);
  if (page.step === 0) {
    content.innerHTML = `<h2>${esc(wh('destinationTitle'))}</h2><p class="wh-step-hint">${esc(wh('destinationHint'))}</p>
      <div class="wh-field"><label for="wh-name">${esc(wh('name'))} <span aria-hidden="true">*</span></label><input id="wh-name" name="name" required maxlength="200" autocomplete="off" value="${esc(draft.name)}" aria-describedby="wh-name-hint wh-name-error"><p id="wh-name-hint">${esc(wh('nameHint'))}</p><p class="wh-field-error" id="wh-name-error" hidden></p></div>
      <div class="wh-field"><label for="wh-url">${esc(wh('url'))} <span aria-hidden="true">*</span></label><input id="wh-url" name="url" type="url" required autocomplete="url" dir="ltr" value="${esc(draft.url)}" placeholder="https://receiver.example/cvem" aria-describedby="wh-url-hint wh-url-error"><p id="wh-url-hint">${esc(wh('urlHint'))}</p><p class="wh-field-error" id="wh-url-error" hidden></p></div>`;
    for (const key of ['name', 'url']) $(`#wh-${key}`, page.view).addEventListener('input', (event) => {
      draft[key] = event.target.value; page.dirty = true;
      event.target.removeAttribute('aria-invalid'); $(`#wh-${key}-error`, page.view).hidden = true;
      if (key === 'name') $('#wh-draft-name', page.view).textContent = draft.name || '—';
    });
  } else if (page.step === 1) whPaintEventStep(page, content);
  else whPaintReview(page, content);
  $('#wh-form', page.view).addEventListener('submit', (event) => { event.preventDefault(); whAdvance(page); });
  page.view.onclick = (event) => {
    if (page.saving) return;
    const step = event.target.closest('[data-step]');
    if (step && !step.disabled) { whGo(page, Number(step.dataset.step)); return; }
    if (event.target.closest('[data-wh="previous"]')) { whGo(page, page.step - 1); return; }
    if (event.target.closest('[data-cancel]') && (!page.dirty || window.confirm(wh('discard')))) window.location.hash = whBase;
  };
  page.view.onkeydown = null;
}

function whPaintEventStep(page, content) {
  const draft = page.draft;
  content.innerHTML = `<h2>${esc(wh('eventsTitle'))}</h2><p class="wh-step-hint">${esc(wh('eventsHint'))}</p><fieldset class="wh-event-mode"><legend class="sr-only">${esc(wh('events'))}</legend>${[['specific', 'specific', 'specificHint'], ['all', 'everything', 'everythingHint']].map(([mode, label, hint]) => `<label><input type="radio" name="event-mode" value="${mode}"${draft.mode === mode ? ' checked' : ''}><span><strong>${esc(wh(label))}</strong><small>${esc(wh(hint))}</small></span></label>`).join('')}</fieldset>
    <div id="wh-event-picker"${draft.mode === 'all' ? ' hidden' : ''}><div class="wh-event-tools"><label for="wh-event-search" class="sr-only">${esc(wh('eventSearch'))}</label><input type="search" id="wh-event-search" placeholder="${esc(wh('eventSearch'))}"><span id="wh-selected-count" role="status">${draft.events.size} ${esc(wh('selected'))}</span></div><div id="wh-event-groups"></div></div>`;
  const groups = [...new Set(page.catalog.map((event) => event.category))];
  $('#wh-event-groups', content).innerHTML = groups.map((category) => {
    const entries = page.catalog.filter((event) => event.category === category);
    const selected = entries.filter((event) => draft.events.has(event.name)).length;
    return `<details class="wh-event-group" data-category="${esc(category)}"${selected || category === groups[0] ? ' open' : ''}><summary><strong>${esc(integrationEventCategory(category))}</strong><span data-group-count="${esc(category)}">${selected} / ${entries.length}</span>${I.chevron}</summary><div role="group" aria-label="${esc(integrationEventCategory(category))}"><div class="wh-event-group-tools"><button type="button" class="wh-text-button" data-group="${esc(category)}">${esc(entries.every((event) => draft.events.has(event.name)) ? wh('groupClear') : wh('groupSelect'))}</button></div>${entries.map((event) => `<label class="wh-event-choice" data-search="${esc(`${event.name} ${integrationEventDescription(event)} ${integrationOperationLabel(event.operation || '')}`.toLocaleLowerCase())}"><input type="checkbox" value="${esc(event.name)}"${draft.events.has(event.name) ? ' checked' : ''}><span><span class="wh-event-line"><strong>${esc(event.operation ? integrationOperationLabel(event.operation) : integrationEventCategory(category))}</strong><code dir="ltr">${esc(event.name)}</code></span><small>${esc(integrationEventDescription(event))}</small></span></label>`).join('')}</div></details>`;
  }).join('') + `<p id="wh-no-event-results" class="wh-muted" hidden>${esc(wh('noEventResults'))}</p>`;
  $$('[name="event-mode"]', content).forEach((radio) => radio.addEventListener('change', () => {
    draft.mode = radio.value; page.dirty = true;
    $('#wh-event-picker', content).hidden = radio.value === 'all';
    whSelectionSummary(page);
  }));
  $$('[type="checkbox"]', content).forEach((checkbox) => checkbox.addEventListener('change', () => {
    if (checkbox.checked) draft.events.add(checkbox.value); else draft.events.delete(checkbox.value);
    page.dirty = true; whSelectionSummary(page);
  }));
  $$('[data-group]', content).forEach((button) => button.addEventListener('click', () => {
    const entries = page.catalog.filter((event) => event.category === button.dataset.group);
    const selected = entries.every((event) => draft.events.has(event.name));
    entries.forEach((event) => selected ? draft.events.delete(event.name) : draft.events.add(event.name));
    $$('[type="checkbox"]', content).forEach((checkbox) => { checkbox.checked = draft.events.has(checkbox.value); });
    page.dirty = true; whSelectionSummary(page);
  }));
  $('#wh-event-search', content).addEventListener('input', (event) => {
    const query = event.target.value.trim().toLocaleLowerCase();
    $$('.wh-event-choice', content).forEach((label) => { label.hidden = !label.dataset.search.includes(query); });
    $$('.wh-event-group', content).forEach((group, index) => {
      group.hidden = !$$('.wh-event-choice', group).some((label) => !label.hidden);
      group.open = query ? !group.hidden : index === 0 || page.catalog.some((entry) => entry.category === group.dataset.category && draft.events.has(entry.name));
    });
    $('#wh-no-event-results', content).hidden = $$('.wh-event-choice', content).some((label) => !label.hidden);
  });
}

function whSelectionSummary(page) {
  const draft = page.draft;
  $('#wh-draft-events', page.view).textContent = draft.mode === 'all' ? wh('allEvents') : `${draft.events.size} ${wh('selected')}`;
  const count = $('#wh-selected-count', page.view);
  if (count) count.textContent = `${draft.events.size} ${wh('selected')}`;
  $$('[data-group]', page.view).forEach((button) => {
    const entries = page.catalog.filter((event) => event.category === button.dataset.group);
    const selected = entries.filter((event) => draft.events.has(event.name)).length;
    button.textContent = wh(selected === entries.length ? 'groupClear' : 'groupSelect');
    $(`[data-group-count="${button.dataset.group}"]`, page.view).textContent = `${selected} / ${entries.length}`;
  });
  $('#wh-form-error', page.view).hidden = true;
}

function whPaintReview(page, content) {
  const draft = page.draft;
  const event = page.catalog.find((entry) => draft.mode === 'all' || draft.events.has(entry.name));
  content.innerHTML = `<h2>${esc(wh('reviewTitle'))}</h2><p class="wh-step-hint">${esc(wh('reviewHint'))}</p><section class="wh-review-section"><div class="wh-panel-head"><h3>${esc(wh('destination'))}</h3><button class="wh-text-button" type="button" data-step="0">${esc(wh('change'))}</button></div><dl class="wh-review"><dt>${esc(wh('name'))}</dt><dd>${esc(draft.name)}</dd><dt>${esc(wh('url'))}</dt><dd><code dir="ltr">${esc(draft.url)}</code></dd><dt>${esc(wh('method'))}</dt><dd><code>POST · application/json</code></dd><dt>${esc(wh('signing'))}</dt><dd><code>HMAC-SHA256</code></dd></dl></section>
    <section class="wh-review-section"><div class="wh-panel-head"><h3>${esc(wh('events'))}</h3><button class="wh-text-button" type="button" data-step="1">${esc(wh('change'))}</button></div>${draft.mode === 'all' ? `<p>${esc(wh('allEvents'))}</p><p class="wh-muted">${esc(wh('everythingHint'))}</p>` : `<ul class="wh-review-events">${[...draft.events].map((name) => `<li><code dir="ltr">${esc(name)}</code></li>`).join('')}</ul>`}</section>
    ${event ? `<details class="wh-sample"><summary>${esc(wh('sample'))}</summary><code dir="ltr">${esc(event.name)}</code><pre dir="ltr">${esc(JSON.stringify(event.example, null, 2))}</pre></details>` : ''}`;
}

function whValidate(page) {
  const errors = [];
  const draft = page.draft;
  draft.name = draft.name.trim(); draft.url = draft.url.trim();
  if (!draft.name || draft.name.length > 200) errors.push(['name', wh('nameError')]);
  try {
    const url = new URL(draft.url);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid');
  } catch { errors.push(['url', wh('urlError')]); }
  if (errors.length && page.step !== 0) whGo(page, 0);
  for (const [key, message] of errors) {
    const input = $(`#wh-${key}`, page.view);
    input.setAttribute('aria-invalid', 'true');
    const error = $(`#wh-${key}-error`, page.view); error.textContent = message; error.hidden = false;
  }
  if (errors.length) { $(`#wh-${errors[0][0]}`, page.view).focus(); return false; }
  if (page.step > 0 && draft.mode === 'specific' && !draft.events.size) {
    if (page.step !== 1) whGo(page, 1);
    whShowFormError(page, wh('noEvent')); return false;
  }
  return true;
}

function whGo(page, step) {
  page.step = step; whPaintWizard(page);
  const heading = $('#wh-step-content h2', page.view);
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); window.scrollTo(0, 0); }
}

function whShowFormError(page, message) {
  const error = $('#wh-form-error', page.view);
  error.textContent = message; error.hidden = false; error.tabIndex = -1; error.focus();
}

async function whAdvance(page) {
  if (page.saving || !whValidate(page)) return;
  if (page.step < 2) { page.reached = Math.max(page.reached, page.step + 1); whGo(page, page.step + 1); return; }
  page.saving = true;
  const submit = $('[type="submit"]', page.view);
  submit.disabled = true; submit.textContent = wh('saving');
  $('#wh-form', page.view).setAttribute('aria-busy', 'true');
  $$('[data-step], [data-cancel], [data-wh="previous"]', page.view).forEach((button) => { button.disabled = true; });
  try {
    const result = await api(page.id ? `${whApi}/${page.id}` : whApi, {
      method: page.id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: page.draft.name, url: page.draft.url, events: page.draft.mode === 'all' ? [] : [...page.draft.events] }),
    });
    if (!whCurrent(page)) return;
    page.dirty = false;
    if (page.id) { toast(t('integUpdated')); window.location.hash = whBase; }
    else { page.created = result; whPaintCreated(page); }
  } catch (error) {
    if (whCurrent(page)) { whPaintWizard(page); whShowFormError(page, error.message); }
  } finally {
    page.saving = false;
    if (whCurrent(page) && !page.created) {
      submit.disabled = false;
      // Repaint after failure so navigation and the submit control are usable again.
      const error = $('#wh-form-error', page.view)?.textContent;
      whPaintWizard(page);
      if (error) whShowFormError(page, error);
    }
  }
}

function whPaintCreated(page) {
  const secret = page.created.secret;
  const subscription = page.created.subscription;
  page.view.innerHTML = `${whHeader(wh('created'), wh('createdHint'))}<section class="wh-created"><span class="wh-created-icon" aria-hidden="true">${I.check}</span><h2>${esc(subscription?.name || page.draft.name)}</h2><code class="wh-url" dir="ltr">${esc(subscription?.url || page.draft.url)}</code><div class="wh-secret"><label for="wh-secret-value">${esc(wh('secret'))}</label><p>${esc(wh(secret ? 'secretHint' : 'secretMissing'))}</p>${secret ? `<input id="wh-secret-value" type="password" readonly autocomplete="off" value="${esc(secret)}" dir="ltr"><div class="wh-secret-actions">${whButton(wh('copy'), 'copy')}${whButton(wh('reveal'), 'reveal')}</div>` : ''}</div><a class="wh-button wh-primary" href="${whBase}">${esc(wh('backList'))}</a></section>`;
  page.view.onclick = async (event) => {
    const button = event.target.closest('[data-wh]');
    if (!button) return;
    const input = $('#wh-secret-value', page.view);
    if (button.dataset.wh === 'reveal') {
      input.type = input.type === 'password' ? 'text' : 'password';
      button.textContent = wh(input.type === 'password' ? 'reveal' : 'conceal');
      button.setAttribute('aria-pressed', String(input.type === 'text'));
    } else if (button.dataset.wh === 'copy') {
      try { await navigator.clipboard.writeText(secret); toast(t('copied')); }
      catch { input.focus(); input.select(); toast(wh('copyFailed'), true); }
    }
  };
  page.view.onkeydown = null;
  $('h1', page.view).focus();
}

window.addEventListener('hashchange', () => {
  if (whPage && window.location.hash !== whPage.route) {
    whPage.created = null;
    if (window.location.hash !== whBase && !window.location.hash.startsWith(`${whBase}/`)) {
      $('#view')?.classList.remove('wh-page');
      if ($('#view')) { $('#view').onclick = null; $('#view').onkeydown = null; }
    }
  }
});
