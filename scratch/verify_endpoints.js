const http = require('http');

const checkUrl = (url) => {
    return new Promise((resolve) => {
        http.get(url, (res) => {
            console.log(`URL: ${url} -> Status: ${res.statusCode}`);
            resolve(res.statusCode);
        }).on('error', (e) => {
            console.log(`URL: ${url} -> Error: ${e.message}`);
            resolve(null);
        });
    });
};

async function runTests() {
    console.log("Checking Local Endpoints...");
    await checkUrl('http://localhost:5000/login.html');
    await checkUrl('http://localhost:5000/api/problems');
    await checkUrl('http://localhost:5000/api/auth/status').catch(() => {}); // might not exist
}

runTests();
