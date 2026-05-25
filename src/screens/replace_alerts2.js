const fs = require('fs');
const path = require('path');

const screensDir = 'd:\\Ai Assistant App\\AIAssistantApp\\src\\screens';
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

const IMPORT_STMT = "import { handleError } from '../utils/errorHandler';";

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // 1. Broad Alert.alert Error replacement
    const alertPattern = /Alert\.alert\(\s*['"]Error['"]\s*,\s*['"][^'"]*?['"](?:\s*,\s*\[.*?\])?\s*\);?/gs;
    content = content.replace(alertPattern, "handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });");

    // 2. Broad "Sorry, I encountered an error" message injection replacement
    const errorMessagePattern = /const errorMessage(?::\s*Message)?\s*=\s*{[\s\S]*?text:\s*['"]Sorry, I encountered an error.*?['"][\s\S]*?};\s*setMessages\(\(prev(?::\s*Message\[\])?\)\s*=>\s*\[\.\.\.prev,\s*errorMessage\]\);/gs;
    content = content.replace(errorMessagePattern, "handleError(error, { onRetry: typeof handleSend === 'function' ? () => handleSend() : undefined });");

    // Add import if modified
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
