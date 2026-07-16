// Vendor Portal Logic Controller

const state = {
  currentVendor: null,
  currentScreen: 'dashboard',
  rejectedOrders: [], // Hides rejected orders for the current session
};

// ================= DOM ELEMENTS =================
const DOM = {
  screens: document.querySelectorAll('.screen'),
  navLinks: document.querySelectorAll('.nav-link'),
  bottomTabs: document.querySelectorAll('.bottom-tab'),
  header: document.getElementById('vendor-header'),
  logo: document.getElementById('vendor-logo'),
  shopBadge: document.getElementById('vendor-shop-badge'),
  btnVendorLogout: document.getElementById('btn-vendor-logout'),
  chkAcceptingToggle: document.getElementById('chk-accepting-toggle'),
  toggleWidgetBox: document.getElementById('toggle-widget-box'),
  toggleWidgetLabel: document.getElementById('toggle-widget-label'),

  // Auth/Onboarding Elements
  phoneInput: document.getElementById('v-phone-input'),
  otpInput: document.getElementById('v-otp-input'),
  otpGroup: document.getElementById('v-otp-group'),
  btnAuthSubmit: document.getElementById('btn-vendor-auth-submit'),
  authPanel: document.getElementById('auth-input-panel'),
  onboardingPanel: document.getElementById('vendor-onboarding-panel'),
  onboardShopName: document.getElementById('onboard-shop-name'),
  onboardAddress: document.getElementById('onboard-address'),
  onboardBankName: document.getElementById('onboard-bank-name'),
  onboardAccountNum: document.getElementById('onboard-account-num'),
  onboardRadiusSlider: document.getElementById('onboard-radius-slider'),
  onboardRadiusLabel: document.getElementById('onboard-radius-label'),
  btnOnboardSubmit: document.getElementById('btn-onboard-submit'),

  // Dashboard Queue Screen
  queueOfflineBox: document.getElementById('queue-offline-box'),
  queueActiveContainer: document.getElementById('queue-active-container'),
  dashboardRadiusSlider: document.getElementById('dashboard-radius-slider'),
  dashboardRadiusLabel: document.getElementById('dashboard-radius-label'),
  incomingOrdersList: document.getElementById('incoming-orders-list'),

  // Active Orders Screen
  activeOrdersList: document.getElementById('active-orders-list'),

  // Earnings Screen
  earnTotalJobs: document.getElementById('earn-total-jobs'),
  earnGrossSales: document.getElementById('earn-gross-sales'),
  earnCommission: document.getElementById('earn-commission'),
  earnNetEarnings: document.getElementById('earn-net-earnings'),
  earnBankMeta: document.getElementById('earn-bank-meta'),
  earningsTableBody: document.getElementById('earnings-table-body'),

  // Settings Screen
  settingsShopName: document.getElementById('settings-shop-name'),
  settingsAddress: document.getElementById('settings-address'),
  settingsBankName: document.getElementById('settings-bank-name'),
  settingsAccountNum: document.getElementById('settings-account-num'),
  settingsRadiusSlider: document.getElementById('settings-radius-slider'),
  settingsRadiusLabel: document.getElementById('settings-radius-label'),
  btnSaveSettings: document.getElementById('btn-save-settings'),
  settingsSizesGrid: document.getElementById('settings-sizes-grid'),
  settingsPaperTypesGrid: document.getElementById('settings-paper-types-grid'),
  settingsFinishesGrid: document.getElementById('settings-finishes-grid'),

  // Modals
  modalInstallerOverlay: document.getElementById('modal-installer-overlay'),
  installerForm: document.getElementById('installer-form'),
  installerModalTitle: document.getElementById('installer-modal-title'),
  installerEditId: document.getElementById('installer-edit-id'),
  instName: document.getElementById('inst-name'),
  instServiceType: document.getElementById('inst-service-type'),
  instAreaCovered: document.getElementById('inst-area-covered'),
  instDescription: document.getElementById('inst-description'),
  instPhone: document.getElementById('inst-phone'),
  instPhoto: document.getElementById('inst-photo'),
  btnSubmitInstaller: document.getElementById('btn-submit-installer'),
  btnCloseInstaller: document.getElementById('btn-close-installer'),

  adminInstallersTableBody: document.getElementById('admin-installers-table-body')
};

