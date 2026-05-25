const fs = require('fs');
const path = require('path');

const screensDir = 'd:\\Ai Assistant App\\AIAssistantApp\\src\\screens';
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

const IMPORT_STMT = "import { handleError } from '../utils/errorHandler';";

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // Pattern for the manual if/else error text handling used in many screens:
    const manualErrorPattern = /console\.error\(['"].*?['"],\s*error(?::\s*any)?\);\s*let errorText [^]*?setMessages\(\(prev(?::\s*Message\[\])?\)\s*=>\s*\[\.\.\.prev,\s*errorMessage\]\);/g;
    content = content.replace(manualErrorPattern, "handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });");

    // Some screens do `} catch (error: any) { console.log('Error...', error); showSnackbar('Failed...'); }`
    // We already replaced these in earlier stages.

    // Let's specifically handle ChatScreen since my last regex might have failed.
    const chatAlertPattern = /Alert\.alert\(\s*['"]Error['"]\s*,\s*['"]Failed to get AI response\. Please check your connection and try again\.['"]\s*,\s*\[\{\s*text:\s*['"]OK['"]\s*\}\]\s*\);?/g;
    content = content.replace(chatAlertPattern, "handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });");

    // Handle CodeHelperScreen basic Alert.alert if missed:
    const alertPattern = /Alert\.alert\(\s*['"]Error['"]\s*,\s*['"][^'"]*?['"](?:\s*,\s*\[.*?\])?\s*\);?/gs;
    content = content.replace(alertPattern, "handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });");

    if (content !== originalContent) {
        if (!content.includes('import { handleError }')) {
            content = content.replace(/(import .*?;)/, `$1\n${IMPORT_STMT}`);
        }
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${path.basename(filePath)}`);
    }
}

files.forEach(f => processFile(path.join(screensDir, f)));
console.log('Done script.');
