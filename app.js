// Application State Controller

const state = {
  currentScreen: 'home',
  currentUser: null,
  cart: {
    file: null,
    fileName: '',
    fileSize: '',
    fileType: '',
    imageDimensions: { width: 0, height: 0 },
    colorMode: 'full_color', // Matches required db schema values: full_color, bw, monochrome, single_color
    customColorValue: '', // Custom hex / Pantone name
    paperSize: 'A4', // A3, A4, A5, Letter, Custom Size
    customWidth: 10,
    customHeight: 10,
    customUnit: 'in', // in, cm
    paperType: 'Standard/Bond',
    finishOptions: [],
    copies: 1,
    fulfilmentType: 'Pickup',
    deliveryAddress: '',
    price: null
  },
  activeTrackingOrderId: null,
  activeRatingOrderId: null,
  activeRefundOrderId: null,
  activeFreelancerEditId: null,
  activeInstallerEditId: null,
  selectedRating: 0
};

// ================= DOM ELEMENTS =================
const DOM = {
  screens: document.querySelectorAll('.screen'),
  navLinks: document.querySelectorAll('.nav-link'),
  bottomTabs: document.querySelectorAll('.bottom-tab'),
  header: document.getElementById('app-header'),
  logo: document.getElementById('nav-logo'),
  userPhoneBadge: document.getElementById('user-phone-badge'),
  btnLogout: document.getElementById('btn-logout'),

  // Auth Screen
  authForm: document.getElementById('auth-form'),
  phoneGroup: document.getElementById('phone-group'),
  otpGroup: document.getElementById('otp-group'),
  phoneInput: document.getElementById('phone-input'),
  otpInput: document.getElementById('otp-input'),
  btnAuthSubmit: document.getElementById('btn-auth-submit'),

  // Home Screen
  btnHeroOrder: document.getElementById('btn-hero-order'),
  cardEntryOrder: document.getElementById('card-entry-order'),
  cardEntryInstallers: document.getElementById('card-entry-installers'),
  cardEntryFreelancers: document.getElementById('card-entry-freelancers'),

  // Upload Screen
  dropZone: document.getElementById('drop-zone'),
  fileInputRaw: document.getElementById('file-input-raw'),
  fileMetadataContainer: document.getElementById('file-metadata-container'),
  filePreviewThumb: document.getElementById('file-preview-thumb'),
  metaFileName: document.getElementById('meta-file-name'),
  metaFileSize: document.getElementById('meta-file-size'),
  metaFileType: document.getElementById('meta-file-type'),
  metaFileDimensions: document.getElementById('meta-file-dimensions'),
  btnReupload: document.getElementById('btn-reupload'),
  resWarningBanner: document.getElementById('resolution-warning-banner'),
  warnDpiVal: document.getElementById('warn-dpi-val'),
  colorWarningBanner: document.getElementById('color-warning-banner'),
  btnUploadNext: document.getElementById('btn-upload-next'),

  // Configure Screen Inputs
  selectPaperSize: document.getElementById('select-paper-size'),
  customDimensionsContainer: document.getElementById('custom-dimensions-container'),
  customWidthInput: document.getElementById('custom-width'),
  customHeightInput: document.getElementById('custom-height'),
  selectCustomUnit: document.getElementById('select-custom-unit'),
  selectPaperType: document.getElementById('select-paper-type'),
  selectColorMode: document.getElementById('select-color-mode'),
  customColorContainer: document.getElementById('custom-color-container'),
  txtCustomColor: document.getElementById('txt-custom-color'),
  finishesGrid: document.getElementById('finishes-grid'),
  btnQtyMinus: document.getElementById('btn-qty-minus'),
  btnQtyPlus: document.getElementById('btn-qty-plus'),
  qtyValue: document.getElementById('qty-value'),
  btnConfigNext: document.getElementById('btn-config-next'),
  btnConfigBack: document.getElementById('btn-config-back'),

  // Configure Summary Column
  summaryPaperVal: document.getElementById('summary-paper-val'),
  summaryTypeVal: document.getElementById('summary-type-val'),
  summaryColorVal: document.getElementById('summary-color-val'),
  summaryDpiVal: document.getElementById('summary-dpi-val'),
  summaryFinishesVal: document.getElementById('summary-finishes-val'),
  summaryQtyVal: document.getElementById('summary-qty-val'),
  priceBaseVal: document.getElementById('price-base-val'),
  pricePaperVal: document.getElementById('price-paper-val'),
  priceColorVal: document.getElementById('price-color-val'),
  priceFinishesVal: document.getElementById('price-finishes-val'),
  subtotalQtyVal: document.getElementById('subtotal-qty-val'),
  priceSubtotalVal: document.getElementById('price-subtotal-val'),
  priceTaxVal: document.getElementById('price-tax-val'),
  priceTotalVal: document.getElementById('price-total-val'),
  configDpiWarning: document.getElementById('config-dpi-warning'),

  // Fulfillment Screen
  fulfillmentToggleControl: document.getElementById('fulfillment-toggle-control'),
  pickupOptionsSection: document.getElementById('pickup-options-section'),
  deliveryOptionsSection: document.getElementById('delivery-options-section'),
  savedAddressesList: document.getElementById('saved-addresses-list'),
  btnTriggerAddAddress: document.getElementById('btn-trigger-add-address'),
  addAddressFormBox: document.getElementById('add-address-form-box'),
  txtNewAddress: document.getElementById('txt-new-address'),
  btnSaveAddress: document.getElementById('btn-save-address'),
  btnCancelAddress: document.getElementById('btn-cancel-address'),
  fulfillmentSpecsSummary: document.getElementById('fulfillment-specs-summary'),
  fulfillmentMethodSummary: document.getElementById('fulfillment-method-summary'),
  fulfillmentDestinationSummary: document.getElementById('fulfillment-destination-summary'),
  fulfillmentSubtotalVal: document.getElementById('fulfillment-subtotal-val'),
  fulfillmentDeliveryVal: document.getElementById('fulfillment-delivery-val'),
  fulfillmentTaxVal: document.getElementById('fulfillment-tax-val'),
  fulfillmentTotalVal: document.getElementById('fulfillment-total-val'),
  btnFulfillmentNext: document.getElementById('btn-fulfillment-next'),
  btnFulfillmentBack: document.getElementById('btn-fulfillment-back'),

  // Payment Screen
  revFileName: document.getElementById('rev-file-name'),
  revPaperSize: document.getElementById('rev-paper-size'),
  revPaperType: document.getElementById('rev-paper-type'),
  revColor: document.getElementById('rev-color'),
  revDpi: document.getElementById('rev-dpi'),
  revQty: document.getElementById('rev-qty'),
  revFinishes: document.getElementById('rev-finishes'),
  revFulfillment: document.getElementById('rev-fulfillment'),
  checkoutPricingBreakdown: document.getElementById('checkout-pricing-breakdown'),
  btnPayNow: document.getElementById('btn-pay-now'),
  btnPayBack: document.getElementById('btn-pay-back'),
  linkPolicyCancellation: document.getElementById('link-policy-cancellation'),

  // Tracking Screen
  trackOrderId: document.getElementById('track-order-id'),
  trackOrderDate: document.getElementById('track-order-date'),
  trackStatusBadge: document.getElementById('track-status-badge'),
  btnCancelOrder: document.getElementById('btn-cancel-order'),
  cancelTooltipText: document.getElementById('cancel-tooltip-text'),
  trackPaper: document.getElementById('track-paper'),
  trackMaterial: document.getElementById('track-material'),
  trackColor: document.getElementById('track-color'),
  trackDpi: document.getElementById('track-dpi'),
  trackQty: document.getElementById('track-qty'),
  trackFinishes: document.getElementById('track-finishes'),
  trackFulfilment: document.getElementById('track-fulfilment'),
  trackTotal: document.getElementById('track-total'),
  btnTrackingHistory: document.getElementById('btn-tracking-history'),
  btnTrackingSimulator: document.getElementById('btn-tracking-simulator'),

  // Timeline time labels
  timePlaced: document.getElementById('time-placed'),
  timePaymentConfirmed: document.getElementById('time-payment-confirmed'),
  timeVendorAccepted: document.getElementById('time-vendor-accepted'),
  timePrinting: document.getElementById('time-printing'),
  timeReady: document.getElementById('time-ready'),
  timeDelivered: document.getElementById('time-delivered'),

  // History Screen
  ordersListContainer: document.getElementById('orders-list-container'),
  historyOrderTrigger: document.getElementById('history-order-trigger'),

  // Installers Screen
  installersDirectoryGrid: document.getElementById('installers-directory-grid'),
  btnAdminManageInstallers: document.getElementById('btn-admin-manage-installers'),

  // Freelancer Screen
  designerDirectoryGrid: document.getElementById('designer-directory-grid'),
  btnAdminManageFreelancers: document.getElementById('btn-admin-manage-freelancers'),

  // Footer navigation overrides
  footerLinkOrder: document.getElementById('footer-link-order'),
  footerLinkInstallers: document.getElementById('footer-link-installers'),
  footerLinkFreelancers: document.getElementById('footer-link-freelancers'),
  footerLinkHistory: document.getElementById('footer-link-history'),
  footerLinkPolicy: document.getElementById('footer-link-policy'),
  footerLinkAdmin: document.getElementById('footer-link-admin'),

  // Modals overlays
  modalRatingOverlay: document.getElementById('modal-rating-overlay'),
  stars: document.querySelectorAll('.star'),
  txtRatingComments: document.getElementById('txt-rating-comments'),
  btnSubmitRating: document.getElementById('btn-submit-rating'),
  btnCloseRating: document.getElementById('btn-close-rating'),

  modalRefundOverlay: document.getElementById('modal-refund-overlay'),
  selectRefundReason: document.getElementById('select-refund-reason'),
  txtRefundDesc: document.getElementById('txt-refund-desc'),
  btnRefundUploadTrigger: document.getElementById('btn-refund-upload-trigger'),
  refundFileInput: document.getElementById('refund-file-input'),
  refundPreviewImgBox: document.getElementById('refund-preview-img-box'),
  btnSubmitRefund: document.getElementById('btn-submit-refund'),
  btnCloseRefund: document.getElementById('btn-close-refund'),

  modalDisputeOverlay: document.getElementById('modal-dispute-overlay'),
  selectDisputeCategory: document.getElementById('select-dispute-category'),
  txtDisputeDesc: document.getElementById('txt-dispute-desc'),
  btnDisputeUploadTrigger: document.getElementById('btn-dispute-upload-trigger'),
  disputeFileInput: document.getElementById('dispute-file-input'),
  disputePreviewImgBox: document.getElementById('dispute-preview-img-box'),
  btnSubmitDispute: document.getElementById('btn-submit-dispute'),
  btnCloseDispute: document.getElementById('btn-close-dispute'),

  modalFreelancerOverlay: document.getElementById('modal-freelancer-overlay'),
  freelancerForm: document.getElementById('freelancer-form'),
  freelancerModalTitle: document.getElementById('freelancer-modal-title'),
  flEditId: document.getElementById('fl-edit-id'),
  flName: document.getElementById('fl-name'),
  flSpecialization: document.getElementById('fl-specialization'),
  flBio: document.getElementById('fl-bio'),
  flPhone: document.getElementById('fl-phone'),
  flPhoto: document.getElementById('fl-photo'),
  btnSubmitFreelancer: document.getElementById('btn-submit-freelancer'),
  btnCloseFreelancer: document.getElementById('btn-close-freelancer'),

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

  // Admin view tables
  adminOrdersTableBody: document.getElementById('admin-orders-table-body'),
  btnAdminAddFreelancer: document.getElementById('btn-admin-add-freelancer'),
  adminFreelancersTableBody: document.getElementById('admin-freelancers-table-body'),
  btnAdminAddInstaller: document.getElementById('btn-admin-add-installer'),
  adminInstallersTableBody: document.getElementById('admin-installers-table-body')
};

