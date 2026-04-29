// doctors.js

let doctorsData = [];

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    loadDoctors();
    setupFilters();
    setupForm();
  }, 100);
});

function loadDoctors() {
  const data = localStorage.getItem('doctors');
  if (data) {
    doctorsData = JSON.parse(data);
  }
  renderGrid(doctorsData);
}

function renderGrid(doctors) {
  const grid = document.getElementById('doctors-grid');
  const emptyState = document.getElementById('empty-state');
  
  if(!grid) return;
  grid.innerHTML = '';

  if (doctors.length === 0) {
    grid.style.display = 'none';
    if(emptyState) emptyState.style.display = 'block';
    return;
  }

  grid.style.display = 'grid';
  if(emptyState) emptyState.style.display = 'none';

  doctors.forEach(doctor => {
    const card = document.createElement('div');
    card.className = 'glass-panel animate-fade-in';
    card.style.padding = '24px';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.alignItems = 'center';
    card.style.textAlign = 'center';
    card.style.position = 'relative';

    // Status classes
    let statusClass = 'badge-primary';
    if(doctor.availability === 'Busy') statusClass = 'badge-warning';
    if(doctor.availability === 'On Leave') statusClass = 'badge-danger';
    if(doctor.availability === 'Available') statusClass = 'badge-success';

    let initials = doctor.name.replace('Dr. ', '').substring(0, 2).toUpperCase();

    card.innerHTML = `
      <div style="position: absolute; top: 16px; right: 16px; display: flex; gap: 8px;">
        <button class="btn-icon edit" onclick="editDoctor('${doctor.id}')" style="width: 30px; height: 30px;"><i class="fas fa-edit" style="font-size: 0.8rem"></i></button>
        <button class="btn-icon delete" onclick="deleteDoctor('${doctor.id}')" style="width: 30px; height: 30px;"><i class="fas fa-trash" style="font-size: 0.8rem"></i></button>
      </div>

      <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: 600; margin-bottom: 16px; box-shadow: 0 8px 16px rgba(0,0,0,0.1);">
        ${initials}
      </div>
      
      <h3 style="margin-bottom: 4px; font-size: 1.2rem;">${doctor.name}</h3>
      <p style="color: var(--text-secondary); margin-bottom: 16px; font-size: 0.95rem;">${doctor.specialization}</p>
      
      <span class="badge ${statusClass}" style="margin-top: auto;">${doctor.availability}</span>
    `;
    
    grid.appendChild(card);
  });
}

function setupFilters() {
  const searchInput = document.getElementById('search-doctor');
  const filterSelect = document.getElementById('filter-availability');

  function filterData() {
    const term = searchInput.value.toLowerCase();
    const status = filterSelect.value;

    const filtered = doctorsData.filter(d => {
      const matchSearch = d.name.toLowerCase().includes(term) || d.specialization.toLowerCase().includes(term);
      const matchStatus = status === 'All' || d.availability === status;
      return matchSearch && matchStatus;
    });

    renderGrid(filtered);
  }

  if(searchInput) searchInput.addEventListener('input', filterData);
  if(filterSelect) filterSelect.addEventListener('change', filterData);
}

function setupForm() {
  const form = document.getElementById('doctor-form');
  if(!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('doctor-id').value;
    const name = document.getElementById('doctor-name').value;
    const specialization = document.getElementById('doctor-specialization').value;
    const availability = document.getElementById('doctor-status').value;

    // Check if name has 'Dr. ' prefix, if not, add it
    const formattedName = name.trim().startsWith('Dr.') ? name.trim() : `Dr. ${name.trim()}`;

    if (id) {
      // Update
      const index = doctorsData.findIndex(d => d.id === id);
      if(index > -1) {
        doctorsData[index] = { ...doctorsData[index], name: formattedName, specialization, availability };
        showToast('Success', 'Doctor details updated', 'success');
      }
    } else {
      // Add new
      const newId = generateId('D');
      doctorsData.push({
        id: newId, name: formattedName, specialization, availability
      });
      showToast('Success', 'New doctor added successfully', 'success');
    }

    // Save & Re-render
    localStorage.setItem('doctors', JSON.stringify(doctorsData));
    loadDoctors();
    
    // Reset filters
    const searchInput = document.getElementById('search-doctor');
    const filterSelect = document.getElementById('filter-availability');
    if(searchInput) searchInput.value = '';
    if(filterSelect) filterSelect.value = 'All';

    closeModal('doctor-modal');
  });
}

// Global functions Context
window.openDoctorModal = function() {
  document.getElementById('modal-title').innerText = 'Add New Doctor';
  document.getElementById('doctor-form').reset();
  document.getElementById('doctor-id').value = '';
  openModal('doctor-modal');
};

window.editDoctor = function(id) {
  const doctor = doctorsData.find(d => d.id === id);
  if(!doctor) return;

  document.getElementById('modal-title').innerText = 'Edit Doctor Details';
  document.getElementById('doctor-id').value = doctor.id;
  document.getElementById('doctor-name').value = doctor.name;
  document.getElementById('doctor-specialization').value = doctor.specialization;
  document.getElementById('doctor-status').value = doctor.availability;
  
  openModal('doctor-modal');
};

window.deleteDoctor = function(id) {
  if(confirm('Are you sure you want to remove this doctor from the system?')) {
    doctorsData = doctorsData.filter(d => d.id !== id);
    localStorage.setItem('doctors', JSON.stringify(doctorsData));
    loadDoctors();
    showToast('Deleted', 'Doctor record removed', 'info');
  }
};
