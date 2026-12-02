import './style.css';

const getApiBaseUrl = () => {
  let url = import.meta.env.VITE_API_URL;
  if (url) {
    url = url.trim().replace(/\/+$/, "");
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }
    if (!url.endsWith("/api/public")) {
      if (url.endsWith("/api")) {
        url += "/public";
      } else {
        url += "/api/public";
      }
    }
    return url;
  }

  // Automatic detection when hosted on Render
  if (typeof window !== "undefined" && window.location.hostname.includes("onrender.com")) {
    return "https://cctv-vms-backend.onrender.com/api/public";
  }

  return `http://${window.location.hostname}:5000/api/public`;
};

const API_BASE = getApiBaseUrl();

const cameraSelect = document.getElementById('cameraSelect');
const cameraIdInput = document.getElementById('cameraId');
const locationInput = document.getElementById('locationName');
const currentHint = document.getElementById('currentHint');
const statusMsg = document.getElementById('statusMessage');
const btnSave = document.getElementById('saveBtn');
const refreshBtn = document.getElementById('refreshBtn');
const updaterForm = document.getElementById('updaterForm');

let camerasList = [];

function showStatus(type, message) {
  statusMsg.textContent = message;
  statusMsg.className = type ? `status-message ${type}` : 'status-message';
}

function updateCurrentHint(code) {
  const matched = camerasList.find((c) => String(c.camera_code) === String(code.trim()));
  if (matched && matched.location_name) {
    currentHint.textContent = `Current label: ${matched.location_name}`;
  } else {
    currentHint.textContent = '';
  }
}

async function fetchCameras() {
  refreshBtn.disabled = true;
  cameraSelect.disabled = true;
  cameraSelect.innerHTML = '<option value="">Loading registered cameras...</option>';

  try {
    const res = await fetch(`${API_BASE}/cameras`);
    const json = await res.json();
    camerasList = Array.isArray(json?.data) ? json.data : [];

    cameraSelect.innerHTML = '';
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = camerasList.length
      ? 'Choose from registered cameras...'
      : 'No cameras loaded — enter ID below';
    cameraSelect.appendChild(defaultOpt);

    camerasList.forEach((cam) => {
      const opt = document.createElement('option');
      opt.value = String(cam.camera_code);
      opt.textContent = `#${cam.camera_code} — ${cam.location_name || 'Unassigned zone'}`;
      cameraSelect.appendChild(opt);
    });
  } catch (err) {
    console.error('Failed to load public cameras:', err);
    cameraSelect.innerHTML = '<option value="">Lookup unavailable — enter ID below</option>';
    camerasList = [];
  } finally {
    cameraSelect.disabled = false;
    refreshBtn.disabled = false;
  }
}

cameraSelect.addEventListener('change', () => {
  const code = cameraSelect.value;
  cameraIdInput.value = code;
  showStatus('', '');
  const matched = camerasList.find((c) => String(c.camera_code) === String(code));
  locationInput.value = matched?.location_name || '';
  updateCurrentHint(code);
});

cameraIdInput.addEventListener('input', () => {
  const val = cameraIdInput.value.trim();
  const matched = camerasList.find((c) => String(c.camera_code) === val);
  cameraSelect.value = matched ? String(matched.camera_code) : '';
  updateCurrentHint(val);
  showStatus('', '');
});

locationInput.addEventListener('input', () => {
  showStatus('', '');
});

refreshBtn.addEventListener('click', fetchCameras);

updaterForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cameraId = cameraIdInput.value.trim();
  const locationName = locationInput.value.trim();

  showStatus('', '');

  if (!cameraId) {
    showStatus('error', 'Please select or enter a Camera ID.');
    return;
  }

  if (!locationName) {
    showStatus('error', 'Please enter a new Location Name.');
    return;
  }

  btnSave.disabled = true;
  btnSave.textContent = 'Saving...';

  try {
    const res = await fetch(`${API_BASE}/cameras/${encodeURIComponent(cameraId)}/location`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ location_name: locationName }),
    });

    const json = await res.json();

    if (res.status === 404 || json.message === 'Camera not found') {
      showStatus('error', 'Camera ID does not exist.');
    } else if (res.ok && json.status === 'success') {
      showStatus('success', `Updated camera #${cameraId} to "${locationName}".`);
      cameraIdInput.value = '';
      locationInput.value = '';
      cameraSelect.value = '';
      currentHint.textContent = '';
      await fetchCameras();
    } else {
      showStatus('error', json.message || 'Failed to update camera location.');
    }
  } catch (error) {
    console.error('Failed to update camera location', error);
    showStatus('error', 'Error: Cannot connect to the server.');
  } finally {
    btnSave.disabled = false;
    btnSave.textContent = 'Save location';
  }
});

fetchCameras();
