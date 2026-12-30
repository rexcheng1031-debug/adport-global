let allOrders = [];
let currentFilter = 'all';

function formatCurrency(amount) {
  return `US$ ${Number(amount).toLocaleString('en-US')}`;
}

function showMessage(elId, msg, isError = false) {
  const box = document.getElementById(elId);
  if (!msg) {
    box.className = 'form-feedback';
    box.textContent = '';
    return;
  }
  box.textContent = msg;
  box.className = `form-feedback is-visible ${isError ? 'is-error' : 'is-success'}`;
}

async function checkAuth() {
  const res = await fetch('/api/admin/me');
  const data = await res.json();
  toggleViews(Boolean(data.authenticated));
  if (data.authenticated) {
    await fetchOrders();
  }
}

function toggleViews(authenticated) {
  document.getElementById('loginSection').classList.toggle('hidden', authenticated);
  document.getElementById('dashboardSection').classList.toggle('hidden', !authenticated);
  document.getElementById('logoutBtn').classList.toggle('hidden', !authenticated);
}

async function fetchOrders() {
  const res = await fetch('/api/admin/orders');
  if (res.status === 401) {
    toggleViews(false);
    return;
  }
  const data = await res.json();
  allOrders = data.orders || [];
  updateStats();
  renderOrders();
}

function updateStats() {
  const total = allOrders.length;
  const paidPending = allOrders.filter(
    (o) => o.payment_status === 'paid' && o.review_status === 'pending'
  ).length;
  const published = allOrders.filter((o) => o.is_published === 1).length;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statPendingReview').textContent = paidPending;
  document.getElementById('statPublished').textContent = published;
}

function getFilteredOrders() {
  switch (currentFilter) {
    case 'paid_pending':
      return allOrders.filter((o) => o.payment_status === 'paid' && o.review_status === 'pending');
    case 'published':
      return allOrders.filter((o) => o.is_published === 1);
    case 'unpaid':
      return allOrders.filter((o) => o.payment_status === 'unpaid');
    case 'rejected':
      return allOrders.filter((o) => o.review_status === 'rejected');
    default:
      return allOrders;
  }
}

function renderOrders() {
  const tbody = document.getElementById('adminOrdersBody');
  const rows = getFilteredOrders();
  tbody.innerHTML = '';

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:32px;">目前沒有符合篩選條件的廣告訂單。</td></tr>`;
    return;
  }

  rows.forEach((order) => {
    const paymentLabel =
      order.payment_status === 'paid'
        ? '已付款'
        : order.payment_status === 'refunded'
        ? '已退款'
        : '未付款';
    const paymentClass = order.payment_status === 'paid' ? 'status-paid' : 'status-unpaid';

    const reviewLabel =
      order.review_status === 'approved'
        ? '已核准'
        : order.review_status === 'rejected'
        ? '已退回'
        : '待審核';
    const reviewClass =
      order.review_status === 'approved'
        ? 'status-approved'
        : order.review_status === 'rejected'
        ? 'status-rejected'
        : 'status-pending';

    const publishBadge =
      order.is_published === 1
        ? '<span class="status-badge status-approved">上架中</span>'
        : '<span class="status-badge" style="background:var(--bg-muted);color:var(--ink-secondary);">未上架</span>';

    const isPaid = order.payment_status === 'paid';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="mono" style="font-size:0.8rem;">
        <div><strong>${order.id}</strong></div>
        <div style="color:var(--ink-muted);">${String(order.created_at || '').slice(0, 16)}</div>
      </td>
      <td>
        <div><strong>${order.slot_name}</strong></div>
        <div class="mono" style="font-size:0.76rem;color:var(--ink-muted);">${order.slot_dimensions}</div>
      </td>
      <td>
        <div style="display:flex;align-items:center;gap:10px;">
          <a href="${order.image_url}" target="_blank" rel="noopener noreferrer" title="點擊檢視原圖">
            <img class="order-thumb" src="${order.image_url}" alt="廣告素材" />
          </a>
          <div style="min-width:0;">
            <a href="${order.target_url}" target="_blank" rel="noopener noreferrer" style="color:var(--accent-text);text-decoration:underline;word-break:break-all;">${order.target_url}</a>
            <div style="font-size:0.76rem;color:var(--ink-muted);">${order.contact_email}</div>
          </div>
        </div>
      </td>
      <td class="mono" style="font-size:0.8rem;">
        <div>${order.start_date} ~ ${order.end_date}</div>
        <div style="color:var(--ink-muted);">${order.duration_days} 天 · <strong>${formatCurrency(order.total_amount)}</strong></div>
      </td>
      <td><span class="status-badge ${paymentClass}">${paymentLabel}</span></td>
      <td><span class="status-badge ${reviewClass}">${reviewLabel}</span></td>
      <td>${publishBadge}</td>
      <td>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <input type="text" class="note-input" placeholder="審核備註（選填）" value="${order.reviewer_note || ''}" data-note-for="${order.id}" />
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${
              isPaid && (order.review_status !== 'approved' || order.is_published === 0)
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="approve-publish" data-id="${order.id}">核准並上架</button>`
                : ''
            }
            ${
              isPaid && order.review_status === 'approved' && order.is_published === 1
                ? `<button type="button" class="btn btn-secondary btn-sm" data-action="unpublish" data-id="${order.id}">暫停下架</button>`
                : ''
            }
            ${
              order.review_status !== 'rejected'
                ? `<button type="button" class="btn btn-secondary btn-sm" data-action="reject" data-id="${order.id}">退回</button>`
                : ''
            }
          </div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function updateOrder(orderId, payload) {
  showMessage('adminFeedback', '');
  const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    showMessage('adminFeedback', data.message || '更新失敗', true);
    return;
  }
  showMessage('adminFeedback', `已更新訂單 ${orderId} 狀態。`);
  await fetchOrders();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showMessage('loginFeedback', '');
    const password = document.getElementById('adminPassword').value;
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage('loginFeedback', data.message || '登入失敗', true);
      return;
    }
    document.getElementById('adminPassword').value = '';
    toggleViews(true);
    await fetchOrders();
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    toggleViews(false);
  });

  document.getElementById('refreshOrdersBtn').addEventListener('click', fetchOrders);

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.classList.toggle('active', b.dataset.filter === currentFilter);
      });
      renderOrders();
    });
  });

  document.getElementById('adminOrdersBody').addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const noteInput = document.querySelector(`input[data-note-for="${id}"]`);
    const reviewer_note = noteInput ? noteInput.value.trim() : '';

    if (action === 'approve-publish') {
      await updateOrder(id, { review_status: 'approved', is_published: 1, reviewer_note });
    } else if (action === 'unpublish') {
      await updateOrder(id, { is_published: 0, reviewer_note });
    } else if (action === 'reject') {
      await updateOrder(id, { review_status: 'rejected', is_published: 0, reviewer_note });
    }
  });

  checkAuth();
});