// ================= DETERMINE DISTANCE =================
// Deterministic distance calculator based on order and shop ID hash
function getSimulatedDistance(orderId, vendorId) {
  let hash = 0;
  const str = orderId + vendorId;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  // Distance range: 0.5 to 5.0 miles
  return Math.round((Math.abs(hash % 45) / 10 + 0.5) * 10) / 10;
}

// ================= ROUTING =================
function showScreen(screenId) {
  if (!state.currentVendor && screenId !== 'vendor-auth') {
    screenId = 'vendor-auth';
  }

  state.currentScreen = screenId;
  DOM.screens.forEach(screen => {
    screen.classList.remove('active');
    if (screen.id === `screen-vendor-${screenId}` || screen.id === `screen-${screenId}`) {
      screen.classList.add('active');
    }
  });

  // Highlight links
  DOM.navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-screen') === screenId);
  });
  DOM.bottomTabs.forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-screen') === screenId);
  });

  // Render hook selectors
  if (screenId === 'dashboard') {
    renderIncomingQueue();
  } else if (screenId === 'active-orders') {
    renderActiveOrders();
  } else if (screenId === 'earnings') {
    renderEarnings();
  } else if (screenId === 'settings') {
    renderSettings();
  }

  window.scrollTo(0, 0);
}

// Nav link click events
DOM.navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(link.getAttribute('data-screen'));
  });
});

DOM.bottomTabs.forEach(tab => {
  tab.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(tab.getAttribute('data-screen'));
  });
});

// ================= AUTHENTICATION FLOW =================

function handleVendorAuth() {
  const phone = DOM.phoneInput.value.trim();
  if (!phone) return;

  if (DOM.otpGroup.style.display === 'none') {
    // Check if vendor already exists
    const vendors = db.getVendors();
    const existing = vendors.find(v => v.phone === phone);

    DOM.phoneInput.disabled = true;
    DOM.otpGroup.style.display = 'block';
    DOM.btnAuthSubmit.textContent = 'Verify OTP';
  } else {
    const otp = DOM.otpInput.value.trim();
    if (otp.length === 4) {
      const vendors = db.getVendors();
      const existing = vendors.find(v => v.phone === DOM.phoneInput.value.trim());

      if (existing) {
        // Log in immediately
        db.setCurrentVendor(existing.id);
      } else {
        // Open onboarding panel
        DOM.authPanel.style.display = 'none';
        DOM.onboardingPanel.style.display = 'block';
      }
    } else {
      alert('Please enter a valid 4-digit code.');
    }
  }
}

DOM.btnAuthSubmit.addEventListener('click', handleVendorAuth);

DOM.onboardRadiusSlider.addEventListener('input', (e) => {
  DOM.onboardRadiusLabel.textContent = parseFloat(e.target.value).toFixed(1) + ' Miles';
});

// Complete Onboarding click
DOM.btnOnboardSubmit.addEventListener('click', () => {
  const shopName = DOM.onboardShopName.value.trim();
  const address = DOM.onboardAddress.value.trim();
  const bankName = DOM.onboardBankName.value.trim();
  const accNum = DOM.onboardAccountNum.value.trim();
  const radius = parseFloat(DOM.onboardRadiusSlider.value);

  if (!shopName || !address || !bankName || !accNum) {
    alert('Please fill out all onboarding fields.');
    return;
  }

  // Get supported sizes checkboxes
  const supportedSizes = [];
  DOM.onboardingPanel.querySelectorAll('#onboard-sizes-grid input:checked').forEach(cb => {
    supportedSizes.push(cb.value);
  });

  // Get supported finishes checkboxes
  const supportedFinishes = [];
  DOM.onboardingPanel.querySelectorAll('#onboard-finishes-grid input:checked').forEach(cb => {
    supportedFinishes.push(cb.value);
  });

  const newVendor = db.addVendor({
    shop_name: shopName,
    phone: DOM.phoneInput.value.trim(),
    address: address,
    supported_sizes: supportedSizes,
    supported_finishes: supportedFinishes,
    bank_details: {
      bank_name: bankName,
      account_number: accNum
    },
    accepting_orders: true,
    coverage_radius: radius
  });

  db.setCurrentVendor(newVendor.id);
});

