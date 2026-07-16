// Rider Portal Logic Controller

const state = {
  currentRider: null,
  currentScreen: 'pickups'
};

// ================= DOM ELEMENTS =================
const DOM = {
  screens: document.querySelectorAll('.screen'),
  navLinks: document.querySelectorAll('.nav-link'),
  bottomTabs: document.querySelectorAll('.bottom-tab'),
  header: document.getElementById('rider-header'),
  logo: document.getElementById('rider-logo'),
  riderBadge: document.getElementById('rider-badge'),
  btnRiderLogout: document.getElementById('btn-rider-logout'),
  chkOnlineToggle: document.getElementById('chk-online-toggle'),
  toggleWidgetBox: document.getElementById('toggle-widget-box'),
  toggleWidgetLabel: document.getElementById('toggle-widget-label'),

  // Auth/Onboarding
  phoneInput: document.getElementById('r-phone-input'),
  otpInput: document.getElementById('r-otp-input'),
  otpGroup: document.getElementById('r-otp-group'),
  btnAuthSubmit: document.getElementById('btn-rider-auth-submit'),
  authPanel: document.getElementById('auth-input-panel'),
  onboardingPanel: document.getElementById('rider-onboarding-panel'),
  onboardName: document.getElementById('onboard-name'),
  onboardVehicle: document.getElementById('onboard-vehicle'),
  onboardBankName: document.getElementById('onboard-bank-name'),
  onboardAccountNum: document.getElementById('onboard-account-num'),
  onboardRadiusSlider: document.getElementById('onboard-radius-slider'),
  onboardRadiusLabel: document.getElementById('onboard-radius-label'),
  btnOnboardSubmit: document.getElementById('btn-onboard-submit'),

  // Pickups
  queueOfflineBox: document.getElementById('queue-offline-box'),
  pickupsActiveContainer: document.getElementById('pickups-active-container'),
  pickupsRadiusSlider: document.getElementById('pickups-radius-slider'),
  pickupsRadiusLabel: document.getElementById('pickups-radius-label'),
  availablePickupsList: document.getElementById('available-pickups-list'),

  // Active Delivery
  activeDeliveryContainer: document.getElementById('active-delivery-container'),
  verificationPanelTemplate: document.getElementById('verification-panel-template'),

  // Earnings
  earnTotalDeliveries: document.getElementById('earn-total-deliveries'),
  earnBasePay: document.getElementById('earn-base-pay'),
  earnDistancePay: document.getElementById('earn-distance-pay'),
  earnTotal: document.getElementById('earn-total'),
  earnBankMeta: document.getElementById('earn-bank-meta'),
  earningsTableBody: document.getElementById('earnings-table-body')
};

// ================= DETERMINE DISTANCE =================
// Deterministic distance calculator based on order and rider hash (0.5 to 12.0 miles)
function getSimulatedDistance(orderId, riderId) {
  let hash = 0;
  const str = orderId + riderId;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.round((Math.abs(hash % 115) / 10 + 0.5) * 10) / 10;
}

function calculatePayout(distance) {
  const base = 2.50;
  const perMile = 0.50;
  return base + (distance * perMile);
}

// ================= ROUTING =================
function showScreen(screenId) {
  if (!state.currentRider && screenId !== 'rider-auth') {
    screenId = 'rider-auth';
  }

  state.currentScreen = screenId;
  DOM.screens.forEach(screen => {
    screen.classList.remove('active');
    if (screen.id === `screen-${screenId}` || screen.id === `screen-rider-${screenId}`) {
      screen.classList.add('active');
    }
  });

  DOM.navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('data-screen') === screenId));
  DOM.bottomTabs.forEach(tab => tab.classList.toggle('active', tab.getAttribute('data-screen') === screenId));

  if (screenId === 'pickups') renderPickups();
  else if (screenId === 'active-delivery') renderActiveDelivery();
  else if (screenId === 'earnings') renderEarnings();

  window.scrollTo(0, 0);
}

