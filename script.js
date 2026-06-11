// ===========================
//  SLIDE NAVIGATION
// ===========================

let currentSlide = 0;
const totalSlides = 4;
let isAnimating = false;

const slidesWrapper = document.getElementById('slidesWrapper');
const slides = document.querySelectorAll('.slide');
const dots   = document.querySelectorAll('.dot');
const counter = document.getElementById('slideCounter');
const arrowLeft  = document.getElementById('arrowLeft');
const arrowRight = document.getElementById('arrowRight');

function goToSlide(index) {
  if (isAnimating || index === currentSlide) return;
  if (index < 0 || index >= totalSlides) return;

  isAnimating = true;

  const direction = index > currentSlide ? 1 : -1;
  const oldSlide  = slides[currentSlide];
  const newSlide  = slides[index];

  // Set incoming slide off-screen
  newSlide.style.transform = `translateX(${direction * 100}%)`;
  newSlide.style.opacity   = '0';
  newSlide.classList.add('active');

  // Force reflow
  void newSlide.offsetWidth;

  // Animate outgoing
  oldSlide.style.transform = `translateX(${direction * -100}%)`;
  oldSlide.style.opacity   = '0';
  oldSlide.style.transition = 'opacity 0.7s cubic-bezier(.77,0,.175,1), transform 0.7s cubic-bezier(.77,0,.175,1)';

  // Animate incoming
  newSlide.style.transition = 'opacity 0.7s cubic-bezier(.77,0,.175,1), transform 0.7s cubic-bezier(.77,0,.175,1)';
  newSlide.style.transform  = 'translateX(0)';
  newSlide.style.opacity    = '1';

  setTimeout(() => {
    oldSlide.classList.remove('active');
    oldSlide.style.transform  = '';
    oldSlide.style.opacity    = '';
    oldSlide.style.transition = '';
    newSlide.style.transition = '';

    currentSlide = index;
    isAnimating  = false;
    updateUI();
  }, 720);

  // Update dots immediately for visual feedback
  dots.forEach((d, i) => d.classList.toggle('active', i === index));
  counter.textContent = `${index + 1} / ${totalSlides}`;
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

function updateUI() {
  dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  counter.textContent = `${currentSlide + 1} / ${totalSlides}`;
  arrowLeft.style.opacity  = currentSlide === 0 ? '0.3' : '1';
  arrowRight.style.opacity = currentSlide === totalSlides - 1 ? '0.3' : '1';
}

// Dot navigation
dots.forEach((dot, i) => {
  dot.addEventListener('click', () => goToSlide(i));
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (document.querySelector('.modal-overlay.open')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextSlide();
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prevSlide();
});

// Touch / Swipe support
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  if (document.querySelector('.modal-overlay.open')) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
    if (dx < 0) nextSlide();
    else prevSlide();
  }
}, { passive: true });

// Mouse wheel support
let wheelCooldown = false;
document.addEventListener('wheel', (e) => {
  if (document.querySelector('.modal-overlay.open')) return;
  if (wheelCooldown) return;
  wheelCooldown = true;
  if (e.deltaY > 0) nextSlide();
  else prevSlide();
  setTimeout(() => { wheelCooldown = false; }, 900);
}, { passive: true });

// Init UI
updateUI();


// ===========================
//  MODAL FUNCTIONS
// ===========================

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Load saved data
    const num = id.replace('modal', '');
    loadModalData(parseInt(num));
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function closeModalOutside(event, id) {
  if (event.target === event.currentTarget) {
    closeModal(id);
  }
}

// Close modal with ESC key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }
});

// ===========================
//  SAVE & LOAD BIODATA
// ===========================

function saveModal(num) {
  const name  = document.getElementById(`m${num}-name`).value.trim();
  const kelas = document.getElementById(`m${num}-kelas`).value.trim();
  const role  = document.getElementById(`m${num}-role`).value.trim();
  const hobi  = document.getElementById(`m${num}-hobi`).value.trim();
  const cita  = document.getElementById(`m${num}-cita`).value.trim();
  const motto = document.getElementById(`m${num}-motto`).value.trim();

  // Update card display
  const nameDisplay = document.getElementById(`name${num}-display`);
  const roleDisplay = document.getElementById(`role${num}-display`);

  if (nameDisplay) nameDisplay.textContent = name || `Anggota ${num}`;
  if (roleDisplay) roleDisplay.textContent = (kelas ? kelas : '') + (role ? ` • ${role}` : '') || 'Kelas & Jabatan';

  // Save to localStorage
  const data = { name, kelas, role, hobi, cita, motto };
  try {
    localStorage.setItem(`member_${num}`, JSON.stringify(data));
  } catch(e) {
    // localStorage might not be available
  }

  // Show success feedback
  const btn = document.querySelector(`#modal${num} .btn-save`);
  if (btn) {
    const original = btn.textContent;
    btn.textContent = '✅ Biodata Tersimpan!';
    btn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      closeModal(`modal${num}`);
    }, 1500);
  }
}

function loadModalData(num) {
  try {
    const saved = localStorage.getItem(`member_${num}`);
    if (!saved) return;
    const data = JSON.parse(saved);
    const fields = ['name','kelas','role','hobi','cita','motto'];
    fields.forEach(f => {
      const el = document.getElementById(`m${num}-${f}`);
      if (el && data[f]) el.value = data[f];
    });
  } catch(e) {
    // ignore
  }
}

// Load all saved data on startup (update card displays)
function loadAllSaved() {
  for (let i = 1; i <= 6; i++) {
    try {
      const saved = localStorage.getItem(`member_${i}`);
      if (!saved) continue;
      const data = JSON.parse(saved);
      const nameDisplay = document.getElementById(`name${i}-display`);
      const roleDisplay = document.getElementById(`role${i}-display`);
      if (nameDisplay && data.name)  nameDisplay.textContent = data.name;
      if (roleDisplay) {
        const r = (data.kelas || '') + (data.role ? ` • ${data.role}` : '');
        if (r.trim()) roleDisplay.textContent = r.trim();
      }
    } catch(e) {
      // ignore
    }
  }
}

loadAllSaved();