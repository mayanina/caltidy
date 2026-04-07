let events = [];
let selectedFile = null;

// DOM refs
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileBtn = document.getElementById('file-btn');
const filePreview = document.getElementById('file-preview');
const textInput = document.getElementById('text-input');
const extractBtn = document.getElementById('extract-btn');
const loading = document.getElementById('loading');
const inputSection = document.getElementById('input-section');
const resultsSection = document.getElementById('results-section');
const eventsTbody = document.getElementById('events-tbody');
const eventCount = document.getElementById('event-count');
const confirmBtn = document.getElementById('confirm-btn');
const selectAll = document.getElementById('select-all');
const aiInstruction = document.getElementById('ai-instruction');
const aiApply = document.getElementById('ai-apply');
const selectedCount = document.getElementById('selected-count');
const clearBtn = document.getElementById('clear-btn');

// ─── File Handling ───────────────────────────────────────────────────────────

fileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fileInput.click();
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files[0]) setFile(e.target.files[0]);
});

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', (e) => {
  if (!dropZone.contains(e.relatedTarget)) {
    dropZone.classList.remove('drag-over');
  }
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
});

function setFile(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
  if (!allowedTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
    alert('Please upload an image (JPEG, PNG, GIF, WebP) or a PDF file.');
    return;
  }
  selectedFile = file;
  filePreview.classList.remove('hidden');
  filePreview.innerHTML = `
    <span class="file-name">📄 ${escHtml(file.name)}</span>
    <button class="remove-file" type="button" title="Remove">✕</button>
  `;
  filePreview.querySelector('.remove-file').addEventListener('click', removeFile);
}

function removeFile() {
  selectedFile = null;
  filePreview.classList.add('hidden');
  fileInput.value = '';
}

// ─── Extract Events ──────────────────────────────────────────────────────────

extractBtn.addEventListener('click', extractEvents);

async function extractEvents() {
  const text = textInput.value.trim();
  if (!selectedFile && !text) {
    dropZone.classList.add('flash');
    setTimeout(() => dropZone.classList.remove('flash'), 600);
    return;
  }

  const formData = new FormData();
  if (selectedFile) formData.append('file', selectedFile);
  if (text) formData.append('text', text);

  setLoading(true);
  try {
    const res = await fetch('/api/extract', { method: 'POST', body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);

    events = (data.events || []).map(e => ({ ...e, selected: true, uid: crypto.randomUUID(), sequence: 0 }));
    if (events.length === 0) {
      alert('No events were found in the provided content.');
      return;
    }

    render();
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert('Error extracting events: ' + err.message);
  } finally {
    setLoading(false);
  }
}

function setLoading(on) {
  loading.classList.toggle('hidden', !on);
  extractBtn.disabled = on;
  extractBtn.textContent = on ? 'Building…' : 'Build My Calendar →';
}

// ─── Render ──────────────────────────────────────────────────────────────────

function render() {
  eventCount.textContent = `${events.length} event${events.length !== 1 ? 's' : ''}`;
  renderTable();
  updateConfirmBtn();
  updateSelectAll();
}

function updateConfirmBtn() {
  const count = events.filter(e => e.selected).length;
  confirmBtn.textContent = `Confirm & Download ICS (${count})`;
  confirmBtn.disabled = count === 0;
  selectedCount.textContent = `${count} of ${events.length} selected`;
}

function updateSelectAll() {
  const total = events.length;
  const checked = events.filter(e => e.selected).length;
  selectAll.checked = checked === total;
  selectAll.indeterminate = checked > 0 && checked < total;
}

function renderTable() {
  eventsTbody.innerHTML = '';
  events.forEach((event, idx) => {
    const tr = document.createElement('tr');
    tr.dataset.id = event.id;

    const timeDisplay = event.allDay ? 'All Day' : formatTimeRange(event.startTime, event.endTime);
    const notesContent = event.notes
      ? `<span class="note-text" title="${escHtml(event.notes)}">${escHtml(event.notes)}</span>`
      : '<span class="empty">—</span>';

    tr.innerHTML = `
      <td><input type="checkbox" class="event-check" ${event.selected ? 'checked' : ''}></td>
      <td data-field="date">${escHtml(event.date || '')}</td>
      <td data-field="title">${escHtml(event.title || '')}</td>
      <td data-field="time">${escHtml(timeDisplay)}</td>
      <td data-field="location">${event.location ? escHtml(event.location) : '<span class="empty">—</span>'}</td>
      <td data-field="notes" class="notes-col">${notesContent}</td>
      <td><button class="btn-delete" type="button" title="Delete event">✕</button></td>
    `;

    tr.querySelector('.event-check').addEventListener('change', (e) => {
      event.selected = e.target.checked;
      updateConfirmBtn();
      updateSelectAll();
    });

    tr.querySelector('.btn-delete').addEventListener('click', () => {
      events.splice(idx, 1);
      render();
    });

    tr.querySelectorAll('td[data-field]').forEach((td) => {
      td.addEventListener('click', () => {
        if (td.querySelector('input, textarea')) return;
        startInlineEdit(td, event);
      });
    });

    eventsTbody.appendChild(tr);
  });
}

// ─── Inline Editing ──────────────────────────────────────────────────────────

function startInlineEdit(td, event) {
  const field = td.dataset.field;

  if (field === 'time') {
    editTimeCell(td, event);
    return;
  }

  if (field === 'date') {
    td.innerHTML = `<input type="date" class="edit-input" value="${escHtml(event.date || '')}">`;
    const inp = td.querySelector('input');
    inp.focus();
    bindSave(inp, () => { event.date = inp.value; }, event);
    return;
  }

  // Generic text field
  const currentVal = event[field] || '';
  td.innerHTML = `<input type="text" class="edit-input" value="${escHtml(currentVal)}">`;
  const inp = td.querySelector('input');
  inp.focus();
  inp.select();
  bindSave(inp, () => { event[field] = inp.value; }, event);
}

function editTimeCell(td, event) {
  const startVal = event.startTime || '';
  const endVal = event.endTime || '';
  const isAllDay = event.allDay;

  td.innerHTML = `
    <label class="allday-label">
      <input type="checkbox" id="allday-${event.id}" ${isAllDay ? 'checked' : ''}> All Day
    </label>
    <div class="time-inputs" id="time-inputs-${event.id}" ${isAllDay ? 'style="display:none"' : ''}>
      <input type="time" value="${startVal}">
      <span>–</span>
      <input type="time" value="${endVal}">
    </div>
  `;

  const allDayCheck = td.querySelector(`#allday-${event.id}`);
  const timeInputsDiv = td.querySelector(`#time-inputs-${event.id}`);
  const [startInp, endInp] = td.querySelectorAll('input[type="time"]');

  allDayCheck.addEventListener('change', () => {
    event.allDay = allDayCheck.checked;
    timeInputsDiv.style.display = allDayCheck.checked ? 'none' : '';
    if (allDayCheck.checked) {
      event.startTime = null;
      event.endTime = null;
    }
  });

  const save = () => {
    event.allDay = allDayCheck.checked;
    if (!event.allDay) {
      event.startTime = startInp.value || null;
      event.endTime = endInp.value || null;
    }
    event.sequence = (event.sequence || 0) + 1;
    render();
  };

  [startInp, endInp].forEach((inp) => {
    inp.addEventListener('blur', () => setTimeout(save, 150));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') save();
      if (e.key === 'Escape') render();
    });
  });
}

