// tasks.js - Gestão de Tarefas do Pomodoro

let tasks = [];
let currentFilter = 'todas';

// ===== CARREGAR/SALVAR TAREFAS =====
function loadTasks() {
    const savedTasks = localStorage.getItem('pomodoroTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('pomodoroTasks', JSON.stringify(tasks));
}

// ===== GESTÃO DE TAREFAS =====
function addTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const estimate = parseInt(document.getElementById('taskEstimate').value) || 1;
    const priority = document.getElementById('taskPriority').value;

    if (!title) {
        showNotification('Aviso', 'Por favor, insira um nome para a tarefa.', 'warning');
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        estimate: estimate,
        completed: 0,
        priority: priority,
        done: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();

    // Limpar formulário
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskEstimate').value = '';
    document.getElementById('taskPriority').value = 'media';
    toggleTaskForm();

    showNotification('Tarefa Adicionada', `"${title}" foi adicionada à sua lista!`, 'success');
}

function deleteTask(id) {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
        tasks = tasks.filter(task => task.id !== id);

        if (currentTaskId === id) {
            currentTaskId = null;
        }

        saveTasks();
        renderTasks();
        updateStats();

        showNotification('Tarefa Excluída', 'A tarefa foi removida com sucesso.', 'info');
    }
}

function toggleTaskDone(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.done = !task.done;

        if (task.done && currentTaskId === id) {
            currentTaskId = null;
        }

        saveTasks();
        renderTasks();
        updateStats();

        if (task.done) {
            showNotification('Tarefa Concluída', `Parabéns por completar "${task.title}"!`, 'success');
        }
    }
}

function selectTask(id) {
    if (isRunning) {
        showNotification('Aviso', 'Pause o timer antes de trocar de tarefa.', 'warning');
        return;
    }

    const task = tasks.find(t => t.id === id);
    if (task && task.done) {
        showNotification('Info', 'Esta tarefa já está concluída.', 'info');
        return;
    }

    currentTaskId = id;
    renderTasks();

    showNotification('Tarefa Selecionada', `Trabalhando em: "${task.title}"`, 'info');
}

function selectActiveTask() {
    // Selecionar automaticamente a primeira tarefa ativa se não houver nenhuma selecionada
    if (!currentTaskId && tasks.length > 0) {
        const firstActive = tasks.find(t => !t.done);
        if (firstActive) {
            currentTaskId = firstActive.id;
        }
    }
}

function addPomodoroToTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed++;
        saveTasks();
        renderTasks();

        // Verificar se completou o estimado
        if (task.completed >= task.estimate && !task.done) {
            showNotification(
                'Meta Atingida',
                `Você completou os ${task.estimate} pomodoros estimados para "${task.title}". Marcar como concluída?`,
                'success'
            );
        }
    }
}

// ===== FILTROS =====
function filterTasks(filter) {
    currentFilter = filter;

    // Atualizar botões de filtro
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTasks();
}

function getFilteredTasks() {
    switch (currentFilter) {
        case 'ativas':
            return tasks.filter(t => !t.done);
        case 'concluidas':
            return tasks.filter(t => t.done);
        case 'alta':
            return tasks.filter(t => t.priority === 'alta' && !t.done);
        default:
            return tasks;
    }
}

// ===== RENDERIZAÇÃO =====
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    taskList.innerHTML = filteredTasks.map(task => {
        const isActive = task.id === currentTaskId;
        const progress = task.estimate > 0 ? (task.completed / task.estimate) * 100 : 0;

        return `
            <div class="task-card ${task.done ? 'completed' : ''} ${isActive ? 'active' : ''}" data-task-id="${task.id}">
                <div class="flex items-start gap-3">
                    <!-- Checkbox -->
                    <div class="pt-1">
                        <input 
                            type="checkbox" 
                            ${task.done ? 'checked' : ''} 
                            onchange="toggleTaskDone(${task.id})"
                            class="w-5 h-5 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                        >
                    </div>
                    
                    <!-- Conteúdo da Tarefa -->
                    <div class="flex-1 min-w-0">
                        <div class="flex items-start justify-between gap-2 mb-2">
                            <h3 class="font-semibold text-gray-800 ${task.done ? 'line-through text-gray-500' : ''} break-words">
                                ${task.title}
                            </h3>
                            <span class="priority-badge priority-${task.priority} flex-shrink-0">
                                ${task.priority}
                            </span>
                        </div>
                        
                        <!-- Progresso -->
                        <div class="mb-2">
                            <div class="flex justify-between text-xs text-gray-600 mb-1">
                                <span>${task.completed} / ${task.estimate} pomodoros</span>
                                <span>${Math.min(progress, 100).toFixed(0)}%</span>
                            </div>
                            <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                    class="h-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-300"
                                    style="width: ${Math.min(progress, 100)}%"
                                ></div>
                            </div>
                        </div>
                        
                        <!-- Ações -->
                        <div class="flex gap-2">
                            ${!task.done ? `
                                <button 
                                    onclick="selectTask(${task.id})"
                                    class="text-xs px-3 py-1 ${isActive ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700'} rounded-lg hover:bg-purple-600 hover:text-white transition-colors"
                                >
                                    ${isActive ? '✓ Ativa' : 'Selecionar'}
                                </button>
                            ` : ''}
                            <button 
                                onclick="deleteTask(${task.id})"
                                class="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ===== INTERFACE =====
function toggleTaskForm() {
    const form = document.getElementById('taskForm');
    form.classList.toggle('hidden');

    if (!form.classList.contains('hidden')) {
        document.getElementById('taskTitle').focus();
    }
}

// Permitir adicionar tarefa com Enter
document.addEventListener('DOMContentLoaded', () => {
    const taskTitle = document.getElementById('taskTitle');
    if (taskTitle) {
        taskTitle.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask();
            }
        });
    }
});