DOM.btnVendorLogout.addEventListener('click', () => {
  db.logoutVendor();
});

// Watch Vendor Session Change events
window.addEventListener('vendor-auth-change', () => {
  const vendor = db.getCurrentVendor();
  state.currentVendor = vendor;
  
  if (vendor) {
    DOM.shopBadge.textContent = vendor.shop_name;
    DOM.header.style.display = 'block';
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
    
    // Set values in settings sliders
    DOM.chkAcceptingToggle.checked = vendor.accepting_orders;
    toggleAcceptingWidgetStyle(vendor.accepting_orders);
    
    DOM.phoneInput.value = '';
    DOM.otpInput.value = '';
    DOM.phoneInput.disabled = false;
    DOM.otpGroup.style.display = 'none';
    DOM.btnAuthSubmit.textContent = 'Continue';
    DOM.authPanel.style.display = 'block';
    DOM.onboardingPanel.style.display = 'none';
    
    showScreen('dashboard');
  } else {
    DOM.header.style.display = 'none';
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = 'none');
    showScreen('vendor-auth');
  }
});

// Initialize vendor session
state.currentVendor = db.getCurrentVendor();
if (state.currentVendor) {
  DOM.shopBadge.textContent = state.currentVendor.shop_name;
  DOM.header.style.display = 'block';
  DOM.chkAcceptingToggle.checked = state.currentVendor.accepting_orders;
  toggleAcceptingWidgetStyle(state.currentVendor.accepting_orders);
}

// "Accepting Orders" Switch Toggle
DOM.chkAcceptingToggle.addEventListener('change', () => {
  if (state.currentVendor) {
    state.currentVendor.accepting_orders = DOM.chkAcceptingToggle.checked;
    db.updateVendor(state.currentVendor);
    toggleAcceptingWidgetStyle(state.currentVendor.accepting_orders);
    renderIncomingQueue();
  }
});

function toggleAcceptingWidgetStyle(accepting) {
  if (accepting) {
    DOM.toggleWidgetBox.classList.add('accepting');
    DOM.toggleWidgetLabel.textContent = 'Accepting Orders';
  } else {
    DOM.toggleWidgetBox.classList.remove('accepting');
    DOM.toggleWidgetLabel.textContent = 'Offline';
  }
}

// ================= INCOMING QUEUE DASHBOARD =================

DOM.dashboardRadiusSlider.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  DOM.dashboardRadiusLabel.textContent = val.toFixed(1) + ' Miles';
  if (state.currentVendor) {
    state.currentVendor.coverage_radius = val;
    db.updateVendor(state.currentVendor);
    renderIncomingQueue();
  }
});

