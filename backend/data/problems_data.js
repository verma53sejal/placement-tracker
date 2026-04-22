const problems = [
  {
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    starterCode: {
      javascript: "function twoSum(nums, target) {\n  \n};",
      python: "class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        ",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        \n    }\n};"
    },
    sampleTestCases: [
      { input: "[2,7,11,15], 9", expectedOutput: "[0,1]" }
    ],
    hiddenTestCases: [
      { input: "[3,2,4], 6", expectedOutput: "[1,2]" },
      { input: "[3,3], 6", expectedOutput: "[0,1]" }
    ]
  },
  {
    title: "Reverse Integer",
    description: "Given a signed 32-bit integer x, return x with its digits reversed.",
    difficulty: "Medium",
    tags: ["Math"],
    starterCode: {
      javascript: "function reverse(x) {\n  \n};",
      python: "class Solution:\n    def reverse(self, x: int) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int reverse(int x) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "123", expectedOutput: "321" }],
    hiddenTestCases: [
      { input: "-123", expectedOutput: "-321" },
      { input: "120", expectedOutput: "21" }
    ]
  },
  {
    title: "Merge Intervals",
    description: "Merge all overlapping intervals.",
    difficulty: "Medium",
    tags: ["Array", "Sorting"],
    starterCode: {
      javascript: "function merge(intervals) {\n  \n};",
      python: "class Solution:\n    def merge(self, intervals: List[List[int]]) -> List[List[int]]:\n        ",
      cpp: "class Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "[[1,3],[2,6]]", expectedOutput: "[[1,6]]" }],
    hiddenTestCases: [{ input: "[[1,4],[4,5]]", expectedOutput: "[[1,5]]" }]
  },
  {
    title: "Valid Parentheses",
    description: "Determine if the input string s is valid.",
    difficulty: "Easy",
    tags: ["String", "Stack"],
    starterCode: {
      javascript: "function isValid(s) {\n  \n};",
      python: "class Solution:\n    def isValid(self, s: str) -> bool:\n        ",
      cpp: "class Solution {\npublic:\n    bool isValid(string s) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "'()'", expectedOutput: "true" }],
    hiddenTestCases: [
      { input: "'()[]{}'", expectedOutput: "true" },
      { input: "'(]'", expectedOutput: "false" }
    ]
  },
  {
    title: "Climbing Stairs",
    description: "How many distinct ways can you climb n steps?",
    difficulty: "Easy",
    tags: ["DP", "Math"],
    starterCode: {
      javascript: "function climbStairs(n) {\n  \n};",
      python: "class Solution:\n    def climbStairs(self, n: int) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int climbStairs(int n) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "2", expectedOutput: "2" }],
    hiddenTestCases: [{ input: "3", expectedOutput: "3" }, { input: "5", expectedOutput: "8" }]
  },
  {
    title: "Best Time to Buy and Sell Stock",
    description: "Find the maximum profit you can achieve.",
    difficulty: "Easy",
    tags: ["Array", "DP"],
    starterCode: {
      javascript: "function maxProfit(prices) {\n  \n};",
      python: "class Solution:\n    def maxProfit(self, prices: List[int]) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int maxProfit(vector<int>& prices) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "[7,1,5,3,6,4]", expectedOutput: "5" }],
    hiddenTestCases: [{ input: "[7,6,4,3,1]", expectedOutput: "0" }]
  },
  {
    title: "Trap Rain Water",
    description: "Compute how much water it can trap after raining.",
    difficulty: "Hard",
    tags: ["Two Pointers"],
    starterCode: {
      javascript: "function trap(height) {\n  \n};",
      python: "class Solution:\n    def trap(self, height: List[int]) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int trap(vector<int>& height) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "[0,1,0,2,1,0,1,3,2,1,2,1]", expectedOutput: "6" }],
    hiddenTestCases: [{ input: "[4,2,0,3,2,5]", expectedOutput: "9" }]
  },
  {
    title: "Group Anagrams",
    description: "Group the anagrams together.",
    difficulty: "Medium",
    tags: ["Hash Table"],
    starterCode: {
      javascript: "function groupAnagrams(strs) {\n  \n};",
      python: "class Solution:\n    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:\n        ",
      cpp: "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]' }],
    hiddenTestCases: [{ input: '[""]', expectedOutput: '[[""]]' }]
  },
  {
    title: "Container With Most Water",
    description: "Find two lines that form a container with the most water.",
    difficulty: "Medium",
    tags: ["Array"],
    starterCode: {
      javascript: "function maxArea(height) {\n  \n};",
      python: "class Solution:\n    def maxArea(self, height: List[int]) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int maxArea(vector<int>& height) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "[1,8,6,2,5,4,8,3,7]", expectedOutput: "49" }],
    hiddenTestCases: [{ input: "[1,1]", expectedOutput: "1" }]
  },
  {
    title: "Binary Search",
    description: "Return the index of target in nums, or -1.",
    difficulty: "Easy",
    tags: ["Binary Search"],
    starterCode: {
      javascript: "function search(nums, target) {\n  \n};",
      python: "class Solution:\n    def search(self, nums: List[int], target: int) -> int:\n        ",
      cpp: "class Solution {\npublic:\n    int search(vector<int>& nums, int target) {\n        \n    }\n};"
    },
    sampleTestCases: [{ input: "[-1,0,3,5,9,12], 9", expectedOutput: "4" }],
    hiddenTestCases: [{ input: "[-1,0,3,5,9,12], 2", expectedOutput: "-1" }]
  }
];

module.exports = problems;
