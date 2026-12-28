// Apna naam yahan likhein, footer mein nazar aayega. Example: 'Ali Khan'
const CREATOR_NAME = 'Huzaifa Ghouri';

// Default 4.0 grading scale
const DEFAULT_GRADE_SCALE = [
    { letter: 'A',  points: 4.0 },
    { letter: 'A-', points: 3.7 },
    { letter: 'B+', points: 3.3 },
    { letter: 'B',  points: 3.0 },
    { letter: 'B-', points: 2.7 },
    { letter: 'C+', points: 2.3 },
    { letter: 'C',  points: 2.0 },
    { letter: 'C-', points: 1.7 },
    { letter: 'D+', points: 1.3 },
    { letter: 'D',  points: 1.0 },
    { letter: 'F',  points: 0.0 }
];

// LocalStorage Keys
const STORAGE_KEYS = {
    THEME: 'unigpa_theme',
    DATA: 'unigpa_data',
    SCALE: 'unigpa_grade_scale'
};

/**
 * Load saved grading scale from localStorage or fall back to default
 */
function loadSavedScale() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.SCALE);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length === DEFAULT_GRADE_SCALE.length) {
                return DEFAULT_GRADE_SCALE.map((d, i) => {
                    const p = Number(parsed[i] && parsed[i].points);
                    return { letter: d.letter, points: p >= 0 && p <= 4 ? p : d.points };
                });
            }
        }
    } catch (e) {
        console.warn('Could not load saved grading scale:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_GRADE_SCALE));
}

// State
let gradeScale = loadSavedScale();
let courseCounter = 0;

// DOM Elements
const coursesContainer = document.getElementById('courses-container');
const addCourseBtn = document.getElementById('add-course-btn');
const togglePrevious = document.getElementById('toggle-previous');
const previousRecordBody = document.getElementById('previous-record-body');
const prevCgpaInput = document.getElementById('prev-cgpa');
const prevCreditsInput = document.getElementById('prev-credits');
const prevCgpaError = document.getElementById('prev-cgpa-error');
const resetAllBtn = document.getElementById('reset-all-btn');
const courseCountBadge = document.getElementById('course-count-badge');
const copyResultBtn = document.getElementById('copy-result-btn');

// Results DOM
const resultCgpaEl = document.getElementById('result-cgpa');
const resultSgpaEl = document.getElementById('result-sgpa');
const resultTotalCreditsEl = document.getElementById('result-total-credits');
const detailCurrentCreditsEl = document.getElementById('detail-current-credits');
const detailCurrentPointsEl = document.getElementById('detail-current-points');
const detailPrevCreditsEl = document.getElementById('detail-prev-credits');
const cgpaProgressBar = document.getElementById('cgpa-progress-bar');
const statusBadge = document.getElementById('status-badge');

// Modal DOM
const legendModal = document.getElementById('legend-modal');
const openLegendBtn = document.getElementById('open-legend-btn');
const closeLegendBtn = document.getElementById('close-legend-btn');
const saveLegendBtn = document.getElementById('save-legend-btn');
const resetScaleBtn = document.getElementById('reset-scale-btn');
const legendGrid = document.getElementById('legend-grid');

// Theme Toggle
const themeToggleBtn = document.getElementById('theme-toggle-btn');

/**
 * Show a clean toast notification instead of alert()
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bgClass = type === 'error'
        ? 'bg-rose-600 text-white'
        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900';
    toast.className = `${bgClass} px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2 animate-fade-in pointer-events-auto`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 2500);
}

/**
 * Generate <option> elements HTML for the grade dropdown
 */
function getGradeOptionsHTML(selectedLetter = '') {
    let html = `<option value="" ${selectedLetter === '' ? 'selected' : ''}>Select Grade</option>`;
    gradeScale.forEach(item => {
        const isSelected = item.letter === selectedLetter ? 'selected' : '';
        html += `<option value="${item.letter}" ${isSelected}>${item.letter} (${item.points.toFixed(2).replace(/0$/, '')})</option>`;
    });
    return html;
}

/**
 * Add a new course row to the DOM
 */
function addCourseRow(name = '', credits = '3', grade = '') {
    courseCounter++;
    const row = document.createElement('div');
    row.className = 'course-row grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 sm:p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 sm:bg-transparent sm:dark:bg-transparent border border-slate-200/80 dark:border-slate-800 sm:border-0 animate-fade-in items-center';
    row.dataset.id = courseCounter;

    row.innerHTML = `
        <div class="sm:col-span-5">
            <label class="block sm:hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Course Name</label>
            <input 
                type="text" 
                placeholder="Course ${coursesContainer.children.length + 1} (Optional)" 
                aria-label="Course name"
                class="course-name w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition"
            >
        </div>
        <div class="grid grid-cols-2 sm:contents gap-3">
            <div class="sm:col-span-3">
                <label class="block sm:hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Credits</label>
                <select aria-label="Credit hours" class="course-credits w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition">
                    ${[1, 2, 3, 4, 5, 6].map(c => `<option value="${c}" ${String(c) === String(credits) ? 'selected' : ''}>${c} Credit${c > 1 ? 's' : ''}</option>`).join('')}
                </select>
            </div>
            <div class="sm:col-span-3">
                <label class="block sm:hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Grade</label>
                <select aria-label="Grade" class="course-grade w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 transition">
                    ${getGradeOptionsHTML(grade)}
                </select>
            </div>
        </div>
        <div class="sm:col-span-1 flex justify-end sm:justify-center">
            <button type="button" class="delete-row-btn inline-flex items-center gap-1 sm:gap-0 px-3 py-1.5 sm:p-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition" title="Remove course" aria-label="Remove course">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
                <span class="sm:hidden">Remove</span>
            </button>
        </div>
    `;

    // Attach listeners for real-time calculation
    row.querySelector('.course-name').value = name;
    row.querySelector('.course-name').addEventListener('input', saveData);
    row.querySelector('.course-credits').addEventListener('change', calculateGPA);
    row.querySelector('.course-grade').addEventListener('change', calculateGPA);
    row.querySelector('.delete-row-btn').addEventListener('click', () => {
        if (coursesContainer.children.length <= 1) {
            showToast('At least one course row is required.', 'error');
            return;
        }
        row.remove();
        renumberCourses();
        updateCourseCountBadge();
        calculateGPA();
    });

    coursesContainer.appendChild(row);
    updateCourseCountBadge();
    calculateGPA();
}

function renumberCourses() {
    coursesContainer.querySelectorAll('.course-name').forEach((el, i) => {
        el.placeholder = `Course ${i + 1} (Optional)`;
    });
}

let loading = false;

function saveData() {
    if (loading) return;
    const data = {
        usePrev: togglePrevious.checked,
        cgpa: prevCgpaInput.value,
        credits: prevCreditsInput.value,
        courses: [...document.querySelectorAll('.course-row')].map(r => [
            r.querySelector('.course-name').value,
            r.querySelector('.course-credits').value,
            r.querySelector('.course-grade').value
        ])
    };
    try { localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data)); } catch (e) {}
}

