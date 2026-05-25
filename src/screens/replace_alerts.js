const fs = require('fs');
const path = require('path');

const screensDir = 'd:\\Ai Assistant App\\AIAssistantApp\\src\\screens';
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

const IMPORT_STMT = "import { handleError } from '../utils/errorHandler';";

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // Remove Alert import if no longer needed? Not strictly required, TS will just ignore or warn. Let's leave it to be safe.

    // 1. ChatScreen Style: Alert.alert(...) for errors inside catch (error)
    // Finding: Alert.alert('Error', 'Failed to get AI response. Please check your connection and try again.', [{ text: 'OK' }]);
    const alertPattern = /Alert\.alert\(\s*['"]Error['"]\s*,\s*['"]Failed to get AI response.*?['"]\s*,\s*\[.*?\]\s*\);?/gs;
    if (alertPattern.test(content)) {
        content = content.replace(alertPattern, "handleError(error, { onRetry: () => handleSend() });");
    }

    // 2. TranslateScreen Style: Injecting an error message into chat stream
    const translatePattern = /const errorMessage:\s*Message\s*=\s*{.*?text:\s*['"]Sorry, I encountered an error.*?['"].*?};\s*setMessages\(\(prev:\s*Message\[\]\)\s*=>\s*\[\.\.\.prev,\s*errorMessage\]\);/gs;
    if (translatePattern.test(content)) {
        content = content.replace(translatePattern, "handleError(error, { onRetry: () => handleSend() });");
    }

    // 3. Simple console.error with no UI feedback (like CodeHelperScreen or ExplainScreen if they only have console.error)
    const emptyCatchPattern = /} catch \((error(?:: any)?)\) {\s*console\.error\(['"].*?['"],\s*error\);\s*setIsTyping\(false\);\s*(?:setTimeout\(\(\) => scrollToBottom\(\), \d+\);\s*)?(?:setInputText\(['"]['"]\);\s*)?}/g;

    // For specific screens that just do console.log or console.error and then setMessages error
    // We can also target the `setMessages` pattern broadly:
    const generalSetErrorMsgPattern = /console\.error\(['"].*?['"],\s*error\);\s*const errorMessage(?::\s*Message)?\s*=\s*{[\s\S]*?text:\s*['"]Sorry, I encountered an error.*?['"][\s\S]*?};\s*setMessages\(\(prev(?::\s*Message\[\])?\)\s*=>\s*\[\.\.\.prev,\s*errorMessage\]\);/gs;
    if (generalSetErrorMsgPattern.test(content)) {
        content = content.replace(generalSetErrorMsgPattern, "console.error('API Error:', error);\n      handleError(error, { onRetry: () => handleSend() });");
    }

    // SettingsScreen (Logout error)
    const settingsLogoutPattern = /Alert\.alert\(['"]Logout Error['"],\s*['"]Failed to log out.*?['"]\);?/g;
    if (settingsLogoutPattern.test(content)) {
        content = content.replace(settingsLogoutPattern, "handleError(error, { title: 'Logout Failed', message: 'Failed to log out. Please try again.' });");
    }

    // Add import if modified
    if (content !== originalContent) {
        if (!content.includes('import { handleError }')) {
            // Insert after the first import
            content = content.replace(/import .*?;\n/, match => match + IMPORT_STMT + '\n');
        }
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${path.basename(filePath)}`);
    }
}

files.forEach(f => processFile(path.join(screensDir, f)));
console.log('Done script.');
