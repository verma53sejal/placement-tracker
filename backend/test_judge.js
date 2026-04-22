const judgeService = require('./services/judgeService');

const code = `
class Solution {
public:
    int reverse(int x) {
        return 321;
    }
};
`;

const testCase = { input: "123", expectedOutput: "321" };

async function test() {
    try {
        console.log("Running C++ test...");
        const result = await judgeService.evaluate(code, 'cpp', [testCase]);
        console.log("Result:", result);
    } catch (e) {
        console.error("Test failed:", e);
    }
}

test();
