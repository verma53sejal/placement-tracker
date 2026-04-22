'use strict';

/**
 * dockerRunner.js — Core Docker execution utility
 *
 * Shared by all language runners. Provides:
 *   - isDockerAvailable()  — cached probe, logs result once
 *   - createSandbox()      — unique temp dir inside backend/temp/
 *   - cleanup(dir)         — always-safe removal
 *   - runContainer(...)    — execFile-based Docker invocation (no shell escaping issues)
 */

const { execFile } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');

const execFileAsync = promisify(execFile);

// All sandboxes live here so cleanup is simple even after crashes
const TEMP_BASE = path.join(__dirname, '..', 'temp');

// ─── Docker Availability ────────────────────────────────────────────────────

let _dockerAvailable = null; // null = not yet checked

async function isDockerAvailable() {
  if (_dockerAvailable !== null) return _dockerAvailable;
  try {
    await execFileAsync('docker', ['info'], { timeout: 5000 });
    _dockerAvailable = true;
    console.log('[Judge] ✓ Docker available — using containerized execution.');
  } catch {
    _dockerAvailable = false;
    console.warn('[Judge] ✗ Docker not available — JS falls back to VM; C++/Python unavailable.');
  }
  return _dockerAvailable;
}

// ─── Sandbox Lifecycle ──────────────────────────────────────────────────────

async function createSandbox() {
  const id = `sb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const dir = path.join(TEMP_BASE, id);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

async function cleanup(dir) {
  try {
    await fs.rm(dir, { recursive: true, force: true });
  } catch {
    /* ignore — temp dirs are non-critical */
  }
}

// ─── Container Runner ───────────────────────────────────────────────────────

/**
 * Run a shell command inside a Docker container.
 *
 * Uses execFile instead of exec to avoid shell-escaping issues on Windows.
 * The sandbox directory is mounted as /sandbox (read-write).
 *
 * Security flags applied to every container:
 *   --rm              auto-remove on exit
 *   --network=none    no internet access
 *   --memory=256m     RAM cap
 *   --cpus=0.5        CPU cap
 *   --pids-limit=64   fork-bomb prevention
 *
 * @param {string} image       Docker image (e.g. 'gcc:13')
 * @param {string} sandboxDir  Host path mounted as /sandbox
 * @param {string} shellCmd    Command executed via sh -c inside the container
 * @param {number} timeoutMs   Node-level timeout in ms (includes Docker startup overhead)
 * @returns {{ stdout, stderr, timedOut, exitCode }}
 */
async function runContainer(image, sandboxDir, shellCmd, timeoutMs = 10000) {
  // Normalize path for Windows Docker (e.g. C:\path -> /c/path or normalized forward slashes)
  let normalizedPath = sandboxDir;
  if (process.platform === 'win32') {
    normalizedPath = sandboxDir.replace(/\\/g, '/');
    if (normalizedPath.match(/^[a-zA-Z]:/)) {
      normalizedPath = '/' + normalizedPath[0].toLowerCase() + normalizedPath.slice(2);
    }
    console.log(`[Docker] Windows Path Normalized: ${sandboxDir} -> ${normalizedPath}`);
  }

  const args = [
    'run', '--rm',
    '--network=none',
    '--memory=256m',
    '--cpus=0.5',
    '--pids-limit=64',
    '-v', `${normalizedPath}:/sandbox`,
    image,
    'sh', '-c', shellCmd,
  ];

  try {
    const { stdout, stderr } = await execFileAsync('docker', args, {
      timeout: timeoutMs,
      maxBuffer: 2 * 1024 * 1024, // 2 MB output cap
    });
    return {
      stdout:   stdout.trim(),
      stderr:   stderr.trim(),
      timedOut: false,
      exitCode: 0,
    };
  } catch (err) {
    const timedOut = !!(err.killed || err.code === 'ETIMEDOUT' || err.signal);
    return {
      stdout:   (err.stdout || '').trim(),
      stderr:   (err.stderr || '').trim(),
      timedOut,
      exitCode: err.code ?? null,
    };
  }
}

module.exports = { isDockerAvailable, createSandbox, cleanup, runContainer };
