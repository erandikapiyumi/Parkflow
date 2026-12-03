const slotsGrid = document.getElementById('slotsGrid');
const slotSelect = document.getElementById('slotSelect');
const bookingForm = document.getElementById('bookingForm');
const alertBox = document.getElementById('alertBox');
const submitBtn = document.getElementById('submitBtn');

const STORAGE_KEY = 'parkflow_frontend_slots_v1';

const DEFAULT_SLOTS = [
  { id: 1, slot_number: 'A-1', status: 'available' },
  { id: 2, slot_number: 'A-2', status: 'available' },
  { id: 3, slot_number: 'A-3', status: 'reserved' },
  { id: 4, slot_number: 'A-4', status: 'available' },
  { id: 5, slot_number: 'B-1', status: 'available' },
  { id: 6, slot_number: 'B-2', status: 'reserved' },
  { id: 7, slot_number: 'B-3', status: 'available' },
  { id: 8, slot_number: 'B-4', status: 'available' },
];

function getSlotsState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (_) {
      // Fallback to default slots if stored data is corrupted
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SLOTS));
  return [...DEFAULT_SLOTS];
}

function saveSlotsState(slots) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
}

function showAlert(message, type = 'success') {
  alertBox.className = 'mb-4 p-3.5 rounded-xl text-xs font-medium border transition-all';
  if (type === 'success') {
    alertBox.classList.add('bg-emerald-500/15', 'border-emerald-500/30', 'text-emerald-300');
  } else {
    alertBox.classList.add('bg-rose-500/15', 'border-rose-500/30', 'text-rose-300');
  }
  alertBox.textContent = message;
  alertBox.classList.remove('hidden');
}

function highlightSelectedCard(slotId) {
  document.querySelectorAll('.slot-card').forEach((card) => {
    const isSelected = String(card.dataset.slotId) === String(slotId);
    card.classList.toggle('ring-2', isSelected);
    card.classList.toggle('ring-cyan-400', isSelected);
  });
}

function renderSlots() {
  const slots = getSlotsState();
  slotsGrid.innerHTML = '';
  slotSelect.innerHTML = '<option value="">-- Choose an Available Slot --</option>';

  let availableCount = 0;

  slots.forEach((slot) => {
    const isAvailable = slot.status === 'available';

    const card = document.createElement('div');
    card.dataset.slotId = slot.id;
    card.className = `slot-card p-5 rounded-2xl border flex flex-col justify-between items-center transition duration-200 ${
      isAvailable
        ? 'bg-slate-900/80 border-emerald-500/40 hover:border-emerald-400 hover:bg-slate-800 cursor-pointer'
        : 'bg-slate-900/40 border-rose-500/30 opacity-75 cursor-not-allowed'
    }`;

    card.innerHTML = `
      <div class="text-3xl mb-2">${isAvailable ? '🚘' : '🚫'}</div>
      <h3 class="text-xl font-extrabold tracking-wide ${isAvailable ? 'text-white' : 'text-slate-400'}">${slot.slot_number}</h3>
      <span class="mt-3 text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${
        isAvailable
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
      }">
        ${slot.status}
      </span>
    `;

    if (isAvailable) {
      availableCount++;

      card.addEventListener('click', () => {
        slotSelect.value = String(slot.id);
        highlightSelectedCard(slot.id);
      });

      const opt = document.createElement('option');
      opt.value = String(slot.id);
      opt.textContent = `${slot.slot_number} (Available)`;
      slotSelect.appendChild(opt);
    }

    slotsGrid.appendChild(card);
  });

  if (availableCount === 0) {
    slotSelect.innerHTML = '<option value="">-- No Available Slots Right Now --</option>';
  }
}

slotSelect.addEventListener('change', () => {
  highlightSelectedCard(slotSelect.value);
});

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  alertBox.classList.add('hidden');

  const slotId = Number(slotSelect.value);
  const driverName = document.getElementById('driverName').value.trim();
  const vehicleNumber = document.getElementById('vehicleNumber').value.trim().toUpperCase();
  const visitDate = document.getElementById('visitDate').value;

  if (!slotId || !driverName || !vehicleNumber || !visitDate) {
    showAlert('කරුණාකර slot එකක් සහ අනෙකුත් විස්තර සම්පූර්ණ කරන්න.', 'error');
    return;
  }

  const slots = getSlotsState();
  const targetSlot = slots.find((s) => Number(s.id) === slotId);

  if (!targetSlot || targetSlot.status !== 'available') {
    showAlert('තෝරාගත් slot එක දැනටමත් reserve කර ඇත.', 'error');
    renderSlots();
    return;
  }

  targetSlot.status = 'reserved';
  saveSlotsState(slots);

  const passCode = `PRK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  showAlert(`Reservation Confirmed! Slot ${targetSlot.slot_number} — Pass Code: ${passCode}`, 'success');

  bookingForm.reset();
  document.getElementById('visitDate').min = new Date().toISOString().split('T')[0];
  highlightSelectedCard('');
  renderSlots();
});

document.getElementById('visitDate').min = new Date().toISOString().split('T')[0];
renderSlots();