class DialogflowService {
    constructor() {
        this.projectId = '';
        this.accessToken = '';
        this.sessionId = this.generateSessionId();
    }

    setCredentials(projectId, accessToken) {
        this.projectId = projectId;
        this.accessToken = accessToken;
    }

    generateSessionId() {
        return 'session-' + Math.random().toString(36).substring(2, 15);
    }

    async sendMessage(text) {
        if (!this.projectId || !this.accessToken) {
            throw new Error("Missing Credentials");
        }

        const url = `https://dialogflow.googleapis.com/v2/projects/${this.projectId}/agent/sessions/${this.sessionId}:detectIntent`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.accessToken}`
            },
            body: JSON.stringify({
                queryInput: {
                    text: {
                        text: text,
                        languageCode: 'en'
                    }
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error ? error.error.message : 'API Request Failed');
        }

        const data = await response.json();
        return data.queryResult.fulfillmentText;
    }
}
