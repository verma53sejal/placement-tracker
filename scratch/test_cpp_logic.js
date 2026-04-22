// Standalone regex test for C++ Signature Extraction
const userCode = `
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        return {0, 1};
    }
};
`;

function normalizeType(t) {
  return t.replace(/\bconst\b/g, '').replace(/&/g, '').replace(/\s+/g, ' ').trim();
}

const clean = userCode
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');

const METHOD_RE = /\b((?:vector\s*<[^(]*?>|long\s+long|[a-zA-Z_]\w*)\s+)([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*(?:const\s*)?\{/gm;

console.log("Testing C++ Signature Extraction...");
let match = METHOD_RE.exec(clean);
if (match) {
    console.log("✓ Signature Found:");
    console.log("  Return Type:", normalizeType(match[1]));
    console.log("  Function Name:", match[2].trim());
    console.log("  Params:", match[3].trim());
} else {
    console.log("✗ Signature Not Found");
}
