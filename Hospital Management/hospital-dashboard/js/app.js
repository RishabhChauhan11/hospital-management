// app.js - Shared Application Logic

const TOTAL_BEDS = 50;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSidebar();
  initDummyData();
});

// Theme Management
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  if(!themeToggle) return;
  
  const icon = themeToggle.querySelector('i');
  
  // Check local storage or system preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    icon.classList.remove('fa-moon');
    icon.classList.add('fa-sun');
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    
    // Update icon
    icon.classList.remove(isDark ? 'fa-moon' : 'fa-sun');
    icon.classList.add(isDark ? 'fa-sun' : 'fa-moon');
    
    // Save to local storage
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
}

// Sidebar Active State
function initSidebar() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-links a');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Toast Notifications System
function showToast(title, message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let iconClass = 'fa-info-circle';
  if(type === 'success') iconClass = 'fa-check-circle';
  if(type === 'error') iconClass = 'fa-exclamation-circle';

  toast.innerHTML = `
    <div class="toast-icon">
      <i class="fas ${iconClass}"></i>
    </div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;

  container.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto remove
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => {
      if(container.contains(toast)) {
        container.removeChild(toast);
      }
    }, 400);
  }, 3000);
}

// Modal handling utilities
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if(modal) {
    modal.classList.add('active');
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if(modal) {
    modal.classList.remove('active');
    const form = modal.querySelector('form');
    if(form) form.reset();
  }
}

// Close modals when clicking outside
document.addEventListener('click', (e) => {
  if(e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// Setup Dummy Data on first load
function initDummyData() {
  const existingPatients = localStorage.getItem('patients');
  if (!existingPatients || existingPatients.includes('John Doe')) {
    const dummyPatients = [
      { id: 'P-1001', name: 'Rohan Sharma', age: 45, disease: 'Fever', bedAssigned: 'Yes', status: 'Stable', date: new Date().toISOString() },
      { id: 'P-1002', name: 'Nikhil Chaudhary', age: 32, disease: 'Fracture', bedAssigned: 'Yes', status: 'Critical', date: new Date().toISOString() },
      { id: 'P-1003', name: 'Rishabh Singh', age: 20, disease: 'Diabetes', bedAssigned: 'No', status: 'Recovering', date: new Date().toISOString() },
      { id: 'P-1004', name: 'Kapil Kumar', age: 49, disease: 'Checkup', bedAssigned: 'No', status: 'Discharged', date: new Date().toISOString() }
    ];
    localStorage.setItem('patients', JSON.stringify(dummyPatients));
  }
  
  const existingDoctors = localStorage.getItem('doctors');
  if (!existingDoctors || existingDoctors.includes('Alice Brown')) {
    const dummyDoctors = [
      { id: 'D-001', name: 'Dr. Shubham Chaudhary', specialization: 'Cardiology', availability: 'Available' },
      { id: 'D-002', name: 'Dr. Mukesh Gupta', specialization: 'Neurology', availability: 'Busy' },
      { id: 'D-003', name: 'Dr. Shubham Agarwal', specialization: 'Pediatrics', availability: 'On Leave' },
      { id: 'D-004', name: 'Dr. Sachin ', specialization: 'Orthopedics', availability: 'Available' }
    ];
    localStorage.setItem('doctors', JSON.stringify(dummyDoctors));
  }
}

// Global utility for generating random IDs
function generateId(prefix) {
  return prefix + '-' + Math.floor(1000 + Math.random() * 9000);
}