function renderIncomingQueue() {
  const vendor = state.currentVendor;
  if (!vendor) return;

  // Sync dashboard radius label
  DOM.dashboardRadiusSlider.value = vendor.coverage_radius;
  DOM.dashboardRadiusLabel.textContent = vendor.coverage_radius.toFixed(1) + ' Miles';

  if (!vendor.accepting_orders) {
    DOM.queueOfflineBox.style.display = 'block';
    DOM.queueActiveContainer.style.style = 'none';
    DOM.queueActiveContainer.querySelectorAll('*').forEach(el => el.style.display = 'none');
    return;
  } else {
    DOM.queueOfflineBox.style.display = 'none';
    DOM.queueActiveContainer.style.style = '';
    DOM.queueActiveContainer.querySelectorAll('*').forEach(el => el.style.display = '');
  }

  const allOrders = db.getOrders();
  const incoming = allOrders.filter(order => {
    // 1. Paid orders
    if (order.payment_status !== 'Paid') return false;
    
    // 2. Open / unclaimed orders
    const isOpen = order.order_status === 'Placed' || order.order_status === 'Payment Confirmed';
    if (!isOpen || order.vendor_id) return false;
    
    // 3. User hasn't rejected in this session
    if (state.rejectedOrders.includes(order.id)) return false;

    // 4. Vendor supports size
    let sizeMatch = vendor.supported_sizes.includes(order.paper_size);
    if (!sizeMatch) return false;

    // 5. Vendor supports finishes
    let finishesMatch = order.finish_options.every(f => vendor.supported_finishes.includes(f));
    if (!finishesMatch) return false;

    // 6. Within radius coverage
    const distance = getSimulatedDistance(order.id, vendor.id);
    if (distance > vendor.coverage_radius) return false;

    return true;
  });

  DOM.incomingOrdersList.innerHTML = '';

  if (incoming.length === 0) {
    DOM.incomingOrdersList.innerHTML = `
      <div style="text-align: center; padding: 48px; background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border); color: var(--text-muted);">
        ✨ No incoming print orders found in your radius. We will update when matching orders are placed.
      </div>
    `;
    return;
  }

  incoming.forEach(order => {
    const card = document.createElement('div');
    card.className = 'order-card';
    const distance = getSimulatedDistance(order.id, vendor.id);
    const finishesText = order.finish_options.length > 0 ? order.finish_options.join(', ') : 'None';
    
    let sizeText = order.paper_size;
    if (order.paper_size === 'Custom Size') {
      sizeText = `Custom (${order.custom_width}x${order.custom_height} ${order.custom_unit})`;
    }

    let colorText = order.color_mode === 'single_color' ? `Single Color (${order.custom_color_value})` : (order.color_mode === 'full_color' ? 'Full Color' : (order.color_mode === 'bw' ? 'B&W' : 'Monochrome'));

    card.innerHTML = `
      <div class="order-card-header">
        <div class="order-header-meta">
          <div>
            <h4 style="font-size: 15px; font-weight: 700;">Order ${order.id}</h4>
            <p style="font-size: 11px; color: var(--text-muted);">Format: ${order.file_format.split('/')[1]?.toUpperCase() || 'FILE'}</p>
          </div>
        </div>
        <span class="distance-tag">📍 ${distance} Miles</span>
      </div>

      <div class="order-card-body">
        <div class="order-desc-col">
          <p><strong>File Name:</strong> ${order.file_name}</p>
          <p><strong>Paper Specs:</strong> ${sizeText} | ${order.paper_type}</p>
          <p><strong>Ink Color:</strong> ${colorText}</p>
          <p><strong>Copies Needed:</strong> ${order.copies} unit(s)</p>
          <p><strong>Finishes:</strong> ${finishesText}</p>
          <p><strong>Fulfillment Mode:</strong> ${order.fulfilment_type}</p>
        </div>
        <div class="order-price-col">
          <div class="price-label">Vendor payout (85%)</div>
          <div class="price-val" style="color: var(--primary); font-size: 22px;">$${(order.total_amount * 0.85).toFixed(2)}</div>
          <p style="font-size: 10px; color: var(--text-muted); margin-top: 4px;">Gross order: $${order.total_amount.toFixed(2)}</p>
        </div>
      </div>

      <div class="order-card-actions" style="gap: 16px;">
        <button class="btn btn-secondary btn-sm btn-reject" data-id="${order.id}">Reject Order</button>
        <button class="btn btn-primary btn-sm btn-accept" data-id="${order.id}">Accept Order & Print</button>
      </div>
    `;

    card.querySelector('.btn-reject').onclick = () => {
      state.rejectedOrders.push(order.id);
      renderIncomingQueue();
    };

    // Accept Order (race condition handler)
    card.querySelector('.btn-accept').onclick = () => {
      // Re-fetch order from db to verify if it has already been claimed by another vendor!
      const currentOrders = db.getOrders();
      const freshRecord = currentOrders.find(o => o.id === order.id);

      if (freshRecord && freshRecord.vendor_id) {
        alert('This order has already been claimed by another print shop.');
        renderIncomingQueue();
        return;
      }

      // Claim order
      order.vendor_id = vendor.id;
      order.order_status = 'Vendor Accepted';
      db.updateOrder(order);

      // Redirect to Active Jobs view
      showScreen('active-orders');
    };

    DOM.incomingOrdersList.appendChild(card);
  });
}

// ================= ACTIVE JOBS PRODUCTION =================