// ================= ROUTING =================
function showScreen(screenId) {
  if (!state.currentUser && screenId !== 'auth') {
    screenId = 'auth';
  }

  state.currentScreen = screenId;
  DOM.screens.forEach(screen => {
    screen.classList.remove('active');
    if (screen.id === `screen-${screenId}`) {
      screen.classList.add('active');
    }
  });

  // Highlight Header Navigation Links
  DOM.navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-screen') === screenId);
  });

  // Highlight Mobile Bottom Tab Bar Items
  DOM.bottomTabs.forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-screen') === screenId);
  });

  // Screen-specific rendering hooks
  if (screenId === 'history') {
    renderOrderHistory();
  } else if (screenId === 'freelancers') {
    renderFreelancerDirectory();
  } else if (screenId === 'installers') {
    renderInstallerDirectory();
  } else if (screenId === 'admin') {
    renderAdminConsole();
  } else if (screenId === 'tracking' && state.activeTrackingOrderId) {
    renderTrackingScreen(state.activeTrackingOrderId);
  }

  window.scrollTo(0, 0);
}

// Navigation event setup: Header links
DOM.navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(link.getAttribute('data-screen'));
  });
});

// Navigation event setup: Mobile bottom tabs
DOM.bottomTabs.forEach(tab => {
  tab.addEventListener('click', (e) => {
    e.preventDefault();
    showScreen(tab.getAttribute('data-screen'));
  });
});

DOM.logo.addEventListener('click', () => showScreen('home'));

// Footer navigation link bindings
DOM.footerLinkOrder.addEventListener('click', () => showScreen('upload'));
DOM.footerLinkInstallers.addEventListener('click', () => showScreen('installers'));
DOM.footerLinkFreelancers.addEventListener('click', () => showScreen('freelancers'));
DOM.footerLinkHistory.addEventListener('click', () => showScreen('history'));
DOM.footerLinkPolicy.addEventListener('click', () => showScreen('policy'));
DOM.footerLinkAdmin.addEventListener('click', () => showScreen('admin'));
DOM.linkPolicyCancellation.addEventListener('click', () => showScreen('policy'));

// ================= AUTHENTICATION FLOW =================
function handleAuthSubmit() {
  const phone = DOM.phoneInput.value.trim();
  
  if (DOM.otpGroup.style.display === 'none') {
    if (!phone) return;
    DOM.phoneInput.disabled = true;
    DOM.otpGroup.style.display = 'block';
    DOM.btnAuthSubmit.textContent = 'Verify OTP & Log In';
  } else {
    const otp = DOM.otpInput.value.trim();
    if (otp.length === 4) {
      db.setCurrentUser(phone);
    } else {
      alert('Please enter a valid 4-digit verification code.');
    }
  }
}

DOM.btnAuthSubmit.addEventListener('click', handleAuthSubmit);

DOM.btnLogout.addEventListener('click', () => {
  db.logout();
});

// Sync Auth State Changes
window.addEventListener('auth-change', () => {
  const user = db.getCurrentUser();
  state.currentUser = user;
  if (user) {
    DOM.userPhoneBadge.textContent = user;
    DOM.header.style.display = 'block';
    // Only show bottom nav if logged in and screen is not auth
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
    DOM.phoneInput.value = '';
    DOM.otpInput.value = '';
    DOM.phoneInput.disabled = false;
    DOM.otpGroup.style.display = 'none';
    DOM.btnAuthSubmit.textContent = 'Continue';
    showScreen('home');
  } else {
    DOM.header.style.display = 'none';
    DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = 'none');
    showScreen('auth');
  }
});

// ================= HOME SCREEN CONTROLS =================
DOM.btnHeroOrder.addEventListener('click', () => showScreen('upload'));
DOM.cardEntryOrder.addEventListener('click', () => showScreen('upload'));
DOM.cardEntryInstallers.addEventListener('click', () => showScreen('installers'));
DOM.cardEntryFreelancers.addEventListener('click', () => showScreen('freelancers'));

// ================= STEP 1: UPLOAD CONTROLS =================
DOM.dropZone.addEventListener('click', () => DOM.fileInputRaw.click());

DOM.dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  DOM.dropZone.classList.add('dragover');
});

DOM.dropZone.addEventListener('dragleave', () => {
  DOM.dropZone.classList.remove('dragover');
});

DOM.dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  DOM.dropZone.classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    processUploadedFile(files[0]);
  }
});

DOM.fileInputRaw.addEventListener('change', () => {
  if (DOM.fileInputRaw.files.length > 0) {
    processUploadedFile(DOM.fileInputRaw.files[0]);
  }
});

DOM.btnReupload.addEventListener('click', resetUploadState);

