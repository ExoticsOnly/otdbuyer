const { exec } = require('child_process');

exec('npx prisma migrate deploy', (err, stdout, stderr) => {
    if (err) {
        console.error(`Error executing migration: ${err}`);
        return;
    }
    console.log(`Migration output: ${stdout}`);
    if (stderr) {
        console.error(`Migration error output: ${stderr}`);
    }
});