function renderActiveOrders() {
  const vendor = state.currentVendor;
  if (!vendor) return;

  const orders = db.getOrders().filter(o => o.vendor_id === vendor.id && !['Delivered', 'Collected', 'Cancelled'].includes(o.order_status));
  DOM.activeOrdersList.innerHTML = '';

  if (orders.length === 0) {
    DOM.activeOrdersList.innerHTML = `
      <div style="text-align: center; padding: 48px; background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border); color: var(--text-muted);">
        No active jobs in production. Claim orders in the **Order Queue** tab.
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const card = document.createElement('div');
    card.className = 'order-card';

    const finishesText = order.finish_options.length > 0 ? order.finish_options.join(', ') : 'None';
    
    // Status color badge class selector
    let badgeClass = order.order_status.toLowerCase().replace(' ', '-');
    let badgeLabel = order.order_status;

    let actionButtonHtml = '';
    let riderInfoHtml = '';

    if (order.fulfilment_type === 'Delivery' && order.order_status === 'Ready') {
      if (order.delivery_rider_id) {
        const riders = db.getRiders();
        const assignedRider = riders.find(r => r.id === order.delivery_rider_id);
        riderInfoHtml = `<div style="background: var(--bg); padding: 8px 12px; border-radius: 6px; font-size: 11px; margin-top: 8px; border: 1px dashed var(--border);">
            <strong>🛵 Assigned Rider:</strong> ${assignedRider ? assignedRider.name : 'Unknown'}<br>
            <span style="color: var(--primary); font-weight: 700; margin-top: 4px; display: inline-block;">Status: ${order.rider_status}</span>
        </div>`;
      } else {
        riderInfoHtml = `<div style="background: var(--bg); padding: 8px 12px; border-radius: 6px; font-size: 11px; margin-top: 8px; color: var(--warning); border: 1px dashed var(--warning);">
            ⏳ Waiting for a delivery partner to claim this job...
        </div>`;
      }
    }

    if (order.order_status === 'Vendor Accepted') {
      actionButtonHtml = `<button class="btn btn-primary btn-sm btn-advance-status" data-id="${order.id}">⚙️ Start Printing Job</button>`;
    } else if (order.order_status === 'Printing') {
      actionButtonHtml = `<button class="btn btn-primary btn-sm btn-advance-status" data-id="${order.id}">✅ Mark Job Ready</button>`;
    } else if (order.order_status === 'Ready') {
      if (order.fulfilment_type === 'Pickup') {
        actionButtonHtml = `<button class="btn btn-primary btn-sm btn-advance-status" data-id="${order.id}">👜 Confirm Store Pickup</button>`;
      }
      // If fulfillment is Delivery, the Rider app handles the dispatch/delivery progression.
    }

    let sizeText = order.paper_size;
    if (order.paper_size === 'Custom Size') {
      sizeText = `Custom (${order.custom_width}x${order.custom_height} ${order.custom_unit})`;
    }

    let colorText = order.color_mode === 'single_color' ? `Single Color (${order.custom_color_value})` : (order.color_mode === 'full_color' ? 'Full Color' : (order.color_mode === 'bw' ? 'B&W' : 'Monochrome'));

    card.innerHTML = `
      <div class="order-card-header">
        <div class="order-meta-info">
          <h4>Order ${order.id}</h4>
          <p>Fulfillment Type: <strong>${order.fulfilment_type}</strong></p>
        </div>
        <span class="status-badge ${badgeClass}">${badgeLabel}</span>
      </div>

      <div class="order-card-body">
        <div class="order-desc-col">
          <p><strong>File Name:</strong> ${order.file_name}</p>
          <p><strong>Specs:</strong> ${sizeText} | ${order.paper_type} | ${colorText}</p>
          <p><strong>Finishes:</strong> ${finishesText}</p>
          <p><strong>Fulfillment Target:</strong> ${order.delivery_address}</p>
          ${riderInfoHtml}
        </div>
        <div class="order-price-col">
          <div class="price-label">Net Shop Payout</div>
          <div class="price-val" style="color: var(--primary);">$${(order.total_amount * 0.85).toFixed(2)}</div>
        </div>
      </div>

      <div class="order-card-actions">
        <button class="btn btn-secondary btn-sm btn-view-invoice" data-id="${order.id}">View Invoice</button>
        ${actionButtonHtml}
      </div>
    `;

    card.querySelector('.btn-view-invoice').onclick = () => {
      triggerInvoicePrint(order);
    };

    // Status advances click triggers
    if (actionButtonHtml) {
      card.querySelector('.btn-advance-status').onclick = () => {
        let nextStatus = '';
        if (order.order_status === 'Vendor Accepted') {
          nextStatus = 'Printing';
        } else if (order.order_status === 'Printing') {
          nextStatus = 'Ready';
        } else if (order.order_status === 'Ready') {
          nextStatus = order.fulfilment_type === 'Delivery' ? 'Delivered' : 'Collected';
        }

        order.order_status = nextStatus;
        db.updateOrder(order);
        
        renderActiveOrders();
      };
    }

    DOM.activeOrdersList.appendChild(card);
  });
}

// ================= EARNINGS DASHBOARD =================

function renderEarnings() {
  const vendor = state.currentVendor;
  if (!vendor) return;

  const allOrders = db.getOrders();
  const completed = allOrders.filter(o => o.vendor_id === vendor.id && ['Delivered', 'Collected'].includes(o.order_status));

  // Compute metrics totals
  let grossSales = 0;
  completed.forEach(o => grossSales += o.total_amount);

  const commission = grossSales * 0.15;
  const netEarnings = grossSales * 0.85;

  DOM.earnTotalJobs.textContent = completed.length;
  DOM.earnGrossSales.textContent = `$${grossSales.toFixed(2)}`;
  DOM.earnCommission.textContent = `$${commission.toFixed(2)}`;
  DOM.earnNetEarnings.textContent = `$${netEarnings.toFixed(2)}`;
  DOM.earnBankMeta.textContent = `Payout Account: ${vendor.bank_details.bank_name} (****${vendor.bank_details.account_number.slice(-4)})`;

  // Render payout audit table history rows
  DOM.earningsTableBody.innerHTML = '';
  if (completed.length === 0) {
    DOM.earningsTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">
          No completed jobs audit logs found.
        </td>
      </tr>
    `;
    return;
  }

  completed.slice().reverse().forEach(order => {
    const tr = document.createElement('tr');
    const dateText = new Date(order.timestamps.updated_at).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric'
    });

    tr.innerHTML = `
      <td style="font-weight: 700; color: var(--primary);">${order.id}</td>
      <td>
        <strong style="font-size: 13px;">${order.file_name}</strong><br>
        <span style="font-size: 11px; color: var(--text-muted);">${dateText} | ${order.paper_size}</span>
      </td>
      <td>${order.fulfilment_type}</td>
      <td style="font-weight: 500;">$${order.total_amount.toFixed(2)}</td>
      <td style="font-weight: 700; color: var(--primary);">$${(order.total_amount * 0.85).toFixed(2)}</td>
      <td>
        <span style="font-size: 11px; font-weight: 600; color: var(--success); background-color: var(--success-light); padding: 4px 10px; border-radius: 100px;">
          Transferred
        </span>
      </td>
    `;
    DOM.earningsTableBody.appendChild(tr);
  });
}