function loadData() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(STORAGE_KEYS.DATA)); } catch (e) {}
    loading = true;
    if (data && Array.isArray(data.courses) && data.courses.length) {
        togglePrevious.checked = data.usePrev !== false;
        previousRecordBody.classList.toggle('hidden', !togglePrevious.checked);
        prevCgpaInput.value = data.cgpa || '';
        prevCreditsInput.value = data.credits || '';
        data.courses.forEach(c => addCourseRow(...c));
    } else {
        for (let i = 0; i < 4; i++) addCourseRow();
    }
    loading = false;
    calculateGPA();
}

/**
 * Update course count badge text
 */
function updateCourseCountBadge() {
    const count = coursesContainer.children.length;
    courseCountBadge.textContent = `${count} Course${count === 1 ? '' : 's'}`;
}

/**
 * Refresh grade dropdown labels in all existing rows (used after editing grade scale)
 */
function refreshAllGradeDropdowns() {
    document.querySelectorAll('.course-grade').forEach(select => {
        const currentValue = select.value;
        select.innerHTML = getGradeOptionsHTML(currentValue);
    });
}

/**
 * Core Calculation Logic for SGPA and CGPA
 */
function calculateGPA() {
    let currentCredits = 0;
    let currentPoints = 0;

    const gradeMap = {};
    gradeScale.forEach(item => {
        gradeMap[item.letter] = parseFloat(item.points);
    });

    // 1. Calculate Current Semester
    document.querySelectorAll('.course-row').forEach(row => {
        const credits = parseFloat(row.querySelector('.course-credits').value) || 0;
        const gradeLetter = row.querySelector('.course-grade').value;

        if (gradeLetter !== '' && gradeMap.hasOwnProperty(gradeLetter)) {
            currentCredits += credits;
            currentPoints += credits * gradeMap[gradeLetter];
        }
    });

    const sgpa = currentCredits > 0 ? (currentPoints / currentCredits) : 0;

    // 2. Include Previous Academic Record if enabled
    let prevCredits = 0;
    let prevPoints = 0;

    if (togglePrevious.checked) {
        const rawPrevCgpa = prevCgpaInput.value.trim();
        const rawPrevCredits = prevCreditsInput.value.trim();

        const parsedCgpa = parseFloat(rawPrevCgpa);
        const parsedCredits = parseFloat(rawPrevCredits);

        // Validate Previous CGPA range
        if (rawPrevCgpa !== '' && (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 4)) {
            prevCgpaError.classList.remove('hidden');
            prevCgpaInput.classList.add('border-rose-500');
        } else {
            prevCgpaError.classList.add('hidden');
            prevCgpaInput.classList.remove('border-rose-500');

            if (!isNaN(parsedCgpa) && parsedCredits > 0) {
                prevCredits = parsedCredits;
                prevPoints = parsedCgpa * parsedCredits;
            }
        }
    } else {
        prevCgpaError.classList.add('hidden');
        prevCgpaInput.classList.remove('border-rose-500');
    }

    const hint = document.getElementById('prev-hint');
    let message = '';
    if (togglePrevious.checked) {
        const c = prevCgpaInput.value.trim(), h = prevCreditsInput.value.trim();
        if (h !== '' && !(parseFloat(h) > 0)) message = 'Credit hours must be greater than 0.';
        else if (!c !== !h) message = 'Enter both previous CGPA and credit hours to include them.';
    }
    hint.textContent = message;
    hint.classList.toggle('hidden', !message);

    // 3. Calculate Combined CGPA
    const totalCredits = prevCredits + currentCredits;
    const totalPoints = prevPoints + currentPoints;
    const cgpa = totalCredits > 0 ? (totalPoints / totalCredits) : 0;

    // 4. Update UI
    resultSgpaEl.textContent = sgpa.toFixed(2);
    resultCgpaEl.textContent = cgpa.toFixed(2);
    resultTotalCreditsEl.textContent = Number.isInteger(totalCredits) ? totalCredits : totalCredits.toFixed(1);
    detailCurrentCreditsEl.textContent = Number.isInteger(currentCredits) ? currentCredits : currentCredits.toFixed(1);
    detailCurrentPointsEl.textContent = currentPoints.toFixed(2);
    detailPrevCreditsEl.textContent = Number.isInteger(prevCredits) ? prevCredits : prevCredits.toFixed(1);

    // Progress bar (percentage of 4.0)
    const percentage = Math.min(100, Math.max(0, (cgpa / 4.0) * 100));
    cgpaProgressBar.style.width = `${percentage}%`;

    // Dynamic Status Badge
    if (totalCredits === 0) {
        statusBadge.textContent = 'Waiting';
        statusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/20 text-slate-300 border border-slate-500/30';
    } else if (cgpa >= 3.5) {
        statusBadge.textContent = 'Excellent';
        statusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    } else if (cgpa >= 3.0) {
        statusBadge.textContent = 'Good Standing';
        statusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/30';
    } else if (cgpa >= 2.0) {
        statusBadge.textContent = 'Satisfactory';
        statusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30';
    } else {
        statusBadge.textContent = 'Needs Focus';
        statusBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30';
    }

    saveData();
}

