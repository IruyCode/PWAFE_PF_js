// stats.js - Estatísticas e Gráficos do Pomodoro

// ===== ATUALIZAR ESTATÍSTICAS =====
function updateStats() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const today = getTodayKey();
    const todayCount = data[today] || 0;

    // Total geral de pomodoros
    let total = 0;
    Object.keys(data).forEach(key => {
        if (key !== 'settings') {
            total += data[key];
        }
    });

    // Tarefas concluídas
    const completedTasksCount = tasks.filter(t => t.done).length;

    // Atualizar DOM
    document.getElementById('todayPomodoros').textContent = todayCount;
    document.getElementById('totalPomodoros').textContent = total;
    document.getElementById('completedTasks').textContent = completedTasksCount;

    // Calcular tempo focado hoje
    const hours = Math.floor((todayCount * settings.workDuration) / 60);
    const mins = (todayCount * settings.workDuration) % 60;
    document.getElementById('todayTime').textContent = `${hours}h ${mins}min`;
}

// ===== GRÁFICO SEMANAL =====
function updateChart() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const chartBars = document.getElementById('chartBars');
    chartBars.innerHTML = '';

    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const today = new Date();
    const last7Days = [];

    // Obter dados dos últimos 7 dias
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        const count = data[key] || 0;
        last7Days.push({
            day: days[date.getDay()],
            count: count,
            isToday: i === 0
        });
    }

    // Encontrar valor máximo para escalar barras
    const maxCount = Math.max(...last7Days.map(d => d.count), 1);

    // Renderizar barras
    last7Days.forEach(day => {
        const height = (day.count / maxCount) * 100;

        const barHTML = `
            <div class="chart-bar">
                <div class="chart-bar-value ${day.isToday ? 'text-purple-700' : ''}">
                    ${day.count}
                </div>
                <div 
                    class="chart-bar-fill ${day.isToday ? 'shadow-lg' : ''}" 
                    style="height: ${height}%"
                ></div>
                <div class="chart-bar-label ${day.isToday ? 'font-bold text-purple-700' : ''}">
                    ${day.day}
                </div>
            </div>
        `;

        chartBars.innerHTML += barHTML;
    });
}

// ===== ANÁLISE DE PRODUTIVIDADE =====
function getProductivityAnalysis() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const today = new Date();
    let weekTotal = 0;

    // Soma dos últimos 7 dias
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        weekTotal += data[key] || 0;
    }

    const dailyAverage = (weekTotal / 7).toFixed(1);

    return {
        weekTotal: weekTotal,
        dailyAverage: dailyAverage,
        todayCount: data[getTodayKey()] || 0
    };
}

// ===== EXPORTAR DADOS =====
function exportData() {
    const pomodoroData = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const tasksData = tasks;

    const exportObj = {
        exportDate: new Date().toISOString(),
        pomodoros: pomodoroData,
        tasks: tasksData,
        stats: getProductivityAnalysis()
    };

    const dataStr = JSON.stringify(exportObj, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pomodoro-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    URL.revokeObjectURL(url);

    showNotification('📥 Dados Exportados', 'Seus dados foram exportados com sucesso!', 'success');
}

// ===== RESETAR DADOS =====
function resetAllData() {
    if (confirm('⚠️ ATENÇÃO: Isto irá apagar TODOS os seus dados (pomodoros e tarefas). Tem certeza?')) {
        if (confirm('Última confirmação: Deseja realmente apagar tudo?')) {
            localStorage.removeItem('pomodoroData');
            localStorage.removeItem('pomodoroTasks');

            tasks = [];
            pomodorosInSession = 0;
            currentTaskId = null;

            loadData();
            renderTasks();
            updateStats();
            updateChart();
            updatePomodoroCount();

            showNotification('🗑️ Dados Resetados', 'Todos os dados foram apagados.', 'info');
        }
    }
}

// ===== ESTATÍSTICAS AVANÇADAS =====
function getTaskStatistics() {
    const completedTasks = tasks.filter(t => t.done);
    const activeTasks = tasks.filter(t => !t.done);

    let totalEstimated = 0;
    let totalCompleted = 0;

    tasks.forEach(task => {
        totalEstimated += task.estimate;
        totalCompleted += task.completed;
    });

    const accuracy = totalEstimated > 0
        ? ((totalCompleted / totalEstimated) * 100).toFixed(1)
        : 0;

    return {
        total: tasks.length,
        completed: completedTasks.length,
        active: activeTasks.length,
        totalPomodoros: totalCompleted,
        estimatedPomodoros: totalEstimated,
        accuracy: accuracy
    };
}

// ===== MELHOR DIA DA SEMANA =====
function getBestDay() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const dayTotals = [0, 0, 0, 0, 0, 0, 0];

    Object.keys(data).forEach(key => {
        if (key !== 'settings') {
            const [year, month, day] = key.split('-').map(Number);
            const date = new Date(year, month - 1, day);
            const dayOfWeek = date.getDay();
            dayTotals[dayOfWeek] += data[key];
        }
    });

    const maxPomodoros = Math.max(...dayTotals);
    const bestDayIndex = dayTotals.indexOf(maxPomodoros);

    return {
        day: days[bestDayIndex],
        count: maxPomodoros
    };
}

// ===== STREAK (DIAS CONSECUTIVOS) =====
function getCurrentStreak() {
    const data = JSON.parse(localStorage.getItem('pomodoroData') || '{}');
    const today = new Date();
    let streak = 0;

    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

        if (data[key] && data[key] > 0) {
            streak++;
        } else if (i > 0) {
            // Se não é hoje e não há dados, quebra o streak
            break;
        }
    }

    return streak;
}