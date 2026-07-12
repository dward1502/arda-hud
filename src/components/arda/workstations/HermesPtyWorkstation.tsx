import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { Terminal } from "xterm";
import { FitAddon } from "@xterm/addon-fit";
import "xterm/css/xterm.css";
import "./HermesPtyWorkstation.css";

type PtyEventName = "pty_output" | "pty_exit";

type PtyOutputEvent = {
  session_id: string;
  data: string;
};

type PtyExitEvent = {
  session_id: string;
  exit_code: number | null;
};

function spawnUniqueSessionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export default function HermesPtyWorkstation() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const terminalRef = useRef<HTMLDivElement | null>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const unlistenRef = useRef<UnlistenFn[]>([]);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [command, setCommand] = useState("hermes");
  const [rows, setRows] = useState(24);
  const [cols, setCols] = useState(80);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    return () => {
      unlistenRef.current.forEach((fn) => fn());
      xtermRef.current?.dispose();
    };
  }, []);

  async function startSession() {
    if (!terminalRef.current) {
      return;
    }

    const term = new Terminal({
      fontSize: 14,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
      cursorBlink: true,
      scrollback: 2000,
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    const id = spawnUniqueSessionId();
    setSessionId(id);
    setStatus("starting");

    await invoke<PtyOutputEvent | void>("spawn_hermes_pty", {
      command,
      cols: fitAddon.proposeDimensions().cols || cols,
      rows: fitAddon.proposeDimensions().rows || rows,
    });

    term.focus();

    await listen<PtyOutputEvent>("pty_output", async (event) => {
      if (event.payload.session_id !== id) return;
      xtermRef.current?.write(event.payload.data);
    });

    await listen<PtyExitEvent>("pty_exit", async (event) => {
      if (event.payload.session_id !== id) return;
      setStatus("exited");
      xtermRef.current?.write(`\r\n[ardahud] session exit=${event.payload.exit_code}`);
    });
  }

  return (
    <div className="hermes-pty-workstation">
      <div className="hermes-pty-controls">
        <label>
          Command{" "}
          <input
            value={command}
            onChange={(event) => setCommand(event.target.value)}
          />
        </label>
        <label>
          Cols{" "}
          <input
            type="number"
            value={cols}
            onChange={(event) => setCols(Number(event.target.value))}
          />
        </label>
        <label>
          Rows{" "}
          <input
            type="number"
            value={rows}
            onChange={(event) => setRows(Number(event.target.value))}
          />
        </label>
        <button onClick={startSession}>Start Session</button>
      </div>
      <div className="hermes-pty-terminal" ref={terminalRef} />
    </div>
  );
}
