const STORAGE_KEY = 'todos';

let todos = loadTodos();
let currentFilter = 'all';

const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const itemCount = document.getElementById('item-count');
const clearCompleted = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// --- 이벤트 ---

addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });

clearCompleted.addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  save();
  render();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// --- 기능 ---

function addTodo() {
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({ id: Date.now(), text, completed: false });
  input.value = '';
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) todo.completed = !todo.completed;
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

// --- 렌더링 ---

function render() {
  const filtered = todos.filter(t => {
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;
  itemCount.textContent = `${activeCount}개 남음`;

  if (filtered.length === 0) {
    todoList.innerHTML = `<div class="empty-state">할 일이 없습니다 🎉</div>`;
    return;
  }

  todoList.innerHTML = filtered.map(todo => `
    <li class="${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
      <div class="todo-checkbox" data-action="toggle"></div>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-btn" data-action="delete" title="삭제">✕</button>
    </li>
  `).join('');

  // 이벤트 위임
  todoList.querySelectorAll('li').forEach(li => {
    const id = Number(li.dataset.id);
    li.querySelector('[data-action="toggle"]').addEventListener('click', () => toggleTodo(id));
    li.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTodo(id));
  });
}

// --- 유틸 ---

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

// --- 초기 렌더 ---
render();
