const STORAGE_LANG_KEY = 'adport_lang';
let currentLang = localStorage.getItem(STORAGE_LANG_KEY) === 'zh-Hant' ? 'zh-Hant' : 'en';

const I18N = {
  en: {
    'doc.title': 'AdPort Global — Self-Serve Advertising Platform',
    'nav.showcase': 'Ad Slots',
    'nav.booking': 'Book an Ad',
    'nav.orders': 'Order Status',
    'nav.schema': 'Database Schema',
    'nav.admin': 'Admin',
    'nav.cta': 'Post an Ad',
    'hero.title': 'Transparent Self-Serve Ads,<br />Book Your Slot in 3 Steps',
    'hero.desc':
      'Choose the ad placement that fits your campaign, upload your creative, set your duration, and pay securely in USD via Stripe Checkout.',
    'hero.step1': 'Browse 3 curated ad placements and daily USD rates',
    'hero.step2': 'Upload creative, enter target URL, and auto-calculate total',
    'hero.step3': 'Pay via Stripe Checkout and go live after admin review',
    'showcase.title': 'Homepage Ad Placements',
    'showcase.subtitle':
      'Preview 3 distinct ad sizes and daily rates in real page proportions. Click any slot to pre-fill the booking form.',
    'showcase.selectBtn': 'Select Slot',
    'slot1.badge': 'Slot 01',
    'slot1.name': 'Top Leaderboard',
    'slot1.price': 'US$ 15 / day',
    'slot1.desc':
      'Prime above-the-fold placement at the top of the homepage, ideal for product launches and brand campaigns.',
    'slot2.badge': 'Slot 02',
    'slot2.name': 'Sidebar Square',
    'slot2.price': 'US$ 10 / day',
    'slot2.desc':
      'Positioned right beside core reading content for high CTR, ideal for SaaS tools and events.',
    'slot3.badge': 'Slot 03',
    'slot3.name': 'Footer Banner',
    'slot3.price': 'US$ 6 / day',
    'slot3.desc':
      'Cost-effective site-wide footer placement suited for long-term brand presence and retargeting.',
    'editorial.title': 'Main Editorial & Reading Area',
    'editorial.desc':
      'Placements integrate naturally alongside high-focus content, delivering consistent visibility and clicks without disrupting readers.',
    'booking.title': 'Post an Ad',
    'booking.subtitle':
      'Select a slot, configure your campaign duration, upload your creative, and see live pricing in USD.',
    'form.step1': '1. Campaign Details & Schedule',
    'form.selectSlot': 'Select Ad Slot',
    'form.startDate': 'Start Date',
    'form.endDateLabel': 'End Date:',
    'form.duration': 'Duration (Days)',
    'pill.7': '7 Days',
    'pill.14': '14 Days',
    'pill.30': '30 Days',
    'pill.60': '60 Days',
    'form.uploadLabel': 'Upload Ad Creative',
    'form.dropTitle': 'Click to choose an image, or drag & drop here',
    'form.dropSub': 'Supports JPG, PNG, WebP (Max 5MB)',
    'form.targetUrl': 'Target URL',
    'form.contactEmail': 'Contact Email',
    'form.terms':
      'By submitting and paying, you agree to our ad review terms; non-compliant content will be rejected.',
    'form.submit': 'Proceed to Stripe Checkout',
    'form.submitting': 'Creating Stripe Checkout session...',
    'summary.title': '2. Live Slot Preview & Estimate',
    'summary.previewLabel': 'Creative Preview',
    'summary.slot': 'Selected Slot',
    'summary.dimensions': 'Dimensions',
    'summary.dailyRate': 'Daily Rate',
    'summary.schedule': 'Schedule',
    'summary.duration': 'Duration',
    'summary.total': 'Estimated Total',
    'summary.note':
      'Orders are created and redirected to Stripe Checkout. Once paid, ads go live after review in the <a href="./admin.html" style="color:var(--accent-text);text-decoration:underline;">Admin Dashboard</a>.',
    'orders.title': 'Recent Ad Orders',
    'orders.subtitle':
      'Live from SQLite <code>ad_orders</code>: showing payment, review, and publishing status.',
    'orders.adminBtn': 'Open Admin Dashboard',
    'orders.colId': 'Order ID',
    'orders.colSlot': 'Ad Slot',
    'orders.colCreative': 'Creative & Target URL',
    'orders.colDates': 'Start & End Dates',
    'orders.colTotal': 'Total',
    'orders.colPayment': 'Payment',
    'orders.colReview': 'Review',
    'orders.colPublish': 'Status',
    'schema.title': 'Database Schema',
    'schema.subtitle':
      'Full SQL definition stored in <code>database/schema.sql</code> (SQLite / PostgreSQL compatible).',
    'schema.slotsTitle': 'ad_slots (Ad Placements)',
    'schema.slotName': 'VARCHAR(100) · Slot Name',
    'schema.slotDim': 'VARCHAR(32) · Size Spec',
    'schema.slotPx': 'INTEGER · Pixel Dimensions',
    'schema.slotPrice': 'INTEGER · Daily Rate (USD)',
    'schema.slotActive': 'BOOLEAN · Available',
    'schema.ordersTitle': 'ad_orders (Ad Orders)',
    'schema.orderImg': 'TEXT · Uploaded Creative URL',
    'schema.orderUrl': 'TEXT · Destination URL',
    'schema.orderEmail': 'VARCHAR(255) · Contact Email',
    'schema.orderDates': 'DATE · Campaign Dates',
    'schema.orderTotal': 'INTEGER · Calculated Total',
    'footer.copyright':
      '© 2026 AdPort Global · Contact: <a href="mailto:support@adportglobal.com" style="text-decoration:underline;">support@adportglobal.com</a>',
    'unit.day': 'day',
    'unit.days': 'Days',
    'tag.live': 'Live Ad',
    'tag.sample': 'Sample Ad',
    'status.paid': 'Paid',
    'status.unpaid': 'Unpaid',
    'status.refunded': 'Refunded',
    'status.approved': 'Approved',
    'status.rejected': 'Rejected',
    'status.pending': 'Pending',
    'status.published': 'Live',
    'status.unpublished': 'Unpublished',
    'msg.selectedFile': 'Selected:',
    'msg.missingImage': 'Please upload an ad creative image first.',
    'msg.invalidFileType': 'Please upload a valid image (JPG, PNG, or WebP).',
    'msg.fileTooLarge': 'Image file size must not exceed 5 MB.',
    'msg.serverError': 'Failed to connect to server. Please check if the backend is running.',
    'msg.checkoutFailed': 'Failed to create order. Please check your inputs.',
    'msg.paidSuccess': 'Payment successful! Order {id} is paid and awaiting admin review.',
    'msg.paidPending': 'Order {id} payment is not yet confirmed. Please refresh shortly.',
    'msg.verifyError': 'Unable to verify Stripe payment status. Please contact support.',
    'msg.cancelled': 'Stripe Checkout for order {id} was cancelled. Status remains Unpaid.',
    'msg.ordersLoadError': 'Unable to load order records.',
  },
  'zh-Hant': {
    'doc.title': 'AdPort Global — 自助廣告投放平台',
    'nav.showcase': '廣告位展示',
    'nav.booking': '刊登廣告',
    'nav.orders': '訂單狀態',
    'nav.schema': '資料庫結構',
    'nav.admin': '管理員後台',
    'nav.cta': '立即刊登廣告',
    'hero.title': '透明化自助廣告投放，<br />三步驟完成版位預訂',
    'hero.desc':
      '挑選最適合您品牌曝光的版位尺寸，上傳廣告素材並設定投放天數，系統以美元（USD）即時計算總金額並透過 Stripe 完成結帳。',
    'hero.step1': '瀏覽主頁 3 個精選廣告版位與每日美元定價',
    'hero.step2': '上傳圖片、輸入目標連結並自動試算總金額',
    'hero.step3': '透過 Stripe Checkout 付款並由管理員審核上架',
    'showcase.title': '主頁廣告位展示區',
    'showcase.subtitle':
      '依實際頁面比例呈現 3 種不同尺寸與定價的廣告版位，點擊即可帶入下方表單預訂。',
    'showcase.selectBtn': '選擇此版位',
    'slot1.badge': '版位 01',
    'slot1.name': 'Top Leaderboard 頂部橫幅',
    'slot1.price': 'US$ 15 / 天',
    'slot1.desc':
      '位於網站最上方黃金視覺焦點，全寬高曝光版面，適合新品發布與品牌旗艦推廣。',
    'slot2.badge': '版位 02',
    'slot2.name': 'Sidebar Square 側邊欄方格',
    'slot2.price': 'US$ 10 / 天',
    'slot2.desc':
      '緊鄰核心閱讀視線，高點擊轉換率，適合 SaaS 工具與活動報名。',
    'slot3.badge': '版位 03',
    'slot3.name': 'Footer Banner 頁尾橫幅',
    'slot3.price': 'US$ 6 / 天',
    'slot3.desc':
      '高性價比全站底部版位，適合長期品牌駐留、招募資訊與再行銷導流。',
    'editorial.title': '網站主要內容與文章閱讀區',
    'editorial.desc':
      '廣告位自然嵌入於高專注度內容周邊，確保品牌訊息在不干擾閱讀的前提下獲得穩定曝光與點擊。',
    'booking.title': '刊登廣告表單',
    'booking.subtitle':
      '選擇版位、設定投放天數並上傳素材，右側將即時預覽版位效果與美元總金額。',
    'form.step1': '1. 設定投放內容與排期',
    'form.selectSlot': '選擇廣告版位',
    'form.startDate': '開始投放日期',
    'form.endDateLabel': '結束日期：',
    'form.duration': '投放天數（天）',
    'pill.7': '7 天',
    'pill.14': '14 天',
    'pill.30': '30 天',
    'pill.60': '60 天',
    'form.uploadLabel': '上傳廣告圖片素材',
    'form.dropTitle': '點擊選擇圖片，或將檔案拖曳至此',
    'form.dropSub': '支援 JPG、PNG、WebP（最大 5MB）',
    'form.targetUrl': '目標連結 (Target URL)',
    'form.contactEmail': '聯絡電郵 (Contact Email)',
    'form.terms': '提交及付款代表同意本網站廣告審核條款，違規內容將被退回',
    'form.submit': '前往 Stripe Checkout 付款',
    'form.submitting': '正在建立 Stripe 結帳頁面...',
    'summary.title': '2. 即時版位預覽與費用試算',
    'summary.previewLabel': '素材預覽',
    'summary.slot': '選擇版位',
    'summary.dimensions': '建議尺寸',
    'summary.dailyRate': '每日單價',
    'summary.schedule': '投放排期',
    'summary.duration': '投放天數',
    'summary.total': '預估總金額',
    'summary.note':
      '送出後將建立訂單並導向 Stripe Checkout 安全結帳頁面；付款成功後由管理員於 <a href="./admin.html" style="color:var(--accent-text);text-decoration:underline;">後台</a> 審核上架。',
    'orders.title': '近期廣告訂單狀態',
    'orders.subtitle':
      '即時讀取 SQLite 資料庫 <code>ad_orders</code>：顯示付款狀態、審核狀態與上架狀態。',
    'orders.adminBtn': '前往管理員後台審核',
    'orders.colId': '訂單編號',
    'orders.colSlot': '廣告版位',
    'orders.colCreative': '圖片與目標連結',
    'orders.colDates': '開始與結束日期',
    'orders.colTotal': '總金額',
    'orders.colPayment': '付款狀態',
    'orders.colReview': '審核狀態',
    'orders.colPublish': '上架狀態',
    'schema.title': '資料庫結構設計',
    'schema.subtitle':
      '完整 SQL 定義已儲存於 <code>database/schema.sql</code>，支援 SQLite / PostgreSQL。',
    'schema.slotsTitle': 'ad_slots（廣告版位表）',
    'schema.slotName': 'VARCHAR(100) · 版位名稱',
    'schema.slotDim': 'VARCHAR(32) · 尺寸規格',
    'schema.slotPx': 'INTEGER · 像素寬高',
    'schema.slotPrice': 'INTEGER · 每日單價 (USD)',
    'schema.slotActive': 'BOOLEAN · 是否開放預訂',
    'schema.ordersTitle': 'ad_orders（廣告訂單表）',
    'schema.orderImg': 'TEXT · 上傳圖片 URL',
    'schema.orderUrl': 'TEXT · 目標點擊連結',
    'schema.orderEmail': 'VARCHAR(255) · 聯絡電郵',
    'schema.orderDates': 'DATE · 開始與結束日期',
    'schema.orderTotal': 'INTEGER · 自動計算總金額',
    'footer.copyright':
      '© 2026 AdPort Global · 聯絡電郵：<a href="mailto:support@adportglobal.com" style="text-decoration:underline;">support@adportglobal.com</a>',
    'unit.day': '天',
    'unit.days': '天',
    'tag.live': '廣告上架中',
    'tag.sample': '廣告示範',
    'status.paid': '已付款',
    'status.unpaid': '未付款',
    'status.refunded': '已退款',
    'status.approved': '已核准',
    'status.rejected': '已退回',
    'status.pending': '待審核',
    'status.published': '上架中',
    'status.unpublished': '未上架',
    'msg.selectedFile': '已選擇：',
    'msg.missingImage': '請先上傳廣告圖片素材。',
    'msg.invalidFileType': '請上傳有效的圖片格式（JPG、PNG 或 WebP）。',
    'msg.fileTooLarge': '圖片檔案大小不可超過 5 MB。',
    'msg.serverError': '連線伺服器失敗，請確認後端服務是否正常運行。',
    'msg.checkoutFailed': '建立訂單失敗，請檢查欄位內容。',
    'msg.paidSuccess': '付款成功！訂單 {id} 已完成 Stripe 收款，正等待管理員審核上架。',
    'msg.paidPending': '訂單 {id} 尚未完成付款確認，請稍後重新整理頁面。',
    'msg.verifyError': '無法驗證 Stripe 付款狀態，請聯絡管理員。',
    'msg.cancelled': '您已取消訂單 {id} 的 Stripe 付款，訂單目前維持「未付款」狀態。',
    'msg.ordersLoadError': '無法載入訂單資料',
  },
};

