import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import api from '../services/api';

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hi! I am CareScout AI Assistant. Ask me about Lahore schools, daycares, fees, CCTV/Montessori facilities, or verified caretakers!',
      items: [],
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { sender: 'user', text: query, items: [] }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/community/chatbot', { message: query });
      setMessages((prev) => [...prev, { sender: 'bot', text: data.reply, items: data.items || [] }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'I could not reach the server. Please make sure the backend is running on port 5000.', items: [] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>CareScout AI Search</div>
                <div style={{ fontSize: 11, color: '#bfdbfe' }}>Ask about fees, schools, daycares & caretakers</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <X size={18} />
            </button>
          </div>
          <div className="chatbot-body">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.sender}`}>
                <div>{m.text}</div>
                {m.items?.length > 0 && (
                  <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                    {m.items.map((item) => (
                      <Link
                        key={item.id}
                        to={item.link}
                        onClick={() => setOpen(false)}
                        style={{ display: 'block', background: '#eff6ff', padding: 8, borderRadius: 8, color: '#0f2544', border: '1px solid #bfdbfe' }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 12, color: '#1d4ed8' }}>{item.title}</div>
                        <div style={{ fontSize: 11, color: '#5b6b82' }}>{item.subtitle}</div>
                        <div style={{ fontSize: 11, marginTop: 2 }}>{item.meta}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="chat-msg bot">Searching Lahore database...</div>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
              {['Daycare in DHA under 25k', 'Schools with CCTV in Gulberg', 'Verified caretakers'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  style={{ fontSize: 11, padding: '4px 9px', borderRadius: 999, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer' }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
          <form
            className="chatbot-footer"
            onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
          >
            <input
              placeholder="Ask e.g. Montessori in Johar Town..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0 14px' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
      <button className="chatbot-fab" onClick={() => setOpen(!open)} title="CareScout AI Smart Search Chatbot">
        {open ? <X size={24} /> : <MessageCircle size={26} />}
      </button>
    </>
  );
}
