// Database & LocalStorage Synchronization layer

const DEFAULT_FREELANCERS = [
  {
    id: "FL-1",
    name: "Sarah Jenkins",
    photo_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&q=80",
    specialization: "Logo Design, Brand Identity",
    bio: "Award-winning graphic designer with 6+ years of experience helping brands stand out. Specializes in typography, corporate identity, and custom illustrations.",
    phone_number: "+1 555-0143"
  },
  {
    id: "FL-2",
    name: "David Chen",
    photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&q=80",
    specialization: "Poster Layouts, Print Production",
    bio: "Obsessed with print layouts, grid systems, and typography. Works closely with local printing presses to deliver pixel-perfect brochures, posters, and books.",
    phone_number: "+1 555-0182"
  },
  {
    id: "FL-3",
    name: "Elena Rostova",
    photo_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&q=80",
    specialization: "Vector Illustration, Package Design",
    bio: "Digital illustrator and packaging designer. Converts complex visual ideas into clean, printable vector files. Loves bright colors and bold textures.",
    phone_number: "+1 555-0199"
  },
  {
    id: "FL-4",
    name: "Marcus Miller",
    photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&q=80",
    specialization: "Editorial Design, Magazine Layouts",
    bio: "Freelance art director focusing on editorial publication design, catalogs, and high-end print portfolios. Passionate about minimalism and white space.",
    phone_number: "+1 555-0121"
  }
];

const DEFAULT_INSTALLERS = [
  {
    id: "INST-1",
    name: "ProWrap Installers",
    photo_url: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=400&h=400&fit=crop&q=80",
    service_type: "Wall & Vehicle Wraps",
    area_covered: "Manhattan & Brooklyn",
    description: "Specialists in vehicle vinyl wraps, office wall wraps, and retail storefront window graphics installation.",
    phone_number: "+1 555-0210"
  },
  {
    id: "INST-2",
    name: "Apex Signs & Banners",
    photo_url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&h=400&fit=crop&q=80",
    service_type: "Hoardings & High Banners",
    area_covered: "Greater New York Area",
    description: "Licensed installers for storefront signages, high-altitude banners, lightboxes, and construction site safety hoardings.",
    phone_number: "+1 555-0220"
  },
  {
    id: "INST-3",
    name: "Eco-Graphics Erectors",
    photo_url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&h=400&fit=crop&q=80",
    service_type: "Trade Shows & Retail Displays",
    area_covered: "Queens, Bronx & Long Island",
    description: "Fast, reliable assembly for trade show display stands, retail point-of-sale setups, banners, and gallery framing hanging.",
    phone_number: "+1 555-0230"
  }
];

const DEFAULT_ADDRESSES = [
  "456 Editorial Way, Suite 10, Design District, NY 10013",
  "789 Typography Ave, Brooklyn, NY 11211"
];

// Helper to check and initialize store
function initStore() {
  if (!localStorage.getItem("print_app_freelancers")) {
    localStorage.setItem("print_app_freelancers", JSON.stringify(DEFAULT_FREELANCERS));
  }
  if (!localStorage.getItem("print_app_installers")) {
    localStorage.setItem("print_app_installers", JSON.stringify(DEFAULT_INSTALLERS));
  }
  if (!localStorage.getItem("print_app_orders")) {
    localStorage.setItem("print_app_orders", JSON.stringify([]));
  }
    if (!localStorage.getItem("print_app_addresses")) {
    localStorage.setItem("print_app_addresses", JSON.stringify(DEFAULT_ADDRESSES));
  }
  if (!localStorage.getItem("print_app_vendors")) {
    localStorage.setItem("print_app_vendors", JSON.stringify([]));
  }
  if (!localStorage.getItem("print_app_riders")) {
    localStorage.setItem("print_app_riders", JSON.stringify([]));
  }
  if (!localStorage.getItem("print_app_admins")) {
    localStorage.setItem("print_app_admins", JSON.stringify([{ id: 'admin1', username: 'admin', password: 'password123' }]));
  }
  if (!localStorage.getItem("print_app_settings")) {
    localStorage.setItem("print_app_settings", JSON.stringify({
      default_commission_rate: 15,
      delivery_base_fee: 3.99,
      delivery_per_mile: 0.50,
      base_pricing: {
        'A4 Standard': 0.15,
        'A3 Poster': 0.85,
        'Custom Size': 0.05 // per sq inch
      }
    }));
  }
  if (!localStorage.getItem("print_app_disputes")) {
    localStorage.setItem("print_app_disputes", JSON.stringify([]));
  }
}

// Initialise right away
initStore();

