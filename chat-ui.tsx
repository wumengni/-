import { useState, useRef, useEffect } from "react";

const MODELS = [
  { id: "claude-opus-4-6", label: "Claude Opus 4.6", badge: "强大" },
  { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", badge: "均衡" },
  { id: "claude-haiku-4-5", label: "Claude Haiku 4.5", badge: "快速" },
];

const CONVERSATIONS = [
  { id: 1, title: "旅行计划 · 京都", preview: "推荐几个秋天赏枫的景点…", time: "今天", active: true },
  { id: 2, title: "食谱灵感", preview: "用草莓做一道甜点的方法", time: "昨天" },
  { id: 3, title: "读书笔记整理", preview: "《小王子》中的几个意象…", time: "周一" },
  { id: 4, title: "学习计划", preview: "帮我规划三个月的日语学习…", time: "上周" },
  { id: 5, title: "代码调试", preview: "这段 Python 代码有个 bug…", time: "上周" },
];

const INIT_MESSAGES = [
  {
    id: 1, role: "assistant",
    content: "你好呀 🌸 很高兴见到你！今天想聊些什么，或者有什么我可以帮你的吗？",
    time: "14:22",
  },
  {
    id: 2, role: "user",
    content: "我想去京都旅行，秋天有什么好的赏枫景点推荐吗？",
    time: "14:23",
  },
  {
    id: 3, role: "assistant",
    content: "京都秋天真的太美了！以下是几个最值得去的赏枫胜地：\n\n**岚山 · 天龙寺**\n世界遗产庭院，枫叶倒映在池水中，梦幻程度满分。建议早晨八点开门就进去，人少光线也最好。\n\n**永观堂（禅林寺）**\n被誉为「京都第一红叶」，红叶密度极高，层次丰富。十一月中下旬达到最佳状态。\n\n**东福寺 · 通天桥**\n从通天桥俯瞰两侧溪谷，枫叶铺满山谷，是最经典的京都秋景构图。\n\n**哲学之道**\n沿着小运河漫步，两岸枫叶和银杏交织，适合傍晚散步，氛围特别宁静。\n\n你计划大概什么时候出发？我可以帮你规划更详细的行程 ✨",
    time: "14:24",
  },
];

function Avatar({ role }) {
  return role === "assistant" ? (
    <div style={{
      width: 32, height: 32, borderRadius: "50%",
      background: "linear-gradient(135deg, #FFD6E0 0%, #E891AA 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 14, flexShrink: 0, boxShadow: "0 2px 8px rgba(232,145,170,0.3)"
    }}>🌸</div>
  ) : (
    <div style={{
      width: 32, height: 32, borderRadius: "50%",
      background: "linear-gradient(135deg, #f5f0f8 0%, #e8dff0 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 13, flexShrink: 0, fontWeight: 600, color: "#7B5EA7",
      boxShadow: "0 2px 8px rgba(123,94,167,0.15)"
    }}>你</div>
  );
}

function MessageContent({ content }) {
  // Simple markdown-like rendering
  const lines = content.split("\n");
  return (
    <div style={{ lineHeight: 1.75, fontSize: 14 }}>
      {lines.map((line, i) => {
        if (line.startsWith("**") && line.endsWith("**")) {
          return <div key={i} style={{ fontWeight: 700, color: "#3D3240", marginTop: i > 0 ? 12 : 0, marginBottom: 2 }}>{line.slice(2, -2)}</div>;
        }
        if (line === "") return <div key={i} style={{ height: 4 }} />;
        return <div key={i}>{line}</div>;
      })}
    </div>
  );
}

export default function ChatUI() {
  const [messages, setMessages] = useState(INIT_MESSAGES);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState(MODELS[1]);
  const [modelOpen, setModelOpen] = useState(false);
  const [activeConv, setActiveConv] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    const userMsg = { id: Date.now(), role: "user", content: text, time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel.id,
          max_tokens: 1000,
          system: "你是一个温柔、有品味的生活助手，擅长旅行、美食、阅读、学习规划等话题。回答简洁优雅，适当使用 emoji，用中文回复。",
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text).join("") || "抱歉，我暂时无法回答这个问题。";
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: "assistant", content: reply,
        time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
      }]);
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: "网络似乎遇到了小问题，请稍后再试 🌷", time: "--:--" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={{
      display: "flex", height: "100vh", fontFamily: "'Inter', 'PingFang SC', sans-serif",
      background: "#FFF0F3", overflow: "hidden", position: "relative"
    }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 260 : 0, flexShrink: 0, overflow: "hidden",
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        display: "flex", flexDirection: "column",
        background: "linear-gradient(180deg, #FFF5F7 0%, #FFF0F3 100%)",
        borderRight: "1px solid #FFD6E0",
      }}>
        <div style={{ padding: "20px 16px 12px", whiteSpace: "nowrap" }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #FFD6E0, #E891AA)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, boxShadow: "0 4px 12px rgba(232,145,170,0.4)"
            }}>🌸</div>
            <span style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 17, fontWeight: 700, color: "#3D3240", letterSpacing: 0.3
            }}>Sakura Chat</span>
          </div>

          {/* New Chat */}
          <button onClick={() => {}} style={{
            width: "100%", padding: "9px 14px", borderRadius: 10,
            border: "1.5px dashed #F4A0B5", background: "transparent",
            color: "#E891AA", fontSize: 13, fontWeight: 600,
            cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
            transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#FFE8EE"; e.currentTarget.style.borderStyle = "solid"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderStyle = "dashed"; }}
          >
            <span style={{ fontSize: 16 }}>+</span> 新建对话
          </button>
        </div>

        {/* Conversations */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 16px" }}>
          <div style={{ fontSize: 11, color: "#C9A0B0", fontWeight: 600, letterSpacing: 1, padding: "4px 8px 8px", textTransform: "uppercase" }}>最近对话</div>
          {CONVERSATIONS.map(conv => (
            <div key={conv.id} onClick={() => setActiveConv(conv.id)} style={{
              padding: "10px 12px", borderRadius: 10, cursor: "pointer", marginBottom: 2,
              background: activeConv === conv.id ? "linear-gradient(135deg, #FFE4EC, #FFD6E0)" : "transparent",
              borderLeft: activeConv === conv.id ? "3px solid #E891AA" : "3px solid transparent",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { if (activeConv !== conv.id) e.currentTarget.style.background = "#FFF5F7"; }}
              onMouseLeave={e => { if (activeConv !== conv.id) e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{ fontSize: 13, fontWeight: activeConv === conv.id ? 600 : 500, color: "#3D3240", marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {conv.title}
              </div>
              <div style={{ fontSize: 11, color: "#B09AA0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {conv.preview}
              </div>
              <div style={{ fontSize: 10, color: "#C9B5BC", marginTop: 4 }}>{conv.time}</div>
            </div>
          ))}
        </div>

        {/* Bottom user */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid #FFD6E0", display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #e8dff0, #d4c5e8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#7B5EA7" }}>你</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#3D3240" }}>我的工作区</div>
            <div style={{ fontSize: 10, color: "#C9A0B0" }}>个人账户</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, background: "#FAFAFA" }}>
        {/* Header */}
        <div style={{
          height: 56, padding: "0 20px", display: "flex", alignItems: "center", gap: 12,
          background: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)",
          borderBottom: "1px solid #FFE0E8",
          boxShadow: "0 1px 12px rgba(232,145,170,0.08)"
        }}>
          {/* Toggle sidebar */}
          <button onClick={() => setSidebarOpen(v => !v)} style={{
            width: 34, height: 34, borderRadius: 8, border: "none",
            background: "transparent", cursor: "pointer", color: "#B09AA0",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            transition: "background 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "#FFE8EE"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >☰</button>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#3D3240" }}>旅行计划 · 京都</div>
          </div>

          {/* Model selector */}
          <div style={{ position: "relative" }}>
            <button onClick={() => setModelOpen(v => !v)} style={{
              display: "flex", alignItems: "center", gap: 8, padding: "6px 14px",
              borderRadius: 20, border: "1.5px solid #FFD6E0",
              background: modelOpen ? "#FFF0F3" : "white",
              cursor: "pointer", fontSize: 12, color: "#3D3240",
              fontWeight: 500, transition: "all 0.2s",
              boxShadow: "0 1px 4px rgba(232,145,170,0.1)"
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#E891AA", display: "inline-block" }} />
              {selectedModel.label}
              <span style={{ color: "#C9A0B0", fontSize: 10 }}>▾</span>
            </button>
            {modelOpen && (
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 8px)", width: 220,
                background: "white", borderRadius: 12, boxShadow: "0 8px 32px rgba(61,50,64,0.12)",
                border: "1px solid #FFE0E8", overflow: "hidden", zIndex: 100,
                animation: "fadeIn 0.15s ease"
              }}>
                {MODELS.map(m => (
                  <div key={m.id} onClick={() => { setSelectedModel(m); setModelOpen(false); }} style={{
                    padding: "11px 16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: selectedModel.id === m.id ? "#FFF5F7" : "transparent",
                    transition: "background 0.15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = "#FFF5F7"}
                    onMouseLeave={e => { if (selectedModel.id !== m.id) e.currentTarget.style.background = "transparent"; }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: selectedModel.id === m.id ? 600 : 400, color: "#3D3240" }}>{m.label}</div>
                    </div>
                    <span style={{
                      fontSize: 10, padding: "2px 7px", borderRadius: 10,
                      background: selectedModel.id === m.id ? "#FFD6E0" : "#F5F0F8",
                      color: selectedModel.id === m.id ? "#E891AA" : "#9B89B0", fontWeight: 600
                    }}>{m.badge}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          {["🔍", "⋯"].map((icon, i) => (
            <button key={i} style={{
              width: 34, height: 34, borderRadius: 8, border: "none",
              background: "transparent", cursor: "pointer", fontSize: i === 0 ? 15 : 18,
              color: "#B09AA0", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#FFE8EE"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >{icon}</button>
          ))}
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }} onClick={() => setModelOpen(false)}>
          <div style={{ maxWidth: 700, margin: "0 auto", padding: "0 24px" }}>
            {messages.map((msg, idx) => (
              <div key={msg.id} style={{
                display: "flex", gap: 12, marginBottom: 24,
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                animation: idx === messages.length - 1 ? "slideUp 0.3s ease" : "none"
              }}>
                <Avatar role={msg.role} />
                <div style={{ maxWidth: "75%", display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    padding: "12px 16px", borderRadius: msg.role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
                    background: msg.role === "user"
                      ? "linear-gradient(135deg, #F4A0B5 0%, #E891AA 100%)"
                      : "white",
                    color: msg.role === "user" ? "white" : "#3D3240",
                    boxShadow: msg.role === "user"
                      ? "0 4px 16px rgba(232,145,170,0.35)"
                      : "0 2px 12px rgba(61,50,64,0.07)",
                    border: msg.role === "assistant" ? "1px solid #FFE8EE" : "none",
                  }}>
                    <MessageContent content={msg.content} />
                  </div>
                  <span style={{ fontSize: 10, color: "#C9B5BC", marginTop: 5, padding: "0 4px" }}>{msg.time}</span>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{ display: "flex", gap: 12, marginBottom: 24, animation: "slideUp 0.3s ease" }}>
                <Avatar role="assistant" />
                <div style={{
                  padding: "14px 18px", borderRadius: "4px 18px 18px 18px",
                  background: "white", border: "1px solid #FFE8EE",
                  boxShadow: "0 2px 12px rgba(61,50,64,0.07)",
                  display: "flex", gap: 5, alignItems: "center"
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 7, height: 7, borderRadius: "50%", background: "#F4A0B5",
                      animation: `bounce 1.2s ease infinite`,
                      animationDelay: `${i * 0.2}s`
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input */}
        <div style={{
          padding: "16px 24px 20px",
          background: "rgba(255,255,255,0.9)", backdropFilter: "blur(12px)",
          borderTop: "1px solid #FFE0E8"
        }}>
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            <div style={{
              display: "flex", gap: 10, alignItems: "flex-end",
              background: "white", borderRadius: 16, padding: "10px 10px 10px 16px",
              border: "1.5px solid #FFD6E0", boxShadow: "0 4px 20px rgba(232,145,170,0.1)",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
              onFocus={() => {}}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="发送消息… （Enter 发送，Shift+Enter 换行）"
                rows={1}
                style={{
                  flex: 1, border: "none", outline: "none", resize: "none",
                  fontSize: 14, color: "#3D3240", background: "transparent",
                  fontFamily: "inherit", lineHeight: 1.6, maxHeight: 120, overflowY: "auto",
                  "::placeholder": { color: "#D4B8C0" }
                }}
                onInput={e => {
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onFocus={e => { e.currentTarget.closest("div").style.borderColor = "#E891AA"; e.currentTarget.closest("div").style.boxShadow = "0 4px 20px rgba(232,145,170,0.2)"; }}
                onBlur={e => { e.currentTarget.closest("div").style.borderColor = "#FFD6E0"; e.currentTarget.closest("div").style.boxShadow = "0 4px 20px rgba(232,145,170,0.1)"; }}
              />
              <button onClick={sendMessage} disabled={!input.trim() || isTyping} style={{
                width: 36, height: 36, borderRadius: 10, border: "none", cursor: input.trim() && !isTyping ? "pointer" : "default",
                background: input.trim() && !isTyping ? "linear-gradient(135deg, #F4A0B5, #E891AA)" : "#F5EEF0",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: input.trim() && !isTyping ? "0 4px 12px rgba(232,145,170,0.4)" : "none",
                transition: "all 0.2s", flexShrink: 0
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={input.trim() && !isTyping ? "white" : "#C9A0B0"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
            <div style={{ textAlign: "center", fontSize: 10, color: "#D4B8C0", marginTop: 10 }}>
              使用 {selectedModel.label} · 内容仅供参考
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #FFD6E0; border-radius: 4px; }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        textarea::placeholder { color: #D4B8C0; }
      `}</style>
    </div>
  );
}
