// Admin Controller

const state = {
  currentSection: 'analytics',
  ordersFilter: 'All'
};

const DOM = {
  // Layout
  sectionAuth: document.getElementById('section-auth'),
  sidebar: document.getElementById('sidebar'),
  mainContent: document.getElementById('main-content'),
  headerTitle: document.getElementById('header-title'),
  menuItems: document.querySelectorAll('.menu-item'),
  sections: document.querySelectorAll('.admin-section'),
  
  // Auth
  adminUsername: document.getElementById('admin-username'),
  adminPassword: document.getElementById('admin-password'),
  btnLogin: document.getElementById('btn-login'),
  btnLogout: document.getElementById('btn-logout'),

  // Metrics
  metricOrders: document.getElementById('metric-orders'),
  metricGmv: document.getElementById('metric-gmv'),
  metricRefundRate: document.getElementById('metric-refund-rate'),
  metricCancelRate: document.getElementById('metric-cancel-rate'),

  // Tables
  tableOrders: document.getElementById('table-body-orders'),
  tableVendors: document.getElementById('table-body-vendors'),
  tableRiders: document.getElementById('table-body-riders'),
  tableRefunds: document.getElementById('table-body-refunds'),
  tableComplaints: document.getElementById('table-body-complaints'),
  tableFreelancers: document.getElementById('table-body-freelancers'),

  // Filters & Settings
  filterOrderStatus: document.getElementById('filter-order-status'),
  setCommission: document.getElementById('set-commission'),
  setDeliveryBase: document.getElementById('set-delivery-base'),
  setDeliveryMile: document.getElementById('set-delivery-mile'),
  setPriceA4: document.getElementById('set-price-a4'),
  setPriceA3: document.getElementById('set-price-a3'),
  setPriceCustom: document.getElementById('set-price-custom'),
  btnSaveSettings: document.getElementById('btn-save-settings'),

  // Shared Modal
  modalView: document.getElementById('modal-view'),
  btnCloseView: document.getElementById('btn-close-view'),
  viewTitle: document.getElementById('view-title'),
  viewContent: document.getElementById('view-content')
};

// ================= AUTHENTICATION & ROUTING =================

function checkAuth() {
  const currentAdmin = db.getCurrentAdmin();
  if (currentAdmin) {
    DOM.sectionAuth.classList.remove('active');
    DOM.sidebar.style.display = 'flex';
    DOM.mainContent.style.display = 'flex';
    switchSection(state.currentSection);
    refreshAllData();
  } else {
    DOM.sidebar.style.display = 'none';
    DOM.mainContent.style.display = 'none';
    DOM.sections.forEach(s => s.classList.remove('active'));
    DOM.sectionAuth.classList.add('active');
  }
}

DOM.btnLogin.addEventListener('click', () => {
  const u = DOM.adminUsername.value.trim();
  const p = DOM.adminPassword.value.trim();
  if (db.loginAdmin(u, p)) {
    DOM.adminUsername.value = '';
    DOM.adminPassword.value = '';
  } else {
    alert('Invalid admin credentials.');
  }
});

DOM.btnLogout.addEventListener('click', () => {
  db.logoutAdmin();
});

window.addEventListener('admin-auth-change', checkAuth);
window.addEventListener('db-change', () => {
  if (db.getCurrentAdmin()) refreshAllData();
});

function switchSection(sectionId) {
  state.currentSection = sectionId;
  DOM.sections.forEach(s => s.classList.remove('active'));
  
  const targetSection = document.getElementById(`section-${sectionId}`);
  if(targetSection) targetSection.classList.add('active');

  DOM.menuItems.forEach(item => {
    if (item.getAttribute('data-target') === sectionId) {
      item.classList.add('active');
      DOM.headerTitle.textContent = item.textContent.replace(/[^\w\s&]/gi, '').trim();
    } else {
      item.classList.remove('active');
    }
  });
}

DOM.menuItems.forEach(item => {
  item.addEventListener('click', () => {
    switchSection(item.getAttribute('data-target'));
  });
});

// ================= DATA RENDERING =================

function refreshAllData() {
  renderAnalytics();
  renderOrders();
  renderVendors();
  renderRiders();
  renderDisputes();
  renderFreelancers();
  renderSettings();
}

