import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const uploadFile = async () => {
    if (!file) return alert("Select a PDF");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      await axios.post("http://127.0.0.1:8001/upload", formData);
      setMessages([
        ...messages,
        { role: "system", content: "✅ PDF uploaded successfully" },
      ]);
    } catch {
      alert("Upload failed");
    }

    setLoading(false);
  };

  const askQuestion = async () => {
    if (!question) return;

    const userMessage = { role: "user", content: question };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await axios.post(
        `http://127.0.0.1:8001/ask?question=${question}`
      );

      const botMessage = {
        role: "bot",
        content: res.data.answer,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "❌ Error getting response" },
      ]);
    }

    setLoading(false);
  };

  return (
    <div className="h-screen bg-gray-900 text-white flex flex-col items-center">

      {/* Header */}
      <div className="w-full max-w-4xl p-4 border-b border-gray-700 text-center">
        <h1 className="text-2xl font-bold">📄 AI Document Chat</h1>
        <p className="text-gray-400 text-sm">
          Upload a PDF and chat with it
        </p>
      </div>

      {/* Upload Section */}
      <div className="w-full max-w-4xl p-4 flex gap-3">
        <input
  type="file"
  accept=".pdf,application/pdf" 
  onChange={(e) => setFile(e.target.files[0])}
  className="flex-1 bg-gray-800 p-2 rounded"
/>
        <button
          onClick={uploadFile}
          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Upload
        </button>
      </div>

      {/* Chat Window */}
      <div className="w-full max-w-4xl flex-1 overflow-y-auto p-4 space-y-4">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-lg max-w-[70%] text-sm ${
                msg.role === "user"
                  ? "bg-blue-600"
                  : msg.role === "system"
                  ? "bg-green-600"
                  : "bg-gray-700"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-gray-400 text-sm">⏳ Thinking...</div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="w-full max-w-4xl p-4 flex gap-3 border-t border-gray-700">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something about your PDF..."
          className="flex-1 p-3 rounded bg-gray-800 outline-none"
        />
        <button
          onClick={askQuestion}
          className="bg-green-600 px-5 py-2 rounded hover:bg-green-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;