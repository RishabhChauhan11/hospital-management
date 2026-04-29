// dashboard.js

document.addEventListener('DOMContentLoaded', () => {
  // Let app.js finish init Dummy Data if needed.
  setTimeout(() => {
    updateDashboardMetrics();
    renderChart();
  }, 100);
});

function updateDashboardMetrics() {
  const patientsStr = localStorage.getItem('patients');
  const doctorsStr = localStorage.getItem('doctors');
  
  const patients = patientsStr ? JSON.parse(patientsStr) : [];
  const doctors = doctorsStr ? JSON.parse(doctorsStr) : [];

  // Total patients
  document.getElementById('total-patients').innerText = patients.length;
  
  // Available beds
  // Count how many patients have a bed assigned
  const occupiedBeds = patients.filter(p => p.bedAssigned === 'Yes').length;
  const availableBeds = TOTAL_BEDS - occupiedBeds;
  document.getElementById('available-beds').innerHTML = `${availableBeds} <span style="font-size: 0.9rem; color: var(--text-secondary);font-weight: 400;">/ ${TOTAL_BEDS}</span>`;

  const bedProgress = document.getElementById('bed-progress');
  if(bedProgress) {
    const percentage = (availableBeds / TOTAL_BEDS) * 100;
    bedProgress.style.width = `${percentage}%`;
    if(percentage < 20) bedProgress.style.background = 'var(--danger-color)';
    else if(percentage < 50) bedProgress.style.background = 'var(--warning-color)';
    else bedProgress.style.background = 'var(--success-color)';
  }

  // Total doctors
  document.getElementById('total-doctors').innerText = doctors.length;
}

function renderChart() {
  const ctx = document.getElementById('patientsChart');
  if(!ctx) return;
  
  // Determine if it's dark theme for chart colors
  const isDark = document.body.classList.contains('dark-theme');
  const textColor = isDark ? '#adb5bd' : '#6c757d';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: 'Admitted Patients',
          data: [12, 19, 15, 25, 22, 10, 8],
          backgroundColor: '#0d6efd',
          borderRadius: 6,
          barPercentage: 0.6
        },
        {
          label: 'Discharged Patients',
          data: [8, 15, 10, 18, 20, 14, 5],
          backgroundColor: '#20c997',
          borderRadius: 6,
          barPercentage: 0.6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: textColor,
            font: { family: "'Poppins', sans-serif" }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        x: {
          grid: { display: false },
          ticks: { color: textColor }
        }
      }
    }
  });

  // Watch for theme changes to update chart colors dynamically
  document.getElementById('theme-toggle').addEventListener('click', () => {
    setTimeout(() => {
      const isDarkNow = document.body.classList.contains('dark-theme');
      const newTextColor = isDarkNow ? '#adb5bd' : '#6c757d';
      const newGridColor = isDarkNow ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
      
      chart.options.plugins.legend.labels.color = newTextColor;
      chart.options.scales.x.ticks.color = newTextColor;
      chart.options.scales.y.ticks.color = newTextColor;
      chart.options.scales.y.grid.color = newGridColor;
      
      chart.update();
    }, 50);
  });
}