function resetUploadState() {
  state.cart.file = null;
  state.cart.fileName = '';
  state.cart.fileSize = '';
  state.cart.fileType = '';
  state.cart.imageDimensions = { width: 0, height: 0 };
  state.cart.colorMode = 'full_color';
  state.cart.customColorValue = '';
  state.cart.paperSize = 'A4';
  state.cart.paperType = 'Standard/Bond';
  state.cart.copies = 1;
  state.cart.finishOptions = [];
  
  DOM.fileInputRaw.value = '';
  DOM.fileMetadataContainer.style.display = 'none';
  DOM.dropZone.style.display = 'block';
  DOM.resWarningBanner.style.display = 'none';
  DOM.colorWarningBanner.style.display = 'none';
}

function processUploadedFile(file) {
  state.cart.file = file;
  state.cart.fileName = file.name;
  state.cart.fileSize = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
  state.cart.fileType = file.type || 'Unknown Format';
  
  DOM.metaFileName.textContent = state.cart.fileName;
  DOM.metaFileSize.textContent = state.cart.fileSize;
  DOM.metaFileType.textContent = state.cart.fileType.split('/')[1]?.toUpperCase() || 'FILE';

  DOM.dropZone.style.display = 'none';
  DOM.fileMetadataContainer.style.display = 'block';

  if (file.type.startsWith('image/')) {
    const reader = new FileReader();
    reader.onload = (e) => {
      DOM.filePreviewThumb.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">`;
      
      const img = new Image();
      img.onload = () => {
        state.cart.imageDimensions = { width: img.width, height: img.height };
        DOM.metaFileDimensions.textContent = `Dimensions: ${img.width} × ${img.height} px`;
        
        // binary parser mode
        const binaryReader = new FileReader();
        binaryReader.onload = () => {
          const mode = detectColorMode(binaryReader.result, file.type);
          // Map to DB schema representation
          state.cart.colorMode = mode === 'CMYK' ? 'CMYK' : 'full_color';
          postFileAnalyze();
        };
        binaryReader.readAsArrayBuffer(file);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  } else {
    // PDF Document layouts
    DOM.filePreviewThumb.textContent = '📄';
    state.cart.imageDimensions = { width: 2480, height: 3508 };
    state.cart.colorMode = 'CMYK';
    DOM.metaFileDimensions.textContent = 'Dimensions: Standard Document Layout';
    postFileAnalyze();
  }
}

function postFileAnalyze() {
  updateDpiAndWarnings();
  recalculateCartPrice();
}

function updateDpiAndWarnings() {
  const width = state.cart.imageDimensions.width;
  const height = state.cart.imageDimensions.height;
  const paper = state.cart.paperSize;
  
  if (width && height) {
    const estimatedDpi = calculateDpi(
      width, 
      height, 
      paper, 
      state.cart.customWidth, 
      state.cart.customHeight, 
      state.cart.customUnit
    );
    state.cart.detected_dpi = estimatedDpi;

    if (estimatedDpi < 150) {
      DOM.resWarningBanner.style.display = 'flex';
      DOM.warnDpiVal.textContent = estimatedDpi;
      DOM.configDpiWarning.style.display = 'block';
      DOM.summaryDpiVal.innerHTML = `<span style="color: var(--danger); font-weight: 700;">${estimatedDpi} DPI (Low Quality)</span>`;
    } else {
      DOM.resWarningBanner.style.display = 'none';
      DOM.configDpiWarning.style.display = 'none';
      DOM.summaryDpiVal.innerHTML = `<span style="color: var(--success); font-weight: 700;">${estimatedDpi} DPI (Excellent)</span>`;
    }
  }

  // Warning Check: Color Mode != CMYK
  if (state.cart.colorMode === 'RGB' || state.cart.colorMode === 'full_color') {
    DOM.colorWarningBanner.style.display = 'flex';
  } else {
    DOM.colorWarningBanner.style.display = 'none';
  }
}

DOM.btnUploadNext.addEventListener('click', () => {
  showScreen('configure');
});

// ================= STEP 2: CONFIGURE CONTROLS =================

// Paper Size change listener
DOM.selectPaperSize.addEventListener('change', (e) => {
  const size = e.target.value;
  state.cart.paperSize = size;
  
  if (size === 'Custom Size') {
    DOM.customDimensionsContainer.style.display = 'block';
    DOM.summaryPaperVal.textContent = `Custom (${state.cart.customWidth}x${state.cart.customHeight} ${state.cart.customUnit})`;
  } else {
    DOM.customDimensionsContainer.style.display = 'none';
    DOM.summaryPaperVal.textContent = size;
  }
  
  postFileAnalyze();
});

// Custom Width / Height Inputs
const updateCustomSize = () => {
  state.cart.customWidth = parseFloat(DOM.customWidthInput.value) || 10;
  state.cart.customHeight = parseFloat(DOM.customHeightInput.value) || 10;
  state.cart.customUnit = DOM.selectCustomUnit.value;
  
  DOM.summaryPaperVal.textContent = `Custom (${state.cart.customWidth}x${state.cart.customHeight} ${state.cart.customUnit})`;
  postFileAnalyze();
};

DOM.customWidthInput.addEventListener('input', updateCustomSize);
DOM.customHeightInput.addEventListener('input', updateCustomSize);
DOM.selectCustomUnit.addEventListener('change', updateCustomSize);

// Paper Material Selector
DOM.selectPaperType.addEventListener('change', (e) => {
  state.cart.paperType = e.target.value;
  DOM.summaryTypeVal.textContent = state.cart.paperType;
  recalculateCartPrice();
});

// Color Mode Selector
DOM.selectColorMode.addEventListener('change', (e) => {
  const val = e.target.value;
  // Map value to db terms
  state.cart.printColor = val; // Display value
  
  if (val === 'Single Color') {
    DOM.customColorContainer.style.display = 'block';
    state.cart.colorMode = 'single_color';
    state.cart.customColorValue = DOM.txtCustomColor.value;
    DOM.summaryColorVal.textContent = `Single Color (${state.cart.customColorValue})`;
  } else {
    DOM.customColorContainer.style.display = 'none';
    state.cart.colorMode = val === 'Color' ? 'full_color' : (val === 'B&W' ? 'bw' : 'monochrome');
    state.cart.customColorValue = '';
    DOM.summaryColorVal.textContent = val;
  }
  
  recalculateCartPrice();
});

// Custom Spot Color input
DOM.txtCustomColor.addEventListener('input', (e) => {
  state.cart.customColorValue = e.target.value;
  DOM.summaryColorVal.textContent = `Single Color (${state.cart.customColorValue})`;
});

// Finishes Checklist selection
DOM.finishesGrid.addEventListener('click', (e) => {
  const card = e.target.closest('.checkbox-card');
  if (!card) return;

  const checkbox = card.querySelector('input[type="checkbox"]');
  if (e.target !== checkbox) {
    checkbox.checked = !checkbox.checked;
  }

  const finish = card.getAttribute('data-finish');
  if (checkbox.checked) {
    card.classList.add('selected');
    if (!state.cart.finishOptions.includes(finish)) {
      state.cart.finishOptions.push(finish);
    }
  } else {
    card.classList.remove('selected');
    state.cart.finishOptions = state.cart.finishOptions.filter(f => f !== finish);
  }

  DOM.summaryFinishesVal.textContent = state.cart.finishOptions.join(', ') || 'None';
  recalculateCartPrice();
});

// Stepper Copies
DOM.btnQtyMinus.addEventListener('click', () => {
  if (state.cart.copies > 1) {
    state.cart.copies--;
    updateQtyUI();
  }
});

DOM.btnQtyPlus.addEventListener('click', () => {
  state.cart.copies++;
  updateQtyUI();
});

function updateQtyUI() {
  DOM.qtyValue.textContent = state.cart.copies;
  DOM.summaryQtyVal.textContent = state.cart.copies + (state.cart.copies === 1 ? ' copy' : ' copies');
  DOM.subtotalQtyVal.textContent = state.cart.copies;
  recalculateCartPrice();
}

function recalculateCartPrice() {
  const priceResult = calculatePrice({
    paperSize: state.cart.paperSize,
    customWidth: state.cart.customWidth,
    customHeight: state.cart.customHeight,
    customUnit: state.cart.customUnit,
    paperType: state.cart.paperType,
    printColor: state.cart.printColor,
    finishOptions: state.cart.finishOptions,
    fulfilmentType: state.cart.fulfilmentType,
    copies: state.cart.copies
  });

  state.cart.price = priceResult;

  DOM.priceBaseVal.textContent = `$${priceResult.breakdown.base.toFixed(2)}`;
  DOM.pricePaperVal.textContent = `+$${priceResult.breakdown.paper.toFixed(2)}`;
  DOM.priceColorVal.textContent = `+$${priceResult.breakdown.color.toFixed(2)}`;
  DOM.priceFinishesVal.textContent = `+$${priceResult.breakdown.finishes.toFixed(2)}`;
  DOM.priceSubtotalVal.textContent = `$${priceResult.breakdown.subtotal.toFixed(2)}`;
  DOM.priceTaxVal.textContent = `$${priceResult.breakdown.tax.toFixed(2)}`;
  DOM.priceTotalVal.textContent = `$${priceResult.total.toFixed(2)}`;
  
  DOM.fulfillmentSpecsSummary.textContent = `${state.cart.paperSize}, ${state.cart.printColor}`;
  DOM.fulfillmentSubtotalVal.textContent = `$${priceResult.breakdown.subtotal.toFixed(2)}`;
  DOM.fulfillmentDeliveryVal.textContent = `+$${priceResult.breakdown.delivery.toFixed(2)}`;
  DOM.fulfillmentTaxVal.textContent = `$${priceResult.breakdown.tax.toFixed(2)}`;
  DOM.fulfillmentTotalVal.textContent = `$${priceResult.total.toFixed(2)}`;
}

DOM.btnConfigNext.addEventListener('click', () => {
  renderFulfillmentScreen();
  showScreen('fulfilment');
});

DOM.btnConfigBack.addEventListener('click', () => {
  showScreen('upload');
});

// ================= STEP 3: FULFILLMENT CONTROLS =================

DOM.fulfillmentToggleControl.addEventListener('click', (e) => {
  const btn = e.target.closest('.segment-btn');
  if (!btn) return;

  DOM.fulfillmentToggleControl.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const selectedType = btn.getAttribute('data-type');
  state.cart.fulfilmentType = selectedType;

  if (selectedType === 'Pickup') {
    DOM.pickupOptionsSection.style.display = 'block';
    DOM.deliveryOptionsSection.style.display = 'none';
    state.cart.deliveryAddress = 'Central Printing Press Depot';
  } else {
    DOM.pickupOptionsSection.style.display = 'none';
    DOM.deliveryOptionsSection.style.display = 'block';
    renderAddressList();
  }

  DOM.fulfillmentMethodSummary.textContent = selectedType === 'Pickup' ? 'Self-Pickup' : 'Home Delivery';
  DOM.fulfillmentDestinationSummary.textContent = state.cart.deliveryAddress || 'None';

  recalculateCartPrice();
});

function renderAddressList() {
  const addresses = db.getAddresses();
  DOM.savedAddressesList.innerHTML = '';
  
  if (addresses.length === 0) {
    DOM.savedAddressesList.innerHTML = `
      <div style="font-size: 13px; color: var(--text-muted); text-align: center; padding: 12px; border: 1px dashed var(--border);">
        No saved addresses found. Add a delivery address below.
      </div>
    `;
    state.cart.deliveryAddress = '';
    DOM.fulfillmentDestinationSummary.textContent = 'Add address';
    return;
  }

  addresses.forEach((addr, idx) => {
    const isSelected = state.cart.deliveryAddress === addr || (idx === 0 && !state.cart.deliveryAddress);
    if (isSelected) {
      state.cart.deliveryAddress = addr;
      DOM.fulfillmentDestinationSummary.textContent = addr;
    }

    const item = document.createElement('div');
    item.className = `address-option ${isSelected ? 'selected' : ''}`;
    item.innerHTML = `
      <input type="radio" name="delivery-addr" ${isSelected ? 'checked' : ''}>
      <div class="address-text" style="flex: 1;">${addr}</div>
      <button class="btn-logout btn-addr-delete" style="font-size: 11px; padding: 0 4px;" data-addr="${addr}">Delete</button>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.classList.contains('btn-addr-delete')) return;
      DOM.savedAddressesList.querySelectorAll('.address-option').forEach(o => o.classList.remove('selected'));
      item.classList.add('selected');
      item.querySelector('input').checked = true;
      state.cart.deliveryAddress = addr;
      DOM.fulfillmentDestinationSummary.textContent = addr;
    });

    DOM.savedAddressesList.appendChild(item);
  });

  DOM.savedAddressesList.querySelectorAll('.btn-addr-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const addrToDelete = btn.getAttribute('data-addr');
      if (confirm('Delete this address?')) {
        db.deleteAddress(addrToDelete);
        if (state.cart.deliveryAddress === addrToDelete) {
          state.cart.deliveryAddress = '';
        }
        renderAddressList();
      }
    });
  });
}

function renderFulfillmentScreen() {
  if (state.cart.fulfilmentType === 'Pickup') {
    state.cart.deliveryAddress = 'Central Printing Press Depot';
  } else {
    renderAddressList();
  }
  DOM.fulfillmentMethodSummary.textContent = state.cart.fulfilmentType === 'Pickup' ? 'Self-Pickup' : 'Home Delivery';
  DOM.fulfillmentDestinationSummary.textContent = state.cart.deliveryAddress || 'None';
  recalculateCartPrice();
}

DOM.btnTriggerAddAddress.addEventListener('click', () => {
  DOM.addAddressFormBox.style.display = 'block';
  DOM.btnTriggerAddAddress.style.display = 'none';
  DOM.txtNewAddress.focus();
});

DOM.btnCancelAddress.addEventListener('click', () => {
  DOM.addAddressFormBox.style.display = 'none';
  DOM.btnTriggerAddAddress.style.display = 'block';
  DOM.txtNewAddress.value = '';
});

DOM.btnSaveAddress.addEventListener('click', () => {
  const newAddr = DOM.txtNewAddress.value.trim();
  if (newAddr) {
    db.addAddress(newAddr);
    state.cart.deliveryAddress = newAddr;
    DOM.txtNewAddress.value = '';
    DOM.addAddressFormBox.style.display = 'none';
    DOM.btnTriggerAddAddress.style.display = 'block';
    renderAddressList();
  }
});

DOM.btnFulfillmentNext.addEventListener('click', () => {
  if (state.cart.fulfilmentType === 'Delivery' && !state.cart.deliveryAddress) {
    alert('Please select or add a delivery address.');
    return;
  }
  renderPaymentScreen();
  showScreen('payment');
});

DOM.btnFulfillmentBack.addEventListener('click', () => {
  showScreen('configure');
});

// ================= STEP 4: REVIEW & PAYMENT CONTROLS =================

function renderPaymentScreen() {
  DOM.revFileName.textContent = state.cart.fileName;
  
  if (state.cart.paperSize === 'Custom Size') {
    DOM.revPaperSize.textContent = `Custom Size (${state.cart.customWidth}x${state.cart.customHeight} ${state.cart.customUnit})`;
  } else {
    DOM.revPaperSize.textContent = state.cart.paperSize;
  }
  
  DOM.revPaperType.textContent = state.cart.paperType;
  
  if (state.cart.printColor === 'Single Color') {
    DOM.revColor.textContent = `Single Color (${state.cart.customColorValue})`;
  } else {
    DOM.revColor.textContent = state.cart.printColor;
  }
  
  DOM.revDpi.textContent = `${state.cart.detected_dpi || 300} DPI`;
  DOM.revQty.textContent = `${state.cart.copies} Copy(s)`;
  DOM.revFinishes.textContent = state.cart.finishOptions.join(', ') || 'None';
  DOM.revFulfillment.textContent = `${state.cart.fulfilmentType} - ${state.cart.deliveryAddress}`;

  const breakdown = state.cart.price.breakdown;
  const total = state.cart.price.total;

  DOM.checkoutPricingBreakdown.innerHTML = `
    <div class="summary-row">
      <span>Subtotal (× ${state.cart.copies})</span>
      <strong>$${breakdown.subtotal.toFixed(2)}</strong>
    </div>
    <div class="summary-row">
      <span>Sales Tax (8%)</span>
      <strong>$${breakdown.tax.toFixed(2)}</strong>
    </div>
    <div class="summary-row">
      <span>Fulfillment (${state.cart.fulfilmentType})</span>
      <strong>$${breakdown.delivery.toFixed(2)}</strong>
    </div>
    <div class="summary-row total-row" style="margin-top: 12px; padding-top: 12px;">
      <span>Total Paid</span>
      <strong class="summary-val-total" style="font-size: 20px;">$${total.toFixed(2)}</strong>
    </div>
  `;
}

DOM.btnPayNow.addEventListener('click', () => {
  DOM.btnPayNow.disabled = true;
  DOM.btnPayNow.innerHTML = `⚙️ Processing secure payment...`;

  setTimeout(() => {
    // Add Order record to db matching database schema requirements
    const newOrder = db.addOrder({
      file_name: state.cart.fileName,
      file_url: 'blob:mock-url',
      file_format: state.cart.fileType,
      image_dimensions: state.cart.imageDimensions,
      detected_dpi: state.cart.detected_dpi || 300,
      color_mode: state.cart.colorMode, // full_color, bw, monochrome, single_color
      custom_color_value: state.cart.customColorValue,
      paper_size: state.cart.paperSize,
      custom_width: state.cart.paperSize === 'Custom Size' ? state.cart.customWidth : null,
      custom_height: state.cart.paperSize === 'Custom Size' ? state.cart.customHeight : null,
      custom_unit: state.cart.paperSize === 'Custom Size' ? state.cart.customUnit : null,
      paper_type: state.cart.paperType,
      copies: state.cart.copies,
      finish_options: state.cart.finishOptions,
      fulfilment_type: state.cart.fulfilmentType,
      delivery_address: state.cart.deliveryAddress,
      price_breakdown: state.cart.price.breakdown,
      total_amount: state.cart.price.total,
      payment_status: 'Paid',
      order_status: 'Placed',
      cancellation_eligible: true,
      refund_status: null,
      rating: null,
      phone_owner: state.currentUser
    });

    resetUploadState();
    DOM.btnPayNow.disabled = false;
    DOM.btnPayNow.innerHTML = `💳 Pay Now & Place Order`;

    state.activeTrackingOrderId = newOrder.id;
    showScreen('tracking');
  }, 1500);
});

DOM.btnPayBack.addEventListener('click', () => {
  showScreen('fulfilment');
});

// ================= ORDER TRACKING SCREEN =================

function renderTrackingScreen(orderId) {
  const order = db.getOrders().find(o => o.id === orderId);
  if (!order) return;

  DOM.trackOrderId.textContent = order.id;
  DOM.trackOrderDate.textContent = new Date(order.timestamps.created_at).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
  });
  DOM.trackStatusBadge.textContent = order.order_status;
  DOM.trackStatusBadge.className = 'status-badge ' + order.order_status.toLowerCase().replace(' ', '-');

  // Fill in specifications detail labels
  if (order.paper_size === 'Custom Size') {
    DOM.trackPaper.textContent = `Custom (${order.custom_width}x${order.custom_height} ${order.custom_unit})`;
  } else {
    DOM.trackPaper.textContent = order.paper_size;
  }
  
  DOM.trackMaterial.textContent = order.paper_type;
  
  if (order.color_mode === 'single_color') {
    DOM.trackColor.textContent = `Single Color (${order.custom_color_value})`;
  } else {
    DOM.trackColor.textContent = order.color_mode === 'full_color' ? 'Full Color' : (order.color_mode === 'bw' ? 'B&W' : 'Monochrome');
  }

  DOM.trackDpi.textContent = `${order.detected_dpi} DPI`;
  DOM.trackQty.textContent = `${order.copies} copy(s)`;
  DOM.trackFinishes.textContent = order.finish_options.join(', ') || 'None';
  DOM.trackFulfilment.textContent = `${order.fulfilment_type} (${order.delivery_address})`;
  DOM.trackTotal.textContent = `$${order.total_amount.toFixed(2)}`;

  // Enforce cancellation rules
  const isCancellable = ['Placed', 'Payment Confirmed', 'Vendor Accepted'].includes(order.order_status);
  DOM.btnCancelOrder.disabled = !isCancellable;

  if (isCancellable) {
    DOM.cancelTooltipText.style.visibility = 'hidden';
  } else {
    if (order.order_status === 'Cancelled') {
      DOM.cancelTooltipText.textContent = 'This order is already cancelled';
    } else {
      DOM.cancelTooltipText.textContent = 'Cannot cancel — order is already printing';
    }
    DOM.cancelTooltipText.style.visibility = '';
  }

  // Rider Sub-statuses (Delivery Only)
  const pinBox = document.getElementById('track-delivery-pin-box');
  const pinVal = document.getElementById('track-delivery-pin');
  
  if (order.fulfilment_type === 'Delivery' && (order.order_status === 'Ready' || order.order_status === 'Delivered')) {
    document.querySelectorAll('.rider-step').forEach(el => el.style.display = 'flex');
    
    if (order.delivery_pin && order.order_status !== 'Delivered') {
      pinBox.style.display = 'block';
      pinVal.textContent = order.delivery_pin;
    } else {
      pinBox.style.display = 'none';
    }
  } else {
    document.querySelectorAll('.rider-step').forEach(el => el.style.display = 'none');
    pinBox.style.display = 'none';
  }

  // Render timeline heights
  const statuses = ['Placed', 'Payment Confirmed', 'Vendor Accepted', 'Printing', 'Ready', 'Delivered'];
  let currentIndex = statuses.indexOf(order.order_status === 'Collected' ? 'Delivered' : order.order_status);

  DOM.timePlaced.textContent = '-';
  DOM.timePaymentConfirmed.textContent = '-';
  DOM.timeVendorAccepted.textContent = '-';
  DOM.timePrinting.textContent = '-';
  DOM.timeReady.textContent = '-';
  DOM.timeDelivered.textContent = '-';

  statuses.forEach((status, idx) => {
    const stepEl = document.getElementById(`step-${status.toLowerCase().replace(' ', '-')}`);
    if (!stepEl) return;

    stepEl.classList.remove('active', 'completed');
    
    if (order.order_status === 'Cancelled') return;

    if (idx === currentIndex) {
      // If we are at 'Ready' but have a rider_status, 'Ready' is actually completed
      if (status === 'Ready' && order.rider_status) {
        stepEl.classList.add('completed');
      } else {
        stepEl.classList.add('active');
      }
    } else if (idx < currentIndex) {
      stepEl.classList.add('completed');
    }
  });

  // Handle rider sub-step highlighting
  const riderStatuses = ['Claimed', 'Arrived at Vendor', 'Picked Up', 'Arrived at Customer'];
  const currentRiderIndex = riderStatuses.indexOf(order.rider_status);
  
  riderStatuses.forEach((rStatus, idx) => {
    const rStepEl = document.getElementById(`step-rider-${rStatus.toLowerCase().replace(/ /g, '-')}`);
    if (!rStepEl) return;
    
    rStepEl.classList.remove('active', 'completed');
    document.getElementById(`time-rider-${rStatus.toLowerCase().replace(/ /g, '-')}`).textContent = '-';

    if (order.order_status === 'Delivered') {
       rStepEl.classList.add('completed');
       document.getElementById(`time-rider-${rStatus.toLowerCase().replace(/ /g, '-')}`).textContent = '✓';
    } else if (order.rider_status) {
       if (idx === currentRiderIndex) {
         rStepEl.classList.add('active');
         document.getElementById(`time-rider-${rStatus.toLowerCase().replace(/ /g, '-')}`).textContent = new Date(order.timestamps.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
       } else if (idx < currentRiderIndex) {
         rStepEl.classList.add('completed');
         document.getElementById(`time-rider-${rStatus.toLowerCase().replace(/ /g, '-')}`).textContent = '✓';
       }
    }
  });

  const createdTime = new Date(order.timestamps.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const updatedTime = new Date(order.timestamps.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  DOM.timePlaced.textContent = createdTime;
  if (currentIndex >= 1) DOM.timePaymentConfirmed.textContent = updatedTime;
  if (currentIndex >= 2) DOM.timeVendorAccepted.textContent = updatedTime;
  if (currentIndex >= 3) DOM.timePrinting.textContent = updatedTime;
  if (currentIndex >= 4) DOM.timeReady.textContent = updatedTime;
  if (currentIndex >= 5) DOM.timeDelivered.textContent = updatedTime;

  DOM.btnCancelOrder.onclick = () => {
    if (confirm('Cancel this order and receive a full refund?')) {
      order.order_status = 'Cancelled';
      order.cancellation_eligible = false;
      db.updateOrder(order);
      renderTrackingScreen(order.id);
    }
  };
}

DOM.btnTrackingHistory.addEventListener('click', () => showScreen('history'));
DOM.btnTrackingSimulator.addEventListener('click', () => showScreen('admin'));

// ================= ORDER HISTORY SCREEN =================

function renderOrderHistory() {
  const orders = db.getOrders().filter(o => o.phone_owner === state.currentUser);
  DOM.ordersListContainer.innerHTML = '';

  if (orders.length === 0) {
    DOM.ordersListContainer.innerHTML = `
      <div style="text-align: center; padding: 48px; background: var(--card-bg); border-radius: 16px; border: 1px solid var(--border); color: var(--text-muted);">
        No orders found. <span style="color: var(--primary); cursor: pointer; text-decoration: underline;" id="history-order-trigger">Place your first order</span>.
      </div>
    `;
    document.getElementById('history-order-trigger')?.addEventListener('click', () => showScreen('upload'));
    return;
  }

  orders.slice().reverse().forEach(order => {
    const card = document.createElement('div');
    card.className = 'order-card';

    const dateStr = new Date(order.timestamps.created_at).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    const finishesText = order.finish_options.length > 0 ? order.finish_options.join(', ') : 'None';
    
    let badgeClass = order.order_status.toLowerCase().replace(' ', '-');
    let badgeLabel = order.order_status;
    if (order.refund_status) {
      badgeClass = 'refund-requested';
      badgeLabel = 'Refund Requested';
    }

    const showRefundBtn = (order.order_status === 'Delivered' || order.order_status === 'Collected') && !order.refund_status;
    const showRateBtn = (order.order_status === 'Delivered' || order.order_status === 'Collected') && !order.rating;

    let sizeText = order.paper_size;
    if (order.paper_size === 'Custom Size') {
      sizeText = `Custom (${order.custom_width}x${order.custom_height} ${order.custom_unit})`;
    }

    let colorText = order.color_mode === 'single_color' ? `Single Color (${order.custom_color_value})` : (order.color_mode === 'full_color' ? 'Full Color' : (order.color_mode === 'bw' ? 'B&W' : 'Monochrome'));

    card.innerHTML = `
      <div class="order-card-header">
        <div class="order-meta-info">
          <h4>Order ${order.id}</h4>
          <p>Placed on ${dateStr}</p>
        </div>
        <span class="status-badge ${badgeClass}">${badgeLabel}</span>
      </div>

      <div class="order-card-body">
        <div class="order-desc-col">
          <p><strong>File:</strong> ${order.file_name}</p>
          <p><strong>Paper:</strong> ${sizeText} • ${order.paper_type}</p>
          <p><strong>Color Tone:</strong> ${colorText}</p>
          <p><strong>Quantity:</strong> ${order.copies} copy(s)</p>
          <p><strong>Finishes:</strong> ${finishesText}</p>
          <p><strong>Fulfillment:</strong> ${order.fulfilment_type} (${order.delivery_address})</p>
        </div>
        <div class="order-price-col">
          <div class="price-label">Amount Paid</div>
          <div class="price-val">$${order.total_amount.toFixed(2)}</div>
        </div>
      </div>

      <div class="order-card-actions">
        <button class="btn btn-secondary btn-sm btn-track" data-id="${order.id}">Track Order</button>
        <button class="btn btn-secondary btn-sm btn-invoice" data-id="${order.id}">Download Invoice</button>
        ${showRateBtn ? `<button class="btn btn-secondary btn-sm btn-rate" data-id="${order.id}">Rate Order</button>` : ''}
        ${order.rating ? `<span style="font-size: 13px; color: var(--warning); font-weight: 600; align-self: center; margin-right: 8px;">★ ${order.rating} Rated</span>` : ''}
        ${showRefundBtn ? `<button class="btn btn-danger btn-sm btn-refund" data-id="${order.id}">Report Wrong Product</button>` : ''}
        <button class="btn btn-danger btn-sm btn-dispute" data-id="${order.id}">Raise Dispute</button>
        <button class="btn btn-primary btn-sm btn-reorder" data-id="${order.id}">Reorder</button>
      </div>
    `;

    card.querySelector('.btn-track').onclick = () => {
      state.activeTrackingOrderId = order.id;
      showScreen('tracking');
    };

    card.querySelector('.btn-invoice').onclick = () => {
      triggerInvoicePrint(order);
    };

    card.querySelector('.btn-reorder').onclick = () => {
      // Restore specifications to cart
      state.cart.fileName = order.file_name;
      state.cart.fileSize = 'Reordered File';
      state.cart.fileType = order.file_format;
      state.cart.imageDimensions = order.image_dimensions || { width: 2480, height: 3508 };
      state.cart.colorMode = order.color_mode;
      state.cart.customColorValue = order.custom_color_value || '';
      state.cart.paperSize = order.paper_size;
      state.cart.customWidth = order.custom_width || 10;
      state.cart.customHeight = order.custom_height || 10;
      state.cart.customUnit = order.custom_unit || 'in';
      state.cart.paperType = order.paper_type;
      state.cart.copies = order.copies;
      state.cart.finishOptions = [...order.finish_options];
      state.cart.fulfilmentType = order.fulfilment_type;
      state.cart.deliveryAddress = order.delivery_address;
      
      // Update UI bindings on Configure
      DOM.selectPaperSize.value = order.paper_size;
      if (order.paper_size === 'Custom Size') {
        DOM.customDimensionsContainer.style.display = 'block';
        DOM.customWidthInput.value = order.custom_width;
        DOM.customHeightInput.value = order.custom_height;
        DOM.selectCustomUnit.value = order.custom_unit;
        DOM.summaryPaperVal.textContent = `Custom (${order.custom_width}x${order.custom_height} ${order.custom_unit})`;
      } else {
        DOM.customDimensionsContainer.style.display = 'none';
        DOM.summaryPaperVal.textContent = order.paper_size;
      }
      
      DOM.selectPaperType.value = order.paper_type;
      DOM.summaryTypeVal.textContent = order.paper_type;
      
      // Map color modes back to select element option values
      let selectColorVal = 'Color';
      if (order.color_mode === 'single_color') selectColorVal = 'Single Color';
      else if (order.color_mode === 'bw') selectColorVal = 'B&W';
      else if (order.color_mode === 'monochrome') selectColorVal = 'Monochrome';
      
      DOM.selectColorMode.value = selectColorVal;
      if (selectColorVal === 'Single Color') {
        DOM.customColorContainer.style.display = 'block';
        DOM.txtCustomColor.value = order.custom_color_value;
        DOM.summaryColorVal.textContent = `Single Color (${order.custom_color_value})`;
      } else {
        DOM.customColorContainer.style.display = 'none';
        DOM.summaryColorVal.textContent = selectColorVal;
      }

      DOM.summaryFinishesVal.textContent = order.finish_options.join(', ') || 'None';
      DOM.qtyValue.textContent = order.copies;

      DOM.finishesGrid.querySelectorAll('.checkbox-card').forEach(card => {
        const finish = card.getAttribute('data-finish');
        const isSel = order.finish_options.includes(finish);
        card.classList.toggle('selected', isSel);
        card.querySelector('input').checked = isSel;
      });

      recalculateCartPrice();

      DOM.filePreviewThumb.textContent = '🔄';
      DOM.metaFileName.textContent = order.file_name;
      DOM.metaFileSize.textContent = 'Reorder';
      DOM.metaFileType.textContent = order.file_format.split('/')[1]?.toUpperCase() || 'FILE';
      DOM.metaFileDimensions.textContent = `Dimensions: ${state.cart.imageDimensions.width} × ${state.cart.imageDimensions.height} px`;
      
      DOM.dropZone.style.display = 'none';
      DOM.fileMetadataContainer.style.display = 'block';

      showScreen('configure');
    };

    if (showRateBtn) {
      card.querySelector('.btn-rate').onclick = () => {
        state.activeRatingOrderId = order.id;
        resetRatingStars();
        DOM.modalRatingOverlay.classList.add('active');
      };
    }

    if (showRefundBtn) {
      card.querySelector('.btn-refund').onclick = () => {
        state.activeRefundOrderId = order.id;
        resetRefundForm();
        DOM.modalRefundOverlay.classList.add('active');
      };
    }

    card.querySelector('.btn-dispute').onclick = () => {
      state.activeDisputeOrderId = order.id;
      resetDisputeForm();
      DOM.modalDisputeOverlay.classList.add('active');
    };

    DOM.ordersListContainer.appendChild(card);
  });
}

// ================= RATING MODAL CONTROLS =================

function resetRatingStars() {
  state.selectedRating = 0;
  DOM.stars.forEach(s => s.classList.remove('active'));
  DOM.txtRatingComments.value = '';
}

DOM.stars.forEach(star => {
  star.addEventListener('click', () => {
    const val = parseInt(star.getAttribute('data-rating'));
    state.selectedRating = val;
    DOM.stars.forEach((s, idx) => {
      s.classList.toggle('active', idx < val);
    });
  });
});

DOM.btnSubmitRating.addEventListener('click', () => {
  if (state.selectedRating === 0) {
    alert('Please select a star rating.');
    return;
  }

  const order = db.getOrders().find(o => o.id === state.activeRatingOrderId);
  if (order) {
    order.rating = state.selectedRating;
    order.rating_comment = DOM.txtRatingComments.value.trim();
    db.updateOrder(order);
    DOM.modalRatingOverlay.classList.remove('active');
    renderOrderHistory();
  }
});

DOM.btnCloseRating.addEventListener('click', () => DOM.modalRatingOverlay.classList.remove('active'));

// ================= REFUND / ISSUE MODAL CONTROLS =================

function resetRefundForm() {
  DOM.selectRefundReason.value = '';
  DOM.txtRefundDesc.value = '';
  DOM.refundFileInput.value = '';
  DOM.refundPreviewImgBox.style.display = 'none';
}

DOM.btnRefundUploadTrigger.addEventListener('click', () => DOM.refundFileInput.click());

DOM.refundFileInput.addEventListener('change', () => {
  const file = DOM.refundFileInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      DOM.refundPreviewImgBox.src = e.target.result;
      DOM.refundPreviewImgBox.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

DOM.btnSubmitRefund.addEventListener('click', () => {
  const reason = DOM.selectRefundReason.value;
  const desc = DOM.txtRefundDesc.value.trim();

  if (!reason || !desc) {
    alert('Please fill out all refund details.');
    return;
  }

  const order = db.getOrders().find(o => o.id === state.activeRefundOrderId);
  if (order) {
    order.refund_status = 'Refund Requested';
    order.refund_details = {
      reason,
      comments: desc,
      photo: DOM.refundPreviewImgBox.src || null
    };
    db.updateOrder(order);
    DOM.modalRefundOverlay.classList.remove('active');
    renderOrderHistory();
  }
});

DOM.btnCloseRefund.addEventListener('click', () => DOM.modalRefundOverlay.classList.remove('active'));

function resetDisputeForm() {
  DOM.selectDisputeCategory.value = '';
  DOM.txtDisputeDesc.value = '';
  DOM.disputeFileInput.value = '';
  DOM.disputePreviewImgBox.style.display = 'none';
  DOM.disputePreviewImgBox.src = '';
}

DOM.btnDisputeUploadTrigger.addEventListener('click', () => DOM.disputeFileInput.click());

DOM.disputeFileInput.addEventListener('change', () => {
  const file = DOM.disputeFileInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      DOM.disputePreviewImgBox.src = e.target.result;
      DOM.disputePreviewImgBox.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

DOM.btnSubmitDispute.addEventListener('click', () => {
  const category = DOM.selectDisputeCategory.value;
  const desc = DOM.txtDisputeDesc.value.trim();

  if (!category || !desc) {
    alert('Please fill out all dispute details.');
    return;
  }

  const order = db.getOrders().find(o => o.id === state.activeDisputeOrderId);
  if (order) {
    db.addDispute({
      order_id: order.id,
      customer_id: state.currentUser,
      vendor_id: order.vendor_id || null,
      rider_id: order.delivery_rider_id || null,
      category,
      description: desc,
      photo: DOM.disputePreviewImgBox.src || null,
      admin_notes: ''
    });
    
    alert('Dispute submitted successfully. Our admin team will review it shortly.');
    DOM.modalDisputeOverlay.classList.remove('active');
  }
});

DOM.btnCloseDispute.addEventListener('click', () => DOM.modalDisputeOverlay.classList.remove('active'));


// ================= INSTALLATION DIRECTORY SCREEN =================

function renderInstallerDirectory() {
  const installers = db.getInstallers();
  DOM.installersDirectoryGrid.innerHTML = '';

  installers.forEach(inst => {
    const card = document.createElement('div');
    card.className = 'designer-card';
    card.innerHTML = `
      <div class="designer-img-wrapper">
        <img class="designer-img" src="${inst.photo_url}" alt="${inst.name}" loading="lazy">
      </div>
      <div class="designer-info">
        <div class="designer-name">${inst.name}</div>
        <div class="designer-specialization">${inst.service_type}</div>
        <p style="font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 8px;">📍 Covers: ${inst.area_covered}</p>
        <div class="designer-bio">${inst.description}</div>
        <div class="designer-action">
          <a href="tel:${inst.phone_number.replace(/\s+/g, '')}" class="btn btn-secondary btn-call">
            📞 Call Installer
          </a>
        </div>
      </div>
    `;
    DOM.installersDirectoryGrid.appendChild(card);
  });
}

DOM.btnAdminManageInstallers.addEventListener('click', () => showScreen('admin'));

// ================= FREELANCE DIRECTORY SCREEN =================

function renderFreelancerDirectory() {
  const freelancers = db.getFreelancers();
  DOM.designerDirectoryGrid.innerHTML = '';

  freelancers.forEach(designer => {
    const card = document.createElement('div');
    card.className = 'designer-card';
    card.innerHTML = `
      <div class="designer-img-wrapper">
        <img class="designer-img" src="${designer.photo_url}" alt="${designer.name}" loading="lazy">
      </div>
      <div class="designer-info">
        <div class="designer-name">${designer.name}</div>
        <div class="designer-specialization">${designer.specialization}</div>
        <div class="designer-bio">${designer.bio}</div>
        <div class="designer-action">
          <a href="tel:${designer.phone_number.replace(/\s+/g, '')}" class="btn btn-secondary btn-call">
            📞 Call ${designer.name}
          </a>
        </div>
      </div>
    `;
    DOM.designerDirectoryGrid.appendChild(card);
  });
}

DOM.btnAdminManageFreelancers.addEventListener('click', () => showScreen('admin'));

// ================= ADMIN SIMULATOR PANEL CONTROLS =================

function renderAdminConsole() {
  renderAdminOrders();
  renderAdminInstallers();
  renderAdminFreelancers();
}

function renderAdminOrders() {
  const orders = db.getOrders();
  DOM.adminOrdersTableBody.innerHTML = '';

  if (orders.length === 0) {
    DOM.adminOrdersTableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">
          No customer orders found in the database.
        </td>
      </tr>
    `;
    return;
  }

  orders.slice().reverse().forEach(order => {
    const tr = document.createElement('tr');
    
    let badgeClass = order.order_status.toLowerCase().replace(' ', '-');
    let badgeLabel = order.order_status;
    if (order.refund_status) {
      badgeClass = 'refund-requested';
      badgeLabel = 'Refund Requested';
    }

    const statuses = ['Placed', 'Payment Confirmed', 'Vendor Accepted', 'Printing', 'Ready', 'Delivered', 'Collected', 'Cancelled'];
    
    const optionsHtml = statuses.map(s => `
      <option value="${s}" ${order.order_status === s ? 'selected' : ''}>${s}</option>
    `).join('');

    tr.innerHTML = `
      <td style="font-weight: 700; color: var(--primary);">${order.id}</td>
      <td>
        <strong style="font-size: 13px;">${order.file_name}</strong><br>
        <span style="font-size: 11px; color: var(--text-muted);">${order.paper_size} | ${order.copies} unit(s)</span>
      </td>
      <td style="font-size: 12px;">${order.fulfilment_type}</td>
      <td style="font-weight: 600;">$${order.total_amount.toFixed(2)}</td>
      <td>
        <span class="status-badge ${badgeClass}">${badgeLabel}</span>
      </td>
      <td>
        <div style="display: flex; gap: 8px; align-items: center;">
          <select class="admin-select select-status-change" data-id="${order.id}">
            ${optionsHtml}
          </select>
          ${order.refund_status ? `
            <button class="btn btn-danger btn-sm btn-admin-refund-view" data-id="${order.id}" style="padding: 4px 8px; font-size: 11px;">
              Review Refund
            </button>
          ` : ''}
        </div>
      </td>
    `;

    tr.querySelector('.select-status-change').onchange = (e) => {
      const newStatus = e.target.value;
      order.order_status = newStatus;
      db.updateOrder(order);
      renderAdminConsole();
      
      if (state.activeTrackingOrderId === order.id && state.currentScreen === 'tracking') {
        renderTrackingScreen(order.id);
      }
    };

    if (order.refund_status) {
      tr.querySelector('.btn-admin-refund-view').onclick = () => {
        let detailsText = `Refund Claim details for ${order.id}\n`;
        detailsText += `Reason: ${order.refund_details.reason}\n`;
        detailsText += `Notes: ${order.refund_details.comments}\n\n`;
        detailsText += `Click OK to approve refund. It will cancel/refund the order in DB.`;
        
        if (confirm(detailsText)) {
          order.order_status = 'Cancelled';
          order.refund_status = null;
          db.updateOrder(order);
          renderAdminConsole();
        }
      };
    }

    DOM.adminOrdersTableBody.appendChild(tr);
  });
}

// Admin installers DB manage
function renderAdminInstallers() {
  const installers = db.getInstallers();
  DOM.adminInstallersTableBody.innerHTML = '';

  installers.forEach(inst => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img class="admin-avatar" src="${inst.photo_url}" alt="${inst.name}"></td>
      <td style="font-weight: 600;">${inst.name}</td>
      <td style="color: var(--primary); font-size: 12px; font-weight: 500;">${inst.service_type}</td>
      <td style="font-size: 12px;">${inst.area_covered}</td>
      <td>${inst.phone_number}</td>
      <td style="text-align: right;">
        <button class="btn btn-secondary btn-sm btn-edit-inst" data-id="${inst.id}" style="padding: 4px 8px; font-size: 11px;">Edit</button>
        <button class="btn btn-danger btn-sm btn-delete-inst" data-id="${inst.id}" style="padding: 4px 8px; font-size: 11px; margin-left: 4px;">Delete</button>
      </td>
    `;

    tr.querySelector('.btn-edit-inst').onclick = () => openInstallerModal(inst);
    tr.querySelector('.btn-delete-inst').onclick = () => {
      if (confirm(`Delete ${inst.name}'s profile?`)) {
        db.deleteInstaller(inst.id);
        renderAdminConsole();
      }
    };

    DOM.adminInstallersTableBody.appendChild(tr);
  });
}

