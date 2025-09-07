// Import Firebase modules
import { db } from './firebase-config.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    updateDoc, 
    deleteDoc, 
    doc, 
    query, 
    where, 
    orderBy,
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Application data storage
let appData = {
    students: [],
    rooms: [],
    payments: [],
    maintenance: []
};

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    checkAdminAuthentication();
});

// Check if admin is authenticated
function checkAdminAuthentication() {
    const sessionData = getSessionData();
    
    if (!sessionData || sessionData.userType !== 'admin') {
        // No valid admin session, redirect to login
        window.location.href = 'login.html';
        return;
    }
    
    // Valid admin session, initialize app
    initializeApp();
}

// Get session data
function getSessionData() {
    const localSession = localStorage.getItem('hostelSession');
    const sessionSession = sessionStorage.getItem('hostelSession');
    
    if (localSession) {
        return JSON.parse(localSession);
    } else if (sessionSession) {
        return JSON.parse(sessionSession);
    }
    
    return null;
}

async function initializeApp() {
    console.log('Initializing app...');
    
    try {
        // Test Firebase connection first
        console.log('Testing Firebase connection...');
        await testFirebaseConnection();
        console.log('Firebase connection successful!');
        
        // Set up navigation
        setupNavigation();
        console.log('Navigation set up');
        
        // Set up modal event listeners
        setupModalEventListeners();
        console.log('Modal event listeners set up');
        
        // Load initial data from Firebase
        console.log('Loading data from Firebase...');
        await Promise.all([
            loadStudents(),
            loadRooms(),
            loadPayments(),
            loadMaintenance()
        ]);
        console.log('Data loaded from Firebase');
        
        // Set up form submissions
        setupFormSubmissions();
        console.log('Form submissions set up');
        
        // Set up search and filter functionality
        setupSearchAndFilter();
        console.log('Search and filter set up');
        
        // Initialize charts (if Chart.js is available)
        initializeCharts();
        console.log('App initialization complete');
        
        showNotification('Application loaded successfully!', 'success');
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showNotification('Error connecting to Firebase. Please check your internet connection and Firebase configuration.', 'error');
    }
}

// Test Firebase connection
async function testFirebaseConnection() {
    try {
        // Try to read from a collection to test the connection
        const testRef = collection(db, 'students');
        await getDocs(testRef);
        return true;
    } catch (error) {
        console.error('Firebase connection test failed:', error);
        throw new Error('Failed to connect to Firebase: ' + error.message);
    }
}

// Navigation functionality
function setupNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// Set up modal event listeners
function setupModalEventListeners() {
    // Add event listeners for modal buttons
    document.querySelectorAll('[data-modal]').forEach(button => {
        button.addEventListener('click', function() {
            const modalId = this.getAttribute('data-modal');
            if (this.classList.contains('close') || this.classList.contains('btn-secondary')) {
                closeModal(modalId);
            } else {
                showModal(modalId);
            }
        });
    });
    
    // Add event listeners for action buttons (edit/delete)
    document.addEventListener('click', function(e) {
        if (e.target.closest('[data-action]')) {
            const button = e.target.closest('[data-action]');
            const action = button.getAttribute('data-action');
            const id = button.getAttribute('data-id');
            const type = button.getAttribute('data-type');
            
            if (action === 'edit') {
                switch(type) {
                    case 'student':
                        editStudent(id);
                        break;
                    case 'room':
                        editRoom(id);
                        break;
                    case 'payment':
                        editPayment(id);
                        break;
                    case 'maintenance':
                        editMaintenance(id);
                        break;
                }
            } else if (action === 'delete') {
                switch(type) {
                    case 'student':
                        deleteStudent(id);
                        break;
                    case 'room':
                        deleteRoom(id);
                        break;
                    case 'payment':
                        deletePayment(id);
                        break;
                    case 'maintenance':
                        deleteMaintenance(id);
                        break;
                }
            }
        }
    });
}