DOM.navLinks.forEach(link => link.addEventListener('click', (e) => {
  e.preventDefault();
  showScreen(link.getAttribute('data-screen'));
}));
DOM.bottomTabs.forEach(tab => tab.addEventListener('click', (e) => {
  e.preventDefault();
  showScreen(tab.getAttribute('data-screen'));
}));

// ================= AUTHENTICATION =================
DOM.btnAuthSubmit.addEventListener('click', () => {
  const phone = DOM.phoneInput.value.trim();
  if (!phone) return;

  if (DOM.otpGroup.style.display === 'none') {
    DOM.phoneInput.disabled = true;
    DOM.otpGroup.style.display = 'block';
    DOM.btnAuthSubmit.textContent = 'Verify OTP';
  } else {
    const otp = DOM.otpInput.value.trim();
    if (otp.length === 4) {
      const riders = db.getRiders();
      const existing = riders.find(r => r.phone === phone);

      if (existing) {
        db.setCurrentRider(existing.id);
      } else {
        DOM.authPanel.style.display = 'none';
        DOM.onboardingPanel.style.display = 'block';
      }
    } else {
      alert('Please enter a valid 4-digit code.');
    }
  }
});

DOM.onboardRadiusSlider.addEventListener('input', (e) => {
  DOM.onboardRadiusLabel.textContent = parseFloat(e.target.value).toFixed(1) + ' Miles';
});

DOM.btnOnboardSubmit.addEventListener('click', () => {
  const name = DOM.onboardName.value.trim();
  const vehicle = DOM.onboardVehicle.value;
  const bankName = DOM.onboardBankName.value.trim();
  const accNum = DOM.onboardAccountNum.value.trim();
  const radius = parseFloat(DOM.onboardRadiusSlider.value);

  if (!name || !bankName || !accNum) {
    alert('Please fill out all onboarding fields.');
    return;
  }

  const newRider = db.addRider({
    name: name,
    phone: DOM.phoneInput.value.trim(),
    vehicle_type: vehicle,
    bank_details: {
      bank_name: bankName,
      account_number: accNum
    },
    online: true,
    coverage_radius: radius
  });

  db.setCurrentRider(newRider.id);
});

DOM.btnRiderLogout.addEventListener('click', () => db.logoutRider());

window.addEventListener('rider-auth-change', () => {
  const rider = db.getCurrentRider();
  state.currentRider = rider;
  
  if (rider) {
    DOM.riderBadge.textContent = rider.name;
    DOM.header.style.display = 'block';
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
    
    DOM.chkOnlineToggle.checked = rider.online;
    toggleOnlineStyle(rider.online);
    
    DOM.phoneInput.value = '';
    DOM.otpInput.value = '';
    DOM.phoneInput.disabled = false;
    DOM.otpGroup.style.display = 'none';
    DOM.btnAuthSubmit.textContent = 'Continue';
    DOM.authPanel.style.display = 'block';
    DOM.onboardingPanel.style.display = 'none';
    
    showScreen('pickups');
  } else {
    DOM.header.style.display = 'none';
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = 'none');
    showScreen('rider-auth');
  }
});

// "Online" Toggle
DOM.chkOnlineToggle.addEventListener('change', () => {
  if (state.currentRider) {
    state.currentRider.online = DOM.chkOnlineToggle.checked;
    db.updateRider(state.currentRider);
    toggleOnlineStyle(state.currentRider.online);
    renderPickups();
  }
});

function toggleOnlineStyle(online) {
  if (online) {
    DOM.toggleWidgetBox.classList.add('online');
    DOM.toggleWidgetLabel.textContent = 'Online';
  } else {
    DOM.toggleWidgetBox.classList.remove('online');
    DOM.toggleWidgetLabel.textContent = 'Offline';
  }
}