/**
 * Render Grading Scale Editor inside Modal
 */
function renderLegendModal() {
    legendGrid.innerHTML = '';
    gradeScale.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700';
        div.innerHTML = `
            <span class="font-bold text-slate-800 dark:text-slate-100 w-8">${item.letter}</span>
            <input 
                type="number" 
                step="0.01" min="0" max="4" 
                value="${item.points}" 
                data-index="${index}"
                class="scale-input w-20 px-2 py-1 text-right rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            >
        `;
        legendGrid.appendChild(div);
    });
}

// Event Listeners
addCourseBtn.addEventListener('click', () => addCourseRow());

togglePrevious.addEventListener('change', () => {
    if (togglePrevious.checked) {
        previousRecordBody.classList.remove('hidden');
    } else {
        previousRecordBody.classList.add('hidden');
    }
    calculateGPA();
});

prevCgpaInput.addEventListener('input', calculateGPA);
prevCreditsInput.addEventListener('input', calculateGPA);

resetAllBtn.addEventListener('click', () => {
    prevCgpaInput.value = '';
    prevCreditsInput.value = '';
    coursesContainer.innerHTML = '';
    for (let i = 0; i < 4; i++) {
        addCourseRow();
    }
    calculateGPA();
    showToast('Calculator reset.');
});