// Load and display students from Firebase
async function loadStudents() {
    try {
        const studentsRef = collection(db, 'students');
        const querySnapshot = await getDocs(studentsRef);
        
        appData.students = [];
        querySnapshot.forEach((doc) => {
            appData.students.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        const tbody = document.getElementById('studentsTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        appData.students.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.room}</td>
                <td>${student.contact}</td>
                <td><span class="status-badge status-${student.status}">${student.status}</span></td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn-edit" data-action="edit" data-id="${student.id}" data-type="student">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" data-action="delete" data-id="${student.id}" data-type="student">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        // Update dashboard stats
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error loading students:', error);
        showNotification('Error loading students', 'error');
    }
}

// Load and display rooms from Firebase
async function loadRooms() {
    try {
        const roomsRef = collection(db, 'rooms');
        const querySnapshot = await getDocs(roomsRef);
        
        appData.rooms = [];
        querySnapshot.forEach((doc) => {
            appData.rooms.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        const roomsGrid = document.getElementById('roomsGrid');
        if (!roomsGrid) return;
        
        roomsGrid.innerHTML = '';
        
        appData.rooms.forEach(room => {
            const roomCard = document.createElement('div');
            roomCard.className = 'room-card';
            roomCard.innerHTML = `
                <div class="room-header">
                    <div class="room-number">Room ${room.number}</div>
                    <div class="room-type">${room.type.charAt(0).toUpperCase() + room.type.slice(1)}</div>
                </div>
                <div class="room-body">
                    <div class="room-info">
                        <span>Rent: ₹${room.rent}</span>
                        <span>Status: ${room.status}</span>
                    </div>
                    <div class="room-info">
                        <span>Student: ${room.student || 'Available'}</span>
                    </div>
                    <div class="room-actions">
                        <button class="btn-edit" data-action="edit" data-id="${room.id}" data-type="room">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" data-action="delete" data-id="${room.id}" data-type="room">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `;
            roomsGrid.appendChild(roomCard);
        });
        
        // Update dashboard stats
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error loading rooms:', error);
        showNotification('Error loading rooms', 'error');
    }
}

// Load and display payments from Firebase
async function loadPayments() {
    try {
        const paymentsRef = collection(db, 'payments');
        const querySnapshot = await getDocs(paymentsRef);
        
        appData.payments = [];
        querySnapshot.forEach((doc) => {
            appData.payments.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        const tbody = document.getElementById('paymentsTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        appData.payments.forEach(payment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${payment.id}</td>
                <td>${payment.student}</td>
                <td>${payment.room}</td>
                <td>₹${payment.amount}</td>
                <td>${formatDate(payment.date)}</td>
                <td><span class="status-badge status-${payment.status}">${payment.status}</span></td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn-edit" data-action="edit" data-id="${payment.id}" data-type="payment">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" data-action="delete" data-id="${payment.id}" data-type="payment">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        // Update dashboard stats
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error loading payments:', error);
        showNotification('Error loading payments', 'error');
    }
}

// Load and display maintenance requests from Firebase
async function loadMaintenance() {
    try {
        const maintenanceRef = collection(db, 'maintenance');
        const querySnapshot = await getDocs(maintenanceRef);
        
        appData.maintenance = [];
        querySnapshot.forEach((doc) => {
            appData.maintenance.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        const maintenanceGrid = document.getElementById('maintenanceGrid');
        if (!maintenanceGrid) return;
        
        maintenanceGrid.innerHTML = '';
        
        appData.maintenance.forEach(request => {
            const maintenanceCard = document.createElement('div');
            maintenanceCard.className = `maintenance-card ${request.priority}`;
            maintenanceCard.innerHTML = `
                <div class="maintenance-header">
                    <div class="maintenance-title">Room ${request.room}</div>
                    <span class="priority-badge priority-${request.priority}">${request.priority}</span>
                </div>
                <div class="maintenance-details">
                    <p><strong>Issue:</strong> ${request.issue}</p>
                    <p><strong>Description:</strong> ${request.description}</p>
                    <p><strong>Status:</strong> ${request.status}</p>
                    <p><strong>Date:</strong> ${formatDate(request.date)}</p>
                </div>
                <div class="maintenance-actions">
                    <button class="btn-edit" data-action="edit" data-id="${request.id}" data-type="maintenance">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" data-action="delete" data-id="${request.id}" data-type="maintenance">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            maintenanceGrid.appendChild(maintenanceCard);
        });
        
        // Update dashboard stats
        updateDashboardStats();
        
    } catch (error) {
        console.error('Error loading maintenance:', error);
        showNotification('Error loading maintenance requests', 'error');
    }
}

// Modal functionality
function showModal(modalId) {
    console.log('Showing modal:', modalId);
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        console.log('Modal displayed');
    } else {
        console.error('Modal not found:', modalId);
    }
}

function closeModal(modalId) {
    console.log('Closing modal:', modalId);
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        console.log('Modal closed');
    } else {
        console.error('Modal not found:', modalId);
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// Form submission handling
function setupFormSubmissions() {
    const forms = document.querySelectorAll('.modal-form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // Handle different form types
            if (this.closest('#addStudent')) {
                handleAddStudent(data);
            } else if (this.closest('#addRoom')) {
                handleAddRoom(data);
            } else if (this.closest('#addPayment')) {
                handleAddPayment(data);
            } else if (this.closest('#addMaintenance')) {
                handleAddMaintenance(data);
            }
            
            // Close modal and reset form
            const modalId = this.closest('.modal').id;
            closeModal(modalId);
            this.reset();
        });
    });
}

// Handle form submissions
async function handleAddStudent(data) {
    try {
        const newStudent = {
            name: data.fullName,
            room: data.roomNumber,
            contact: data.phone,
            status: 'active',
            email: data.email,
            checkIn: data.checkInDate,
            createdAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'students'), newStudent);
        await loadStudents();
        showNotification('Student added successfully!', 'success');
    } catch (error) {
        console.error('Error adding student:', error);
        showNotification('Error adding student', 'error');
    }
}

async function handleAddRoom(data) {
    try {
        const newRoom = {
            number: data.roomNumber,
            type: data.roomType,
            rent: parseInt(data.rent),
            status: data.status,
            student: null,
            createdAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'rooms'), newRoom);
        await loadRooms();
        showNotification('Room added successfully!', 'success');
    } catch (error) {
        console.error('Error adding room:', error);
        showNotification('Error adding room', 'error');
    }
}

async function handleAddPayment(data) {
    try {
        // Extract room from student selection if it contains room info
        let room = '';
        if (data.student && data.student.includes(' - ')) {
            room = data.student.split(' - ')[1];
        }
        
        const newPayment = {
            student: data.student,
            room: room,
            amount: parseInt(data.amount),
            date: data.paymentDate,
            status: 'paid',
            method: data.paymentMethod,
            createdAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'payments'), newPayment);
        await loadPayments();
        showNotification('Payment recorded successfully!', 'success');
    } catch (error) {
        console.error('Error adding payment:', error);
        showNotification('Error recording payment', 'error');
    }
}

async function handleAddMaintenance(data) {
    try {
        const newMaintenance = {
            room: data.roomNumber,
            issue: data.issueType,
            description: data.description,
            priority: data.priority,
            status: 'pending',
            date: new Date().toISOString().split('T')[0],
            createdAt: serverTimestamp()
        };
        
        await addDoc(collection(db, 'maintenance'), newMaintenance);
        await loadMaintenance();
        showNotification('Maintenance request submitted successfully!', 'success');
    } catch (error) {
        console.error('Error adding maintenance:', error);
        showNotification('Error submitting maintenance request', 'error');
    }
}

// Search and filter functionality
function setupSearchAndFilter() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterStudents(this.value);
        });
    }
    
    const filterSelects = document.querySelectorAll('.filter-select');
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            filterStudents();
        });
    });
}

function filterStudents(searchTerm = '') {
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;
    
    const rows = tbody.querySelectorAll('tr');
    const roomFilter = document.querySelector('.filter-select:nth-child(2)')?.value || '';
    const statusFilter = document.querySelector('.filter-select:nth-child(3)')?.value || '';
    
    rows.forEach(row => {
        const name = row.cells[1].textContent.toLowerCase();
        const room = row.cells[2].textContent;
        const status = row.cells[4].textContent;
        
        const matchesSearch = searchTerm === '' || name.includes(searchTerm.toLowerCase());
        const matchesRoom = roomFilter === '' || room === roomFilter;
        const matchesStatus = statusFilter === '' || status === statusFilter;
        
        row.style.display = matchesSearch && matchesRoom && matchesStatus ? '' : 'none';
    });
}

// Edit and delete functions
function editStudent(id) {
    const student = appData.students.find(s => s.id === id);
    if (student) {
        showNotification(`Edit student: ${student.name}`, 'info');
        // In a real application, you would populate a form with student data
    }
}

async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        try {
            await deleteDoc(doc(db, 'students', id));
            await loadStudents();
            showNotification('Student deleted successfully!', 'success');
        } catch (error) {
            console.error('Error deleting student:', error);
            showNotification('Error deleting student', 'error');
        }
    }
}

function editRoom(id) {
    const room = appData.rooms.find(r => r.id === id);
    if (room) {
        showNotification(`Edit room: ${room.number}`, 'info');
    }
}

async function deleteRoom(id) {
    if (confirm('Are you sure you want to delete this room?')) {
        try {
            await deleteDoc(doc(db, 'rooms', id));
            await loadRooms();
            showNotification('Room deleted successfully!', 'success');
        } catch (error) {
            console.error('Error deleting room:', error);
            showNotification('Error deleting room', 'error');
        }
    }
}

function editPayment(id) {
    const payment = appData.payments.find(p => p.id === id);
    if (payment) {
        showNotification(`Edit payment: ${payment.id}`, 'info');
    }
}

async function deletePayment(id) {
    if (confirm('Are you sure you want to delete this payment?')) {
        try {
            await deleteDoc(doc(db, 'payments', id));
            await loadPayments();
            showNotification('Payment deleted successfully!', 'success');
        } catch (error) {
            console.error('Error deleting payment:', error);
            showNotification('Error deleting payment', 'error');
        }
    }
}

function editMaintenance(id) {
    const maintenance = appData.maintenance.find(m => m.id === id);
    if (maintenance) {
        showNotification(`Edit maintenance: ${maintenance.id}`, 'info');
    }
}

async function deleteMaintenance(id) {
    if (confirm('Are you sure you want to delete this maintenance request?')) {
        try {
            await deleteDoc(doc(db, 'maintenance', id));
            await loadMaintenance();
            showNotification('Maintenance request deleted successfully!', 'success');
        } catch (error) {
            console.error('Error deleting maintenance:', error);
            showNotification('Error deleting maintenance request', 'error');
        }
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
        padding: 1rem;
        border-radius: 5px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        z-index: 3000;
        max-width: 300px;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    `;
    
    notification.querySelector('button').style.cssText = `
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        color: inherit;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Initialize charts (placeholder for Chart.js integration)
function initializeCharts() {
    // This function would initialize charts if Chart.js is included
    // For now, we'll just show placeholder text
    const chartContainers = document.querySelectorAll('.chart-container');
    chartContainers.forEach(container => {
        container.innerHTML = '<p style="text-align: center; color: #7f8c8d; margin-top: 100px;">Chart will be displayed here</p>';
    });
}

// Update dashboard statistics
function updateDashboardStats() {
    const totalStudents = appData.students.length;
    const availableRooms = appData.rooms.filter(room => room.status === 'available').length;
    const totalRevenue = appData.payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
    const pendingIssues = appData.maintenance.filter(issue => issue.status === 'pending').length;
    
    // Update stats in the dashboard
    const statsNumbers = document.querySelectorAll('.stat-number');
    if (statsNumbers.length >= 4) {
        statsNumbers[0].textContent = totalStudents;
        statsNumbers[1].textContent = availableRooms;
        statsNumbers[2].textContent = `₹${totalRevenue.toLocaleString()}`;
        statsNumbers[3].textContent = pendingIssues;
    }
}

// Export functions for global access
window.showModal = showModal;
window.closeModal = closeModal;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.editRoom = editRoom;
window.deleteRoom = deleteRoom;
window.editPayment = editPayment;
window.deletePayment = deletePayment;
window.editMaintenance = editMaintenance;
window.deleteMaintenance = deleteMaintenance;

// Admin profile functions
function showAdminProfile() {
    showNotification('Admin profile coming soon!', 'info');
}

function showAdminSettings() {
    showNotification('Admin settings coming soon!', 'info');
}

function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session
        localStorage.removeItem('hostelSession');
        sessionStorage.removeItem('hostelSession');
        
        showNotification('Logged out successfully!', 'success');
        
        // Redirect to login after a short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Make sure all functions are available globally
window.handleAddStudent = handleAddStudent;
window.handleAddRoom = handleAddRoom;
window.handleAddPayment = handleAddPayment;
window.handleAddMaintenance = handleAddMaintenance;
window.loadStudents = loadStudents;
window.loadRooms = loadRooms;
window.loadPayments = loadPayments;
window.loadMaintenance = loadMaintenance;
window.updateDashboardStats = updateDashboardStats;
window.showAdminProfile = showAdminProfile;
window.showAdminSettings = showAdminSettings;
window.adminLogout = adminLogout; 