const db = {
  // Freelancer Operations
  getFreelancers() {
    return JSON.parse(localStorage.getItem("print_app_freelancers") || "[]");
  },
  saveFreelancers(freelancers) {
    localStorage.setItem("print_app_freelancers", JSON.stringify(freelancers));
    window.dispatchEvent(new Event("db-change"));
  },
  addFreelancer(freelancer) {
    const freelancers = this.getFreelancers();
    const newFreelancer = {
      ...freelancer,
      id: "FL-" + Date.now()
    };
    freelancers.push(newFreelancer);
    this.saveFreelancers(freelancers);
    return newFreelancer;
  },
  updateFreelancer(updated) {
    let freelancers = this.getFreelancers();
    freelancers = freelancers.map(fl => fl.id === updated.id ? updated : fl);
    this.saveFreelancers(freelancers);
  },
  deleteFreelancer(id) {
    let freelancers = this.getFreelancers();
    freelancers = freelancers.filter(fl => fl.id !== id);
    this.saveFreelancers(freelancers);
  },

  // Installer Operations
  getInstallers() {
    return JSON.parse(localStorage.getItem("print_app_installers") || "[]");
  },
  saveInstallers(installers) {
    localStorage.setItem("print_app_installers", JSON.stringify(installers));
    window.dispatchEvent(new Event("db-change"));
  },
  addInstaller(installer) {
    const installers = this.getInstallers();
    const newInstaller = {
      ...installer,
      id: "INST-" + Date.now()
    };
    installers.push(newInstaller);
    this.saveInstallers(installers);
    return newInstaller;
  },
  updateInstaller(updated) {
    let installers = this.getInstallers();
    installers = installers.map(inst => inst.id === updated.id ? updated : inst);
    this.saveInstallers(installers);
  },
  deleteInstaller(id) {
    let installers = this.getInstallers();
    installers = installers.filter(inst => inst.id !== id);
    this.saveInstallers(installers);
  },

  // Order Operations
  getOrders() {
    return JSON.parse(localStorage.getItem("print_app_orders") || "[]");
  },
  saveOrders(orders) {
    localStorage.setItem("print_app_orders", JSON.stringify(orders));
    window.dispatchEvent(new Event("db-change"));
  },
  addOrder(order) {
    const orders = this.getOrders();
    const newOrder = {
      ...order,
      id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
      delivery_pin: Math.floor(1000 + Math.random() * 9000).toString(),
      delivery_rider_id: null,
      rider_status: null,
      timestamps: {
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    };
    orders.push(newOrder);
    this.saveOrders(orders);
    return newOrder;
  },
  updateOrder(updated) {
    let orders = this.getOrders();
    orders = orders.map(ord => {
      if (ord.id === updated.id) {
        const cancellableStates = ["Placed", "Payment Confirmed", "Vendor Accepted"];
        const cancellation_eligible = cancellableStates.includes(updated.order_status);
        
        return {
          ...updated,
          cancellation_eligible,
          timestamps: {
            ...updated.timestamps,
            updated_at: new Date().toISOString()
          }
        };
      }
      return ord;
    });
    this.saveOrders(orders);
  },

  // Address Operations
  getAddresses() {
    return JSON.parse(localStorage.getItem("print_app_addresses") || "[]");
  },
  addAddress(address) {
    const addresses = this.getAddresses();
    if (address && !addresses.includes(address)) {
      addresses.push(address);
      localStorage.setItem("print_app_addresses", JSON.stringify(addresses));
      window.dispatchEvent(new Event("db-change"));
    }
  },
  deleteAddress(address) {
    let addresses = this.getAddresses();
    addresses = addresses.filter(addr => addr !== address);
    localStorage.setItem("print_app_addresses", JSON.stringify(addresses));
    window.dispatchEvent(new Event("db-change"));
  },

  // User Session Operations
  getCurrentUser() {
    return localStorage.getItem("print_app_user");
  },
  setCurrentUser(phone) {
    localStorage.setItem("print_app_user", phone);
    window.dispatchEvent(new Event("auth-change"));
  },
  logout() {
    localStorage.removeItem("print_app_user");
    window.dispatchEvent(new Event("auth-change"));
  },

  // Vendor Operations
  getVendors() {
    return JSON.parse(localStorage.getItem("print_app_vendors") || "[]");
  },
  saveVendors(vendors) {
    localStorage.setItem("print_app_vendors", JSON.stringify(vendors));
    window.dispatchEvent(new Event("db-change"));
  },
  addVendor(vendor) {
    const vendors = this.getVendors();
    const newVendor = {
      ...vendor,
      id: "VND-" + Math.floor(1000 + Math.random() * 9000),
      accepting_orders: true,
      coverage_radius: 5.0,
      status: 'Pending', // Pending, Approved, Suspended
      commission_rate: null, // null means use global default
      kyc_doc_url: vendor.kyc_doc_url || null
    };
    vendors.push(newVendor);
    this.saveVendors(vendors);
    return newVendor;
  },
  updateVendor(updated) {
    let vendors = this.getVendors();
    vendors = vendors.map(v => v.id === updated.id ? updated : v);
    this.saveVendors(vendors);
  },
  getCurrentVendor() {
    const sessionVal = localStorage.getItem("print_app_vendor_session");
    if (!sessionVal) return null;
    const vendors = this.getVendors();
    return vendors.find(v => v.id === sessionVal || v.phone === sessionVal) || null;
  },
  setCurrentVendor(vendorIdOrPhone) {
    localStorage.setItem("print_app_vendor_session", vendorIdOrPhone);
    window.dispatchEvent(new Event("vendor-auth-change"));
  },
  logoutVendor() {
    localStorage.removeItem("print_app_vendor_session");
    window.dispatchEvent(new Event("vendor-auth-change"));
  },

  // Rider Operations
  getRiders() {
    return JSON.parse(localStorage.getItem("print_app_riders") || "[]");
  },
  saveRiders(riders) {
    localStorage.setItem("print_app_riders", JSON.stringify(riders));
    window.dispatchEvent(new Event("db-change"));
  },
  addRider(rider) {
    const riders = this.getRiders();
    const newRider = {
      ...rider,
      id: "RDR-" + Math.floor(1000 + Math.random() * 9000),
      online: true,
      coverage_radius: 5.0,
      status: 'Pending', // Pending, Approved, Suspended
      kyc_doc_url: rider.kyc_doc_url || null
    };
    riders.push(newRider);
    this.saveRiders(riders);
    return newRider;
  },
  updateRider(updated) {
    let riders = this.getRiders();
    riders = riders.map(r => r.id === updated.id ? updated : r);
    this.saveRiders(riders);
  },
  getCurrentRider() {
    const sessionVal = localStorage.getItem("print_app_rider_session");
    if (!sessionVal) return null;
    const riders = this.getRiders();
    return riders.find(r => r.id === sessionVal || r.phone === sessionVal) || null;
  },
  setCurrentRider(riderIdOrPhone) {
    localStorage.setItem("print_app_rider_session", riderIdOrPhone);
    window.dispatchEvent(new Event("rider-auth-change"));
  },
  logoutRider() {
    localStorage.removeItem("print_app_rider_session");
    window.dispatchEvent(new Event("rider-auth-change"));
  },

  // Admin Operations
  getAdmins() {
    return JSON.parse(localStorage.getItem("print_app_admins") || "[]");
  },
  getCurrentAdmin() {
    return localStorage.getItem("print_app_admin_session");
  },
  loginAdmin(username, password) {
    const admins = this.getAdmins();
    const admin = admins.find(a => a.username === username && a.password === password);
    if (admin) {
      localStorage.setItem("print_app_admin_session", admin.id);
      window.dispatchEvent(new Event("admin-auth-change"));
      return true;
    }
    return false;
  },
  logoutAdmin() {
    localStorage.removeItem("print_app_admin_session");
    window.dispatchEvent(new Event("admin-auth-change"));
  },

  // Settings Operations
  getSettings() {
    return JSON.parse(localStorage.getItem("print_app_settings") || "{}");
  },
  updateSettings(settings) {
    localStorage.setItem("print_app_settings", JSON.stringify(settings));
    window.dispatchEvent(new Event("db-change"));
  },

  // Dispute Operations
  getDisputes() {
    return JSON.parse(localStorage.getItem("print_app_disputes") || "[]");
  },
  saveDisputes(disputes) {
    localStorage.setItem("print_app_disputes", JSON.stringify(disputes));
    window.dispatchEvent(new Event("db-change"));
  },
  addDispute(dispute) {
    const disputes = this.getDisputes();
    const newDispute = {
      ...dispute,
      id: "DSP-" + Math.floor(1000 + Math.random() * 9000),
      status: 'Open', // Open, Resolved, Rejected
      created_at: new Date().toISOString()
    };
    disputes.push(newDispute);
    this.saveDisputes(disputes);
    return newDispute;
  },
  updateDispute(updated) {
    let disputes = this.getDisputes();
    disputes = disputes.map(d => d.id === updated.id ? updated : d);
    this.saveDisputes(disputes);
  }
};