DOM.btnAdminAddInstaller.addEventListener('click', () => openInstallerModal(null));

function openInstallerModal(installer = null) {
  if (installer) {
    DOM.installerModalTitle.textContent = 'Edit Installer Profile';
    DOM.installerEditId.value = installer.id;
    DOM.instName.value = installer.name;
    DOM.instServiceType.value = installer.service_type;
    DOM.instAreaCovered.value = installer.area_covered;
    DOM.instDescription.value = installer.description;
    DOM.instPhone.value = installer.phone_number;
    DOM.instPhoto.value = installer.photo_url;
  } else {
    DOM.installerModalTitle.textContent = 'Create Installer Profile';
    DOM.installerEditId.value = '';
    DOM.installerForm.reset();
  }
  DOM.modalInstallerOverlay.classList.add('active');
}

DOM.btnCloseInstaller.addEventListener('click', () => DOM.modalInstallerOverlay.classList.remove('active'));

DOM.btnSubmitInstaller.addEventListener('click', () => {
  const name = DOM.instName.value.trim();
  const service = DOM.instServiceType.value.trim();
  const area = DOM.instAreaCovered.value.trim();
  const desc = DOM.instDescription.value.trim();
  const phone = DOM.instPhone.value.trim();
  const photo = DOM.instPhoto.value.trim();

  if (!name || !service || !area || !desc || !phone || !photo) {
    alert('Please fill out all fields.');
    return;
  }

  const editId = DOM.installerEditId.value;
  if (editId) {
    db.updateInstaller({ id: editId, name, service_type: service, area_covered: area, description: desc, phone_number: phone, photo_url: photo });
  } else {
    db.addInstaller({ name, service_type: service, area_covered: area, description: desc, phone_number: phone, photo_url: photo });
  }

  DOM.modalInstallerOverlay.classList.remove('active');
  renderAdminConsole();
  renderInstallerDirectory();
});

