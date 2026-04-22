"use client";
import { useEffect, useState, use } from "react";
import { API } from "../../../services/api";
import { useRouter } from "next/navigation";
import {
  Terminal, Send, CheckCircle2, AlertCircle, Play,
  Activity, Info, ChevronDown, ChevronRight, Loader2
} from "lucide-react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-component: Run Results Output Panel
// ─────────────────────────────────────────────────────────────────────────────
function RunResultPanel({ runData }) {
  const [expanded, setExpanded] = useState({});

  if (!runData) return null;

  const { passed, total, allPassed, results } = runData;

  const toggleCase = (i) =>
    setExpanded((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-3 p-4 overflow-y-auto"
    >
      {/* Summary Bar */}
      <div
        className={`flex items-center justify-between px-4 py-3 rounded-xl border font-bold text-sm ${
          allPassed
            ? "bg-green-500/10 border-green-500/30 text-green-400"
            : "bg-orange-500/10 border-orange-500/30 text-orange-400"
        }`}
      >
        <span className="flex items-center gap-2">
          {allPassed ? (
            <CheckCircle2 size={16} className="text-green-400" />
          ) : (
            <AlertCircle size={16} className="text-orange-400" />
          )}
          {allPassed
            ? "All Test Cases Passed"
            : `${passed} / ${total} Test Cases Passed`}
        </span>
        <span className="text-xs font-mono opacity-70">
          {allPassed ? "✓ Ready to Submit" : "Fix the failing cases below"}
        </span>
      </div>

      {/* Per-Case Cards */}
      {results.map((r, i) => {
        const isPassed = r.status === "Passed";
        const isOpen = expanded[i];

        return (
          <div
            key={i}
            className={`rounded-xl border transition-colors ${
              isPassed
                ? "border-green-500/20 bg-green-500/5"
                : "border-red-500/30 bg-red-500/8"
            }`}
          >
            <button
              onClick={() => !isPassed && toggleCase(i)}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold ${
                isPassed ? "cursor-default" : "cursor-pointer hover:bg-white/5"
              } rounded-xl transition`}
            >
              <span className="flex items-center gap-3">
                {isPassed ? (
                  <CheckCircle2 size={15} className="text-green-400 shrink-0" />
                ) : (
                  <AlertCircle size={15} className="text-red-400 shrink-0" />
                )}
                <span className={isPassed ? "text-green-300" : "text-red-300"}>
                  Case {r.testCaseIndex} —{" "}
                  <span className="font-black">{r.status}</span>
                </span>
              </span>

              {!isPassed && (
                <span className="text-gray-600">
                  {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </span>
              )}
            </button>

            {/* Failure Details (collapsible) */}
            <AnimatePresence>
              {!isPassed && isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-1 border-t border-red-500/15 space-y-2">
                    <DetailRow label="Input" value={r.input} color="gray" />
                    <DetailRow label="Expected" value={r.expected} color="green" />
                    <DetailRow label="Your Output" value={r.got} color="red" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </motion.div>
  );
}

function DetailRow({ label, value, color }) {
  const colors = {
    gray: "text-gray-400",
    green: "text-green-400",
    red: "text-red-400",
  };
  return (
    <div className="font-mono text-xs">
      <span className={`${colors[color]} font-bold`}>{label}:</span>
      <span className="ml-2 text-gray-300 bg-black/30 px-2 py-0.5 rounded break-all">
        {String(value)}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-component: Submit Verdict Panel (unchanged behaviour)
// ─────────────────────────────────────────────────────────────────────────────
function SubmitVerdictPanel({ status, judgeData }) {
  if (!status || status === "executing") return null;
  const accepted = status === "Accepted";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-6 p-4 rounded-xl border flex flex-col gap-3 ${
        accepted
          ? "bg-green-500/10 border-green-500/30"
          : "bg-red-500/10 border-red-500/30"
      }`}
    >
      <div className="flex justify-between items-center">
        <h2
          className={`text-xl font-black uppercase italic ${
            accepted ? "text-green-500" : "text-red-500"
          }`}
        >
          {status}
        </h2>
        <span className="text-gray-400 text-sm font-bold">
          Passed {judgeData?.passed}/{judgeData?.total}
        </span>
      </div>

      {judgeData?.failedCase && (
        <div className="space-y-2 mt-2 pt-4 border-t border-gray-800">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
            Failed Test Case
          </p>
          <div className="bg-black/40 p-3 rounded-lg font-mono text-xs overflow-x-auto space-y-1">
            <p>
              <span className="text-gray-600 italic">Input:</span>{" "}
              {judgeData.failedCase.input}
            </p>
            <p>
              <span className="text-red-400">Expected:</span>{" "}
              {judgeData.failedCase.expected}
            </p>
            <p>
              <span className="text-red-400">Your Output:</span>{" "}
              {judgeData.failedCase.got}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Problem Page
// ─────────────────────────────────────────────────────────────────────────────
export default function ProblemDetail({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;

  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [loading, setLoading] = useState(true);

  // Panel mode: "run" | "submit" | null
  const [panelMode, setPanelMode] = useState(null);

  // "executing" | "done" | null
  const [status, setStatus] = useState(null);

  // Submit verdict data
  const [judgeData, setJudgeData] = useState(null);
  const [verdictStatus, setVerdictStatus] = useState(null);

  // Run results data
  const [runData, setRunData] = useState(null);

  // Plain console log (for both run and submit)
  const [consoleLog, setConsoleLog] = useState("");

  useEffect(() => {
    API.get(`/problems/${id}`)
      .then((res) => {
        setProblem(res.data);
        setCode(res.data.starterCode[language] || "");
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load problem");
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    if (problem) setCode(problem.starterCode[language] || "");
  }, [language]);

  // ── RUN ──────────────────────────────────────────────────────────────────
  const handleRun = async () => {
    setStatus("executing");
    setPanelMode("run");
    setRunData(null);
    setConsoleLog("Running against sample test cases...\n");

    try {
      const res = await API.post("/run", {
        problemId: problem._id,
        language,
        code,
        includeHidden: false, // only sample cases for Run
      });

      const data = res.data; // { passed, total, allPassed, results }
      setRunData(data);
      setConsoleLog(
        `Done — ${data.passed}/${data.total} sample test case(s) passed.`
      );

      if (data.allPassed) {
        toast.success("All sample cases passed! 🎉");
      } else {
        toast.error(`${data.total - data.passed} case(s) failed — check below.`);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Run failed";
      setConsoleLog(`Error: ${msg}`);
      toast.error(msg);
    } finally {
      setStatus("done");
    }
  };

  // ── SUBMIT ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setStatus("executing");
    setPanelMode("submit");
    setJudgeData(null);
    setVerdictStatus(null);
    setRunData(null);
    setConsoleLog("Sending code to Backend Judge Node...\n");

    try {
      const res = await API.post("/submissions", {
        problemId: problem._id,
        language,
        code,
        timeSpent: 120,
      });

      const { verdict, passed, total, failedCase } = res.data;
      setVerdictStatus(verdict);
      setJudgeData({ passed, total, failedCase });
      setConsoleLog(`Verdict: ${verdict} (${passed}/${total})`);

      if (verdict === "Accepted") {
        toast.success(`Accepted! Passed ${passed}/${total} cases.`);
      } else {
        toast.error(`${verdict}: Failed at case ${passed + 1}`);
      }
    } catch (err) {
      setVerdictStatus("Error");
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setStatus("done");
    }
  };

  if (loading || !problem)
    return (
      <div className="text-white p-8 flex items-center gap-3 animate-pulse">
        <Loader2 className="animate-spin text-yellow-500" size={20} />
        Loading Judge Engine...
      </div>
    );

  const isExecuting = status === "executing";

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] text-white overflow-hidden bg-[#0a0a0a]">
      {/* ── Top Header ── */}
      <div className="px-6 py-3 bg-[#111] border-b border-gray-800 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Activity className="text-yellow-500" size={18} />
            {problem.title}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-md px-3 py-1 text-xs outline-none focus:border-yellow-500 transition-colors"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python 3</option>
            <option value="cpp">C++ 17</option>
          </select>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left Panel: Description + Submit Verdict ── */}
        <div className="w-1/2 flex flex-col border-r border-gray-800 bg-[#0a0a0a]">
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Submit verdict (only shows on submit mode) */}
            <AnimatePresence>
              {panelMode === "submit" && verdictStatus && (
                <SubmitVerdictPanel
                  status={verdictStatus}
                  judgeData={judgeData}
                />
              )}
            </AnimatePresence>

            <div className="prose prose-invert max-w-none">
              <div className="flex gap-2 mb-4">
                <span className="bg-gray-900 border border-gray-800 px-2 py-1 rounded text-[10px] font-bold text-gray-400">
                  {problem.difficulty}
                </span>
                {problem.tags?.map((t) => (
                  <span
                    key={t}
                    className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {problem.description}
              </p>

              <h4 className="flex items-center gap-2 mt-8 text-gray-100">
                <Info size={16} /> Sample Test Case
              </h4>
              <div className="bg-gray-900/50 p-4 rounded-xl font-mono text-sm mt-2 border border-gray-800">
                <p>
                  <span className="text-gray-500">Input:</span>{" "}
                  {problem.sampleTestCases[0].input}
                </p>
                <p>
                  <span className="text-gray-500">Output:</span>{" "}
                  {problem.sampleTestCases[0].expectedOutput}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Panel: Editor + Console/Run Results ── */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {/* Code Editor */}
          <div className="flex-1 flex flex-col relative min-h-0">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-800 bg-black/20 text-xs text-gray-500">
              <Terminal size={14} /> code_editor.js
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 w-full p-6 bg-transparent text-[#d4d4d4] font-mono text-sm focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Bottom Output Area — Console or Run Results */}
          <div className="h-2/5 bg-[#0a0a0a] border-t border-gray-800 flex flex-col min-h-0">
            {/* Tab Bar */}
            <div className="px-4 py-2 bg-[#111] border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPanelMode("run")}
                  className={`px-3 py-1 text-[10px] font-black rounded transition ${
                    panelMode === "run"
                      ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
                      : "text-gray-600 hover:text-gray-400"
                  }`}
                >
                  RUN OUTPUT
                </button>
                <button
                  onClick={() => setPanelMode("submit")}
                  className={`px-3 py-1 text-[10px] font-black rounded transition ${
                    panelMode === "submit"
                      ? "bg-green-500/20 text-green-400 border border-green-500/40"
                      : "text-gray-600 hover:text-gray-400"
                  }`}
                >
                  CONSOLE
                </button>
              </div>
              {isExecuting && (
                <span className="flex items-center gap-1.5 text-yellow-500 text-[10px] font-black animate-pulse">
                  <Loader2 size={11} className="animate-spin" /> JUDGING...
                </span>
              )}
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto">
              {panelMode === "run" ? (
                isExecuting ? (
                  <div className="flex items-center gap-2 p-4 text-xs text-gray-500 font-mono">
                    <Loader2 size={13} className="animate-spin" />
                    Running test cases...
                  </div>
                ) : runData ? (
                  <RunResultPanel runData={runData} />
                ) : (
                  <pre className="p-4 font-mono text-xs text-gray-600">
                    Press <span className="text-yellow-400 font-bold">Run Code</span> to
                    evaluate against sample test cases.
                  </pre>
                )
              ) : (
                <pre className="p-4 font-mono text-xs text-gray-500 whitespace-pre-wrap">
                  {consoleLog ||
                    "Output will be displayed here after you Run or Submit."}
                </pre>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 bg-[#111] border-t border-gray-800 flex justify-end gap-3 shadow-2xl">
            <button
              id="run-code-btn"
              onClick={handleRun}
              disabled={isExecuting}
              className="px-6 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 font-bold rounded-lg border border-gray-800 transition active:scale-95 text-xs flex items-center gap-2 disabled:opacity-50"
            >
              {isExecuting && panelMode === "run" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Play size={14} />
              )}
              Run Code
            </button>
            <button
              id="submit-code-btn"
              onClick={handleSubmit}
              disabled={isExecuting}
              className="px-8 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-black rounded-lg transition active:scale-95 text-xs flex items-center gap-2 disabled:opacity-50"
            >
              {isExecuting && panelMode === "submit" ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Send size={14} />
              )}
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
