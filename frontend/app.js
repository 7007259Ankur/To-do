const API_URL = 'http://localhost:8000/graphql';

let token = localStorage.getItem('token');
let username = localStorage.getItem('username');
let isLoginMode = true;

// DOM Elements
const authSection = document.getElementById('auth-section');
const todoSection = document.getElementById('todo-section');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubmit = document.getElementById('auth-submit');
const toggleLink = document.getElementById('toggle-link');
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');
const todoForm = document.getElementById('todo-form');
const todoList = document.getElementById('todo-list');
const todoInput = document.getElementById('todo-input');

// Initialize
function init() {
    if (token) {
        showTodoSection();
        loadTodos();
    } else {
        showAuthSection();
    }
}

// UI Toggles
function showAuthSection() {
    authSection.classList.remove('hidden');
    todoSection.classList.add('hidden');
}

function showTodoSection() {
    authSection.classList.add('hidden');
    todoSection.classList.remove('hidden');
    userDisplay.textContent = username;
}

toggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    authTitle.textContent = isLoginMode ? 'Login' : 'Register';
    authSubmit.textContent = isLoginMode ? 'Login' : 'Register';
    document.getElementById('auth-toggle').innerHTML = isLoginMode 
        ? "Don't have an account? <a href='#' id='toggle-link'>Register here</a>"
        : "Already have an account? <a href='#' id='toggle-link'>Login here</a>";
    
    // Re-attach listener because we replaced the innerHTML
    document.getElementById('toggle-link').addEventListener('click', arguments.callee);
});

// GraphQL Fetch Helper
async function gql(query, variables = {}) {
    const headers = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ query, variables }),
        });
        const result = await response.json();
        if (result.errors) {
            throw new Error(result.errors[0].message);
        }
        return result.data;
    } catch (err) {
        alert(err.message);
        throw err;
    }
}

// Auth Logic
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userVal = document.getElementById('username').value;
    const passVal = document.getElementById('password').value;

    const mutation = isLoginMode 
        ? `mutation($u: String!, $p: String!) { login(username: $u, password: $p) { token username } }`
        : `mutation($u: String!, $p: String!) { register(username: $u, password: $p) { token username } }`;

    try {
        const data = await gql(mutation, { u: userVal, p: passVal });
        const res = isLoginMode ? data.login : data.register;
        token = res.token;
        username = res.username;
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        showTodoSection();
        loadTodos();
    } catch (err) {
        console.error(err);
    }
});

logoutBtn.addEventListener('click', () => {
    token = null;
    username = null;
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    showAuthSection();
});

// Todo Logic
async function loadTodos() {
    const query = `query { getTodos { id title completed } }`;
    try {
        const data = await gql(query);
        renderTodos(data.getTodos);
    } catch (err) {
        console.error(err);
    }
}

function renderTodos(todos) {
    todoList.innerHTML = '';
    todos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) li.classList.add('completed');
        
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id})">
            <span class="title">${todo.title}</span>
            <button class="delete-btn" onclick="deleteTodo(${todo.id})">Delete</button>
        `;
        todoList.appendChild(li);
    });
}

todoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = todoInput.value;
    const mutation = `mutation($t: String!) { createTodo(title: $t) { id title completed } }`;
    try {
        await gql(mutation, { t: title });
        todoInput.value = '';
        loadTodos();
    } catch (err) {
        console.error(err);
    }
});

window.toggleTodo = async (id) => {
    const mutation = `mutation($id: Int!) { toggleTodo(id: $id) { id completed } }`;
    try {
        await gql(mutation, { id });
        loadTodos();
    } catch (err) {
        console.error(err);
    }
};

window.deleteTodo = async (id) => {
    if (!confirm('Are you sure?')) return;
    const mutation = `mutation($id: Int!) { deleteTodo(id: $id) }`;
    try {
        await gql(mutation, { id });
        loadTodos();
    } catch (err) {
        console.error(err);
    }
};

init();
