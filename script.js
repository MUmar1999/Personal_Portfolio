function switchTab(id, type) {
  const imgSlot = document.getElementById('img-slot-' + id);
  const vidSlot = document.getElementById('vid-slot-' + id);
  const tabs = document.querySelectorAll('#media-' + id + ' .media-tab');
  if (type === 'image') {
    imgSlot.classList.remove('hidden');
    vidSlot.classList.add('hidden');
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
  } else {
    imgSlot.classList.add('hidden');
    vidSlot.classList.remove('hidden');
    tabs[0].classList.remove('active');
    tabs[1].classList.add('active');
  }
}

function handleImage(event, id) {
  const file = event.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const preview = document.getElementById('img-preview-' + id);
  const ph = document.getElementById('img-ph-' + id);
  preview.src = url;
  preview.style.display = 'block';
  ph.style.display = 'none';
}

function handleVideo(event, id) {
  const file = event.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const preview = document.getElementById('vid-preview-' + id);
  const ph = document.getElementById('vid-ph-' + id);
  preview.src = url;
  preview.style.display = 'block';
  ph.style.display = 'none';
}

// CV Modal
function openCV() {
  document.getElementById('cvOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCV(event) {
  if (event && event.target !== document.getElementById('cvOverlay')) return;
  _closeCV();
}
function _closeCV() {
  document.getElementById('cvOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') _closeCV();
});