// Admin freelancers DB manage
function renderAdminFreelancers() {
  const freelancers = db.getFreelancers();
  DOM.adminFreelancersTableBody.innerHTML = '';

  freelancers.forEach(fl => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img class="admin-avatar" src="${fl.photo_url}" alt="${fl.name}"></td>
      <td style="font-weight: 600;">${fl.name}</td>
      <td style="color: var(--primary); font-size: 12px; font-weight: 500;">${fl.specialization}</td>
      <td>${fl.phone_number}</td>
      <td style="text-align: right;">
        <button class="btn btn-secondary btn-sm btn-edit-fl" data-id="${fl.id}" style="padding: 4px 8px; font-size: 11px;">Edit</button>
        <button class="btn btn-danger btn-sm btn-delete-fl" data-id="${fl.id}" style="padding: 4px 8px; font-size: 11px; margin-left: 4px;">Delete</button>
      </td>
    `;

    tr.querySelector('.btn-edit-fl').onclick = () => openFreelancerModal(fl);
    tr.querySelector('.btn-delete-fl').onclick = () => {
      if (confirm(`Delete ${fl.name}'s profile?`)) {
        db.deleteFreelancer(fl.id);
        renderAdminConsole();
      }
    };

    DOM.adminFreelancersTableBody.appendChild(tr);
  });
}

