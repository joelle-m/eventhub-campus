const { execSync } = require('child_process');

try {
    const output = execSync('npx ts-node prisma/seed.ts', {
        cwd: __dirname,
        encoding: 'utf-8',
        stdio: 'pipe'
    });
    console.log(output);
} catch (error) {
    console.log('STDERR:', error.stderr);
    console.log('STDOUT:', error.stdout);
    console.log('ERROR:', error.message);
}
