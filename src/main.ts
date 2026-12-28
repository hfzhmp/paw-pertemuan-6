import './style.css';
import { appConfig } from './config/env';
import { seedTasks } from './data/seed';
import type {
  FilterStatus,
  TaskItem,
  TaskPriority,
  TaskStats,
  TaskStatus,
} from './types/task';
import { findById, loadFromStorage, saveToStorage } from './utils/storage';

// Helper generic untuk memastikan elemen DOM tersedia dan bertipe tepat
function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Elemen tidak ditemukan: ${selector}`);
  }
  return element;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDate(isoDate: string): string {
  if (!isoDate) {
    return '-';
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// State aplikasi menggunakan primitive types, array, dan union type
const rawTasks = loadFromStorage<TaskItem[]>(appConfig.storageKey, seedTasks);
let tasks: TaskItem[] = Array.isArray(rawTasks) ? rawTasks : [...seedTasks];
let currentFilter: FilterStatus = 'all';
let searchQuery: string = '';
let editingTaskId: string | null = null;

// Referensi DOM
const appTitleEl = getElement<HTMLHeadingElement>('#app-title');
const appMetaEl = getElement<HTMLParagraphElement>('#app-meta');
const appAuthorEl = getElement<HTMLParagraphElement>('#app-author');
const appVersionEl = getElement<HTMLSpanElement>('#app-version');

const statTotalEl = getElement<HTMLElement>('#stat-total');
const statPendingEl = getElement<HTMLElement>('#stat-pending');
const statDoneEl = getElement<HTMLElement>('#stat-done');

const formEl = getElement<HTMLFormElement>('#task-form');
const formHeadingEl = getElement<HTMLHeadingElement>('#form-heading');
const titleInput = getElement<HTMLInputElement>('#task-title');
const courseInput = getElement<HTMLInputElement>('#task-course');
const dueInput = getElement<HTMLInputElement>('#task-due');
const priorityInput = getElement<HTMLSelectElement>('#task-priority');
const notesInput = getElement<HTMLTextAreaElement>('#task-notes');
const formErrorEl = getElement<HTMLParagraphElement>('#form-error');
const submitBtn = getElement<HTMLButtonElement>('#submit-btn');
const cancelEditBtn = getElement<HTMLButtonElement>('#cancel-edit-btn');

const searchInput = getElement<HTMLInputElement>('#search-input');
const filterButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.chip[data-filter]'),
);
const resetDemoBtn = getElement<HTMLButtonElement>('#reset-demo-btn');
const taskListEl = getElement<HTMLUListElement>('#task-list');
const emptyStateEl = getElement<HTMLParagraphElement>('#empty-state');

// Inisialisasi header dari environment variables (non-rahasia)
document.title = `${appConfig.name} | ${appConfig.course}`;
appTitleEl.textContent = appConfig.name;
appMetaEl.textContent = `${appConfig.course} • Semester ${appConfig.semester}`;
appAuthorEl.textContent = appConfig.author;
appVersionEl.textContent = `v${appConfig.version}`;

function calculateStats(items: readonly TaskItem[]): TaskStats {
  const total: number = items.length;
  const done: number = items.filter((item) => item.status === 'Selesai').length;
  const pending: number = total - done;
  return { total, pending, done };
}

function getFilteredTasks(): TaskItem[] {
  const normalizedQuery: string = searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchStatus: boolean =
      currentFilter === 'all' || task.status === currentFilter;
    const matchSearch: boolean =
      normalizedQuery.length === 0 ||
      task.title.toLowerCase().includes(normalizedQuery) ||
      task.course.toLowerCase().includes(normalizedQuery);
    return matchStatus && matchSearch;
  });
}

function persistAndRender(): void {
  saveToStorage<TaskItem[]>(appConfig.storageKey, tasks);
  render();
}

function render(): void {
  const stats = calculateStats(tasks);
  statTotalEl.textContent = String(stats.total);
  statPendingEl.textContent = String(stats.pending);
  statDoneEl.textContent = String(stats.done);

  const visibleTasks = getFilteredTasks();
  emptyStateEl.hidden = visibleTasks.length > 0;

  taskListEl.innerHTML = visibleTasks
    .map((task) => {
      const isDone: boolean = task.status === 'Selesai';
      const priorityClass: string = `priority-${task.priority.toLowerCase()}`;
      const statusClass: string = isDone ? 'status-done' : 'status-pending';
      const toggleLabel: string = isDone
        ? 'Tandai Belum Selesai'
        : 'Tandai Selesai';

      return `
        <li class="task-item ${isDone ? 'is-done' : ''}">
          <div class="task-main">
            <div class="task-badges">
              <span class="badge ${statusClass}">${escapeHtml(task.status)}</span>
              <span class="badge ${priorityClass}">Prioritas ${escapeHtml(task.priority)}</span>
            </div>
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <p class="task-meta">
              <strong>${escapeHtml(task.course)}</strong> &bull; Tenggat: ${escapeHtml(formatDate(task.dueDate))}
            </p>
            ${
              task.notes
                ? `<p class="task-notes">${escapeHtml(task.notes)}</p>`
                : ''
            }
          </div>
          <div class="task-actions">
            <button
              type="button"
              class="btn btn-sm btn-status"
              data-action="toggle"
              data-id="${escapeHtml(task.id)}"
            >
              ${toggleLabel}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-secondary"
              data-action="edit"
              data-id="${escapeHtml(task.id)}"
            >
              Edit
            </button>
            <button
              type="button"
              class="btn btn-sm btn-danger"
              data-action="delete"
              data-id="${escapeHtml(task.id)}"
            >
              Hapus
            </button>
          </div>
        </li>
      `;
    })
    .join('');
}

function showError(message: string): void {
  formErrorEl.textContent = message;
  formErrorEl.hidden = false;
}

function clearError(): void {
  formErrorEl.textContent = '';
  formErrorEl.hidden = true;
}

function resetForm(): void {
  editingTaskId = null;
  formEl.reset();
  priorityInput.value = 'Sedang';
  formHeadingEl.textContent = 'Tambah Tugas Baru';
  submitBtn.textContent = 'Tambah Tugas';
  cancelEditBtn.hidden = true;
  clearError();
}

function startEditing(task: TaskItem): void {
  editingTaskId = task.id;
  titleInput.value = task.title;
  courseInput.value = task.course;
  dueInput.value = task.dueDate;
  priorityInput.value = task.priority;
  notesInput.value = task.notes;

  formHeadingEl.textContent = 'Edit Tugas Kuliah';
  submitBtn.textContent = 'Simpan Perubahan';
  cancelEditBtn.hidden = false;
  clearError();

  formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  titleInput.focus();
}

// Submit form (Tambah & Edit)
formEl.addEventListener('submit', (event) => {
  event.preventDefault();

  const title: string = titleInput.value.trim();
  const course: string = courseInput.value.trim();
  const dueDate: string = dueInput.value;
  const priority = priorityInput.value as TaskPriority;
  const notes: string = notesInput.value.trim();

  if (!title || !course || !dueDate) {
    showError('Judul tugas, mata kuliah, dan tenggat waktu wajib diisi.');
    return;
  }

  const isEditMode: boolean = editingTaskId !== null;

  if (isEditMode && editingTaskId) {
    tasks = tasks.map((task) =>
      task.id === editingTaskId
        ? { ...task, title, course, dueDate, priority, notes }
        : task,
    );
  } else {
    const newTask: TaskItem = {
      id: generateTaskId(),
      title,
      course,
      dueDate,
      priority,
      status: 'Belum Selesai',
      notes,
      createdAt: new Date().toISOString(),
    };
    tasks = [newTask, ...tasks];
  }

  resetForm();
  persistAndRender();
});

cancelEditBtn.addEventListener('click', () => {
  resetForm();
});

// Delegasi event untuk tombol Toggle, Edit, dan Hapus
taskListEl.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLButtonElement>('button[data-action]');
  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const id = button.dataset.id;
  if (!action || !id) {
    return;
  }

  const targetTask = findById(tasks, id);
  if (!targetTask) {
    return;
  }

  if (action === 'toggle') {
    const nextStatus: TaskStatus =
      targetTask.status === 'Selesai' ? 'Belum Selesai' : 'Selesai';
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, status: nextStatus } : task,
    );
    persistAndRender();
    return;
  }

  if (action === 'edit') {
    startEditing(targetTask);
    return;
  }

  if (action === 'delete') {
    tasks = tasks.filter((task) => task.id !== id);
    if (editingTaskId === id) {
      resetForm();
    }
    persistAndRender();
  }
});

// Filter status
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.dataset.filter as FilterStatus | undefined;
    if (!selected) {
      return;
    }

    currentFilter = selected;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });
    render();
  });
});

// Pencarian langsung
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  render();
});

// Reset data contoh
resetDemoBtn.addEventListener('click', () => {
  const confirmed = window.confirm(
    'Kembalikan daftar tugas ke data contoh awal?',
  );
  if (!confirmed) {
    return;
  }
  tasks = [...seedTasks];
  resetForm();
  persistAndRender();
});

render();