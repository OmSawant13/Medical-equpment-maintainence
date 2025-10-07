// MedCare Scheduler - Main Application Script
// DSA: Class-based Object-Oriented Programming with Encapsulation
class MedCareScheduler {
    constructor() {
        // DSA: Object Properties (Hash Map/Key-Value Pairs)
        this.currentUser = null;
        // DSA: Arrays for storing collections of data
        this.equipment = [];
        this.maintenance = [];
        this.technicians = [];
        // DSA: State tracking variable
        this.currentEditingId = null;
        // DSA: Authentication Gate (Login Screen Control)
        this.isAuthenticated = false;

        this.init();
    }

    // DSA: Asynchronous Programming Pattern
    async init() {
        this.setupEventListeners();
        this.setupAuthStateListener();
        this.checkAuthentication();
    }

    // DSA: Event-driven Programming with Observer Pattern
    setupEventListeners() {
        // Navigation
        // DSA: Array iteration with forEach (Linear Search)
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                // Allow external links (like about.html) to work normally
                if (href && !href.startsWith('#')) {
                    return; // Let the browser handle external links
                }
                e.preventDefault();
                this.showSection(href.substring(1));
            });
        });

        // Authentication
        document.getElementById('signOutBtn').addEventListener('click', () => this.signOut());

        // DSA: Login Screen Authentication (Authentication Gate)
        const loginSignInBtn = document.getElementById('loginSignInBtn');
        const loginSignUpBtn = document.getElementById('loginSignUpBtn');
        const loginAdminBtn = document.getElementById('loginAdminBtn');

        console.log('🔍 Login screen buttons found:', {
            loginSignInBtn: !!loginSignInBtn,
            loginSignUpBtn: !!loginSignUpBtn,
            loginAdminBtn: !!loginAdminBtn
        });

        if (loginSignInBtn) {
            loginSignInBtn.addEventListener('click', () => {
                console.log('🖱️ Login Sign In clicked');
                alert('Sign In button clicked!'); // Test alert
                this.showSignInModal();
            });
        }

        if (loginSignUpBtn) {
            loginSignUpBtn.addEventListener('click', () => {
                console.log('🖱️ Login Sign Up clicked');
                alert('Sign Up button clicked!'); // Test alert
                this.showSignUpModal();
            });
        }

        if (loginAdminBtn) {
            loginAdminBtn.addEventListener('click', () => {
                console.log('🖱️ Login Admin clicked');
                alert('Admin button clicked!'); // Test alert
                this.showAdminModal();
            });
        }

        // DSA: Admin Authentication (Special Access Control)
        document.getElementById('adminForm').addEventListener('submit', (e) => this.handleAdminLogin(e));
        document.getElementById('cancelAdmin').addEventListener('click', () => this.hideAdminModal());

        // Sign In Modal
        document.getElementById('signInForm').addEventListener('submit', (e) => this.handleSignIn(e));
        document.getElementById('cancelSignIn').addEventListener('click', () => this.hideSignInModal());
        document.getElementById('showSignUp').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideSignInModal();
            this.showSignUpModal();
        });

        // Sign Up Modal
        document.getElementById('signUpForm').addEventListener('submit', (e) => this.handleSignUp(e));
        document.getElementById('cancelSignUp').addEventListener('click', () => this.hideSignUpModal());
        document.getElementById('showSignIn').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideSignUpModal();
            this.showSignInModal();
        });

        // Equipment Management
        document.getElementById('addEquipmentBtn').addEventListener('click', () => this.showEquipmentModal());
        document.getElementById('equipmentForm').addEventListener('submit', (e) => this.handleEquipmentSubmit(e));
        document.getElementById('cancelEquipment').addEventListener('click', () => this.hideEquipmentModal());

        // Maintenance Management
        document.getElementById('addMaintenanceBtn').addEventListener('click', () => this.showMaintenanceModal());
        document.getElementById('maintenanceForm').addEventListener('submit', (e) => this.handleMaintenanceSubmit(e));
        document.getElementById('cancelMaintenance').addEventListener('click', () => this.hideMaintenanceModal());

        // Technician Management
        document.getElementById('addTechnicianBtn').addEventListener('click', () => this.showTechnicianModal());
        document.getElementById('technicianForm').addEventListener('submit', (e) => this.handleTechnicianSubmit(e));
        document.getElementById('cancelTechnician').addEventListener('click', () => this.hideTechnicianModal());

        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                }
            });
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Filter controls
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filterMaintenance(e.target.value);
        });
    }

    // DSA: Authentication State Management (User Session Handling)
    setupAuthStateListener() {
        if (window.firebase) {
            window.firebase.onAuthStateChanged(window.firebase.auth, (user) => {
                this.currentUser = user;
                this.updateAuthUI();
                if (user) {
                    this.authenticateUser();
                } else {
                    // DSA: Admin Mode Check (Special Authentication)
                    this.checkAdminMode();
                }
            });
        }
    }

    // DSA: Authentication Check (Login Gate)
    checkAuthentication() {
        console.log('🔍 Checking authentication...', {
            currentUser: this.currentUser,
            isAuthenticated: this.isAuthenticated
        });

        // DSA: Check for existing authentication (Session Management)
        const adminKey = localStorage.getItem('medcare_admin_key');
        const adminPassword = localStorage.getItem('medcare_admin_password');

        if (adminKey === 'admin_access_2024' && adminPassword === 'medcare_admin_secure') {
            console.log('🔑 Admin credentials found, enabling admin mode');
            this.enableAdminMode();
            this.authenticateUser();
        } else if (this.currentUser) {
            console.log('👤 User found, authenticating');
            this.authenticateUser();
        } else {
            console.log('🚫 No authentication found, showing login screen');
            this.showLoginScreen();
        }
    }

    // DSA: User Authentication (Access Grant)
    authenticateUser() {
        console.log('🔐 Authenticating user...', this.currentUser);
        this.isAuthenticated = true;
        this.hideLoginScreen();
        this.loadData();
        console.log('✅ User authenticated, login screen hidden');
    }

    // DSA: Login Screen Display (Authentication Gate)
    showLoginScreen() {
        console.log('🚪 Showing login screen...');
        const loginScreen = document.getElementById('loginScreen');
        const mainContent = document.querySelector('.main-content');
        const navbar = document.querySelector('.navbar');

        if (loginScreen) {
            loginScreen.style.display = 'flex';
            console.log('✅ Login screen shown');
        } else {
            console.error('❌ Login screen element not found');
        }

        if (mainContent) {
            mainContent.style.display = 'none';
            console.log('✅ Main content hidden');
        }

        if (navbar) {
            navbar.style.display = 'none';
            console.log('✅ Navbar hidden');
        }
    }

    // DSA: Login Screen Hide (Access Granted)
    hideLoginScreen() {
        console.log('🚪 Hiding login screen, showing main app...');
        document.getElementById('loginScreen').style.display = 'none';
        document.querySelector('.main-content').style.display = 'block';
        document.querySelector('.navbar').style.display = 'block';
        console.log('✅ Main app visible, navbar should show logout button');
    }

    // DSA: Admin Mode Authentication (Special Access Control)
    checkAdminMode() {
        const adminKey = localStorage.getItem('medcare_admin_key');
        const adminPassword = localStorage.getItem('medcare_admin_password');

        if (adminKey === 'admin_access_2024' && adminPassword === 'medcare_admin_secure') {
            this.enableAdminMode();
        }
    }

    // DSA: Admin Mode Activation (Elevated Privileges)
    enableAdminMode() {
        this.isAdminMode = true;
        this.currentUser = {
            uid: 'admin_user',
            email: 'admin@medcare.com',
            displayName: 'System Administrator',
            isAdmin: true
        };
        // DSA: Add Admin Mode Class (Layout Adjustment)
        document.body.classList.add('admin-mode');
        this.updateAuthUI();
        this.authenticateUser();
        this.showAdminNotification();
    }

    // DSA: Admin Notification Display (System Alert)
    showAdminNotification() {
        const notification = document.createElement('div');
        notification.className = 'admin-notification';
        notification.innerHTML = `
            <div class="admin-banner">
                <i class="fas fa-shield-alt"></i>
                <span>ADMIN MODE ACTIVE - Full System Access</span>
                <button onclick="app.disableAdminMode()" class="admin-logout-btn">
                    <i class="fas fa-sign-out-alt"></i> Exit Admin
                </button>
            </div>
        `;
        document.body.insertBefore(notification, document.body.firstChild);
    }

    // DSA: Admin Mode Deactivation (Security Control)
    disableAdminMode() {
        this.isAdminMode = false;
        this.currentUser = null;
        this.isAuthenticated = false;
        // DSA: Remove Admin Mode Class (Layout Reset)
        document.body.classList.remove('admin-mode');
        localStorage.removeItem('medcare_admin_key');
        localStorage.removeItem('medcare_admin_password');
        this.updateAuthUI();
        this.hideAdminNotification();
        this.showLoginScreen();
    }

    // DSA: Hide Admin Notification (UI Cleanup)
    hideAdminNotification() {
        const notification = document.querySelector('.admin-notification');
        if (notification) {
            notification.remove();
        }
    }

    showSignInModal() {
        console.log('🔧 Opening Sign In Modal...');
        const modal = document.getElementById('signInModal');
        if (modal) {
            modal.style.display = 'block';
            console.log('✅ Sign In Modal opened');
        } else {
            console.error('❌ Sign In Modal not found');
        }
    }

    hideSignInModal() {
        document.getElementById('signInModal').style.display = 'none';
        document.getElementById('signInForm').reset();
    }

    showSignUpModal() {
        console.log('🔧 Opening Sign Up Modal...');
        const modal = document.getElementById('signUpModal');
        if (modal) {
            modal.style.display = 'block';
            console.log('✅ Sign Up Modal opened');
        } else {
            console.error('❌ Sign Up Modal not found');
        }
    }

    hideSignUpModal() {
        document.getElementById('signUpModal').style.display = 'none';
        document.getElementById('signUpForm').reset();
    }

    // DSA: Admin Modal Functions (Special Authentication)
    showAdminModal() {
        console.log('🔧 Opening Admin Modal...');
        const modal = document.getElementById('adminModal');
        if (modal) {
            modal.style.display = 'block';
            console.log('✅ Admin Modal opened');
        } else {
            console.error('❌ Admin Modal not found');
        }
    }

    hideAdminModal() {
        document.getElementById('adminModal').style.display = 'none';
        document.getElementById('adminForm').reset();
    }

    // DSA: Admin Login Handler (Security Authentication)
    handleAdminLogin(e) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const adminKey = formData.get('adminKey');
        const adminPassword = formData.get('adminPassword');

        // DSA: Admin Credential Validation (Security Check)
        if (adminKey === 'admin_access_2024' && adminPassword === 'medcare_admin_secure') {
            // DSA: Store Admin Session (Local Storage Security)
            localStorage.setItem('medcare_admin_key', adminKey);
            localStorage.setItem('medcare_admin_password', adminPassword);

            this.hideAdminModal();
            this.enableAdminMode();
            alert('Admin access granted! Full system control activated.');
        } else {
            alert('Invalid admin credentials. Access denied.');
        }
    }

    async handleSignIn(e) {
        e.preventDefault();

        try {
            this.showLoading();

            const formData = new FormData(e.target);
            const email = formData.get('email');
            const password = formData.get('password');

            console.log('🔐 Attempting email/password sign-in...');

            // Check if Firebase is available
            if (!window.firebase) {
                throw new Error('Firebase not loaded. Please refresh the page.');
            }

            const result = await window.firebase.signInWithEmailAndPassword(window.firebase.auth, email, password);
            console.log('✅ Sign-in successful:', result.user);

            this.hideSignInModal();
            this.hideLoading();
            this.authenticateUser();
            alert('Sign in successful! Welcome to MedCare Scheduler.');

        } catch (error) {
            this.hideLoading();
            console.error('❌ Sign in error:', error);

            let errorMessage = 'Sign in failed. ';
            if (error.code === 'auth/user-not-found') {
                errorMessage += 'No account found with this email address.';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage += 'Incorrect password.';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage += 'Invalid email address.';
            } else if (error.code === 'auth/user-disabled') {
                errorMessage += 'This account has been disabled.';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage += 'Too many failed attempts. Please try again later.';
            } else {
                errorMessage += error.message || 'Please try again.';
            }

            alert(errorMessage);
        }
    }

    async handleSignUp(e) {
        e.preventDefault();

        try {
            this.showLoading();

            const formData = new FormData(e.target);
            const name = formData.get('name');
            const email = formData.get('email');
            const password = formData.get('password');
            const confirmPassword = formData.get('confirmPassword');

            // Validate passwords match
            if (password !== confirmPassword) {
                throw new Error('Passwords do not match.');
            }

            console.log('🔐 Attempting account creation...');

            // Check if Firebase is available
            if (!window.firebase) {
                throw new Error('Firebase not loaded. Please refresh the page.');
            }

            const result = await window.firebase.createUserWithEmailAndPassword(window.firebase.auth, email, password);
            console.log('✅ Account created successfully:', result.user);

            // Update user profile with name
            await window.firebase.updateProfile(result.user, {
                displayName: name
            });

            this.hideSignUpModal();
            this.hideLoading();
            this.authenticateUser();
            alert('Account created successfully! Welcome to MedCare Scheduler.');

        } catch (error) {
            this.hideLoading();
            console.error('❌ Sign up error:', error);

            let errorMessage = 'Account creation failed. ';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage += 'An account with this email already exists.';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage += 'Invalid email address.';
            } else if (error.code === 'auth/weak-password') {
                errorMessage += 'Password should be at least 6 characters.';
            } else {
                errorMessage += error.message || 'Please try again.';
            }

            alert(errorMessage);
        }
    }

    // DSA: Sign Out Handler (User Session Management)
    async signOut() {
        try {
            // DSA: Admin Mode Check (Special Logout)
            if (this.isAdminMode) {
                this.disableAdminMode();
                return;
            }

            // DSA: Regular User Logout (Firebase Auth)
            if (window.firebase && window.firebase.auth) {
                await window.firebase.signOut(window.firebase.auth);
            }

            // DSA: Clear User State (Session Cleanup)
            this.currentUser = null;
            this.isAdminMode = false;
            this.isAuthenticated = false;
            this.updateAuthUI();
            this.showLoginScreen();

            alert('Signed out successfully!');
        } catch (error) {
            console.error('Sign out error:', error);
            // DSA: Fallback Logout (Force State Reset)
            this.currentUser = null;
            this.isAdminMode = false;
            this.isAuthenticated = false;
            this.updateAuthUI();
            this.showLoginScreen();
            alert('Signed out successfully!');
        }
    }

    // DSA: Authentication UI Update (User State Management)
    updateAuthUI() {
        console.log('🔄 Updating auth UI...', { currentUser: this.currentUser, isAuthenticated: this.isAuthenticated });
        const userProfile = document.getElementById('userProfile');
        const userName = document.getElementById('userName');
        const userPhoto = document.getElementById('userPhoto');

        if (this.currentUser) {
            console.log('👤 User logged in, showing profile and logout button');
            userProfile.style.display = 'flex';
            userName.textContent = this.currentUser.displayName;
            userPhoto.src = this.currentUser.photoURL || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiM2NjdlZWEiLz4KPHBhdGggZD0iTTE2IDE2QzE4LjIwOTEgMTYgMjAgMTQuMjA5MSAyMCAxMkMyMCA5Ljc5MDg2IDE4LjIwOTEgOCAxNiA4QzEzLjc5MDkgOCAxMiA5Ljc5MDg2IDEyIDEyQzEyIDE0LjIwOTEgMTMuNzkwOSAxNiAxNiAxNloiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik0xNiAxOEMxMi42ODYzIDE4IDEwIDIwLjY4NjMgMTAgMjRIMjJDMjIgMjAuNjg2MyAxOS4zMTM3IDE4IDE2IDE4WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+';

            // DSA: Admin Mode Indicator (Special UI State)
            if (this.currentUser.isAdmin) {
                userName.innerHTML = `<i class="fas fa-shield-alt"></i> ${this.currentUser.displayName}`;
                userName.style.color = '#dc2626';
                userName.style.fontWeight = '600';
            } else {
                userName.style.color = '';
                userName.style.fontWeight = '';
            }
        } else {
            userProfile.style.display = 'none';

            // DSA: Hide Admin Dashboard (UI Cleanup)
            const adminDashboard = document.getElementById('adminDashboard');
            if (adminDashboard) {
                adminDashboard.style.display = 'none';
            }
        }
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionId).classList.add('active');

        // Add active class to corresponding nav link
        document.querySelector(`[href="#${sectionId}"]`).classList.add('active');

        // Load section-specific data
        if (sectionId === 'dashboard') {
            this.updateDashboard();
        } else if (sectionId === 'equipment') {
            this.renderEquipmentList();
        } else if (sectionId === 'maintenance') {
            this.renderMaintenanceList();
        } else if (sectionId === 'technicians') {
            this.renderTechnicianList();
        }
    }

    // DSA: Asynchronous Data Loading with Promise.all (Parallel Processing)
    async loadData() {
        // DSA: Authentication Check (Access Control)
        if (!this.isAuthenticated) return;

        try {
            this.showLoading();
            // DSA: Promise.all for concurrent execution (Parallel Algorithm)
            await Promise.all([
                this.loadEquipment(),
                this.loadMaintenance(),
                this.loadTechnicians()
            ]);
            this.updateDashboard();
            this.hideLoading();
        } catch (error) {
            this.hideLoading();
            console.error('Error loading data:', error);
        }
    }

    // DSA: Database Query with Array Mapping (Functional Programming)
    async loadEquipment() {
        try {
            const equipmentRef = window.firebase.collection(window.firebase.db, 'equipment');
            const snapshot = await window.firebase.getDocs(equipmentRef);
            // DSA: Array mapping transformation (Map Function)
            this.equipment = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading equipment:', error);
            this.equipment = [];
        }
    }

    async loadMaintenance() {
        try {
            const maintenanceRef = window.firebase.collection(window.firebase.db, 'maintenance');
            const snapshot = await window.firebase.getDocs(maintenanceRef);
            this.maintenance = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading maintenance:', error);
            this.maintenance = [];
        }
    }

    async loadTechnicians() {
        try {
            const techniciansRef = window.firebase.collection(window.firebase.db, 'technicians');
            const snapshot = await window.firebase.getDocs(techniciansRef);
            this.technicians = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading technicians:', error);
            this.technicians = [];
        }
    }

    // DSA: Dashboard Update with Health Analytics (Data Aggregation Algorithm)
    updateDashboard() {
        // Update stats
        document.getElementById('totalEquipment').textContent = this.equipment.length;

        const urgentCount = this.maintenance.filter(m => m.priority === 'urgent').length;
        document.getElementById('urgentMaintenance').textContent = urgentCount;

        const scheduledCount = this.maintenance.filter(m => m.priority === 'scheduled').length;
        document.getElementById('scheduledMaintenance').textContent = scheduledCount;

        const completedCount = this.maintenance.filter(m => m.status === 'completed').length;
        document.getElementById('completedMaintenance').textContent = completedCount;

        // DSA: Health Monitoring Analytics (Advanced Data Processing)
        this.updateHealthMonitoring();

        // DSA: Admin Dashboard Update (System Administration)
        if (this.isAdminMode) {
            this.updateAdminDashboard();
        }

        // Update equipment grid
        this.renderEquipmentGrid();
    }

    // DSA: Admin Dashboard Update (System Administration)
    updateAdminDashboard() {
        const adminDashboard = document.getElementById('adminDashboard');
        if (adminDashboard) {
            adminDashboard.style.display = 'block';
        }

        // DSA: Admin Stats Calculation (System Metrics)
        document.getElementById('totalUsers').textContent = this.equipment.length + this.technicians.length;
        document.getElementById('activeUsers').textContent = this.equipment.filter(e => e.createdBy).length;
        document.getElementById('systemHealth').textContent = '100%';
        document.getElementById('dataUsage').textContent = `${Math.round((this.equipment.length + this.maintenance.length + this.technicians.length) * 0.5)} MB`;

        // DSA: Admin Data Display (System Data Overview)
        this.renderAdminEquipmentList();
        this.renderAdminMaintenanceList();
    }

    // DSA: Admin Equipment List (System Data Display)
    renderAdminEquipmentList() {
        const adminEquipmentList = document.getElementById('adminEquipmentList');
        if (!adminEquipmentList) return;

        adminEquipmentList.innerHTML = '';

        if (this.equipment.length === 0) {
            adminEquipmentList.innerHTML = '<p>No equipment data available.</p>';
            return;
        }

        this.equipment.forEach(equipment => {
            const item = document.createElement('div');
            item.className = 'admin-list-item';

            const isSigned = equipment.createdBy && equipment.createdBy !== 'admin_user';
            const badgeClass = isSigned ? 'signed' : 'unsigned';
            const badgeText = isSigned ? 'Signed User' : 'Unsigned/Admin';

            item.innerHTML = `
                <h5>${equipment.name} (${equipment.model})</h5>
                <p><strong>Department:</strong> ${equipment.department}</p>
                <p><strong>Serial:</strong> ${equipment.serialNumber}</p>
                <p><strong>Condition:</strong> ${equipment.condition}</p>
                <p><strong>Criticality:</strong> ${equipment.criticality}/10</p>
                <span class="admin-badge ${badgeClass}">${badgeText}</span>
            `;
            adminEquipmentList.appendChild(item);
        });
    }

    // DSA: Admin Maintenance List (System Data Display)
    renderAdminMaintenanceList() {
        const adminMaintenanceList = document.getElementById('adminMaintenanceList');
        if (!adminMaintenanceList) return;

        adminMaintenanceList.innerHTML = '';

        if (this.maintenance.length === 0) {
            adminMaintenanceList.innerHTML = '<p>No maintenance data available.</p>';
            return;
        }

        this.maintenance.forEach(maintenance => {
            const item = document.createElement('div');
            item.className = 'admin-list-item';

            const isSigned = maintenance.createdBy && maintenance.createdBy !== 'admin_user';
            const badgeClass = isSigned ? 'signed' : 'unsigned';
            const badgeText = isSigned ? 'Signed User' : 'Unsigned/Admin';

            const dueDate = new Date(maintenance.dueDate);

            item.innerHTML = `
                <h5>${maintenance.equipmentName} - ${maintenance.type}</h5>
                <p><strong>Priority:</strong> ${maintenance.priority}</p>
                <p><strong>Due Date:</strong> ${dueDate.toLocaleDateString()}</p>
                <p><strong>Technician:</strong> ${maintenance.technicianName || 'Unassigned'}</p>
                <p><strong>Status:</strong> ${maintenance.status}</p>
                <span class="admin-badge ${badgeClass}">${badgeText}</span>
            `;
            adminMaintenanceList.appendChild(item);
        });
    }

    // DSA: Health Monitoring Update (Predictive Analytics Algorithm)
    updateHealthMonitoring() {
        if (this.equipment.length === 0) {
            // Set default values when no equipment
            document.getElementById('overallHealthScore').textContent = '--';
            document.getElementById('predictiveAlerts').textContent = '--';
            document.getElementById('avgLifespan').textContent = '--';
            document.getElementById('healthTrend').textContent = 'No Data';
            document.getElementById('lifecycleStatus').textContent = 'No Equipment';
            document.getElementById('healthProgress').style.width = '0%';
            return;
        }

        // DSA: Calculate Overall Health Score (Weighted Average Algorithm)
        const healthScore = this.calculateOverallHealthScore();
        document.getElementById('overallHealthScore').textContent = healthScore;
        document.getElementById('healthProgress').style.width = `${healthScore}%`;

        // DSA: Predictive Alerts (Machine Learning-like Algorithm)
        const predictiveAlerts = this.calculatePredictiveAlerts();
        document.getElementById('predictiveAlerts').textContent = predictiveAlerts;
        document.getElementById('healthTrend').textContent = predictiveAlerts > 0 ? 'Needs Attention' : 'All Good';

        // DSA: Average Equipment Age (Time-based Analysis)
        const avgAge = this.calculateAverageAge();
        document.getElementById('avgLifespan').textContent = `${avgAge} years`;
        document.getElementById('lifecycleStatus').textContent = avgAge > 5 ? 'Aging' : 'Optimal';
    }

    // DSA: Health Score Calculation (Weighted Scoring Algorithm)
    calculateOverallHealthScore() {
        if (this.equipment.length === 0) return 0;

        let totalScore = 0;
        let weightSum = 0;

        this.equipment.forEach(equipment => {
            // DSA: Equipment Health Scoring (Multi-factor Analysis)
            const conditionScore = this.getConditionScore(equipment.condition);
            const criticalityWeight = equipment.criticality || 1;
            const ageFactor = this.getAgeFactor(equipment.purchaseDate);
            const maintenanceFactor = this.getMaintenanceFactor(equipment.id);

            const equipmentScore = (conditionScore * 0.4 + ageFactor * 0.3 + maintenanceFactor * 0.3);
            totalScore += equipmentScore * criticalityWeight;
            weightSum += criticalityWeight;
        });

        return Math.round(totalScore / weightSum);
    }

    // DSA: Condition Score Mapping (Hash Map Lookup)
    getConditionScore(condition) {
        const conditionScores = {
            'excellent': 100,
            'good': 80,
            'fair': 60,
            'poor': 30,
            'critical': 10
        };
        return conditionScores[condition] || 50;
    }

    // DSA: Age Factor Calculation (Time-based Algorithm)
    getAgeFactor(purchaseDate) {
        if (!purchaseDate) return 50;
        const age = (new Date() - new Date(purchaseDate)) / (1000 * 60 * 60 * 24 * 365);
        if (age < 2) return 100;
        if (age < 5) return 80;
        if (age < 10) return 60;
        return 30;
    }

    // DSA: Maintenance Factor (Historical Data Analysis)
    getMaintenanceFactor(equipmentId) {
        const equipmentMaintenance = this.maintenance.filter(m => m.equipmentId === equipmentId);
        if (equipmentMaintenance.length === 0) return 50;

        const recentMaintenance = equipmentMaintenance.filter(m => {
            const maintenanceDate = new Date(m.completedAt || m.dueDate);
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            return maintenanceDate > sixMonthsAgo;
        });

        return Math.min(100, 50 + (recentMaintenance.length * 10));
    }

    // DSA: Predictive Alerts (Forecasting Algorithm)
    calculatePredictiveAlerts() {
        let alerts = 0;

        this.equipment.forEach(equipment => {
            // DSA: Equipment Risk Assessment (Multi-criteria Decision Making)
            const healthScore = this.getConditionScore(equipment.condition);
            const ageFactor = this.getAgeFactor(equipment.purchaseDate);
            const maintenanceFactor = this.getMaintenanceFactor(equipment.id);

            const riskScore = (100 - healthScore) * 0.4 + (100 - ageFactor) * 0.3 + (100 - maintenanceFactor) * 0.3;

            if (riskScore > 70) alerts++;
        });

        return alerts;
    }

    // DSA: Average Age Calculation (Statistical Analysis)
    calculateAverageAge() {
        if (this.equipment.length === 0) return 0;

        const totalAge = this.equipment.reduce((sum, equipment) => {
            if (!equipment.purchaseDate) return sum;
            const age = (new Date() - new Date(equipment.purchaseDate)) / (1000 * 60 * 60 * 24 * 365);
            return sum + age;
        }, 0);

        return Math.round(totalAge / this.equipment.length * 10) / 10;
    }

    renderEquipmentGrid() {
        const grid = document.getElementById('equipmentGrid');
        grid.innerHTML = '';

        this.equipment.forEach(equipment => {
            const nextMaintenance = this.calculateNextMaintenance(equipment);
            const priority = this.calculatePriority(equipment, nextMaintenance);

            const card = document.createElement('div');
            card.className = `equipment-card ${priority}`;
            card.innerHTML = `
                <div class="equipment-header">
                    <div class="equipment-name">${equipment.name}</div>
                    <div class="equipment-status ${priority}">${priority}</div>
                </div>
                <div class="equipment-details">
                    <div class="equipment-detail">
                        <span>Department:</span>
                        <strong>${equipment.department}</strong>
                    </div>
                    <div class="equipment-detail">
                        <span>Model:</span>
                        <strong>${equipment.model}</strong>
                    </div>
                    <div class="equipment-detail">
                        <span>Condition:</span>
                        <strong>${equipment.conditionStatus}</strong>
                    </div>
                    <div class="equipment-detail">
                        <span>Next Maintenance:</span>
                        <strong>${nextMaintenance.toLocaleDateString()}</strong>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    calculateNextMaintenance(equipment) {
        const lastMaintenance = new Date(equipment.lastMaintenanceDate);
        const interval = equipment.maintenanceInterval;
        const nextMaintenance = new Date(lastMaintenance);
        nextMaintenance.setDate(nextMaintenance.getDate() + interval);
        return nextMaintenance;
    }

    calculatePriority(equipment, nextMaintenance) {
        const today = new Date();
        const daysUntilMaintenance = Math.ceil((nextMaintenance - today) / (1000 * 60 * 60 * 24));

        if (daysUntilMaintenance <= 0) {
            return 'urgent';
        } else if (daysUntilMaintenance <= 7) {
            return 'scheduled';
        } else {
            return 'completed';
        }
    }

    renderEquipmentList() {
        const list = document.getElementById('equipmentList');
        list.innerHTML = '';

        this.equipment.forEach(equipment => {
            const item = document.createElement('div');
            item.className = 'equipment-item';
            item.innerHTML = `
                <div class="equipment-info">
                    <h3>${equipment.name}</h3>
                    <p><strong>Model:</strong> ${equipment.model}</p>
                    <p><strong>Serial:</strong> ${equipment.serialNumber}</p>
                    <p><strong>Department:</strong> ${equipment.department}</p>
                    <p><strong>Condition:</strong> ${equipment.conditionStatus}</p>
                </div>
                <div class="equipment-actions">
                    <button class="btn btn-secondary" onclick="app.editEquipment('${equipment.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="app.deleteEquipment('${equipment.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    // DSA: Array Sorting Algorithm with Custom Comparator
    renderMaintenanceList() {
            const list = document.getElementById('maintenanceList');
            list.innerHTML = '';

            if (this.maintenance.length === 0) {
                list.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <h3>No Maintenance Scheduled</h3>
                    <p>Click "Schedule Maintenance" to add maintenance tasks for your equipment.</p>
                </div>
            `;
                return;
            }

            // DSA: Array Sorting with Custom Comparator (Quick Sort Algorithm)
            const sortedMaintenance = [...this.maintenance].sort((a, b) => {
                const dateA = new Date(a.dueDate);
                const dateB = new Date(b.dueDate);
                // DSA: Hash Map for Priority Mapping (Key-Value Lookup)
                const priorityOrder = { 'critical': 0, 'urgent': 1, 'scheduled': 2 };
                const priorityA = priorityOrder[a.priority] || 3;
                const priorityB = priorityOrder[b.priority] || 3;

                if (priorityA !== priorityB) return priorityA - priorityB;
                return dateA - dateB;
            });

            sortedMaintenance.forEach(maintenance => {
                        const dueDate = new Date(maintenance.dueDate);
                        const today = new Date();
                        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

                        const item = document.createElement('div');
                        item.className = `maintenance-item ${maintenance.priority} ${maintenance.status}`;

                        let statusBadge = '';
                        if (maintenance.status === 'completed') {
                            statusBadge = '<span class="status-badge completed">Completed</span>';
                        } else if (daysUntilDue < 0) {
                            statusBadge = '<span class="status-badge overdue">Overdue</span>';
                        } else if (daysUntilDue <= 1) {
                            statusBadge = '<span class="status-badge urgent">Due Soon</span>';
                        } else {
                            statusBadge = '<span class="status-badge scheduled">Scheduled</span>';
                        }

                        item.innerHTML = `
                <div class="maintenance-header">
                    <div class="maintenance-title">
                        <h3>${maintenance.equipmentName}</h3>
                        <span class="maintenance-type">${maintenance.type || 'Maintenance'}</span>
                    </div>
                    <div class="maintenance-priority ${maintenance.priority}">
                        ${maintenance.priority.toUpperCase()}
                    </div>
                </div>
                <div class="maintenance-details">
                    <div class="maintenance-detail">
                        <label><i class="fas fa-calendar"></i> Due Date</label>
                        <span>${dueDate.toLocaleDateString()} at ${dueDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div class="maintenance-detail">
                        <label><i class="fas fa-user"></i> Technician</label>
                        <span>${maintenance.technicianName || 'Unassigned'}</span>
                    </div>
                    <div class="maintenance-detail">
                        <label><i class="fas fa-clock"></i> Duration</label>
                        <span>${maintenance.estimatedDuration || 2} hours</span>
                    </div>
                    <div class="maintenance-detail">
                        <label><i class="fas fa-info-circle"></i> Status</label>
                        ${statusBadge}
                    </div>
                </div>
                ${maintenance.description ? `
                    <div class="maintenance-description">
                        <label>Description:</label>
                        <p>${maintenance.description}</p>
                    </div>
                ` : ''}
                <div class="maintenance-actions">
                    ${maintenance.status !== 'completed' ? `
                        <button class="btn btn-success" onclick="app.completeMaintenance('${maintenance.id}')">
                            <i class="fas fa-check"></i> Complete
                        </button>
                    ` : ''}
                    <button class="btn btn-secondary" onclick="app.editMaintenance('${maintenance.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="app.deleteMaintenance('${maintenance.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    renderTechnicianList() {
        const list = document.getElementById('technicianList');
        list.innerHTML = '';

        this.technicians.forEach(technician => {
            const item = document.createElement('div');
            item.className = 'technician-item';
            item.innerHTML = `
                <div class="technician-info">
                    <h3>${technician.name}</h3>
                    <p><strong>Email:</strong> ${technician.email}</p>
                    <p><strong>Phone:</strong> ${technician.phone}</p>
                    <p><strong>Specialization:</strong> ${technician.specialization}</p>
                    <p><strong>Experience:</strong> ${technician.experience} years</p>
                </div>
                <div class="technician-actions">
                    <button class="btn btn-secondary" onclick="app.editTechnician('${technician.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger" onclick="app.deleteTechnician('${technician.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    showEquipmentModal(equipment = null) {
        const modal = document.getElementById('equipmentModal');
        const form = document.getElementById('equipmentForm');
        const title = document.getElementById('equipmentModalTitle');
        
        if (equipment) {
            title.textContent = 'Edit Equipment';
            this.currentEditingId = equipment.id;
            form.equipmentName.value = equipment.name;
            form.equipmentModel.value = equipment.model;
            form.equipmentSerial.value = equipment.serialNumber;
            form.equipmentDepartment.value = equipment.department;
            form.equipmentPurchaseDate.value = equipment.purchaseDate;
            form.equipmentLastMaintenance.value = equipment.lastMaintenanceDate;
            form.equipmentMaintenanceInterval.value = equipment.maintenanceInterval;
            form.equipmentCriticality.value = equipment.criticalityScore;
            form.equipmentCondition.value = equipment.conditionStatus;
        } else {
            title.textContent = 'Add Equipment';
            this.currentEditingId = null;
            form.reset();
        }
        
        modal.style.display = 'block';
    }

    hideEquipmentModal() {
        document.getElementById('equipmentModal').style.display = 'none';
        this.currentEditingId = null;
    }

    showMaintenanceModal(maintenance = null) {
        const modal = document.getElementById('maintenanceModal');
        const form = document.getElementById('maintenanceForm');
        const title = document.getElementById('maintenanceModalTitle');
        
        // Populate equipment dropdown
        const equipmentSelect = document.getElementById('maintenanceEquipment');
        equipmentSelect.innerHTML = '<option value="">Select Equipment</option>';
        this.equipment.forEach(equipment => {
            const option = document.createElement('option');
            option.value = equipment.id;
            option.textContent = `${equipment.name} (${equipment.model})`;
            equipmentSelect.appendChild(option);
        });

        // Populate technician dropdown
        const technicianSelect = document.getElementById('maintenanceTechnician');
        technicianSelect.innerHTML = '<option value="">Auto-assign</option>';
        this.technicians.forEach(technician => {
            const option = document.createElement('option');
            option.value = technician.id;
            option.textContent = technician.name;
            technicianSelect.appendChild(option);
        });

        if (maintenance) {
            title.textContent = 'Edit Maintenance';
            this.currentEditingId = maintenance.id;
            form.maintenanceEquipment.value = maintenance.equipmentId;
            form.maintenanceType.value = maintenance.type;
            form.maintenanceDueDate.value = new Date(maintenance.dueDate).toISOString().slice(0, 16);
            form.maintenancePriority.value = maintenance.priority;
            form.maintenanceTechnician.value = maintenance.technicianId || '';
            form.maintenanceDescription.value = maintenance.description || '';
            form.maintenanceEstimatedDuration.value = maintenance.estimatedDuration || '';
        } else {
            title.textContent = 'Schedule Maintenance';
            this.currentEditingId = null;
            form.reset();
            // Set default due date to tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            form.maintenanceDueDate.value = tomorrow.toISOString().slice(0, 16);
        }
        
        modal.style.display = 'block';
    }

    hideMaintenanceModal() {
        document.getElementById('maintenanceModal').style.display = 'none';
        this.currentEditingId = null;
    }

    async handleMaintenanceSubmit(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            alert('Please sign in to schedule maintenance.');
            return;
        }

        try {
            this.showLoading();
            
            const formData = new FormData(e.target);
            const equipmentId = formData.get('equipmentId');
            const equipment = this.equipment.find(e => e.id === equipmentId);
            
            if (!equipment) {
                throw new Error('Selected equipment not found');
            }

            const maintenanceData = {
                equipmentId: equipmentId,
                equipmentName: equipment.name,
                type: formData.get('type'),
                dueDate: formData.get('dueDate'),
                priority: formData.get('priority'),
                technicianId: formData.get('technicianId') || null,
                technicianName: formData.get('technicianId') ? 
                    this.technicians.find(t => t.id === formData.get('technicianId'))?.name : null,
                description: formData.get('description'),
                estimatedDuration: parseFloat(formData.get('estimatedDuration')) || 2.0,
                status: 'scheduled',
                createdAt: new Date().toISOString(),
                createdBy: this.currentUser.uid
            };

            if (this.currentEditingId) {
                // Update existing maintenance
                const maintenanceRef = window.firebase.doc(window.firebase.db, 'maintenance', this.currentEditingId);
                await window.firebase.updateDoc(maintenanceRef, maintenanceData);
            } else {
                // Create new maintenance
                await window.firebase.addDoc(
                    window.firebase.collection(window.firebase.db, 'maintenance'),
                    maintenanceData
                );
            }

            this.hideMaintenanceModal();
            await this.loadData();
            this.hideLoading();
            
            alert('Maintenance scheduled successfully!');
            
        } catch (error) {
            this.hideLoading();
            console.error('Error scheduling maintenance:', error);
            alert('Error scheduling maintenance. Please try again.');
        }
    }

    async handleEquipmentSubmit(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            alert('Please sign in to add equipment.');
            return;
        }

        try {
            this.showLoading();
            
            const formData = new FormData(e.target);
            const equipmentData = {
                name: formData.get('name'),
                model: formData.get('model'),
                serialNumber: formData.get('serialNumber'),
                department: formData.get('department'),
                purchaseDate: formData.get('purchaseDate'),
                lastMaintenanceDate: formData.get('lastMaintenanceDate'),
                maintenanceInterval: parseInt(formData.get('maintenanceInterval')),
                criticalityScore: parseInt(formData.get('criticalityScore')),
                conditionStatus: formData.get('conditionStatus'),
                createdAt: new Date().toISOString(),
                createdBy: this.currentUser.uid
            };

            if (this.currentEditingId) {
                // Update existing equipment
                const equipmentRef = window.firebase.doc(window.firebase.db, 'equipment', this.currentEditingId);
                await window.firebase.updateDoc(equipmentRef, equipmentData);
            } else {
                // Add new equipment
                await window.firebase.addDoc(window.firebase.collection(window.firebase.db, 'equipment'), equipmentData);
            }

            this.hideEquipmentModal();
            await this.loadData();
            this.hideLoading();
            
            // Show success message
            alert('Equipment saved successfully!');
            
        } catch (error) {
            this.hideLoading();
            console.error('Error saving equipment:', error);
            alert('Error saving equipment. Please try again.');
        }
    }

    showTechnicianModal(technician = null) {
        const modal = document.getElementById('technicianModal');
        const form = document.getElementById('technicianForm');
        const title = document.getElementById('technicianModalTitle');
        
        if (technician) {
            title.textContent = 'Edit Technician';
            this.currentEditingId = technician.id;
            form.technicianName.value = technician.name;
            form.technicianEmail.value = technician.email;
            form.technicianPhone.value = technician.phone;
            form.technicianSpecialization.value = technician.specialization;
            form.technicianExperience.value = technician.experience;
        } else {
            title.textContent = 'Add Technician';
            this.currentEditingId = null;
            form.reset();
        }
        
        modal.style.display = 'block';
    }

    hideTechnicianModal() {
        document.getElementById('technicianModal').style.display = 'none';
        this.currentEditingId = null;
    }

    async handleTechnicianSubmit(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            alert('Please sign in to add technicians.');
            return;
        }

        try {
            this.showLoading();
            
            const formData = new FormData(e.target);
            const technicianData = {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                specialization: formData.get('specialization'),
                experience: parseInt(formData.get('experience')),
                createdAt: new Date().toISOString(),
                createdBy: this.currentUser.uid
            };

            if (this.currentEditingId) {
                // Update existing technician
                const technicianRef = window.firebase.doc(window.firebase.db, 'technicians', this.currentEditingId);
                await window.firebase.updateDoc(technicianRef, technicianData);
            } else {
                // Add new technician
                await window.firebase.addDoc(window.firebase.collection(window.firebase.db, 'technicians'), technicianData);
            }

            this.hideTechnicianModal();
            await this.loadData();
            this.hideLoading();
            
            // Show success message
            alert('Technician saved successfully!');
            
        } catch (error) {
            this.hideLoading();
            console.error('Error saving technician:', error);
            alert('Error saving technician. Please try again.');
        }
    }

    async deleteEquipment(id) {
        if (!confirm('Are you sure you want to delete this equipment?')) return;
        
        try {
            this.showLoading();
            await window.firebase.deleteDoc(window.firebase.doc(window.firebase.db, 'equipment', id));
            await this.loadData();
            this.hideLoading();
            alert('Equipment deleted successfully!');
        } catch (error) {
            this.hideLoading();
            console.error('Error deleting equipment:', error);
            alert('Error deleting equipment. Please try again.');
        }
    }

    async deleteTechnician(id) {
        if (!confirm('Are you sure you want to delete this technician?')) return;
        
        try {
            this.showLoading();
            await window.firebase.deleteDoc(window.firebase.doc(window.firebase.db, 'technicians', id));
            await this.loadData();
            this.hideLoading();
            alert('Technician deleted successfully!');
        } catch (error) {
            this.hideLoading();
            console.error('Error deleting technician:', error);
            alert('Error deleting technician. Please try again.');
        }
    }

    async completeMaintenance(id) {
        try {
            this.showLoading();
            const maintenanceRef = window.firebase.doc(window.firebase.db, 'maintenance', id);
            await window.firebase.updateDoc(maintenanceRef, {
                status: 'completed',
                completedAt: new Date().toISOString()
            });
            await this.loadData();
            this.hideLoading();
            alert('Maintenance marked as completed!');
        } catch (error) {
            this.hideLoading();
            console.error('Error completing maintenance:', error);
            alert('Error completing maintenance. Please try again.');
        }
    }

    // DSA: Array Filtering Algorithm with Linear Search
    filterMaintenance(status) {
        const items = document.querySelectorAll('.maintenance-item');
        // DSA: Linear Search through DOM elements
        items.forEach(item => {
            if (status === 'all' || item.classList.contains(status)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    showLoading() {
        document.getElementById('loadingSpinner').style.display = 'block';
    }

    hideLoading() {
        document.getElementById('loadingSpinner').style.display = 'none';
    }

    // Placeholder methods for future implementation
    editEquipment(id) {
        const equipment = this.equipment.find(e => e.id === id);
        if (equipment) {
            this.showEquipmentModal(equipment);
        }
    }

    editMaintenance(id) {
        const maintenance = this.maintenance.find(m => m.id === id);
        if (maintenance) {
            this.showMaintenanceModal(maintenance);
        }
    }

    async deleteMaintenance(id) {
        if (!confirm('Are you sure you want to delete this maintenance task?')) {
            return;
        }

        try {
            this.showLoading();
            const maintenanceRef = window.firebase.doc(window.firebase.db, 'maintenance', id);
            await window.firebase.deleteDoc(maintenanceRef);
            await this.loadData();
            this.hideLoading();
            alert('Maintenance task deleted successfully!');
        } catch (error) {
            this.hideLoading();
            console.error('Error deleting maintenance:', error);
            alert('Error deleting maintenance task. Please try again.');
        }
    }

    editTechnician(id) {
        const technician = this.technicians.find(t => t.id === id);
        if (technician) {
            this.showTechnicianModal(technician);
        }
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MedCareScheduler();
});

// Auto-generate maintenance tasks based on equipment
setInterval(async () => {
    if (app && app.currentUser && app.equipment.length > 0) {
        await app.generateMaintenanceTasks();
    }
}, 24 * 60 * 60 * 1000); // Run daily

// Add method to generate maintenance tasks
MedCareScheduler.prototype.generateMaintenanceTasks = async function() {
    try {
        for (const equipment of this.equipment) {
            const nextMaintenance = this.calculateNextMaintenance(equipment);
            const today = new Date();
            const daysUntilMaintenance = Math.ceil((nextMaintenance - today) / (1000 * 60 * 60 * 24));
            
            // Create maintenance task if due within 7 days
            if (daysUntilMaintenance <= 7 && daysUntilMaintenance >= 0) {
                const existingTask = this.maintenance.find(m => 
                    m.equipmentId === equipment.id && 
                    m.status !== 'completed'
                );
                
                if (!existingTask) {
                    const priority = daysUntilMaintenance <= 0 ? 'urgent' : 'scheduled';
                    
                    await window.firebase.addDoc(
                        window.firebase.collection(window.firebase.db, 'maintenance'),
                        {
                            equipmentId: equipment.id,
                            equipmentName: equipment.name,
                            dueDate: nextMaintenance.toISOString(),
                            priority: priority,
                            status: 'pending',
                            createdAt: new Date().toISOString(),
                            createdBy: this.currentUser.uid
                        }
                    );
                }
            }
        }
        
        // Reload maintenance data
        await this.loadMaintenance();
    } catch (error) {
        console.error('Error generating maintenance tasks:', error);
    }
};