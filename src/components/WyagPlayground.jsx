import { useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Terminal } from 'lucide-react';

const README = 'Write Yourself a Git\n\nA small Git implementation built from first principles.\n';

async function sha1Object(type, content) {
  const payload = new TextEncoder().encode(`${type} ${new TextEncoder().encode(content).length}\0${content}`);
  const digest = await crypto.subtle.digest('SHA-1', payload);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default function WyagPlayground() {
  const [lines, setLines] = useState([
    { kind: 'system', text: 'WYAG browser playground · a small, real Git object store demo' },
    { kind: 'system', text: 'Try: wyag init  →  wyag hash-object -w README.md  →  wyag cat-file -p <sha>' },
  ]);
  const [command, setCommand] = useState('');
  const [initialized, setInitialized] = useState(false);
  const [objects, setObjects] = useState({});
  const inputRef = useRef(null);

  const run = async (raw = command) => {
    const value = raw.trim();
    if (!value) return;
    const next = [...lines, { kind: 'command', text: value }];
    const parts = value.split(/\s+/);
    let result;
    if (value === 'clear') {
      setLines([]);
      setCommand('');
      return;
    } else if (value === 'help' || value === 'wyag help') {
      result = 'Commands: wyag init · wyag status · wyag hash-object -w README.md · wyag cat-file -p <sha> · clear';
    } else if (value === 'wyag init') {
      setInitialized(true);
      result = "Initialized empty WYAG repository in '/workspace/.git/'";
    } else if (value === 'wyag status') {
      result = initialized ? 'On branch main\nNo commits yet\n\nUntracked files:\n  README.md' : 'fatal: not a wyag repository (run `wyag init` first)';
    } else if (value === 'wyag hash-object -w README.md') {
      if (!initialized) result = 'fatal: not a wyag repository (run `wyag init` first)';
      else {
        const oid = await sha1Object('blob', README);
        setObjects((current) => ({ ...current, [oid]: README }));
        result = oid;
      }
    } else if (parts[0] === 'wyag' && parts[1] === 'cat-file' && parts[2] === '-p' && parts[3]) {
      result = objects[parts[3]] ?? 'fatal: object not found (hash README.md first)';
    } else {
      result = `wyag: '${value}' is not available in this browser demo. Type 'help' for supported commands.`;
    }
    setLines([...next, { kind: 'output', text: result }]);
    setCommand('');
  };

  const reset = () => {
    setLines([{ kind: 'system', text: 'Fresh in-memory workspace. Type `help` to see available commands.' }]);
    setInitialized(false);
    setObjects({});
    setCommand('');
    inputRef.current?.focus();
  };

  return (
    <div className="wyag-playground">
      <div className="playground-topbar">
        <div><Terminal size={16} /><span>TRY WYAG</span><i /></div>
        <button type="button" onClick={reset} aria-label="Reset playground"><RotateCcw size={15} /> Reset</button>
      </div>
      <div className="playground-terminal" onClick={() => inputRef.current?.focus()}>
        {lines.map((line, index) => (
          <div className={`terminal-line ${line.kind}`} key={`${index}-${line.text}`}>
            {line.kind === 'command' && <span className="terminal-prompt">➜</span>}
            <pre>{line.text}</pre>
          </div>
        ))}
        <form className="terminal-input-row" onSubmit={(event) => { event.preventDefault(); run(); }}>
          <span className="terminal-prompt">➜</span>
          <input ref={inputRef} aria-label="Enter a WYAG command" value={command} onChange={(event) => setCommand(event.target.value)} placeholder="Type a command…" autoComplete="off" spellCheck="false" />
          <button type="submit" aria-label="Run command"><ArrowUp size={16} /></button>
        </form>
      </div>
      <p className="playground-note">Runs locally in your browser with a fresh in-memory workspace. This interactive demo recreates WYAG’s SHA-1 blob flow; it does not execute the repository’s Python CLI.</p>
    </div>
  );
}