// ================= SHOP SETTINGS SCREEN =================

function renderSettings() {
  const vendor = state.currentVendor;
  if (!vendor) return;

  DOM.settingsShopName.value = vendor.shop_name;
  DOM.settingsAddress.value = vendor.address;
  DOM.settingsBankName.value = vendor.bank_details.bank_name;
  DOM.settingsAccountNum.value = vendor.bank_details.account_number;
  
  DOM.settingsRadiusSlider.value = vendor.coverage_radius;
  DOM.settingsRadiusLabel.textContent = vendor.coverage_radius.toFixed(1) + ' Miles';

  // Render supported sizes checkboxes
  const sizes = ['A4', 'A3', 'A5', 'Letter', 'Custom Size'];
  DOM.settingsSizesGrid.innerHTML = sizes.map(s => `
    <label class="onboard-check-card ${vendor.supported_sizes.includes(s) ? 'selected' : ''}">
      <input type="checkbox" value="${s}" ${vendor.supported_sizes.includes(s) ? 'checked' : ''}> ${s}
    </label>
  `).join('');

  // Render supported finishes checkboxes
  const finishes = ['Matte', 'Glossy', 'Lamination', 'Binding'];
  DOM.settingsFinishesGrid.innerHTML = finishes.map(f => `
    <label class="onboard-check-card ${vendor.supported_finishes.includes(f) ? 'selected' : ''}">
      <input type="checkbox" value="${f}" ${vendor.supported_finishes.includes(f) ? 'checked' : ''}> ${f} Coat
    </label>
  `).join('');

  // Handle styles toggle on settings grids click
  DOM.settingsSizesGrid.querySelectorAll('label').forEach(lbl => {
    lbl.addEventListener('click', (e) => {
      const cb = lbl.querySelector('input');
      if (e.target !== cb) cb.checked = !cb.checked;
      lbl.classList.toggle('selected', cb.checked);
    });
  });

  DOM.settingsFinishesGrid.querySelectorAll('label').forEach(lbl => {
    lbl.addEventListener('click', (e) => {
      const cb = lbl.querySelector('input');
      if (e.target !== cb) cb.checked = !cb.checked;
      lbl.classList.toggle('selected', cb.checked);
    });
  });
}

