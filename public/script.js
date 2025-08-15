document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const sendButton = chatForm.querySelector('button[type="submit"]');

    let chatHistory = [];

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        addMessageToChatBox('user', userMessage);
        chatHistory.push({ role: 'user', content: userMessage });
        userInput.value = '';

        userInput.disabled = true;
        sendButton.disabled = true;

        const thinkingMessage = addMessageToChatBox('bot', 'Thinking...');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messages: chatHistory,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            const botMessage = data.response || 'Sorry, no response received.';
            thinkingMessage.textContent = botMessage;
            chatHistory.push({ role: 'bot', content: botMessage });
        } catch (error) {
            console.error('Error:', error);
            thinkingMessage.textContent = 'Failed to get response from server.';
        } finally {
            userInput.disabled = false;
            sendButton.disabled = false;
            userInput.focus();
        }
    });

    function addMessageToChatBox(role, content) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${role}-message`);
        messageElement.textContent = content;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});