function renderAnalytics() {
  const orders = db.getOrders();
  
  const total = orders.length;
  let gmv = 0;
  let cancelled = 0;
  let refunded = 0;

  orders.forEach(o => {
    if (o.order_status !== 'Cancelled' && o.order_status !== 'Refunded') {
      gmv += o.total_amount;
    }
    if (o.order_status === 'Cancelled') cancelled++;
    if (o.order_status === 'Refunded') refunded++;
  });

  const cancelRate = total > 0 ? ((cancelled / total) * 100).toFixed(1) : 0;
  const refundRate = total > 0 ? ((refunded / total) * 100).toFixed(1) : 0;

  DOM.metricOrders.textContent = total;
  DOM.metricGmv.textContent = `$${gmv.toFixed(2)}`;
  DOM.metricCancelRate.textContent = `${cancelRate}%`;
  DOM.metricRefundRate.textContent = `${refundRate}%`;
}

// ------ ORDERS ------

DOM.filterOrderStatus.addEventListener('change', (e) => {
  state.ordersFilter = e.target.value;
  renderOrders();
});

function renderOrders() {
  const orders = db.getOrders().slice().reverse();
  DOM.tableOrders.innerHTML = '';

  const filtered = state.ordersFilter === 'All' 
    ? orders 
    : orders.filter(o => o.order_status === state.ordersFilter);

  filtered.forEach(o => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight: 700;">${o.id}</td>
      <td>${new Date(o.timestamps.created_at).toLocaleString()}</td>
      <td><span class="badge ${getBadgeClass(o.order_status)}">${o.order_status}</span></td>
      <td>${o.customer_id || 'Unknown'}</td>
      <td>${o.vendor_id || 'Unassigned'}</td>
      <td style="font-weight: 600;">$${o.total_amount.toFixed(2)}</td>
      <td><button class="btn btn-secondary btn-sm btn-timeline" data-id="${o.id}">View Timeline</button></td>
    `;

    tr.querySelector('.btn-timeline').onclick = () => showOrderTimeline(o);
    DOM.tableOrders.appendChild(tr);
  });
}

function showOrderTimeline(order) {
  DOM.viewTitle.textContent = `Order Timeline: ${order.id}`;
  DOM.viewContent.innerHTML = `
    <div style="font-size: 14px; line-height: 1.6;">
      <p><strong>Created:</strong> ${new Date(order.timestamps.created_at).toLocaleString()}</p>
      <p><strong>Last Updated:</strong> ${new Date(order.timestamps.updated_at).toLocaleString()}</p>
      <p><strong>Current Status:</strong> ${order.order_status}</p>
      <p><strong>Vendor Assigned:</strong> ${order.vendor_id || 'None'}</p>
      <p><strong>Rider Assigned:</strong> ${order.delivery_rider_id || 'None'} (Status: ${order.rider_status || 'N/A'})</p>
      <p><strong>Payment Status:</strong> ${order.payment_status}</p>
    </div>
  `;
  DOM.modalView.classList.add('active');
}

// ------ VENDORS ------

function renderVendors() {
  const vendors = db.getVendors();
  DOM.tableVendors.innerHTML = '';

  vendors.forEach(v => {
    const tr = document.createElement('tr');
    const commStr = v.commission_rate !== null ? `${v.commission_rate}%` : `Default`;
    
    tr.innerHTML = `
      <td><strong>${v.shop_name}</strong><br><span style="font-size: 11px; color: var(--text-muted);">${v.id}</span></td>
      <td><span class="badge ${getBadgeClass(v.status)}">${v.status || 'Pending'}</span></td>
      <td>
        ${v.kyc_doc_url ? `<button class="btn btn-secondary btn-sm btn-view-kyc" data-id="${v.id}">View Doc</button>` : 'No Doc'}
      </td>
      <td>${commStr}</td>
      <td style="display: flex; gap: 8px;">
        <select class="form-input action-status" style="width: 110px; padding: 4px;" data-id="${v.id}">
          <option value="Pending" ${v.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Approved" ${v.status === 'Approved' ? 'selected' : ''}>Approved</option>
          <option value="Suspended" ${v.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
        </select>
        <button class="btn btn-secondary btn-sm btn-edit-comm" data-id="${v.id}">Edit Comm</button>
      </td>
    `;

    if(v.kyc_doc_url) {
      tr.querySelector('.btn-view-kyc').onclick = () => {
        DOM.viewTitle.textContent = `KYC Document: ${v.shop_name}`;
        DOM.viewContent.innerHTML = `<img src="${v.kyc_doc_url}" class="evidence-photo" />`;
        DOM.modalView.classList.add('active');
      };
    }

    tr.querySelector('.action-status').onchange = (e) => {
      v.status = e.target.value;
      db.updateVendor(v);
    };

    tr.querySelector('.btn-edit-comm').onclick = () => {
      const val = prompt('Enter custom commission rate % (or leave blank for global default):', v.commission_rate || '');
      if (val !== null) {
        v.commission_rate = val.trim() === '' ? null : parseFloat(val);
        db.updateVendor(v);
      }
    };

    DOM.tableVendors.appendChild(tr);
  });
}

// ------ RIDERS ------

function renderRiders() {
  const riders = db.getRiders();
  DOM.tableRiders.innerHTML = '';

  riders.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${r.name}</strong><br><span style="font-size: 11px; color: var(--text-muted);">${r.id}</span></td>
      <td><span class="badge ${getBadgeClass(r.status)}">${r.status || 'Pending'}</span></td>
      <td>
        ${r.kyc_doc_url ? `<button class="btn btn-secondary btn-sm btn-view-kyc" data-id="${r.id}">View Doc</button>` : 'No Doc'}
      </td>
      <td>${r.vehicle_type}</td>
      <td style="display: flex; gap: 8px;">
        <select class="form-input action-status" style="width: 110px; padding: 4px;" data-id="${r.id}">
          <option value="Pending" ${r.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Approved" ${r.status === 'Approved' ? 'selected' : ''}>Approved</option>
          <option value="Suspended" ${r.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
        </select>
      </td>
    `;

    if(r.kyc_doc_url) {
      tr.querySelector('.btn-view-kyc').onclick = () => {
        DOM.viewTitle.textContent = `KYC Document: ${r.name}`;
        DOM.viewContent.innerHTML = `<img src="${r.kyc_doc_url}" class="evidence-photo" />`;
        DOM.modalView.classList.add('active');
      };
    }

    tr.querySelector('.action-status').onchange = (e) => {
      r.status = e.target.value;
      db.updateRider(r);
    };

    DOM.tableRiders.appendChild(tr);
  });
}

// ------ REFUNDS & DISPUTES ------

function renderDisputes() {
  const orders = db.getOrders().slice().reverse();
  const refunds = orders.filter(o => o.refund_status === 'Refund Requested');
  
  DOM.tableRefunds.innerHTML = '';
  refunds.forEach(o => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${o.id}</td>
      <td><span class="badge pending">Requested</span></td>
      <td>${o.refund_details.reason}</td>
      <td style="display: flex; gap: 8px;">
        <button class="btn btn-secondary btn-sm btn-view" data-id="${o.id}">View Evidence</button>
        <button class="btn btn-success btn-sm btn-approve" data-id="${o.id}" style="background:var(--success); color:white;">Approve</button>
        <button class="btn btn-danger btn-sm btn-reject" data-id="${o.id}">Reject</button>
      </td>
    `;

    tr.querySelector('.btn-view').onclick = () => {
      DOM.viewTitle.textContent = `Refund Request: ${o.id}`;
      DOM.viewContent.innerHTML = `
        <p><strong>Reason:</strong> ${o.refund_details.reason}</p>
        <p><strong>Comments:</strong> ${o.refund_details.comments}</p>
        ${o.refund_details.photo ? `<img src="${o.refund_details.photo}" class="evidence-photo" style="margin-top:16px;">` : '<p>No photo provided.</p>'}
      `;
      DOM.modalView.classList.add('active');
    };

    tr.querySelector('.btn-approve').onclick = () => {
      if(confirm('Approve refund? This will mark the order as Refunded.')) {
        o.refund_status = 'Approved';
        o.payment_status = 'Refunded';
        o.order_status = 'Refunded';
        db.updateOrder(o);
        renderDisputes();
      }
    };

    tr.querySelector('.btn-reject').onclick = () => {
      if(confirm('Reject refund request?')) {
        o.refund_status = 'Rejected';
        db.updateOrder(o);
        renderDisputes();
      }
    };

    DOM.tableRefunds.appendChild(tr);
  });

  const disputes = db.getDisputes().slice().reverse();
  DOM.tableComplaints.innerHTML = '';
  disputes.forEach(d => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${d.id}</td>
      <td>${d.order_id}</td>
      <td><span class="badge ${getBadgeClass(d.status)}">${d.status}</span></td>
      <td>${d.category}</td>
      <td style="display: flex; gap: 8px;">
        <button class="btn btn-secondary btn-sm btn-view" data-id="${d.id}">View</button>
        ${d.status === 'Open' ? `
          <button class="btn btn-primary btn-sm btn-resolve" data-id="${d.id}">Mark Resolved</button>
        ` : ''}
      </td>
    `;

    tr.querySelector('.btn-view').onclick = () => {
      DOM.viewTitle.textContent = `Dispute: ${d.id}`;
      DOM.viewContent.innerHTML = `
        <p><strong>Order:</strong> ${d.order_id}</p>
        <p><strong>Category:</strong> ${d.category}</p>
        <p><strong>Description:</strong> ${d.description}</p>
        ${d.photo ? `<img src="${d.photo}" class="evidence-photo" style="margin-top:16px;">` : '<p>No photo provided.</p>'}
      `;
      DOM.modalView.classList.add('active');
    };

    if(d.status === 'Open') {
      tr.querySelector('.btn-resolve').onclick = () => {
        d.status = 'Resolved';
        db.updateDispute(d);
        renderDisputes();
      };
    }

    DOM.tableComplaints.appendChild(tr);
  });
}

