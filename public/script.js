const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
/**
 * Appends a new message to the chat box and returns the message element.
 * @param {'user' | 'bot'} sender - The sender of the message.
 * @param {string} text - The text content of the message. Can be empty for thinking indicator.
 * @param {boolean} [isThinking=false] - If true, displays a thinking indicator.
 * @returns {HTMLElement} The newly created message element.
 */
function appendMessage(sender, text, isThinking = false) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  if (isThinking) {
    msg.classList.add('thinking');
    msg.innerHTML = '<span></span><span></span><span></span>';
  } else {
    msg.textContent = text;
  }
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Add the user's message to the chat box
  appendMessage('user', userMessage);
  input.value = '';

  // 2. Show a "thinking" indicator
  const thinkingMessageElement = appendMessage('bot', '', true);

  try {
    // 3. Send the user's message to the backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();

    // 4. Remove the "thinking" indicator
    thinkingMessageElement.remove();

    // 5. Add the AI's reply or an error message
    if (data && data.result) {
      appendMessage('bot', data.result);
    } else {
      appendMessage('bot', 'Sorry, no response received.');
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    thinkingMessageElement.remove();
    appendMessage('bot', 'Failed to get response from server.');
  }
});
