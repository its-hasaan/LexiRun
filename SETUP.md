# Setup Instructions

## Azure Speech API Configuration

1. **Get your Azure Speech API key** (free tier available):
   - Visit [Azure Portal](https://portal.azure.com)
   - Create a Speech Services resource
   - Copy your **Subscription Key** and **Region**

2. **Add your credentials**:
   - Open `js/config.js`
   - Replace `YOUR_AZURE_SPEECH_KEY_HERE` with your actual key
   - Replace `YOUR_REGION_HERE` with your region (e.g., `eastus`)

3. **Never commit your API key**:
   - Keep your local `config.js` with the real key
   - Don't push it to GitHub
   - Use environment variables for production

## Example config.js:
```javascript
const AZURE_CONFIG = {
    subscriptionKey: 'abc123def456...', // Your actual key
    region: 'eastus', // Your region
    language: 'en-US',
    accuracyThreshold: 70
};
```
