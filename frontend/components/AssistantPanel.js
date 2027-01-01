import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../lib/api';

export default function AssistantPanel({ deviceId, deviceLabel }) {
  const [messages,     setMessages]    = useState([]);
  const [input,        setInput]       = useState('');
  const [busy,         setBusy]        = useState(false);
  const [err,          setErr]         = useState('');
  const [reportTitle,  setReportTitle] = useState('');
  const [showReport,   setShowReport]  = useState(false);
  const [savedReport,  setSavedReport] = useState(null);
  const [email,        setEmail]       = useState('');
  const [status,       setStatus]      = useState('');

  async function send(e) {
    e?.preventDefault();
    if (!input.trim()) return;
    const question = input.trim();
    setInput(''); setErr(''); setBusy(true);
    const nextMsgs = [...messages, { role: 'user', content: question }];
    setMessages(nextMsgs);
    try {
      const { answer } = await api('/api/ai/query', { method: 'POST', body: { deviceId, messages, question } });
      setMessages([...nextMsgs, { role: 'assistant', content: answer }]);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  async function fileReport() {
    setErr(''); setStatus('Saving report...');
    try {
      const { report } = await api('/api/ai/reports', { method: 'POST', body: { deviceId, title: reportTitle || `Report for ${deviceLabel}`, messages } });
      setSavedReport(report);
      setStatus('Report saved. Enter an email address to send it.');
    } catch (e) { setErr(e.message); setStatus(''); }
  }

  async function sendEmail() {
    if (!savedReport) return;
    setErr(''); setStatus('Sending email...');
    try {
      await api(`/api/ai/reports/${savedReport._id}/email`, { method: 'POST', body: { to: email } });
      setStatus(`Sent to ${email}.`);
    } catch (e) { setErr(e.message); setStatus(''); }
  }

  const inputStyle = { border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.55rem 0.75rem', flex: 1, fontSize: '0.9rem', outline: 'none' };

  return (
    <div style={{ padding: '1.5rem' }}>
      <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem' }}>
        Ask anything about <strong>{deviceLabel}</strong>'s readings. The assistant sees the last 30 days of data, and can look up live weather anywhere.
      </p>

      <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.75rem', height: '20rem', overflowY: 'auto', background: '#f8fafc', marginBottom: '0.75rem' }}>
        {messages.length === 0 && (
          <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Try: "Was today hotter than yesterday?" · "Is the air quality safe right now?" · "Any sensor acting up this week?"
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: '0.75rem', textAlign: m.role === 'user' ? 'right' : 'left' }}>
            {m.role === 'user' ? (
              <div style={{ display: 'inline-block', background: '#1e3a5f', color: '#fff', borderRadius: '12px', padding: '0.45rem 0.75rem', maxWidth: '85%', fontSize: '0.85rem', whiteSpace: 'pre-wrap', textAlign: 'left' }}>
                {m.content}
              </div>
            ) : (
              <div className="ai-message" style={{ display: 'inline-block', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.45rem 0.75rem', maxWidth: '85%', fontSize: '0.85rem', textAlign: 'left' }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              </div>
            )}
          </div>
        ))}
        {busy && <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Thinking...</p>}
      </div>

      <form onSubmit={send} style={{ display: 'flex', gap: '0.5rem' }}>
        <input style={inputStyle} placeholder="Ask a question…" value={input} onChange={e => setInput(e.target.value)} disabled={busy} />
        <button style={{ background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '10px', padding: '0 1.1rem', fontWeight: 600, cursor: busy ? 'default' : 'pointer', opacity: busy ? 0.6 : 1 }}>Send</button>
      </form>

      {err && <p style={{ color: '#dc2626', fontSize: '0.82rem', marginTop: '0.5rem' }}>{err}</p>}

      <div style={{ marginTop: '1.25rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
        {!showReport ? (
          <button disabled={messages.length === 0} onClick={() => setShowReport(true)}
            style={{ background: '#065f46', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.5rem 1rem', fontWeight: 600, fontSize: '0.82rem', cursor: messages.length === 0 ? 'default' : 'pointer', opacity: messages.length === 0 ? 0.4 : 1 }}>
            File a report from this conversation
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600 }}>Report title</label>
            <input style={inputStyle} placeholder={`Report for ${deviceLabel}`} value={reportTitle} onChange={e => setReportTitle(e.target.value)} />
            {!savedReport ? (
              <button onClick={fileReport} style={{ background: '#065f46', color: '#fff', border: 'none', borderRadius: '10px', padding: '0.5rem 1rem', fontWeight: 600, cursor: 'pointer', alignSelf: 'flex-start' }}>Save report</button>
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input style={inputStyle} type="email" placeholder="send-to@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                <button onClick={sendEmail} style={{ background: '#1e3a5f', color: '#fff', border: 'none', borderRadius: '10px', padding: '0 1rem', fontWeight: 600, cursor: 'pointer' }}>Email it</button>
              </div>
            )}
            {status && <p style={{ fontSize: '0.82rem', color: '#475569' }}>{status}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
