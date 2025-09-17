document.addEventListener('DOMContentLoaded', function() {
    // Elemen DOM
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const searchInput = document.getElementById('search-input');
    const todoItems = document.getElementById('todo-items');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const deleteAllBtn = document.getElementById('delete-all-btn');
    
    // State aplikasi
    let currentFilter = 'all';
    let searchQuery = '';
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    
    // Inisialisasi aplikasi
    function init() {
        renderTodos();
        setupEventListeners();
    }
    
    // Setup event listeners
    function setupEventListeners() {
        // Form submission
        todoForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addTodo();
        });
        
        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // Update active state
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Update filter and render
                currentFilter = this.dataset.filter;
                renderTodos();
            });
        });
        
        // Search input
        searchInput.addEventListener('input', function() {
            searchQuery = this.value.toLowerCase().trim();
            renderTodos();
        });
        
        // Delete all button
        deleteAllBtn.addEventListener('click', function() {
            if (todos.length === 0) {
                alert('Tidak ada tugas untuk dihapus!');
                return;
            }
            
            if (confirm('Apakah Anda yakin ingin menghapus semua tugas?')) {
                deleteAllTodos();
            }
        });
    }
    
    // Tambah tugas baru
    function addTodo() {
        const task = todoInput.value.trim();
        const date = dateInput.value;
        
        // Validasi input
        if (!task) {
            alert('Silakan masukkan tugas!');
            return;
        }
        
        if (!date) {
            alert('Silakan pilih tanggal!');
            return;
        }
        
        // Buat objek tugas baru
        const newTodo = {
            id: Date.now(),
            task: task,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        // Tambahkan ke array dan simpan
        todos.push(newTodo);
        saveTodos();
        
        // Reset form dan render ulang
        todoForm.reset();
        renderTodos();
    }
    
    // Hapus tugas
    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
    
    // Hapus semua tugas
    function deleteAllTodos() {
        todos = [];
        saveTodos();
        renderTodos();
        alert('Semua tugas telah dihapus!');
    }
    
    // Toggle status selesai
    function toggleComplete(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return {...todo, completed: !todo.completed};
            }
            return todo;
        });
        saveTodos();
        renderTodos();
    }
    
    // Simpan ke localStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }
    
    // Filter tugas berdasarkan kriteria
    function filterTodos() {
        let filteredTodos = todos;
        
        // Filter berdasarkan status (all, pending, completed)
        if (currentFilter === 'pending') {
            filteredTodos = filteredTodos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = filteredTodos.filter(todo => todo.completed);
        }
        
        // Filter berdasarkan pencarian
        if (searchQuery) {
            filteredTodos = filteredTodos.filter(todo => 
                todo.task.toLowerCase().includes(searchQuery)
            );
        }
        
        return filteredTodos;
    }
    
    // Render daftar tugas
    function renderTodos() {
        // Dapatkan tugas yang sudah difilter
        const filteredTodos = filterTodos();
        
        // Kosongkan daftar
        todoItems.innerHTML = '';
        
        // Tampilkan state kosong jika tidak ada tugas
        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            
            if (searchQuery) {
                emptyState.textContent = 'Tidak ada tugas yang sesuai dengan pencarian.';
            } else if (currentFilter === 'all') {
                emptyState.textContent = 'Tidak ada tugas. Tambahkan tugas baru!';
            } else if (currentFilter === 'pending') {
                emptyState.textContent = 'Tidak ada tugas yang belum selesai. Kerja bagus!';
            } else {
                emptyState.textContent = 'Tidak ada tugas yang selesai. Ayo kerjakan tugasmu!';
            }
            
            todoItems.appendChild(emptyState);
            return;
        }
        
        // Render setiap tugas
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            // Format tanggal
            const formattedDate = new Date(todo.date).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            li.innerHTML = `
                <div class="todo-content">
                    <span class="todo-text">${todo.task}</span>
                    <span class="todo-date">${formattedDate}</span>
                </div>
                <div class="todo-actions">
                    <button class="complete-btn">${todo.completed ? 'Batalkan' : 'Selesai'}</button>
                    <button class="delete-btn">Hapus</button>
                </div>
            `;
            
            // Event listeners untuk tombol
            li.querySelector('.delete-btn').addEventListener('click', () => deleteTodo(todo.id));
            li.querySelector('.complete-btn').addEventListener('click', () => toggleComplete(todo.id));
            
            todoItems.appendChild(li);
        });
    }
    
    // Jalankan aplikasi
    init();
});