// ================= AVAILABLE PICKUPS =================
DOM.pickupsRadiusSlider.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  DOM.pickupsRadiusLabel.textContent = val.toFixed(1) + ' Miles';
  if (state.currentRider) {
    state.currentRider.coverage_radius = val;
    db.updateRider(state.currentRider);
    renderPickups();
  }
});

function renderPickups() {
  const rider = state.currentRider;
  if (!rider) return;

  DOM.pickupsRadiusSlider.value = rider.coverage_radius;
  DOM.pickupsRadiusLabel.textContent = rider.coverage_radius.toFixed(1) + ' Miles';

  if (!rider.online) {
    DOM.queueOfflineBox.style.display = 'block';
    DOM.pickupsActiveContainer.style.display = 'none';
    return;
  } else {
    DOM.queueOfflineBox.style.display = 'none';
    DOM.pickupsActiveContainer.style.display = 'block';
  }

  const allOrders = db.getOrders();
  const available = allOrders.filter(order => {
    // Must be ready for delivery, unclaimed
    if (order.order_status !== 'Ready' || order.fulfilment_type !== 'Delivery' || order.delivery_rider_id) {
      return false;
    }
    
    // Within radius
    const distance = getSimulatedDistance(order.id, rider.id);
    if (distance > rider.coverage_radius) return false;

    return true;
  });

  DOM.availablePickupsList.innerHTML = '';

  if (available.length === 0) {
    DOM.availablePickupsList.innerHTML = `
      <div style="text-align: center; padding: 48px; background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border); color: var(--text-muted);">
        ✨ No delivery jobs found nearby.
      </div>
    `;
    return;
  }

  available.forEach(order => {
    const card = document.createElement('div');
    card.className = 'order-card';
    const distance = getSimulatedDistance(order.id, rider.id);
    const payout = calculatePayout(distance);
    
    // Look up vendor address
    const vendors = db.getVendors();
    const vendor = vendors.find(v => v.id === order.vendor_id);
    const vendorAddr = vendor ? vendor.address : 'Unknown Print Shop';
    const vendorName = vendor ? vendor.shop_name : 'Unknown';

    card.innerHTML = `
      <div class="order-card-header">
        <div class="order-header-meta">
          <div>
            <h4 style="font-size: 15px; font-weight: 700;">Job ${order.id}</h4>
          </div>
        </div>
        <span class="vehicle-badge">📍 ${distance} Miles</span>
      </div>

      <div class="order-card-body" style="border-bottom: none; padding-bottom: 0;">
        <div class="delivery-route-box" style="flex: 1;">
           <div class="route-step pickup">
              <strong style="color: var(--text);">Pickup:</strong> ${vendorName}
              <div style="color: var(--text-muted); margin-top: 4px;">${vendorAddr}</div>
           </div>
           <div class="route-step dropoff">
              <strong style="color: var(--text);">Dropoff:</strong> Customer
              <div style="color: var(--text-muted); margin-top: 4px;">${order.delivery_address}</div>
           </div>
        </div>
      </div>

      <div class="order-card-actions" style="border-top: 1px solid var(--border); margin-top: 16px; padding-top: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
           <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">Estimated Pay</div>
           <div style="font-size: 22px; font-weight: 800; color: var(--primary);">$${payout.toFixed(2)}</div>
        </div>
        <button class="btn btn-primary btn-accept" data-id="${order.id}">Accept Delivery</button>
      </div>
    `;

    card.querySelector('.btn-accept').onclick = () => {
      const currentOrders = db.getOrders();
      const freshRecord = currentOrders.find(o => o.id === order.id);

      if (freshRecord && freshRecord.delivery_rider_id) {
        alert('This job has already been claimed by another rider.');
        renderPickups();
        return;
      }

      order.delivery_rider_id = rider.id;
      order.rider_status = 'Claimed';
      order.payout_amount = payout;
      db.updateOrder(order);

      showScreen('active-delivery');
    };

    DOM.availablePickupsList.appendChild(card);
  });
}

