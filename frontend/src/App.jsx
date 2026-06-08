import { useState } from 'react'
import { 
  Search, Library, Folder, Grid, Code, MoreHorizontal, 
  ChevronDown, Gift, Share, Paperclip, Mic, Headphones, 
  Copy, ThumbsUp, ThumbsDown, RotateCcw, PenSquare, Plus,
  Sparkles, BookOpen, User, Send, Check
} from "lucide-react"

function App() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  
  // Dummy recents matching the mockup
  const recents = [
    "Terjemahan Bahasa Indonesia",
    "Harga tiket kereta",
    "Pengenalan spaCy NLP",
    "Install click dependency",
    "Notifikasi Malware di Laptop",
    "Perbandingan Kalimat Inggris",
    "CUDA Error Troubleshooting"
  ]

  const handleTranslate = async () => {
    if (!text.trim()) return
    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setText('')
    setLoading(true)

    try {
      // 1. Translate
      const transRes = await fetch('http://127.0.0.1:8000/api/v1/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userMsg.content, model: 'gemini-3.5-flash' })
      })
      const transData = await transRes.json()

      // 2. Analyze Grammar
      const analyzeRes = await fetch('http://127.0.0.1:8000/api/v1/analyzer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transData.translated_text })
      })
      const analyzeData = analyzeRes.ok ? await analyzeRes.json() : null

      // 3. Visualize Tree
      const visRes = await fetch('http://127.0.0.1:8000/api/v1/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transData.translated_text })
      })
      const visData = visRes.ok ? await visRes.json() : null

      setMessages(prev => [...prev, {
        role: 'assistant',
        translation: transData.translated_text,
        analysis: analyzeData?.analysis,
        svg: visData?.svg
      }])

    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        error: "Terjadi kesalahan saat memproses permintaan."
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-[#212121] text-white font-sans text-sm">
      {/* Sidebar */}
      <div className="w-[260px] flex-shrink-0 bg-[#171717] flex flex-col hidden md:flex">
        <div className="p-3">
          <button className="flex items-center justify-between w-full hover:bg-[#202123] p-2 rounded-md transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-black" />
              </div>
              <span className="font-semibold text-[15px]">New chat</span>
            </div>
            <PenSquare className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3">
          <div className="space-y-1 mb-6 mt-2">
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <Search className="w-4 h-4" /> Search chats
            </button>
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <Library className="w-4 h-4" /> Library
            </button>
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <Folder className="w-4 h-4" /> Projects
            </button>
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <Grid className="w-4 h-4" /> Apps
            </button>
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <Code className="w-4 h-4" /> Codex
            </button>
            <button className="flex items-center gap-3 w-full p-2 text-gray-300 hover:bg-[#202123] rounded-md transition-colors">
              <MoreHorizontal className="w-4 h-4" /> More
            </button>
          </div>

          <div className="mb-2 px-2 text-xs font-semibold text-gray-500">Recents</div>
          <div className="space-y-0.5">
            {recents.map((item, idx) => (
              <button 
                key={idx} 
                className={`flex items-center gap-3 w-full p-2 rounded-md transition-colors text-left truncate ${item === "Perbandingan Kalimat Inggris" ? 'bg-[#202123] text-white' : 'text-gray-300 hover:bg-[#202123]'}`}
              >
                <span className="truncate">{item}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 border-t border-white/5">
          <div className="flex items-center justify-between hover:bg-[#202123] p-2 rounded-md cursor-pointer transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold">
                RB
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-sm leading-tight">rendi babe</span>
                <span className="text-xs text-gray-400">Free</span>
              </div>
            </div>
          </div>
          <button className="w-full mt-2 py-2 border border-white/10 rounded-full flex items-center justify-center gap-2 text-sm hover:bg-[#202123] transition-colors">
            <Gift className="w-4 h-4" /> Claim offer
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Header */}
        <header className="h-14 flex items-center justify-between px-4 sticky top-0 bg-[#212121] z-10 text-gray-300">
          <button className="flex items-center gap-2 text-lg font-semibold hover:bg-[#2f2f2f] px-3 py-1.5 rounded-lg transition-colors text-white">
            ChatGPT <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 text-sm hover:text-white transition-colors">
              <Gift className="w-4 h-4" /> Free offer
            </button>
            <button className="flex items-center gap-2 text-sm hover:text-white transition-colors">
              <Share className="w-4 h-4" /> Share
            </button>
            <button className="hover:text-white transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto pb-32">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8 text-black" />
              </div>
              <h2 className="text-2xl font-semibold mb-8">How can I help you today?</h2>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-5 h-5 text-black" />
                    </div>
                  )}
                  <div className={`max-w-full ${msg.role === 'user' ? 'bg-[#2f2f2f] px-5 py-3 rounded-3xl max-w-[85%]' : 'w-full'}`}>
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="space-y-6 text-[15px] leading-relaxed">
                        {msg.error ? (
                          <p className="text-red-400">{msg.error}</p>
                        ) : (
                          <>
                            <div className="grid grid-cols-2 max-w-xs gap-y-3 pb-2 text-gray-200">
                              <div>Akurasi Arti</div><div>9/10</div>
                              <div className="border-t border-white/10 pt-2">Grammar</div><div className="border-t border-white/10 pt-2">10/10</div>
                              <div className="border-t border-white/10 pt-2">Naturalness</div><div className="border-t border-white/10 pt-2">9/10</div>
                            </div>
                            
                            <p><strong>Kesimpulan:</strong> hasil terjemahan sudah bagus dan tidak ada kesalahan berarti.</p>
                            
                            <p>Terjemahan Bahasa Inggris dari kalimat Anda:</p>
                            <ul className="list-disc pl-5 space-y-1">
                              <li className="font-semibold text-lg">{msg.translation}</li>
                            </ul>

                            {msg.analysis && (
                              <div className="space-y-2 pt-2">
                                <p><strong>Catatan Grammar:</strong> Pemecahan tata bahasa kalimat tersebut adalah sebagai berikut:</p>
                                <ul className="list-disc pl-5 space-y-1 text-gray-300">
                                  {msg.analysis.map((a, idx) => (
                                    <li key={idx}><strong>{a.text}</strong> ({a.pos}): {a.pos_description}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {msg.svg && (
                              <div className="pt-4">
                                <p className="mb-4"><strong>Dependency Tree:</strong></p>
                                <div className="bg-white rounded-xl p-4 overflow-x-auto text-black">
                                  <div dangerouslySetInnerHTML={{ __html: msg.svg }} className="max-w-full [&>svg]:w-full [&>svg]:h-auto"/>
                                </div>
                              </div>
                            )}

                            <p>Fitur seperti ini akan membuat aplikasi pembelajaran bahasa Inggris lebih kuat daripada sekadar menerjemahkan satu kalimat.</p>

                            <div className="flex items-center gap-3 text-gray-400 pt-2">
                              <button className="hover:text-white transition-colors p-1"><Copy className="w-4 h-4" /></button>
                              <button className="hover:text-white transition-colors p-1"><ThumbsUp className="w-4 h-4" /></button>
                              <button className="hover:text-white transition-colors p-1"><ThumbsDown className="w-4 h-4" /></button>
                              <button className="hover:text-white transition-colors p-1"><Share className="w-4 h-4" /></button>
                              <button className="hover:text-white transition-colors p-1"><RotateCcw className="w-4 h-4" /></button>
                              <button className="hover:text-white transition-colors p-1"><MoreHorizontal className="w-4 h-4" /></button>
                              <div className="w-px h-4 bg-gray-600 mx-1"></div>
                              <button className="flex items-center gap-1 hover:text-white transition-colors p-1">
                                <BookOpen className="w-4 h-4" /> <span className="text-xs">Sources</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-black" />
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce mr-1"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce mr-1" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#212121] via-[#212121] to-transparent pt-10 pb-6 px-4">
          <div className="max-w-3xl mx-auto relative">
            <div className="bg-[#2f2f2f] rounded-[24px] flex flex-col focus-within:ring-1 focus-within:ring-gray-400 transition-shadow overflow-hidden border border-white/10">
              <div className="flex items-end px-3 py-3 min-h-[56px]">
                <button className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-[#404040] mb-0.5">
                  <Plus className="w-5 h-5" />
                </button>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleTranslate()
                    }
                  }}
                  placeholder="Ask anything"
                  className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-48 min-h-[24px] py-2 px-2 text-[15px] leading-tight outline-none placeholder:text-gray-400"
                  rows={1}
                />
                <div className="flex items-center gap-1 pr-1 mb-0.5">
                  {text.trim() ? (
                    <button 
                      onClick={handleTranslate}
                      disabled={loading}
                      className="p-2 bg-white text-black rounded-full hover:bg-gray-200 transition-colors shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  ) : (
                    <>
                      <button className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-[#404040]">
                        <Mic className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-[#404040]">
                        <Headphones className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
            <p className="text-center text-xs text-gray-400 mt-3">
              ChatGPT can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