function bindSave(inp, updateFn, event) {
  const save = () => { updateFn(); if (event) event.sequence = (event.sequence || 0) + 1; render(); };
  inp.addEventListener('blur', save);
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') render();
  });
}

// ─── AI Edit ─────────────────────────────────────────────────────────────────

aiApply.addEventListener('click', async () => {
  const instruction = aiInstruction.value.trim();
  if (!instruction) {
    alert('Please enter an instruction.');
    return;
  }
  if (events.length === 0) {
    alert('No events to edit.');
    return;
  }

  aiApply.disabled = true;
  aiApply.textContent = 'Applying...';

  try {
    const res = await fetch('/api/edit-events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events, instruction }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);

    const prevEvents = events;
    events = data.events.map((e, i) => {
      const prev = prevEvents[i];
      const changed = prev && (e.title !== prev.title || e.date !== prev.date ||
        e.startTime !== prev.startTime || e.endTime !== prev.endTime ||
        e.location !== prev.location || e.notes !== prev.notes);
      return {
        ...e,
        selected: prev ? prev.selected : true,
        uid: prev ? prev.uid : crypto.randomUUID(),
        sequence: prev ? (prev.sequence || 0) + (changed ? 1 : 0) : 0,
      };
    });
    render();
    aiInstruction.value = '';
    aiApply.textContent = '✓ Done';
    setTimeout(() => { aiApply.textContent = 'Apply'; aiApply.disabled = false; }, 1500);
  } catch (err) {
    alert('Error: ' + err.message);
    aiApply.textContent = 'Apply';
    aiApply.disabled = false;
  }
});

// ─── Clear / Start Over ──────────────────────────────────────────────────────

clearBtn.addEventListener('click', () => {
  events = [];
  selectedFile = null;
  filePreview.classList.add('hidden');
  fileInput.value = '';
  textInput.value = '';
  aiInstruction.value = '';
  resultsSection.classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ─── Select All ──────────────────────────────────────────────────────────────

selectAll.addEventListener('change', () => {
  events.forEach(e => { e.selected = selectAll.checked; });
  render();
});

// ─── Confirm & Download ICS ──────────────────────────────────────────────────

confirmBtn.addEventListener('click', async () => {
  const selected = events.filter(e => e.selected);
  if (selected.length === 0) {
    alert('No events selected. Check at least one event to export.');
    return;
  }

  const confirmed = confirm(
    `Generate an ICS file with ${selected.length} event${selected.length !== 1 ? 's' : ''}?\n\n` +
    'This file can be imported into Google Calendar or Apple Calendar.'
  );
  if (!confirmed) return;

  try {
    const res = await fetch('/api/generate-ics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: selected }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to generate ICS');
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildFilename(selected);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    alert('Error generating ICS: ' + err.message);
  }
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildFilename(selected) {
  const slug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (selected.length === 1) return slug(selected[0].title) + '.ics';

  const stopwords = new Set(['the','a','an','and','or','of','to','for','in','on','at','by','with','from','is','are','was','were','be','been','all','day','days','grade','grades']);
  const freq = {};
  selected.forEach(e => {
    e.title.toLowerCase().split(/\W+/).forEach(w => {
      if (w.length > 2 && !stopwords.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
  });
  const theme = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || 'events';
  return slug(theme) + '-' + selected.length + '-events.ics';
}

function formatDateLong(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}

function formatTimeRange(start, end) {
  if (!start) return '—';
  return end ? `${to12h(start)} – ${to12h(end)}` : to12h(start);
}

function to12h(time24) {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