function t(key, vars = {}) {
  const dict = I18N[currentLang] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  Object.entries(vars).forEach(([k, v]) => {
    str = str.replace(`{${k}}`, v);
  });
  return str;
}

const AD_SLOTS = {
  'hero-leaderboard': {
    id: 'hero-leaderboard',
    nameKey: 'slot1.name',
    dimensions: '728 × 90 px',
    ratio: '728 / 90',
    dailyPrice: 15,
    defaultImage: './assets/sample-ad-hero.jpg',
  },
  'sidebar-rect': {
    id: 'sidebar-rect',
    nameKey: 'slot2.name',
    dimensions: '300 × 250 px',
    ratio: '300 / 250',
    dailyPrice: 10,
    defaultImage: './assets/sample-ad-sidebar.jpg',
  },
  'footer-banner': {
    id: 'footer-banner',
    nameKey: 'slot3.name',
    dimensions: '728 × 90 px',
    ratio: '728 / 90',
    dailyPrice: 6,
    defaultImage: './assets/sample-ad-footer.jpg',
  },
};

let uploadedFile = null;
let uploadedImageDataUrl = '';
let cachedSlotsData = [];
let cachedOrdersData = [];

function formatCurrency(amount) {
  return `US$ ${Number(amount).toLocaleString('en-US')}`;
}

