// Import Firebase modules
import { db } from './firebase-config.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    orderBy,
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Global variables
let currentStudent = null;
let studentData = {};

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

// Initialize the student dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('Student dashboard loaded');
    checkAuthentication();
    setupNavigation();
    setupEventListeners();
});

// Check if student is authenticated
function checkAuthentication() {
    const sessionData = getSessionData();
    
    if (!sessionData || sessionData.userType !== 'student') {
        // No valid student session, redirect to login
        window.location.href = 'login.html';
        return;
    }
    
    currentStudent = sessionData;
    studentData = sessionData.studentData;
    
    // Initialize dashboard with student data
    initializeDashboard();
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

// Initialize dashboard with student data
async function initializeDashboard() {
    try {
        // Update UI with student information
        updateStudentInfo();
        
        // Load student-specific data
        await loadStudentPayments();
        await loadStudentMaintenance();
        await loadNotices();
        
        // Update dashboard stats
        updateDashboardStats();
        
        // Load recent activities
        loadRecentActivities();
        
        console.log('Student dashboard initialized successfully');
        
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

// Update student information in UI
function updateStudentInfo() {
    // Update navigation
    document.getElementById('studentName').textContent = studentData.name || 'Student';
    
    // Update welcome message
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${studentData.name}!`;
    
    // Update dashboard stats
    document.getElementById('roomNumber').textContent = studentData.room || '-';
    document.getElementById('checkInDate').textContent = formatDate(studentData.checkIn) || '-';
    
    // Update profile section
    document.getElementById('profileName').textContent = studentData.name || 'Student Name';
    document.getElementById('profileId').textContent = currentStudent.studentId || 'Student ID';
    document.getElementById('profileEmail').textContent = studentData.email || '-';
    document.getElementById('profilePhone').textContent = studentData.contact || '-';
    document.getElementById('profileRoom').textContent = studentData.room || '-';
    document.getElementById('profileCheckIn').textContent = formatDate(studentData.checkIn) || '-';
    document.getElementById('profileStatus').textContent = studentData.status || 'Active';
}

// Setup navigation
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

// Setup event listeners
function setupEventListeners() {
    // Maintenance form submission
    document.getElementById('maintenanceForm').addEventListener('submit', handleMaintenanceSubmission);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Load student payments
async function loadStudentPayments() {
    try {
        const paymentsRef = collection(db, 'payments');
        const q = query(
            paymentsRef, 
            where('student', '==', studentData.name),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        
        const payments = [];
        querySnapshot.forEach((doc) => {
            payments.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        displayPayments(payments);
        
    } catch (error) {
        console.error('Error loading payments:', error);
        // Try alternative query without orderBy if it fails
        try {
            const paymentsRef = collection(db, 'payments');
            const q = query(paymentsRef, where('student', '==', studentData.name));
            const querySnapshot = await getDocs(q);
            
            const payments = [];
            querySnapshot.forEach((doc) => {
                payments.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            displayPayments(payments);
        } catch (fallbackError) {
            console.error('Error loading payments (fallback):', fallbackError);
        }
    }
}

// Display payments in table
function displayPayments(payments) {
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = '';
    
    if (payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #7f8c8d;">No payment records found</td></tr>';
        return;
    }
    
    payments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(payment.date)}</td>
            <td>₹${payment.amount}</td>
            <td>${payment.method || 'N/A'}</td>
            <td><span class="status-badge status-${payment.status}">${payment.status}</span></td>
            <td><button class="btn-edit" onclick="downloadReceipt('${payment.id}')"><i class="fas fa-download"></i></button></td>
        `;
        tbody.appendChild(row);
    });
}

// Load student maintenance requests
async function loadStudentMaintenance() {
    try {
        const maintenanceRef = collection(db, 'maintenance');
        const q = query(maintenanceRef, where('room', '==', studentData.room));
        const querySnapshot = await getDocs(q);
        
        const maintenanceRequests = [];
        querySnapshot.forEach((doc) => {
            maintenanceRequests.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        displayMaintenance(maintenanceRequests);
        
        // Update maintenance count in dashboard
        document.getElementById('maintenanceCount').textContent = maintenanceRequests.filter(req => req.status === 'pending').length;
        
    } catch (error) {
        console.error('Error loading maintenance:', error);
    }
}

// Display maintenance requests
function displayMaintenance(requests) {
    const grid = document.getElementById('maintenanceGrid');
    grid.innerHTML = '';
    
    if (requests.length === 0) {
        grid.innerHTML = '<div style="text-align: center; color: #7f8c8d; grid-column: 1/-1;">No maintenance requests found</div>';
        return;
    }
    
    requests.forEach(request => {
        const card = document.createElement('div');
        card.className = `maintenance-card ${request.priority}`;
        card.innerHTML = `
            <div class="maintenance-header">
                <div class="maintenance-title">Room ${request.room}</div>
                <span class="priority-badge priority-${request.priority}">${request.priority}</span>
            </div>
            <div class="maintenance-details">
                <p><strong>Issue:</strong> ${request.issue}</p>
                <p><strong>Description:</strong> ${request.description}</p>
                <p><strong>Status:</strong> <span class="status-badge status-${request.status}">${request.status}</span></p>
                <p><strong>Date:</strong> ${formatDate(request.date)}</p>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Load notices
async function loadNotices() {
    try {
        // For demo purposes, we'll create some sample notices
        const notices = [
            {
                id: 1,
                title: 'Hostel Maintenance Schedule',
                content: 'Regular maintenance will be conducted on all floors this weekend. Please cooperate with the maintenance team.',
                type: 'info',
                date: new Date().toISOString(),
                author: 'Hostel Administration'
            },
            {
                id: 2,
                title: 'Payment Reminder',
                content: 'Monthly rent payment is due by the 5th of every month. Late payments will incur additional charges.',
                type: 'important',
                date: new Date(Date.now() - 86400000).toISOString(),
                author: 'Accounts Department'
            },
            {
                id: 3,
                title: 'New WiFi Password',
                content: 'The WiFi password has been updated for security reasons. Please contact the front desk for the new password.',
                type: 'urgent',
                date: new Date(Date.now() - 172800000).toISOString(),
                author: 'IT Department'
            }
        ];
        
        displayNotices(notices);
        
    } catch (error) {
        console.error('Error loading notices:', error);
    }
}

// Display notices
function displayNotices(notices) {
    const container = document.getElementById('noticesContainer');
    container.innerHTML = '';
    
    notices.forEach(notice => {
        const card = document.createElement('div');
        card.className = `notice-card ${notice.type}`;
        card.innerHTML = `
            <div class="notice-header">
                <div>
                    <div class="notice-title">${notice.title}</div>
                    <div class="notice-date">${formatDate(notice.date)}</div>
                </div>
                <span class="notice-badge ${notice.type}">${notice.type}</span>
            </div>
            <div class="notice-content">${notice.content}</div>
            <div class="notice-footer">
                <div class="notice-author">By: ${notice.author}</div>
                <div class="notice-actions">
                    <button class="btn-acknowledge" onclick="acknowledgeNotice('${notice.id}')">Acknowledge</button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Handle maintenance form submission
async function handleMaintenanceSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const maintenanceData = {
        room: studentData.room,
        issue: formData.get('issueType'),
        description: formData.get('description'),
        priority: formData.get('priority'),
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        studentName: studentData.name,
        createdAt: serverTimestamp()
    };
    
    try {
        await addDoc(collection(db, 'maintenance'), maintenanceData);
        showNotification('Maintenance request submitted successfully!', 'success');
        closeModal('maintenanceModal');
        e.target.reset();
        
        // Reload maintenance requests
        await loadStudentMaintenance();
        
    } catch (error) {
        console.error('Error submitting maintenance request:', error);
        showNotification('Error submitting request. Please try again.', 'error');
    }
}

// Update dashboard stats
function updateDashboardStats() {
    // This would typically calculate pending dues from payment data
    // For demo purposes, we'll show sample data
    const pendingDues = 0; // Calculate from actual payment data
    document.getElementById('pendingDues').textContent = `₹${pendingDues}`;
    
    const duesStatus = document.getElementById('duesStatus');
    if (pendingDues > 0) {
        duesStatus.textContent = 'Payment due';
        duesStatus.className = 'stat-change negative';
    } else {
        duesStatus.textContent = 'Up to date';
        duesStatus.className = 'stat-change positive';
    }
}

// Load recent activities
function loadRecentActivities() {
    const activities = [
        {
            icon: 'fas fa-credit-card',
            text: 'Monthly rent payment received',
            time: '2 days ago'
        },
        {
            icon: 'fas fa-tools',
            text: 'Maintenance request resolved',
            time: '1 week ago'
        },
        {
            icon: 'fas fa-bell',
            text: 'New notice posted',
            time: '3 days ago'
        }
    ];
    
    const container = document.getElementById('recentActivities');
    container.innerHTML = '';
    
    activities.forEach((activity, index) => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.text}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        `;
        container.appendChild(item);
    });
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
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
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Modal functions
function showMaintenanceModal() {
    document.getElementById('maintenanceModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showProfile() {
    // Switch to profile section
    navLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    
    document.querySelector('a[href="#profile"]').classList.add('active');
    document.getElementById('profile').classList.add('active');
}

function showPaymentHistory() {
    // Switch to payments section
    navLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    
    document.querySelector('a[href="#payments"]').classList.add('active');
    document.getElementById('payments').classList.add('active');
}

function showNotices() {
    // Switch to notices section
    navLinks.forEach(l => l.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    
    document.querySelector('a[href="#notices"]').classList.add('active');
    document.getElementById('notices').classList.add('active');
}

function showSettings() {
    showNotification('Settings page coming soon!', 'info');
}

function editProfile() {
    showNotification('Profile editing coming soon!', 'info');
}

function changePhoto() {
    showNotification('Photo upload coming soon!', 'info');
}

function downloadReceipt(paymentId) {
    showNotification('Receipt download coming soon!', 'info');
}

function acknowledgeNotice(noticeId) {
    showNotification('Notice acknowledged!', 'success');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session
        localStorage.removeItem('hostelSession');
        sessionStorage.removeItem('hostelSession');
        
        // Redirect to login
        window.location.href = 'login.html';
    }
}

// Make functions globally available
window.showMaintenanceModal = showMaintenanceModal;
window.closeModal = closeModal;
window.showProfile = showProfile;
window.showPaymentHistory = showPaymentHistory;
window.showNotices = showNotices;
window.showSettings = showSettings;
window.editProfile = editProfile;
window.changePhoto = changePhoto;
window.downloadReceipt = downloadReceipt;
window.acknowledgeNotice = acknowledgeNotice;
window.logout = logout;