const mongoose = require('mongoose');
const Problem = require('./backend/models/Problem');
require('dotenv').config({ path: './backend/.env' });

async function run() {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    
    const problem = await Problem.findOne({ title: "Reverse Integer" });
    if (!problem) { 
        console.log("Problem not found. Searching for any problem..."); 
        const any = await Problem.findOne();
        if (!any) { console.log("DB is empty!"); process.exit(1); }
        problem = any;
    }
    
    console.log("Testing Judge Service for:", problem.title);
    
    // Call judge directly to bypass auth for debugging
    const judgeService = require('./backend/services/judgeService');
    const code = `
class Solution {
public:
    int reverse(int x) {
        long long rev = 0;
        while (x != 0) {
            int pop = x % 10;
            x /= 10;
            if (rev > INT_MAX/10 || (rev == INT_MAX / 10 && pop > 7)) return 0;
            if (rev < INT_MIN/10 || (rev == INT_MIN / 10 && pop < -8)) return 0;
            rev = rev * 10 + pop;
        }
        return (int)rev;
    }
};
`;
    
    console.log("Calling judgeService.evaluate...");
    try {
        const result = await judgeService.evaluate(code, 'cpp', problem.sampleTestCases);
        console.log("--- RESULT ---");
        console.log(JSON.stringify(result, null, 2));
    } catch (err) {
        console.error("Judge Service CRASHED:");
        console.error(err);
    }
    
    process.exit(0);
}

run();
