document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos del DOM
    const taskTitle = document.getElementById('task-title');
    const taskDate = document.getElementById('task-date');
    const taskDescription = document.getElementById('task-description');
    const taskPriority = document.getElementById('task-priority');
    const taskCategory = document.getElementById('task-category');
    const saveTaskBtn = document.getElementById('save-task');
    const cancelEditBtn = document.getElementById('cancel-edit');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('task-search');
    const formTitleText = document.getElementById('form-title-text');
    
    // Elementos de listas
    const pendingTasksList = document.getElementById('pending-tasks-list');
    const pausedTasksList = document.getElementById('paused-tasks-list');
    const completedTasksList = document.getElementById('completed-tasks-list');
    
    // Estadísticas
    const totalTasksEl = document.getElementById('total-tasks');
    const pendingTasksEl = document.getElementById('pending-tasks');
    const pausedTasksEl = document.getElementById('paused-tasks');
    const completedTasksEl = document.getElementById('completed-tasks');
    const pendingCountEl = document.getElementById('pending-count');
    const pausedCountEl = document.getElementById('paused-count');
    const completedCountEl = document.getElementById('completed-count');
    
    // Variables de estado
    let currentFilter = 'all';
    let editingTaskId = null;
    let tasks = [];
    
    // Cargar datos de prioridades y categorías
    function loadData() {
        fetch('data.json')
            .then(response => response.json())
            .then(data => {
                populateSelect(taskPriority, data.priorities);
                populateSelect(taskCategory, data.categories);
            })
            .catch(error => {
                console.error('Error cargando datos:', error);
                // Datos de respaldo en caso de error
                const backupData = {
                    priorities: [
                        { value: 'low', label: 'Baja' },
                        { value: 'medium', label: 'Media', selected: true },
                        { value: 'high', label: 'Alta' }
                    ],
                    categories: [
                        { value: 'work', label: 'Trabajo' },
                        { value: 'personal', label: 'Personal' },
                        { value: 'study', label: 'Estudio' },
                        { value: 'health', label: 'Salud' }
                    ]
                };
                populateSelect(taskPriority, backupData.priorities);
                populateSelect(taskCategory, backupData.categories);
            });
    }
    
    // Llenar select con opciones
    function populateSelect(selectElement, options) {
        selectElement.innerHTML = '';
        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.label;
            if (option.selected) {
                optionElement.selected = true;
            }
            selectElement.appendChild(optionElement);
        });
    }
    
    // Cargar tareas desde localStorage
    function loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        } else {
            // Datos de ejemplo iniciales
            tasks = [
                {
                    id: 1,
                    title: "Preparar presentación para reunión",
                    description: "Crear slides para la reunión de equipo del viernes",
                    date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
                    priority: "high",
                    category: "work",
                    status: "pending"
                },
                {
                    id: 2,
                    title: "Comprar víveres",
                    description: "Ir al supermercado para comprar comida de la semana",
                    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                    priority: "medium",
                    category: "personal",
                    status: "pending"
                },
                {
                    id: 3,
                    title: "Estudiar para examen",
                    description: "Repasar capítulos 5-8 para el examen de matemáticas",
                    date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
                    priority: "high",
                    category: "study",
                    status: "paused"
                },
                {
                    id: 4,
                    title: "Ir al gimnasio",
                    description: "Rutina de ejercicios de pierna y cardio",
                    date: new Date().toISOString().split('T')[0],
                    priority: "low",
                    category: "health",
                    status: "completed"
                }
            ];
            saveTasks();
        }
    }
    
    // Guardar tareas en localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Función para formatear fechas
    function formatDate(dateString) {
        if (!dateString) return 'Sin fecha';
        
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', options);
    }
    
    // Función para renderizar tareas
    function renderTasks() {
        // Limpiar listas
        pendingTasksList.innerHTML = '';
        pausedTasksList.innerHTML = '';
        completedTasksList.innerHTML = '';
        
        // Contadores
        let pendingCount = 0;
        let pausedCount = 0;
        let completedCount = 0;
        
        // Obtener término de búsqueda
        const searchTerm = searchInput.value.toLowerCase();
        
        // Filtrar tareas según el filtro actual y búsqueda
        const filteredTasks = tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm) || 
                                 task.description.toLowerCase().includes(searchTerm);
            const matchesFilter = currentFilter === 'all' || task.status === currentFilter;
            return matchesSearch && matchesFilter;
        });
        
        // Renderizar cada tarea
        filteredTasks.forEach(task => {
            const taskCard = document.createElement('div');
            taskCard.className = `task-card ${task.status}`;
            
            // Determinar clase de prioridad
            let priorityClass = '';
            let priorityText = '';
            switch(task.priority) {
                case 'high':
                    priorityClass = 'priority-high';
                    priorityText = 'Alta Prioridad';
                    break;
                case 'medium':
                    priorityClass = 'priority-medium';
                    priorityText = 'Media Prioridad';
                    break;
                case 'low':
                    priorityClass = 'priority-low';
                    priorityText = 'Baja Prioridad';
                    break;
            }
            
            // Icono según categoría
            let categoryIcon = '';
            switch(task.category) {
                case 'work':
                    categoryIcon = 'fas fa-briefcase';
                    break;
                case 'personal':
                    categoryIcon = 'fas fa-home';
                    break;
                case 'study':
                    categoryIcon = 'fas fa-book';
                    break;
                case 'health':
                    categoryIcon = 'fas fa-heartbeat';
                    break;
            }
            
            taskCard.innerHTML = `
                <div class="task-header">
                    <div>
                        <div class="task-priority ${priorityClass}">${priorityText}</div>
                        <h4 class="task-title"><i class="${categoryIcon}"></i> ${task.title}</h4>
                    </div>
                    <div class="task-date"><i class="fas fa-calendar-alt"></i> ${formatDate(task.date)}</div>
                </div>
                <p class="task-description">${task.description}</p>
                <div class="task-actions">
                    ${task.status !== 'completed' ? `
                        <button class="action-btn btn-complete" data-id="${task.id}" data-action="complete">
                            <i class="fas fa-check"></i> Completar
                        </button>
                    ` : ''}
                    ${task.status !== 'paused' && task.status !== 'completed' ? `
                        <button class="action-btn btn-pause" data-id="${task.id}" data-action="pause">
                            <i class="fas fa-pause"></i> Pausar
                        </button>
                    ` : ''}
                    ${task.status === 'paused' ? `
                        <button class="action-btn btn-complete" data-id="${task.id}" data-action="resume">
                            <i class="fas fa-play"></i> Reanudar
                        </button>
                    ` : ''}
                    <button class="action-btn btn-edit" data-id="${task.id}" data-action="edit">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="action-btn btn-delete" data-id="${task.id}" data-action="delete">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            `;
            
            // Añadir a la lista correspondiente
            if (task.status === 'pending') {
                pendingTasksList.appendChild(taskCard);
                pendingCount++;
            } else if (task.status === 'paused') {
                pausedTasksList.appendChild(taskCard);
                pausedCount++;
            } else if (task.status === 'completed') {
                completedTasksList.appendChild(taskCard);
                completedCount++;
            }
        });
        
        // Actualizar contadores
        pendingCountEl.textContent = pendingCount;
        pausedCountEl.textContent = pausedCount;
        completedCountEl.textContent = completedCount;
        
        // Actualizar estadísticas
        totalTasksEl.textContent = tasks.length;
        pendingTasksEl.textContent = tasks.filter(t => t.status === 'pending').length;
        pausedTasksEl.textContent = tasks.filter(t => t.status === 'paused').length;
        completedTasksEl.textContent = tasks.filter(t => t.status === 'completed').length;
        
        // Mostrar mensaje si no hay tareas
        if (pendingCount === 0) {
            pendingTasksList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <p>¡No hay tareas pendientes!</p>
                </div>
            `;
        }
        
        if (pausedCount === 0) {
            pausedTasksList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-coffee"></i>
                    <p>No hay tareas en pausa</p>
                </div>
            `;
        }
        
        if (completedCount === 0) {
            completedTasksList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-trophy"></i>
                    <p>No hay tareas completadas</p>
                </div>
            `;
        }
        
        // Agregar event listeners a los botones de acción
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', handleTaskAction);
        });
    }
    
    // Función para manejar acciones de tareas
    function handleTaskAction(e) {
        const taskId = parseInt(e.target.dataset.id || e.target.closest('.action-btn').dataset.id);
        const action = e.target.dataset.action || e.target.closest('.action-btn').dataset.action;
        
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex === -1) return;
        
        switch(action) {
            case 'complete':
                tasks[taskIndex].status = 'completed';
                saveTasks();
                break;
            case 'pause':
                tasks[taskIndex].status = 'paused';
                saveTasks();
                break;
            case 'resume':
                tasks[taskIndex].status = 'pending';
                saveTasks();
                break;
            case 'delete':
                if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
                    tasks.splice(taskIndex, 1);
                    saveTasks();
                }
                break;
            case 'edit':
                // Llenar formulario con la tarea a editar
                const task = tasks[taskIndex];
                taskTitle.value = task.title;
                taskDate.value = task.date;
                taskDescription.value = task.description;
                taskPriority.value = task.priority;
                taskCategory.value = task.category;
                
                // Cambiar el formulario a modo edición
                formTitleText.textContent = 'Editar Tarea';
                saveTaskBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
                saveTaskBtn.dataset.editId = task.id;
                cancelEditBtn.style.display = 'inline-flex';
                editingTaskId = task.id;
                
                // Scroll al formulario
                document.querySelector('.task-form').scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start'
                });
                break;
        }
        
        renderTasks();
    }
    
    // Función para agregar o editar tarea
    function saveOrUpdateTask() {
        const title = taskTitle.value.trim();
        const date = taskDate.value;
        const description = taskDescription.value.trim();
        const priority = taskPriority.value;
        const category = taskCategory.value;
        
        // Validar título
        if (!title) {
            alert('Por favor ingresa un título para la tarea');
            return;
        }
        
        // Validar fecha (si se proporciona)
        if (date) {
            const today = new Date().setHours(0, 0, 0, 0);
            const selectedDate = new Date(date).setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                alert('La fecha no puede ser en el pasado');
                return;
            }
        }
        
        if (editingTaskId !== null) {
            // Editar tarea existente
            const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
            if (taskIndex !== -1) {
                tasks[taskIndex].title = title;
                tasks[taskIndex].date = date;
                tasks[taskIndex].description = description;
                tasks[taskIndex].priority = priority;
                tasks[taskIndex].category = category;
            }
        } else {
            // Crear nueva tarea
            const newTask = {
                id: Date.now(),
                title,
                description: description || 'Sin descripción',
                date,
                priority,
                category,
                status: 'pending'
            };
            
            tasks.push(newTask);
        }
        
        // Limpiar formulario
        taskTitle.value = '';
        taskDate.value = '';
        taskDescription.value = '';
        taskPriority.value = 'medium';
        taskCategory.value = 'work';
        
        // Restaurar formulario a modo creación
        formTitleText.textContent = 'Agregar Nueva Tarea';
        saveTaskBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar Tarea';
        cancelEditBtn.style.display = 'none';
        delete saveTaskBtn.dataset.editId;
        editingTaskId = null;
        
        saveTasks();
        renderTasks();
    }
    
    // Cancelar edición
    function cancelEdit() {
        taskTitle.value = '';
        taskDate.value = '';
        taskDescription.value = '';
        taskPriority.value = 'medium';
        taskCategory.value = 'work';
        
        formTitleText.textContent = 'Agregar Nueva Tarea';
        saveTaskBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar Tarea';
        cancelEditBtn.style.display = 'none';
        delete saveTaskBtn.dataset.editId;
        editingTaskId = null;
    }
    
    // Event Listeners
    saveTaskBtn.addEventListener('click', saveOrUpdateTask);
    cancelEditBtn.addEventListener('click', cancelEdit);
    
    // Filtros
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    // Búsqueda
    searchInput.addEventListener('input', renderTasks);
    
    // Inicializar
    loadData();
    loadTasks();
    renderTasks();
    
    // Establecer fecha mínima como hoy
    const today = new Date().toISOString().split('T')[0];
    taskDate.min = today;
});