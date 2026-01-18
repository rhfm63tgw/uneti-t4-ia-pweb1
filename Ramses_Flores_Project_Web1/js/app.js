document.addEventListener('DOMContentLoaded', () => {
    const chatWindow = document.getElementById('chat-window');
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const configBtn = document.getElementById('config-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modeToggle = document.getElementById('mode-toggle');
    const credentialsSection = document.getElementById('credentials-section');
    const projectIdInput = document.getElementById('project-id');
    const accessTokenInput = document.getElementById('access-token');

    let isLiveMode = false;
    const dialogflow = new DialogflowService();

    // Initialize with welcome message
    setTimeout(() => {
        addMessage("Welcome to the timeline. I can access archives from 1950 to 2024. What language do you seek?", 'bot');
    }, 500);

    // Event Listeners
    chatForm.addEventListener('submit', handleUserSubmit);
    
    configBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        // Save settings
        isLiveMode = modeToggle.value === 'live';
        if (isLiveMode) {
            dialogflow.setCredentials(projectIdInput.value, accessTokenInput.value);
            addMessage("System: Switched to Live Mode (Dialogflow API).", 'bot');
        } else {
            addMessage("System: Switched to Demo Mode (Local Database).", 'bot');
        }
        settingsModal.classList.add('hidden');
    });

    modeToggle.addEventListener('change', (e) => {
        if (e.target.value === 'live') {
            credentialsSection.classList.remove('hidden');
        } else {
            credentialsSection.classList.add('hidden');
        }
    });

    async function handleUserSubmit(e) {
        e.preventDefault();
        const text = userInput.value.trim();
        if (!text) return;

        // Clear input and add user message
        userInput.value = '';
        addMessage(text, 'user');
        
        // Show typing indicator
        const typingId = showTyping();

        try {
            let responseText = "";
            
            if (isLiveMode) {
                responseText = await dialogflow.sendMessage(text);
            } else {
                // Simulate network delay for realism
                await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000));
                responseText = getLocalResponse(text);
            }

            removeTyping(typingId);
            addMessage(responseText, 'bot');

        } catch (error) {
            removeTyping(typingId);
            addMessage(`Error: ${error.message}. Please check your credentials in settings.`, 'bot');
        }
    }

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', sender);
        msgDiv.textContent = text;
        chatWindow.appendChild(msgDiv);
        scrollToBottom();
    }

    function showTyping() {
        const id = 'typing-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', 'bot', 'typing');
        msgDiv.id = id;
        msgDiv.textContent = 'Analyzing...';
        chatWindow.appendChild(msgDiv);
        scrollToBottom();
        return id;
    }

    function removeTyping(id) {
        const element = document.getElementById(id);
        if (element) element.remove();
    }

    function scrollToBottom() {
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    function getLocalResponse(query) {
        query = query.toLowerCase();
        
        // Find best match based on keywords
        let bestMatch = null;
        let maxMatches = 0;

        for (const item of faqData) {
            let matches = 0;
            for (const keyword of item.keywords) {
                if (query.includes(keyword)) matches++;
            }
            if (matches > maxMatches) {
                maxMatches = matches;
                bestMatch = item;
            }
        }

        if (bestMatch) {
            return bestMatch.answer;
        }

        return "I do not have a record of that in my archives. Try asking about a specific language like 'Python' or 'Cobol'.";
    }
});
