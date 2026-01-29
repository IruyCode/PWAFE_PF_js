// app.js - Lógica Principal do Pomodoro Timer

let timeLeft = 25 * 60;
let totalTime = 25 * 60;
let timerInterval = null;
let isRunning = false;
let currentMode = 'work';
let pomodorosInSession = 0;
let currentTaskId = null;

let settings = {
    workDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15
};

// Som de alarme
const alarm = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwPUKXh8LJnHAU7k9n0yX0xBSh+zPLaizsKGGS5773lUw==');

// ===== INICIALIZAÇÃO =====
function init() {
    loadData();
    updateDisplay();
    updatePomodoroCount();
    updateStats();
    updateChart();
    loadTasks();
    selectActiveTask();
}

// ===== GESTÃO DE DADOS =====
function loadData() {
    const saved = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    if (saved.settings) {
        settings = saved.settings;
        document.getElementById('workDuration').value = settings.workDuration;
        document.getElementById('breakDuration').value = settings.breakDuration;
        document.getElementById('longBreakDuration').value = settings.longBreakDuration;
    }
}

function saveData() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    data.settings = settings;
    localStorage.setItem('pomodoroData', JSON.stringify(data));
}

function getTodayKey() {
    const today = new Date();
    return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
}

function incrementPomodoro() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const today = getTodayKey();

    if (!data[today]) {
        data[today] = 0;
    }
    data[today]++;

    localStorage.setItem('pomodoroData', JSON.stringify(data));

    // Adicionar pomodoro à tarefa ativa
    if (currentTaskId) {
        addPomodoroToTask(currentTaskId);
    }

    updateStats();
    updateChart();
}