// Settings radius slider change
DOM.settingsRadiusSlider.addEventListener('input', (e) => {
  DOM.settingsRadiusLabel.textContent = parseFloat(e.target.value).toFixed(1) + ' Miles';
});

// Save settings form
DOM.btnSaveSettings.addEventListener('click', () => {
  if (!state.currentVendor) return;

  const shopName = DOM.settingsShopName.value.trim();
  const address = DOM.settingsAddress.value.trim();
  const bankName = DOM.settingsBankName.value.trim();
  const accNum = DOM.settingsAccountNum.value.trim();
  const radius = parseFloat(DOM.settingsRadiusSlider.value);

  if (!shopName || !address || !bankName || !accNum) {
    alert('Please fill out all settings fields.');
    return;
  }

  const supportedSizes = [];
  DOM.settingsSizesGrid.querySelectorAll('input:checked').forEach(cb => supportedSizes.push(cb.value));

  const supportedFinishes = [];
  DOM.settingsFinishesGrid.querySelectorAll('input:checked').forEach(cb => supportedFinishes.push(cb.value));

  state.currentVendor.shop_name = shopName;
  state.currentVendor.address = address;
  state.currentVendor.bank_details.bank_name = bankName;
  state.currentVendor.bank_details.account_number = accNum;
  state.currentVendor.coverage_radius = radius;
  state.currentVendor.supported_sizes = supportedSizes;
  state.currentVendor.supported_finishes = supportedFinishes;

  db.updateVendor(state.currentVendor);
  alert('Shop settings updated successfully.');
  
  DOM.shopBadge.textContent = shopName;
  showScreen('dashboard');
});

// ================= CROSS TAB & EVENT SYNCHRONIZATION =================
// Synchronize queue and active lists on local database changes
window.addEventListener('db-change', () => {
  if (state.currentScreen === 'dashboard') {
    renderIncomingQueue();
  } else if (state.currentScreen === 'active-orders') {
    renderActiveOrders();
  } else if (state.currentScreen === 'earnings') {
    renderEarnings();
  }
});

// Listen to storage events directly (for cross-tab updates when order is placed or claimed)
window.addEventListener('storage', (e) => {
  if (e.key === 'print_app_orders' || e.key === 'print_app_vendors') {
    window.dispatchEvent(new Event('db-change'));
  }
});

// ================= INITIAL BYPASS LOGIN MOCK PROFILE =================
// Auto onboard a default mock shop for Phase 2 testing convenience
const defaultVendorPhone = '+1 (555) 012-9999';
let currentSession = db.getCurrentVendor();

if (!currentSession) {
  const vendors = db.getVendors();
  let defaultShop = vendors.find(v => v.phone === defaultVendorPhone);

  if (!defaultShop) {
    // Seed default shop profile
    defaultShop = db.addVendor({
      shop_name: "Downtown Print Depot",
      phone: defaultVendorPhone,
      address: "100 Broadway St, New York, NY 10005",
      supported_sizes: ["A4", "A3", "Custom Size"],
      supported_finishes: ["Matte", "Glossy", "Lamination", "Binding"],
      bank_details: {
        bank_name: "Chase Bank",
        account_number: "9876543210"
      },
      accepting_orders: true,
      coverage_radius: 5.0
    });
  }

  // Pre-authenticate the session
  db.setCurrentVendor(defaultShop.id);
  state.currentVendor = defaultShop;
  DOM.shopBadge.textContent = defaultShop.shop_name;
  DOM.header.style.display = 'block';
  DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
  DOM.chkAcceptingToggle.checked = defaultShop.accepting_orders;
  toggleAcceptingWidgetStyle(defaultShop.accepting_orders);
  
  showScreen('dashboard');
}
