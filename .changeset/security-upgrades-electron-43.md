---
"verql": patch
---

Security update: Verql now runs on Electron 43 (from 39), picking up the Chromium and Node.js security fixes Electron 39 no longer receives, and its bundled drivers and tooling move to patched releases (Snowflake driver 3.4, MySQL driver 3.22, better-sqlite3 13, MCP SDK 1.32, DOMPurify 3.5). File open and save dialogs still reopen in the folder you last used. On Linux, frameless Verql windows now get rounded corners where the desktop supports them.