DOM.btnAdminAddFreelancer.addEventListener('click', () => openFreelancerModal(null));

function openFreelancerModal(freelancer = null) {
  if (freelancer) {
    DOM.freelancerModalTitle.textContent = 'Edit Designer Profile';
    DOM.flEditId.value = freelancer.id;
    DOM.flName.value = freelancer.name;
    DOM.flSpecialization.value = freelancer.specialization;
    DOM.flBio.value = freelancer.bio;
    DOM.flPhone.value = freelancer.phone_number;
    DOM.flPhoto.value = freelancer.photo_url;
  } else {
    DOM.freelancerModalTitle.textContent = 'Create Designer Profile';
    DOM.flEditId.value = '';
    DOM.freelancerForm.reset();
  }
  DOM.modalFreelancerOverlay.classList.add('active');
}

DOM.btnCloseFreelancer.addEventListener('click', () => DOM.modalFreelancerOverlay.classList.remove('active'));

DOM.btnSubmitFreelancer.addEventListener('click', () => {
  const name = DOM.flName.value.trim();
  const spec = DOM.flSpecialization.value.trim();
  const bio = DOM.flBio.value.trim();
  const phone = DOM.flPhone.value.trim();
  const photo = DOM.flPhoto.value.trim();

  if (!name || !spec || !bio || !phone || !photo) {
    alert('Please fill out all fields.');
    return;
  }

  const editId = DOM.flEditId.value;
  if (editId) {
    db.updateFreelancer({ id: editId, name, specialization: spec, bio, phone_number: phone, photo_url: photo });
  } else {
    db.addFreelancer({ name, specialization: spec, bio, phone_number: phone, photo_url: photo });
  }

  DOM.modalFreelancerOverlay.classList.remove('active');
  renderAdminConsole();
  renderFreelancerDirectory();
});

// Watch database updates and sync UI
window.addEventListener('db-change', () => {
  if (state.currentScreen === 'admin') {
    renderAdminConsole();
  } else if (state.currentScreen === 'history') {
    renderOrderHistory();
  } else if (state.currentScreen === 'freelancers') {
    renderFreelancerDirectory();
  } else if (state.currentScreen === 'installers') {
    renderInstallerDirectory();
  } else if (state.currentScreen === 'tracking' && state.activeTrackingOrderId) {
    renderTrackingScreen(state.activeTrackingOrderId);
  }
});

// Initialize User - Bypassing login screen by default
let initialUser = db.getCurrentUser();
if (!initialUser) {
  db.setCurrentUser('+1 (555) 012-3456');
  initialUser = '+1 (555) 012-3456';
}
state.currentUser = initialUser;
DOM.userPhoneBadge.textContent = initialUser;
DOM.header.style.display = 'block';
DOM.bottomTabs.forEach(tab => tab.closest('.bottom-nav').style.display = '');
showScreen('home');