function addDaysToIsoDate(isoDate, daysToAdd) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

function getTomorrowIso() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  return now.toISOString().slice(0, 10);
}

function getSelectedSlotId() {
  const checked = document.querySelector('input[name="slotId"]:checked');
  return checked ? checked.value : 'hero-leaderboard';
}

function updateShowcaseSelection(slotId) {
  document.querySelectorAll('.slot-card').forEach((card) => {
    card.classList.toggle('is-selected', card.dataset.slotId === slotId);
  });
}

function applyLanguage(lang) {
  currentLang = lang === 'zh-Hant' ? 'zh-Hant' : 'en';
  localStorage.setItem(STORAGE_LANG_KEY, currentLang);
  document.documentElement.lang = currentLang;
  document.title = t('doc.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    el.innerHTML = t(key);
  });

  if (uploadedFile) {
    document.getElementById('uploadedFileName').textContent = `${t('msg.selectedFile')} ${uploadedFile.name}`;
  }

  const toggleBtn = document.getElementById('langToggleBtn');
  if (toggleBtn) {
    toggleBtn.querySelector('.lang-en').classList.toggle('lang-active', currentLang === 'en');
    toggleBtn.querySelector('.lang-zh').classList.toggle('lang-active', currentLang === 'zh-Hant');
  }

  updateSummaryAndPreview();
  renderSlotTags();
  renderOrdersTable();
}

