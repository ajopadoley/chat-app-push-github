// Connect to server
const socket = io();

// DOM elements
const setupPanel = document.getElementById('setup-panel');
const chatMain = document.getElementById('chat-main');
const usernameInput = document.getElementById('username');
const joinButton = document.getElementById('join-chat');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const chatMessages = document.getElementById('chat-messages');
const connectionStatus = document.getElementById('connection-status');
const usersList = document.getElementById('users-list');

let username = '';

// Join chat
joinButton.addEventListener('click', () => {
    username = usernameInput.value.trim();
    if (username) {
        setupPanel.style.display = 'none';
        chatMain.style.display = 'flex';
        connectionStatus.textContent = 'Connected';
        connectionStatus.classList.add('connected');
        
        // Notify server about new user
        socket.emit('new-user', username);
    }
});

// Send message
function sendMessage() {
    const message = messageInput.value.trim();
    if (message) {
        // Display message locally
        addMessage(`You: ${message}`, 'sent');
        
        // Send to server
        socket.emit('send-chat-message', message);
        
        // Clear input
        messageInput.value = '';
    }
}

sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Add message to chat
function addMessage(message, type) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message');
    messageElement.classList.add(type);
    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Update users list
function updateUsersList(users) {
    usersList.innerHTML = '';
    Object.values(users).forEach(user => {
        const userElement = document.createElement('li');
        userElement.textContent = user;
        usersList.appendChild(userElement);
    });
}

// Socket event handlers
socket.on('user-connected', username => {
    addMessage(`${username} connected`, 'system');
});

socket.on('user-disconnected', username => {
    addMessage(`${username} disconnected`, 'system');
});

socket.on('chat-message', data => {
    addMessage(`${data.username}: ${data.message}`, 'received');
});

socket.on('update-users', users => {
    updateUsersList(users);
});
