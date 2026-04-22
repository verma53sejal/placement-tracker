const http = require('http');

http.get('http://localhost:5000/api/problems', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const problems = JSON.parse(data);
            console.log(`Successfully fetched ${problems.length} problems.`);
        } catch (e) {
            console.error('Failed to parse JSON:', e);
            console.log('Raw data:', data);
        }
    });
}).on('error', err => {
    console.error('Error fetching problems:', err.message);
});