// ================= ACTIVE DELIVERY =================
function renderActiveDelivery() {
  const rider = state.currentRider;
  if (!rider) return;

  // Find the order currently claimed by this rider that is not yet delivered
  const activeOrder = db.getOrders().find(o => o.delivery_rider_id === rider.id && o.order_status !== 'Delivered');
  DOM.activeDeliveryContainer.innerHTML = '';

  if (!activeOrder) {
    DOM.activeDeliveryContainer.innerHTML = `
      <div style="text-align: center; padding: 48px; background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border); color: var(--text-muted);">
        You do not have an active delivery.
      </div>
    `;
    return;
  }

  const vendors = db.getVendors();
  const vendor = vendors.find(v => v.id === activeOrder.vendor_id);
  const vendorAddr = vendor ? vendor.address : 'Unknown Print Shop';

  const card = document.createElement('div');
  card.className = 'config-card';
  card.style.padding = '32px';

  let buttonsHtml = '';
  if (activeOrder.rider_status === 'Claimed') {
     buttonsHtml = `<button class="btn btn-primary btn-r-advance" style="width: 100%;">Arrived at Vendor</button>`;
  } else if (activeOrder.rider_status === 'Arrived at Vendor') {
     buttonsHtml = `<button class="btn btn-primary btn-r-advance" style="width: 100%;">Confirm Package Picked Up</button>`;
  } else if (activeOrder.rider_status === 'Picked Up') {
     buttonsHtml = `<button class="btn btn-primary btn-r-advance" style="width: 100%;">Arrived at Customer Dropoff</button>`;
  }

  card.innerHTML = `
    <h3 class="config-title">Job ${activeOrder.id}</h3>
    
    <div class="delivery-route-box" style="margin-top: 16px;">
      <div class="route-step pickup">
        <strong style="color: var(--text);">Pickup:</strong>
        <div style="color: var(--text-muted); margin-top: 4px;">${vendorAddr}</div>
      </div>
      <div class="route-step dropoff">
        <strong style="color: var(--text);">Dropoff:</strong>
        <div style="color: var(--text-muted); margin-top: 4px;">${activeOrder.delivery_address}</div>
      </div>
    </div>
    
    <div class="transit-pipeline" id="transit-buttons">
      ${buttonsHtml}
    </div>
  `;

  // Attach advance event if standard status
  const advBtn = card.querySelector('.btn-r-advance');
  if (advBtn) {
    advBtn.onclick = () => {
       if (activeOrder.rider_status === 'Claimed') activeOrder.rider_status = 'Arrived at Vendor';
       else if (activeOrder.rider_status === 'Arrived at Vendor') activeOrder.rider_status = 'Picked Up';
       else if (activeOrder.rider_status === 'Picked Up') activeOrder.rider_status = 'Arrived at Customer';
       
       db.updateOrder(activeOrder);
       renderActiveDelivery();
    };
  }

  // If arrived at customer, append verification panel
  if (activeOrder.rider_status === 'Arrived at Customer') {
     const verifyClone = DOM.verificationPanelTemplate.content.cloneNode(true);
     card.querySelector('#transit-buttons').appendChild(verifyClone);
  }

  DOM.activeDeliveryContainer.appendChild(card);

  // Bind verification panel inputs if they exist
  const pinInput = document.getElementById('verify-pin');
  const photoInput = document.getElementById('verify-photo');
  const photoPreview = document.getElementById('verify-photo-preview');
  const btnConfirm = document.getElementById('btn-confirm-delivery');

  if (pinInput && photoInput && btnConfirm) {
    photoInput.addEventListener('change', () => {
      const file = photoInput.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          photoPreview.src = e.target.result;
          photoPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
      }
    });

    btnConfirm.addEventListener('click', () => {
       const enteredPin = pinInput.value.trim();
       if (enteredPin !== activeOrder.delivery_pin) {
         alert('Incorrect Delivery PIN. Please ask the customer to check their tracking screen.');
         return;
       }
       if (!photoPreview.src || photoPreview.src === '') {
         alert('Please capture a photo as proof of delivery.');
         return;
       }

       // Finalize delivery!
       activeOrder.order_status = 'Delivered';
       activeOrder.rider_status = null;
       activeOrder.delivery_proof_photo = photoPreview.src;
       db.updateOrder(activeOrder);
       
       showScreen('pickups');
    });
  }
}