// ===== TIMER =====
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timeDisplay').textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const progress = (timeLeft / totalTime) * 100;
    document.getElementById('progressFill').style.width = progress + '%';

    // Atualizar título da página
    document.title = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} - Pomodoro Timer`;
}

function updatePomodoroCount() {
    const countDiv = document.getElementById('pomodoroCount');
    let html = '';
    for (let i = 0; i < pomodorosInSession; i++) {
        html += '<span class="tomato"></span>';
    }
    countDiv.innerHTML = html;
}

function startTimer() {
    if (isRunning) return;

    // Verificar se há tarefa ativa
    if (currentMode === 'work' && !currentTaskId) {
        showNotification(
            'Selecione uma Tarefa',
            'Selecione uma tarefa para trabalhar antes de iniciar o timer.',
            'warning'
        );
        return;
    }

    isRunning = true;
    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            alarm.play().catch(e => console.log('Audio play failed'));
            completeSession();
        }
    }, 1000);
}

function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
}

function resetTimer() {
    pauseTimer();
    if (currentMode === 'work') {
        timeLeft = settings.workDuration * 60;
        totalTime = settings.workDuration * 60;
    } else {
        timeLeft = currentMode === 'longBreak'
            ? settings.longBreakDuration * 60
            : settings.breakDuration * 60;
        totalTime = timeLeft;
    }
    updateDisplay();
}

function completeSession() {
    pauseTimer();

    if (currentMode === 'work') {
        incrementPomodoro();
        pomodorosInSession++;
        updatePomodoroCount();

        if (pomodorosInSession % 4 === 0) {
            switchMode('longBreak');
            showNotification(
                'Parabéns! 4 Pomodoros!',
                'Você completou 4 ciclos de foco! Aproveite uma pausa longa, relaxe, respire fundo e recarregue suas energias. 😌✨',
                'success'
            );
        } else {
            switchMode('break');
            showNotification(
                'Pausa Rápida!',
                'Ótimo trabalho! Tire alguns minutos para se alongar, beber água ou dar uma respirada. Você está indo muito bem! 🙌',
                'success'
            );
        }
    } else {
        switchMode('work');
        showNotification(
            'Vamos com tudo!',
            'A pausa terminou! Volte ao foco e continue conquistando suas metas. Você consegue! 🚀',
            'info'
        );
    }
}

function completeManually() {
    if (currentMode === 'work') {
        pauseTimer();
        alarm.play().catch(e => console.log('Audio play failed'));

        incrementPomodoro();
        pomodorosInSession++;
        updatePomodoroCount();

        const todayCount = JSON.parse(localStorage.getItem('pomodoroData') || '{}')[getTodayKey()] || 0;

        showNotification(
            'Pomodoro Concluído!',
            `Parabéns! Completou mais um pomodoro. Total hoje: ${todayCount}`,
            'success'
        );

        if (pomodorosInSession % 4 === 0) {
            switchMode('longBreak');
            setTimeout(() => {
                showNotification(
                    'Pausa Longa!',
                    'Completou 4 pomodoros! Tempo para uma pausa longa merecida.',
                    'info'
                );
            }, 3500);
        } else {
            switchMode('break');
            setTimeout(() => {
                showNotification(
                    'Hora da Pausa!',
                    'Descanse um pouco antes do próximo pomodoro.',
                    'info'
                );
            }, 3500);
        }
    } else {
        showNotification(
            'Aviso',
            'O botão Concluir só funciona durante o modo de trabalho.',
            'warning'
        );
    }
}

function switchMode(mode) {
    currentMode = mode;
    const modeIndicator = document.getElementById('modeIndicator');

    if (mode === 'work') {
        timeLeft = settings.workDuration * 60;
        totalTime = settings.workDuration * 60;
        modeIndicator.textContent = 'Modo: Trabalho';
        modeIndicator.className = 'text-2xl font-semibold mb-3 work';
    } else if (mode === 'break') {
        timeLeft = settings.breakDuration * 60;
        totalTime = settings.breakDuration * 60;
        modeIndicator.textContent = 'Modo: Pausa Curta';
        modeIndicator.className = 'text-2xl font-semibold mb-3 break';
    } else if (mode === 'longBreak') {
        timeLeft = settings.longBreakDuration * 60;
        totalTime = settings.longBreakDuration * 60;
        modeIndicator.textContent = 'Modo: Pausa Longa';
        modeIndicator.className = 'text-2xl font-semibold mb-3 break';
    }

    updateDisplay();
}

// ===== CONFIGURAÇÕES =====
function updateSettings() {
    settings.workDuration = parseInt(document.getElementById('workDuration').value);
    settings.breakDuration = parseInt(document.getElementById('breakDuration').value);
    settings.longBreakDuration = parseInt(document.getElementById('longBreakDuration').value);

    saveData();

    if (!isRunning) {
        resetTimer();
    }
}

// ===== NOTIFICAÇÕES =====
function showNotification(title, message, type = 'success') {
    const notification = document.getElementById('notification');
    const notificationTitle = document.getElementById('notificationTitle');
    const notificationMessage = document.getElementById('notificationMessage');
    const notificationIcon = document.getElementById('notificationIcon');

    // Definir ícone por tipo
    let icon = '';
    let customBorder = '';
    let customBg = '';
    if (type === 'success') { icon = '✅'; customBorder = 'border-green-500'; }
    else if (type === 'info') { icon = 'ℹ️'; customBorder = 'border-blue-500'; }
    else if (type === 'warning') { icon = '⚠️'; customBorder = 'border-yellow-500'; }
    else if (type === 'error') { icon = '❌'; customBorder = 'border-red-500'; }
    else if (type === 'highlight') { icon = '⭐'; customBorder = 'border-purple-500'; customBg = 'bg-purple-100'; }

    notificationTitle.textContent = title;
    notificationMessage.textContent = message;
    notificationIcon.innerHTML = icon;

    setNotificationStyle(type, icon);
    // Aplicar cor customizada se highlight
    if (type === 'highlight') {
        notification.classList.remove('border-green-500','border-blue-500','border-yellow-500','border-red-500');
        notification.classList.add('border-purple-500');
        notification.classList.add('bg-purple-100');
    } else {
        notification.classList.remove('border-purple-500','bg-purple-100');
    }
    notification.style.display = 'flex';
    notification.classList.add('show');
    notification.classList.remove('animate-slideOut');
    notification.classList.add('animate-slideIn');

    setTimeout(() => {
        notification.classList.remove('animate-slideIn');
        notification.classList.add('animate-slideOut');
        setTimeout(() => {
            notification.classList.remove('show');
            notification.style.display = 'none';
        }, 300);
    }, 5000);
}

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', init);