function updateSummaryAndPreview() {
  const slotId = getSelectedSlotId();
  const slot = AD_SLOTS[slotId];
  const startDateInput = document.getElementById('startDate');
  const durationInput = document.getElementById('durationDays');

  const durationDays = Math.max(1, Math.min(365, parseInt(durationInput.value, 10) || 1));
  const startDate = startDateInput.value || getTomorrowIso();
  const endDate = addDaysToIsoDate(startDate, durationDays - 1);
  const totalAmount = slot.dailyPrice * durationDays;

  document.getElementById('summarySlotName').textContent = t(slot.nameKey);
  document.getElementById('summarySlotDim').textContent = slot.dimensions;
  document.getElementById('summaryDailyPrice').textContent = `${formatCurrency(slot.dailyPrice)} / ${t('unit.day')}`;
  document.getElementById('summaryDateRange').textContent = `${startDate} → ${endDate}`;
  document.getElementById('summaryDuration').textContent = `${durationDays} ${t('unit.days')}`;
  document.getElementById('totalAmount').textContent = formatCurrency(totalAmount);
  document.getElementById('endDateDisplay').textContent = endDate;

  const previewStage = document.getElementById('previewStage');
  const previewImg = document.getElementById('previewImage');
  const previewMeta = document.getElementById('previewDimLabel');
  previewStage.style.aspectRatio = slot.ratio;
  previewMeta.textContent = slot.dimensions;
  previewImg.src = uploadedImageDataUrl || slot.defaultImage;

  document.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.days) === durationDays);
  });

  updateShowcaseSelection(slotId);
}