// ================= EARNINGS DASHBOARD =================
function renderEarnings() {
  const rider = state.currentRider;
  if (!rider) return;

  const allOrders = db.getOrders();
  const completed = allOrders.filter(o => o.delivery_rider_id === rider.id && o.order_status === 'Delivered');

  let totalDistPay = 0;
  completed.forEach(o => {
     const dist = getSimulatedDistance(o.id, rider.id);
     totalDistPay += (dist * 0.50);
  });
  
  const totalBasePay = completed.length * 2.50;
  const netEarnings = totalBasePay + totalDistPay;

  DOM.earnTotalDeliveries.textContent = completed.length;
  DOM.earnBasePay.textContent = `$${totalBasePay.toFixed(2)}`;
  DOM.earnDistancePay.textContent = `$${totalDistPay.toFixed(2)}`;
  DOM.earnTotal.textContent = `$${netEarnings.toFixed(2)}`;
  DOM.earnBankMeta.textContent = `Payout Account: ${rider.bank_details.bank_name} (****${rider.bank_details.account_number.slice(-4)})`;

  DOM.earningsTableBody.innerHTML = '';
  if (completed.length === 0) {
    DOM.earningsTableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">
          No completed deliveries found.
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
    const dist = getSimulatedDistance(order.id, rider.id);

    tr.innerHTML = `
      <td style="font-weight: 700; color: var(--primary);">${order.id}</td>
      <td>${dateText}</td>
      <td>${dist} Miles</td>
      <td style="font-weight: 700;">$${order.payout_amount.toFixed(2)}</td>
      <td>
        <span style="font-size: 11px; font-weight: 600; color: var(--success); background-color: var(--success-light); padding: 4px 10px; border-radius: 100px;">
          Transferred
        </span>
      </td>
    `;
    DOM.earningsTableBody.appendChild(tr);
  });
}

// ================= SYNC =================
window.addEventListener('db-change', () => {
  if (state.currentScreen === 'pickups') renderPickups();
  else if (state.currentScreen === 'active-delivery') renderActiveDelivery();
  else if (state.currentScreen === 'earnings') renderEarnings();
});

window.addEventListener('storage', (e) => {
  if (e.key === 'print_app_orders' || e.key === 'print_app_riders') {
    window.dispatchEvent(new Event('db-change'));
  }
});

// Auto onboard default mock rider for testing
let currentSession = db.getCurrentRider();
if (!currentSession) {
  const riders = db.getRiders();
  let defaultRider = riders.find(r => r.phone === '+1 (555) 000-0000');
  if (!defaultRider) {
    defaultRider = db.addRider({
      name: "Alex Rider",
      phone: "+1 (555) 000-0000",
      vehicle_type: "Motorcycle",
      bank_details: { bank_name: "Wells Fargo", account_number: "9876543210" },
      online: true,
      coverage_radius: 8.0
    });
  }
  db.setCurrentRider(defaultRider.id);
  currentSession = defaultRider;
}

if (currentSession) {
  state.currentRider = currentSession;
  DOM.riderBadge.textContent = currentSession.name;
  DOM.header.style.display = 'block';
  DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
  DOM.chkOnlineToggle.checked = currentSession.online;
  toggleOnlineStyle(currentSession.online);
  showScreen('pickups');
}
