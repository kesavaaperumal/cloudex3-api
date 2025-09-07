// Import Firebase modules for authentication
import { db } from './firebase-config.js';
import { 
    collection, 
    query, 
    where, 
    getDocs 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Default admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// DOM Elements
const typeButtons = document.querySelectorAll('.type-btn');
const loginForms = document.querySelectorAll('.login-form');
const adminForm = document.getElementById('adminLoginForm');
const studentForm = document.getElementById('studentLoginForm');
const loadingSpinner = document.getElementById('loadingSpinner');

// Initialize the login page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Login page loaded');
    
    // Debug: Check if elements exist
    console.log('Type buttons found:', document.querySelectorAll('.type-btn').length);
    console.log('Login forms found:', document.querySelectorAll('.login-form').length);
    console.log('Admin form found:', document.getElementById('adminLoginForm') ? 'Yes' : 'No');
    console.log('Student form found:', document.getElementById('studentLoginForm') ? 'Yes' : 'No');
    
    try {
        setupEventListeners();
        checkExistingSession();
        console.log('Login initialization completed successfully');
    } catch (error) {
        console.error('Login initialization failed:', error);
        alert('Login page failed to initialize: ' + error.message);
    }
});

// Set up event listeners
function setupEventListeners() {
    try {
        // Login type selector
        if (typeButtons.length > 0) {
            typeButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const type = this.getAttribute('data-type');
                    switchLoginType(type);
                });
            });
            console.log('Type button listeners added');
        } else {
            console.warn('No type buttons found');
        }

        // Form submissions
        if (adminForm) {
            adminForm.addEventListener('submit', handleAdminLogin);
            console.log('Admin form listener added');
        } else {
            console.warn('Admin form not found');
        }
        
        if (studentForm) {
            studentForm.addEventListener('submit', handleStudentLogin);
            console.log('Student form listener added');
        } else {
            console.warn('Student form not found');
        }

        // Close modals when clicking outside
        window.addEventListener('click', function(event) {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (event.target === modal) {
                    modal.style.display = 'none';
                }
            });
        });
        
        console.log('Event listeners setup completed');
        
    } catch (error) {
        console.error('Error setting up event listeners:', error);
        throw error;
    }
}

// Switch between admin and student login
function switchLoginType(type) {
    // Update buttons
    typeButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-type') === type) {
            btn.classList.add('active');
        }
    });

    // Update forms
    loginForms.forEach(form => {
        form.classList.remove('active');
        if (form.id === `${type}LoginForm`) {
            form.classList.add('active');
        }
    });
}

// Handle admin login
async function handleAdminLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const username = formData.get('username').trim();
    const password = formData.get('password');
    const remember = formData.get('remember');

    if (!username || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    showLoading(true);

    try {
        // Simulate network delay for better UX
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Check admin credentials
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            // Store session
            const sessionData = {
                userType: 'admin',
                username: username,
                loginTime: new Date().toISOString(),
                remember: remember ? true : false
            };

            if (remember) {
                localStorage.setItem('hostelSession', JSON.stringify(sessionData));
            } else {
                sessionStorage.setItem('hostelSession', JSON.stringify(sessionData));
            }

            showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect to admin dashboard
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);

        } else {
            showNotification('Invalid username or password', 'error');
        }

    } catch (error) {
        console.error('Admin login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle student login
async function handleStudentLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const studentId = formData.get('studentId').trim();
    const password = formData.get('password');
    const remember = formData.get('remember');

    if (!studentId || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    showLoading(true);

    try {
        // Query Firebase for student
        const studentsRef = collection(db, 'students');
        const q = query(studentsRef, where('id', '==', studentId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            // If no student found by ID, try searching by name or other fields
            const nameQuery = query(studentsRef, where('name', '==', studentId));
            const nameSnapshot = await getDocs(nameQuery);
            
            if (nameSnapshot.empty) {
                showNotification('Student ID not found', 'error');
                return;
            } else {
                // Use the first matching student
                const studentDoc = nameSnapshot.docs[0];
                await authenticateStudent(studentDoc, password, remember);
            }
        } else {
            // Student found by ID
            const studentDoc = querySnapshot.docs[0];
            await authenticateStudent(studentDoc, password, remember);
        }

    } catch (error) {
        console.error('Student login error:', error);
        showNotification('Login failed. Please check your connection and try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Authenticate student
async function authenticateStudent(studentDoc, password, remember) {
    const studentData = studentDoc.data();
    
    // For demo purposes, we'll use a simple password check
    // In production, you should use proper password hashing
    const expectedPassword = studentData.password || studentData.contact || '123456'; // Default password
    
    if (password === expectedPassword) {
        // Store session
        const sessionData = {
            userType: 'student',
            studentId: studentDoc.id,
            studentData: studentData,
            loginTime: new Date().toISOString(),
            remember: remember ? true : false
        };

        if (remember) {
            localStorage.setItem('hostelSession', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('hostelSession', JSON.stringify(sessionData));
        }

        showNotification(`Welcome ${studentData.name}! Redirecting...`, 'success');
        
        // Redirect to student dashboard
        setTimeout(() => {
            window.location.href = 'student-dashboard.html';
        }, 1500);

    } else {
        showNotification('Invalid password', 'error');
    }
}

// Check for existing session
function checkExistingSession() {
    const sessionData = getSessionData();
    
    if (sessionData) {
        const loginTime = new Date(sessionData.loginTime);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
        
        // Session expires after 24 hours for remembered sessions, 8 hours for others
        const maxHours = sessionData.remember ? 24 : 8;
        
        if (hoursDiff < maxHours) {
            // Valid session exists, redirect to appropriate dashboard
            if (sessionData.userType === 'admin') {
                window.location.href = 'index.html';
            } else if (sessionData.userType === 'student') {
                window.location.href = 'student-dashboard.html';
            }
        } else {
            // Session expired, clear it
            clearSession();
        }
    }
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

// Clear session
function clearSession() {
    localStorage.removeItem('hostelSession');
    sessionStorage.removeItem('hostelSession');
}

// Show/hide loading spinner
function showLoading(show) {
    const forms = document.querySelectorAll('.login-form');
    
    if (show) {
        forms.forEach(form => form.style.display = 'none');
        loadingSpinner.style.display = 'block';
    } else {
        loadingSpinner.style.display = 'none';
        forms.forEach(form => {
            if (form.classList.contains('active')) {
                form.style.display = 'block';
            }
        });
    }
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.toggle-password i');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.classList.remove('fa-eye');
        button.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        button.classList.remove('fa-eye-slash');
        button.classList.add('fa-eye');
    }
}

// Show notification
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(notification);
    
    // Remove notification after 4 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 4000);
}

// Show help modal
function showHelp() {
    document.getElementById('helpModal').style.display = 'block';
}

// Show contact modal
function showContact() {
    document.getElementById('contactModal').style.display = 'block';
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Make functions globally available
window.togglePassword = togglePassword;
window.showHelp = showHelp;
window.showContact = showContact;
window.closeModal = closeModal;

// Export session management functions for use in other pages
window.getSessionData = getSessionData;
window.clearSession = clearSession;