function showFeedback(message, isError = false) {
  const box = document.getElementById('formFeedback');
  box.textContent = message;
  box.className = `form-feedback is-visible ${isError ? 'is-error' : 'is-success'}`;
}

function renderSlotTags() {
  cachedSlotsData.forEach((slot) => {
    const card = document.querySelector(`.slot-card[data-slot-id="${slot.id}"]`);
    if (!card) return;
    const visual = card.querySelector('.slot-visual');
    const img = visual.querySelector('img');
    const tag = visual.querySelector('.slot-tag');
    if (slot.liveAd) {
      img.src = slot.liveAd.image_url;
      tag.textContent = `${slot.dimensions} · ${t('tag.live')}`;
      img.style.cursor = 'pointer';
      img.onclick = () => window.open(slot.liveAd.target_url, '_blank', 'noopener,noreferrer');
    } else {
      tag.textContent = `${slot.dimensions} · ${t('tag.sample')}`;
    }
  });
}

async function loadLiveSlots() {
  try {
    const res = await fetch('/api/slots');
    if (!res.ok) return;
    const data = await res.json();
    cachedSlotsData = data.slots || [];
    renderSlotTags();
  } catch {
    // Fallback to static sample images
  }
}

function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  cachedOrdersData.forEach((order) => {
    const slotCfg = AD_SLOTS[order.slot_id];
    const slotDisplayName = slotCfg ? t(slotCfg.nameKey) : order.slot_name;
    const paymentLabel =
      order.payment_status === 'paid'
        ? t('status.paid')
        : order.payment_status === 'refunded'
        ? t('status.refunded')
        : t('status.unpaid');
    const paymentClass = order.payment_status === 'paid' ? 'status-paid' : 'status-unpaid';

    const reviewLabel =
      order.review_status === 'approved'
        ? t('status.approved')
        : order.review_status === 'rejected'
        ? t('status.rejected')
        : t('status.pending');
    const reviewClass =
      order.review_status === 'approved'
        ? 'status-approved'
        : order.review_status === 'rejected'
        ? 'status-rejected'
        : 'status-pending';

    const publishBadge =
      order.is_published === 1
        ? `<span class="status-badge status-approved">${t('status.published')}</span>`
        : `<span class="status-badge" style="background:var(--bg-muted);color:var(--ink-secondary);">${t('status.unpublished')}</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="mono">${order.id}</td>
      <td>
        <div><strong>${slotDisplayName}</strong></div>
        <div class="mono" style="font-size:0.76rem;color:var(--ink-muted)">${order.slot_dimensions}</div>
      </td>
      <td>
        <div style="display:flex;align-items:center;gap:10px;">
          <img class="order-thumb" src="${order.image_url}" alt="Ad creative thumbnail" />
          <div style="min-width:0;">
            <a href="${order.target_url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-text);text-decoration:underline;word-break:break-all;">${order.target_url}</a>
            <div style="font-size:0.76rem;color:var(--ink-muted);">${order.contact_email}</div>
          </div>
        </div>
      </td>
      <td class="mono" style="font-size:0.8rem;">${order.start_date} ~ ${order.end_date}<br><span style="color:var(--ink-muted)">(${order.duration_days} ${t('unit.days')})</span></td>
      <td class="mono"><strong>${formatCurrency(order.total_amount)}</strong></td>
      <td><span class="status-badge ${paymentClass}">${paymentLabel}</span></td>
      <td><span class="status-badge ${reviewClass}">${reviewLabel}</span></td>
      <td>${publishBadge}</td>
    `;
    tbody.appendChild(tr);
  });
}