copyResultBtn.addEventListener('click', async () => {
    const text = `GPA & CGPA Summary:\n• Updated CGPA: ${resultCgpaEl.textContent} / 4.00\n• Current SGPA: ${resultSgpaEl.textContent}\n• Total Credit Hours: ${resultTotalCreditsEl.textContent}`;
    try {
        await navigator.clipboard.writeText(text);
        showToast('Summary copied to clipboard!');
    } catch (err) {
        showToast('Could not copy text.', 'error');
    }
});

// Modal Controls
function openLegendModal() {
    renderLegendModal();
    legendModal.classList.remove('hidden');
    legendModal.classList.add('flex');
}
function closeLegendModal() {
    legendModal.classList.add('hidden');
    legendModal.classList.remove('flex');
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLegendModal(); });
openLegendBtn.addEventListener('click', openLegendModal);
closeLegendBtn.addEventListener('click', closeLegendModal);
legendModal.addEventListener('click', (e) => {
    if (e.target === legendModal) closeLegendModal();
});

saveLegendBtn.addEventListener('click', () => {
    document.querySelectorAll('.scale-input').forEach(input => {
        const idx = parseInt(input.dataset.index, 10);
        const val = parseFloat(input.value);
        if (!isNaN(val) && val >= 0 && val <= 4) {
            gradeScale[idx].points = val;
        }
    });
    try {
        localStorage.setItem(STORAGE_KEYS.SCALE, JSON.stringify(gradeScale));
    } catch (e) {
        console.warn('Could not save grading scale:', e);
    }
    refreshAllGradeDropdowns();
    calculateGPA();
    closeLegendModal();
    showToast('Grading scale updated!');
});

resetScaleBtn.addEventListener('click', () => {
    gradeScale = JSON.parse(JSON.stringify(DEFAULT_GRADE_SCALE));
    try {
        localStorage.removeItem(STORAGE_KEYS.SCALE);
    } catch (e) {
        console.warn('Could not clear saved grading scale:', e);
    }
    renderLegendModal();
    refreshAllGradeDropdowns();
    calculateGPA();
    showToast('Default 4.0 scale restored.');
});

// Dark / Light Mode Toggle with localStorage persistence
themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    try {
        localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch (e) {
        console.warn('Could not save theme preference:', e);
    }
});

if (CREATOR_NAME) {
    const line = document.getElementById('creator-line');
    line.textContent = `© ${new Date().getFullYear()} Made by ${CREATOR_NAME}`;
    line.classList.remove('hidden');
}

loadData();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