// ------ FREELANCERS ------

function renderFreelancers() {
  const fls = db.getFreelancers();
  DOM.tableFreelancers.innerHTML = '';

  fls.forEach(fl => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="${fl.photo_url}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">
          <strong>${fl.name}</strong>
        </div>
      </td>
      <td>${fl.specialization}</td>
      <td>${fl.phone_number}</td>
      <td>
        <button class="btn btn-danger btn-sm btn-delete" data-id="${fl.id}">Delete</button>
      </td>
    `;
    
    tr.querySelector('.btn-delete').onclick = () => {
      if(confirm('Delete designer profile?')) {
        db.deleteFreelancer(fl.id);
        renderFreelancers();
      }
    };
    DOM.tableFreelancers.appendChild(tr);
  });
}

document.getElementById('btn-add-freelancer').addEventListener('click', () => {
  const name = prompt('Designer Name:');
  if(!name) return;
  const spec = prompt('Specialization:');
  const phone = prompt('Phone:');
  const bio = prompt('Bio:');
  const photo = prompt('Photo URL:');
  
  if(name && spec) {
    db.addFreelancer({ name, specialization: spec, phone_number: phone, bio, photo_url: photo });
    renderFreelancers();
  }
});

// ------ SETTINGS ------

function renderSettings() {
  const s = db.getSettings();
  if(!s || !s.base_pricing) return;
  DOM.setCommission.value = s.default_commission_rate;
  DOM.setDeliveryBase.value = s.delivery_base_fee;
  DOM.setDeliveryMile.value = s.delivery_per_mile;
  DOM.setPriceA4.value = s.base_pricing['A4 Standard'];
  DOM.setPriceA3.value = s.base_pricing['A3 Poster'];
  DOM.setPriceCustom.value = s.base_pricing['Custom Size'];
}

DOM.btnSaveSettings.addEventListener('click', () => {
  db.updateSettings({
    default_commission_rate: parseFloat(DOM.setCommission.value),
    delivery_base_fee: parseFloat(DOM.setDeliveryBase.value),
    delivery_per_mile: parseFloat(DOM.setDeliveryMile.value),
    base_pricing: {
      'A4 Standard': parseFloat(DOM.setPriceA4.value),
      'A3 Poster': parseFloat(DOM.setPriceA3.value),
      'Custom Size': parseFloat(DOM.setPriceCustom.value)
    }
  });
  alert('Settings saved successfully.');
});

// ================= UTILS =================

function getBadgeClass(status) {
  if (!status) return 'pending';
  const s = status.toLowerCase();
  if (s.includes('pending') || s.includes('open') || s === 'placed' || s === 'printing') return 'pending';
  if (s.includes('approved') || s.includes('resolved') || s === 'delivered' || s === 'refunded' || s === 'vendor accepted' || s === 'ready') return 'approved';
  if (s.includes('suspended') || s.includes('rejected') || s === 'cancelled') return 'rejected';
  return 'pending';
}

DOM.btnCloseView.addEventListener('click', () => DOM.modalView.classList.remove('active'));

// Init
checkAuth();
