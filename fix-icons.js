const fs = require('fs');
const path = require('path');

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(fullPath);
        } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
            let text = fs.readFileSync(fullPath, 'utf8');
            text = text.replace(/\s*iconStyle=(\{[^}]*\}|\"[^\"]*\")/g, '');
            fs.writeFileSync(fullPath, text, 'utf8');
        }
    }
}

walk('src');
console.log('iconStyle props removed!');

