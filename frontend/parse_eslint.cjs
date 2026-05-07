const fs = require('fs');
const { exec } = require('child_process');

exec('npx eslint . --format json', { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
    let output = stdout.trim();
    const startIndex = output.indexOf('[');
    if (startIndex !== -1) {
        output = output.substring(startIndex);
    }
    
    try {
        const results = JSON.parse(output);
        const filesWithErrors = results.filter(r => r.errorCount > 0);
        
        let errorCount = 0;
        let outputData = [];
        
        filesWithErrors.forEach(file => {
            const relativePath = file.filePath.split('frontend\\\\')[1] || file.filePath;
            outputData.push(`\n📄 ${relativePath}`);
            
            file.messages.filter(m => m.severity === 2).forEach(msg => {
                errorCount++;
                outputData.push(`  Row ${msg.line}:${msg.column} - ${msg.message} (${msg.ruleId})`);
            });
        });
        
        outputData.push(`\nTotal Errors: ${errorCount}\n`);
        fs.writeFileSync('eslint_results_clean.txt', outputData.join('\n'), 'utf8');
        console.log('Saved to eslint_results_clean.txt');
    } catch (e) {
        console.error("Failed to parse JSON:", e.message);
    }
});
