// Technician Portal Script
class TechnicianPortal {
    constructor() {
        this.currentUser = null;
        this.technician = null;
        this.tasks = [];
        this.equipment = [];
        this.currentFilter = 'all';

        this.init();
    }

    async init() {
        this.setupEventListeners();
        this.setupAuthStateListener();
        this.loadData();
    }

    setupEventListeners() {
        // Bottom navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSection(item.getAttribute('data-section'));
            });
        });

        // Filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                this.setFilter(tab.getAttribute('data-filter'));
            });
        });

        // Equipment search
        document.getElementById('equipmentSearch').addEventListener('input', (e) => {
            this.filterEquipment(e.target.value);
        });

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

        // Task actions
        document.getElementById('startTaskBtn').addEventListener('click', () => {
            this.startTask();
        });

        document.getElementById('completeTaskBtn').addEventListener('click', () => {
            this.completeTask();
        });

        // Profile actions
        document.getElementById('updateAvailabilityBtn').addEventListener('click', () => {
            this.updateAvailability();
        });

        document.getElementById('viewHistoryBtn').addEventListener('click', () => {
            this.viewHistory();
        });

        // Equipment scan
        document.getElementById('scanEquipmentBtn').addEventListener('click', () => {
            this.scanEquipment();
        });
    }

    setupAuthStateListener() {
        if (window.firebase) {
            window.firebase.onAuthStateChanged(window.firebase.auth, (user) => {
                this.currentUser = user;
                if (user) {
                    this.loadTechnicianProfile();
                    this.loadData();
                }
            });
        }
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.tech-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionId).classList.add('active');

        // Add active class to corresponding nav item
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

        // Load section-specific data
        if (sectionId === 'tech-dashboard') {
            this.updateDashboard();
        } else if (sectionId === 'tech-tasks') {
            this.renderTasksList();
        } else if (sectionId === 'tech-equipment') {
            this.renderEquipmentList();
        } else if (sectionId === 'tech-profile') {
            this.updateProfile();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;

        // Update filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        // Filter tasks
        this.renderTasksList();
    }

    async loadData() {
        if (!this.currentUser) return;

        try {
            this.showLoading();
            await Promise.all([
                this.loadTasks(),
                this.loadEquipment()
            ]);
            this.updateDashboard();
            this.hideLoading();
        } catch (error) {
            this.hideLoading();
            console.error('Error loading data:', error);
        }
    }

    async loadTechnicianProfile() {
        try {
            const techniciansRef = window.firebase.collection(window.firebase.db, 'technicians');
            const q = window.firebase.query(
                techniciansRef,
                window.firebase.where('email', '==', this.currentUser.email)
            );
            const snapshot = await window.firebase.getDocs(q);

            if (!snapshot.empty) {
                this.technician = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
                this.updateTechnicianUI();
            }
        } catch (error) {
            console.error('Error loading technician profile:', error);
        }
    }

    async loadTasks() {
        try {
            const tasksRef = window.firebase.collection(window.firebase.db, 'maintenance');
            const q = window.firebase.query(
                tasksRef,
                window.firebase.where('technicianId', '==', this.technician ? .id || ''),
                window.firebase.orderBy('dueDate', 'asc')
            );
            const snapshot = await window.firebase.getDocs(q);
            this.tasks = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.tasks = [];
        }
    }

    async loadEquipment() {
        try {
            const equipmentRef = window.firebase.collection(window.firebase.db, 'equipment');
            const snapshot = await window.firebase.getDocs(equipmentRef);
            this.equipment = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading equipment:', error);
            this.equipment = [];
        }
    }

    updateTechnicianUI() {
        if (this.technician) {
            document.getElementById('technicianName').textContent = this.technician.name;
            document.getElementById('profileName').textContent = this.technician.name;
            document.getElementById('profileSpecialization').textContent = this.technician.specialization;
            document.getElementById('userAvatar').src = this.currentUser.photoURL;
            document.getElementById('profilePhoto').src = this.currentUser.photoURL;
        }
    }

    updateDashboard() {
        // Update quick stats
        const today = new Date();
        const todayTasks = this.tasks.filter(task => {
            const dueDate = new Date(task.dueDate);
            return dueDate.toDateString() === today.toDateString();
        });

        document.getElementById('todayTasks').textContent = todayTasks.length;

        const urgentTasks = this.tasks.filter(task => task.priority === 'urgent' && task.status !== 'completed');
        document.getElementById('urgentTasks').textContent = urgentTasks.length;

        const completedToday = this.tasks.filter(task => {
            const completedDate = new Date(task.completedDate);
            return task.status === 'completed' &&
                completedDate.toDateString() === today.toDateString();
        });
        document.getElementById('completedToday').textContent = completedToday.length;

        // Update today's tasks
        this.renderTodayTasks();
    }

    renderTodayTasks() {
        const container = document.getElementById('todayTasksList');
        container.innerHTML = '';

        const today = new Date();
        const todayTasks = this.tasks.filter(task => {
            const dueDate = new Date(task.dueDate);
            return dueDate.toDateString() === today.toDateString() && task.status !== 'completed';
        });

        if (todayTasks.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No tasks for today!</p>';
            return;
        }

        todayTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
    }

    renderTasksList() {
        const container = document.getElementById('tasksList');
        container.innerHTML = '';

        let filteredTasks = this.tasks;

        if (this.currentFilter !== 'all') {
            if (this.currentFilter === 'urgent') {
                filteredTasks = this.tasks.filter(task => task.priority === 'urgent' && task.status !== 'completed');
            } else if (this.currentFilter === 'scheduled') {
                filteredTasks = this.tasks.filter(task => task.priority === 'scheduled' && task.status !== 'completed');
            } else if (this.currentFilter === 'completed') {
                filteredTasks = this.tasks.filter(task => task.status === 'completed');
            }
        }

        if (filteredTasks.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No tasks found.</p>';
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
    }

    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.priority}`;
        taskElement.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.equipmentName}</div>
                <div class="task-priority ${task.priority}">${task.priority}</div>
            </div>
            <div class="task-details">
                <div class="task-detail">
                    <span>Due:</span>
                    <strong>${new Date(task.dueDate).toLocaleDateString()}</strong>
                </div>
                <div class="task-detail">
                    <span>Status:</span>
                    <strong>${task.status}</strong>
                </div>
            </div>
        `;

        taskElement.addEventListener('click', () => {
            this.showTaskModal(task);
        });

        return taskElement;
    }

    renderEquipmentList() {
        const container = document.getElementById('equipmentList');
        container.innerHTML = '';

        if (this.equipment.length === 0) {
            container.innerHTML = '<p class="text-center text-muted">No equipment found.</p>';
            return;
        }

        this.equipment.forEach(equipment => {
            const equipmentElement = this.createEquipmentElement(equipment);
            container.appendChild(equipmentElement);
        });
    }

    createEquipmentElement(equipment) {
        const equipmentElement = document.createElement('div');
        equipmentElement.className = 'equipment-item';
        equipmentElement.innerHTML = `
            <div class="equipment-header">
                <div class="equipment-name">${equipment.name}</div>
                <div class="equipment-status ${equipment.conditionStatus.toLowerCase()}">${equipment.conditionStatus}</div>
            </div>
            <div class="equipment-details">
                <div class="equipment-detail">
                    <span>Model:</span>
                    <strong>${equipment.model}</strong>
                </div>
                <div class="equipment-detail">
                    <span>Department:</span>
                    <strong>${equipment.department}</strong>
                </div>
            </div>
        `;

        equipmentElement.addEventListener('click', () => {
            this.showEquipmentModal(equipment);
        });

        return equipmentElement;
    }

    filterEquipment(searchTerm) {
        const equipmentItems = document.querySelectorAll('.equipment-item');
        const term = searchTerm.toLowerCase();

        equipmentItems.forEach(item => {
            const name = item.querySelector('.equipment-name').textContent.toLowerCase();
            const model = item.querySelector('.equipment-detail strong').textContent.toLowerCase();

            if (name.includes(term) || model.includes(term)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    showTaskModal(task) {
        const modal = document.getElementById('taskModal');
        document.getElementById('taskTitle').textContent = task.equipmentName;
        document.getElementById('taskEquipment').textContent = task.equipmentName;
        document.getElementById('taskPriority').textContent = task.priority;
        document.getElementById('taskPriority').className = `priority-badge ${task.priority}`;
        document.getElementById('taskDueDate').textContent = new Date(task.dueDate).toLocaleDateString();
        document.getElementById('taskDescription').textContent = task.description || 'No description available';

        // Show/hide action buttons based on task status
        const startBtn = document.getElementById('startTaskBtn');
        const completeBtn = document.getElementById('completeTaskBtn');

        if (task.status === 'pending') {
            startBtn.style.display = 'inline-flex';
            completeBtn.style.display = 'none';
        } else if (task.status === 'in-progress') {
            startBtn.style.display = 'none';
            completeBtn.style.display = 'inline-flex';
        } else {
            startBtn.style.display = 'none';
            completeBtn.style.display = 'none';
        }

        // Store current task ID
        modal.dataset.taskId = task.id;
        modal.style.display = 'block';
    }

    showEquipmentModal(equipment) {
        const modal = document.getElementById('equipmentModal');
        document.getElementById('equipmentTitle').textContent = equipment.name;
        document.getElementById('equipmentName').textContent = equipment.name;
        document.getElementById('equipmentModel').textContent = equipment.model;
        document.getElementById('equipmentSerial').textContent = equipment.serialNumber;
        document.getElementById('equipmentDepartment').textContent = equipment.department;
        document.getElementById('equipmentCondition').textContent = equipment.conditionStatus;
        document.getElementById('equipmentCondition').className = `condition-badge ${equipment.conditionStatus.toLowerCase()}`;
        document.getElementById('equipmentLastMaintenance').textContent = new Date(equipment.lastMaintenanceDate).toLocaleDateString();

        modal.style.display = 'block';
    }

    async startTask() {
        const modal = document.getElementById('taskModal');
        const taskId = modal.dataset.taskId;

        try {
            this.showLoading();
            const taskRef = window.firebase.doc(window.firebase.db, 'maintenance', taskId);
            await window.firebase.updateDoc(taskRef, {
                status: 'in-progress',
                startedAt: new Date().toISOString()
            });

            await this.loadData();
            this.hideLoading();
            modal.style.display = 'none';

            // Show success notification
            this.showNotification('Task started successfully!', 'success');
        } catch (error) {
            this.hideLoading();
            console.error('Error starting task:', error);
            this.showNotification('Error starting task. Please try again.', 'error');
        }
    }

    async completeTask() {
        const modal = document.getElementById('taskModal');
        const taskId = modal.dataset.taskId;

        if (!confirm('Are you sure you want to mark this task as completed?')) return;

        try {
            this.showLoading();
            const taskRef = window.firebase.doc(window.firebase.db, 'maintenance', taskId);
            await window.firebase.updateDoc(taskRef, {
                status: 'completed',
                completedAt: new Date().toISOString()
            });

            await this.loadData();
            this.hideLoading();
            modal.style.display = 'none';

            // Show success notification
            this.showNotification('Task completed successfully!', 'success');
        } catch (error) {
            this.hideLoading();
            console.error('Error completing task:', error);
            this.showNotification('Error completing task. Please try again.', 'error');
        }
    }

    async updateAvailability() {
        if (!this.technician) return;

        const currentStatus = this.technician.availability;
        const newStatus = currentStatus === 'available' ? 'busy' : 'available';

        try {
            this.showLoading();
            const technicianRef = window.firebase.doc(window.firebase.db, 'technicians', this.technician.id);
            await window.firebase.updateDoc(technicianRef, {
                availability: newStatus,
                updatedAt: new Date().toISOString()
            });

            this.technician.availability = newStatus;
            this.hideLoading();

            const statusText = newStatus === 'available' ? 'available' : 'busy';
            this.showNotification(`Status updated to ${statusText}`, 'success');
        } catch (error) {
            this.hideLoading();
            console.error('Error updating availability:', error);
            this.showNotification('Error updating status. Please try again.', 'error');
        }
    }

    viewHistory() {
        // Implementation for viewing maintenance history
        this.showNotification('History feature coming soon!', 'info');
    }

    scanEquipment() {
        // Implementation for QR code scanning
        this.showNotification('QR scanner feature coming soon!', 'info');
    }

    updateProfile() {
        if (!this.technician) return;

        // Update profile stats
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.status === 'completed').length;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completionRate').textContent = `${completionRate}%`;

        // Calculate average completion time (placeholder)
        document.getElementById('avgTime').textContent = '2.5h';
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 4000;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    showLoading() {
        document.getElementById('loadingSpinner').style.display = 'block';
    }

    hideLoading() {
        document.getElementById('loadingSpinner').style.display = 'none';
    }
}

// Initialize the technician portal
let techPortal;
document.addEventListener('DOMContentLoaded', () => {
    techPortal = new TechnicianPortal();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
`;
document.head.appendChild(style);