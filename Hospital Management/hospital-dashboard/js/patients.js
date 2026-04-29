// patients.js

let patientsData = [];

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    loadPatients();
    setupSearch();
    setupForm();
  }, 100);
});

function loadPatients() {
  const data = localStorage.getItem('patients');
  if (data) {
    patientsData = JSON.parse(data);
  }
  renderTable(patientsData);
  updateBedCounter();
}

function updateBedCounter() {
  const occupied = patientsData.filter(p => p.bedAssigned === 'Yes').length;
  const available = TOTAL_BEDS - occupied;
  const counterEl = document.getElementById('beds-counter');
  
  if (counterEl) {
    counterEl.innerText = `${available}/${TOTAL_BEDS}`;
    // Change color if beds are full
    if(available <= 0) {
      counterEl.style.color = 'var(--danger-color)';
    } else {
      counterEl.style.color = 'var(--primary-color)';
    }
  }
  return available;
}

function renderTable(patients) {
  const tbody = document.getElementById('patients-list');
  const emptyState = document.getElementById('empty-state');
  const table = document.getElementById('patients-table');
  
  if(!tbody) return;
  tbody.innerHTML = '';

  if (patients.length === 0) {
    table.style.display = 'none';
    if(emptyState) emptyState.style.display = 'block';
    return;
  }

  table.style.display = 'table';
  if(emptyState) emptyState.style.display = 'none';

  patients.forEach(patient => {
    const tr = document.createElement('tr');
    
    // Status Badge Styling
    let statusClass = 'badge-primary';
    if(patient.status === 'Critical') statusClass = 'badge-danger';
    if(patient.status === 'Recovering') statusClass = 'badge-warning';
    if(patient.status === 'Discharged') statusClass = 'badge-success';

    // Bed Badge Styling
    let bedClass = patient.bedAssigned === 'Yes' ? 'badge-primary' : 'badge-gray';

    tr.innerHTML = `
      <td><strong>${patient.id}</strong></td>
      <td>
        <div style="font-weight: 500">${patient.name}</div>
      </td>
      <td>${patient.age}</td>
      <td>${patient.disease}</td>
      <td><span class="badge ${bedClass}">${patient.bedAssigned}</span></td>
      <td><span class="badge ${statusClass}">${patient.status}</span></td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn-icon edit" onclick="editPatient('${patient.id}')" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-icon delete" onclick="deletePatient('${patient.id}')" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function setupSearch() {
  const searchInput = document.getElementById('search-patient');
  if(!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = patientsData.filter(p => 
      p.name.toLowerCase().includes(term) ||
      p.id.toLowerCase().includes(term) ||
      p.disease.toLowerCase().includes(term)
    );
    renderTable(filtered);
  });
}

function setupForm() {
  const form = document.getElementById('patient-form');
  if(!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('patient-id').value;
    const name = document.getElementById('patient-name').value;
    const age = document.getElementById('patient-age').value;
    const disease = document.getElementById('patient-disease').value;
    const bedAssigned = document.getElementById('patient-bed').value;
    const status = document.getElementById('patient-status').value;

    // Check capacity if assigning a bed
    if(bedAssigned === 'Yes') {
      const available = updateBedCounter();
      const existingPatient = id ? patientsData.find(p => p.id === id) : null;
      // if it's a new patient OR changing an existing patient from No bed to Yes bed
      const needsNewBed = !id || (existingPatient && existingPatient.bedAssigned === 'No');
      
      if(needsNewBed && available <= 0) {
        showToast('Capacity Full', 'No beds available for this patient!', 'error');
        return; // Reject save
      }
    }

    if (id) {
      // Update
      const index = patientsData.findIndex(p => p.id === id);
      if(index > -1) {
        patientsData[index] = { ...patientsData[index], name, age, disease, bedAssigned, status };
        showToast('Success', 'Patient records updated', 'success');
      }
    } else {
      // Add new
      const newId = generateId('P');
      patientsData.unshift({
        id: newId, name, age, disease, bedAssigned, status, date: new Date().toISOString()
      });
      showToast('Success', 'New patient added to roster', 'success');
    }

    // Save & Re-render
    localStorage.setItem('patients', JSON.stringify(patientsData));
    loadPatients();
    closeModal('patient-modal');
  });
}

// Global functions for inline onclick handlers
window.openPatientModal = function() {
  document.getElementById('modal-title').innerText = 'Add New Patient';
  document.getElementById('patient-form').reset();
  document.getElementById('patient-id').value = '';
  document.getElementById('patient-bed').disabled = false;
  openModal('patient-modal');
};

window.editPatient = function(id) {
  const patient = patientsData.find(p => p.id === id);
  if(!patient) return;

  document.getElementById('modal-title').innerText = 'Edit Patient';
  document.getElementById('patient-id').value = patient.id;
  document.getElementById('patient-name').value = patient.name;
  document.getElementById('patient-age').value = patient.age;
  document.getElementById('patient-disease').value = patient.disease;
  document.getElementById('patient-bed').value = patient.bedAssigned;
  document.getElementById('patient-status').value = patient.status;
  
  openModal('patient-modal');
};

window.deletePatient = function(id) {
  if(confirm('Are you sure you want to delete this patient record?')) {
    patientsData = patientsData.filter(p => p.id !== id);
    localStorage.setItem('patients', JSON.stringify(patientsData));
    loadPatients();
    showToast('Deleted', 'Patient record removed', 'info');
  }
};
