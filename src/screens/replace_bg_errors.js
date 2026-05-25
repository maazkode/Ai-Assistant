const fs = require('fs');
const path = require('path');

const screensDir = 'd:\\Ai Assistant App\\AIAssistantApp\\src\\screens';
const files = fs.readdirSync(screensDir).filter(f => f.endsWith('.tsx'));

const IMPORT_STMT = "import { handleError } from '../utils/errorHandler';";

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // Replace any remaining empty console.error catch blocks
    // Format: } catch (error) { console.error('Error...', error); }
    // We will keep the console.error but also call handleError(error), or wait, handleError already console.errors.
    // Actually, just add handleError(error).
    let tempContent = content;
    const basicCatchPattern = /} catch \((error(?::\s*any)?)\) {\s*console\.(error|log)\(['"].*?['"],\s*error\);\s*}/g;

    tempContent = tempContent.replace(basicCatchPattern, "} catch ($1) {\n      handleError($1);\n    }");

    const basicCatchPattern2 = /} catch \((error(?::\s*any)?)\) {\s*console\.(error|log)\(['"].*?['"],\s*error\);\s*setIsTyping\(false\);\s*(?:setTimeout\([^;]+;\s*)?(?:setInputText\([^;]+;\s*)?}/g;
    tempContent = tempContent.replace(basicCatchPattern2, "} catch ($1) {\n      setIsTyping(false);\n      handleError($1);\n    }");

    if (tempContent !== originalContent) {
        // Add import safely
        if (!tempContent.includes('import { handleError }')) {
            const importMatch = tempContent.match(/import .*?;/);
            if (importMatch) {
                tempContent = tempContent.substring(0, importMatch.index + importMatch[0].length) + '\n' + IMPORT_STMT + tempContent.substring(importMatch.index + importMatch[0].length);
            }
        }
        fs.writeFileSync(filePath, tempContent, 'utf8');
        console.log(`Updated ${path.basename(filePath)}`);
    }
}

files.forEach(f => processFile(path.join(screensDir, f)));
console.log('Done background catches.');