async function loadPublicOrders() {
  const tbody = document.getElementById('ordersTableBody');
  try {
    const res = await fetch('/api/orders/public');
    if (!res.ok) return;
    const data = await res.json();
    cachedOrdersData = data.orders || [];
    renderOrdersTable();
  } catch {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);">${t('msg.ordersLoadError')}</td></tr>`;
  }
}

async function handleStripeRedirect() {
  const params = new URLSearchParams(window.location.search);
  const checkoutState = params.get('checkout');
  const orderId = params.get('order_id');
  const sessionId = params.get('session_id');

  if (checkoutState === 'success' && orderId && sessionId) {
    try {
      const res = await fetch(
        `/api/checkout/verify?order_id=${encodeURIComponent(orderId)}&session_id=${encodeURIComponent(sessionId)}`
      );
      const data = await res.json();
      if (data.verified) {
        showFeedback(t('msg.paidSuccess', { id: orderId }));
      } else {
        showFeedback(t('msg.paidPending', { id: orderId }), true);
      }
      window.history.replaceState({}, '', '/');
    } catch {
      showFeedback(t('msg.verifyError'), true);
    }
  } else if (checkoutState === 'cancelled' && orderId) {
    showFeedback(t('msg.cancelled', { id: orderId }), true);
    window.history.replaceState({}, '', '/');
  }
}

function handleImageFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showFeedback(t('msg.invalidFileType'), true);
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showFeedback(t('msg.fileTooLarge'), true);
    return;
  }

  uploadedFile = file;
  const reader = new FileReader();
  reader.onload = (event) => {
    uploadedImageDataUrl = event.target.result;
    document.getElementById('uploadedFileName').textContent = `${t('msg.selectedFile')} ${file.name}`;
    updateSummaryAndPreview();
  };
  reader.readAsDataURL(file);
}

document.addEventListener('DOMContentLoaded', async () => {
  const startDateInput = document.getElementById('startDate');
  const durationInput = document.getElementById('durationDays');
  const fileInput = document.getElementById('adImageFile');
  const dropzone = document.getElementById('uploadDropzone');
  const bookingForm = document.getElementById('adBookingForm');
  const submitBtn = document.getElementById('submitOrderBtn');
  const langToggleBtn = document.getElementById('langToggleBtn');

  startDateInput.value = getTomorrowIso();
  startDateInput.min = new Date().toISOString().slice(0, 10);

  langToggleBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'zh-Hant' : 'en');
  });

  document.querySelectorAll('[data-select-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetSlot = btn.dataset.selectSlot;
      const radio = document.querySelector(`input[name="slotId"][value="${targetSlot}"]`);
      if (radio) {
        radio.checked = true;
        updateSummaryAndPreview();
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('input[name="slotId"]').forEach((radio) => {
    radio.addEventListener('change', updateSummaryAndPreview);
  });

  startDateInput.addEventListener('change', updateSummaryAndPreview);
  durationInput.addEventListener('input', updateSummaryAndPreview);

  document.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      durationInput.value = btn.dataset.days;
      updateSummaryAndPreview();
    });
  });

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleImageFile(e.target.files[0]));

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    if (e.dataTransfer.files.length) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!uploadedFile) {
      showFeedback(t('msg.missingImage'), true);
      return;
    }

    const formData = new FormData();
    formData.append('slotId', getSelectedSlotId());
    formData.append('startDate', startDateInput.value);
    formData.append('durationDays', durationInput.value);
    formData.append('targetUrl', document.getElementById('targetUrl').value.trim());
    formData.append('contactEmail', document.getElementById('contactEmail').value.trim());
    formData.append('adImage', uploadedFile);

    submitBtn.disabled = true;
    submitBtn.textContent = t('form.submitting');

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (res.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (res.status === 503 && data.error === 'STRIPE_NOT_CONFIGURED') {
        showFeedback(data.message, true);
        await loadPublicOrders();
      } else {
        showFeedback(data.message || t('msg.checkoutFailed'), true);
      }
    } catch {
      showFeedback(t('msg.serverError'), true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = t('form.submit');
    }
  });

  applyLanguage(currentLang);
  await handleStripeRedirect();
  await Promise.all([loadLiveSlots(), loadPublicOrders()]);
});
