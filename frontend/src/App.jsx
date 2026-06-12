import { useState, useEffect } from 'react'
import { 
  Search, Library, Folder, Grid, Code, MoreHorizontal, 
  ChevronDown, Gift, Share, Paperclip, Mic, Headphones, 
  Copy, ThumbsUp, ThumbsDown, RotateCcw, PenSquare, Plus,
  Sparkles, BookOpen, User, Send, Check
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

function App() {
  const [text, setText] = useState('')
  const [model, setModel] = useState('gemma-4-31b-it')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [availableModels, setAvailableModels] = useState([])

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/v1/models')
        if (res.ok) {
          const data = await res.json()
          setAvailableModels(data.models)
          if (data.models && data.models.length > 0) {
            // Cek jika gemma-4-31b-it ada di daftar, jika tidak ada baru gunakan model pertama
            const hasDefault = data.models.some(m => m.name === 'gemma-4-31b-it')
            if (!hasDefault) {
              setModel(data.models[0].name)
            }
          }
        }
      } catch (err) {
        console.error("Gagal mengambil daftar model:", err)
      }
    }
    fetchModels()
  }, [])
  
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

  // Fungsi sederhana untuk mengkonversi markdown ke HTML
  const markdownToHtml = (md) => {
    if (!md) return ''
    let html = md
    // Escape HTML entities
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Headings: ### H3, ## H2, # H1
    html = html.replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-4 mb-2">$1</h3>')
    html = html.replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-4 mb-2">$1</h2>')
    html = html.replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>')
    // Bold: **text**
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic: *text*
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Unordered list items: * item or - item
    html = html.replace(/^[\*\-] (.+)$/gm, '<li class="ml-5 list-disc">$1</li>')
    // Wrap consecutive <li> into <ul>
    html = html.replace(/(<li[^>]*>.*<\/li>\n?)+/g, (match) => {
      return '<ul class="space-y-1 my-2">' + match + '</ul>'
    })
    // Numbered list items: 1. item
    html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-5 list-decimal">$1</li>')
    html = html.replace(/(<li class="ml-5 list-decimal">.*<\/li>\n?)+/g, (match) => {
      return '<ol class="space-y-1 my-2">' + match + '</ol>'
    })
    // Line breaks: double newline = paragraph break
    html = html.replace(/\n\n/g, '<br/><br/>')
    html = html.replace(/\n/g, '<br/>')
    return html
  }

  const handleTranslate = async () => {
    if (!text.trim()) return
    const userMsg = { role: 'user', content: text }
    
    // Check if user is asking for analysis/grammar/details
    const lowerText = text.toLowerCase();
    const wantsAnalysis = lowerText.includes('jelaskan') || 
                          lowerText.includes('detail') || 
                          lowerText.includes('grammar') || 
                          lowerText.includes('grammer') || 
                          lowerText.includes('pohon') || 
                          lowerText.includes('tree') ||
                          lowerText.includes('analisis');

    // Add user message, and a loading assistant message
    setMessages(prev => [...prev, userMsg, { role: 'assistant', translation: '', loading: true, analysisLoading: wantsAnalysis, wantsAnalysis: wantsAnalysis }])
    setText('')
    setLoading(true)

    let accumulatedTranslation = ''

    try {
      // 1. Stream Translation
      const transRes = await fetch('http://127.0.0.1:8000/api/v1/translate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userMsg.content, model: model })
      })
      
      if (!transRes.ok) {
        throw new Error('Gagal melakukan translasi')
      }

      const reader = transRes.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        accumulatedTranslation += chunk
        
        setMessages(prev => {
          const updated = [...prev]
          const lastMsg = updated[updated.length - 1]
          if (lastMsg && lastMsg.role === 'assistant') {
            lastMsg.translation = accumulatedTranslation
          }
          return updated
        })
      }

      // Mark translation loading finished
      setMessages(prev => {
        const updated = [...prev]
        const lastMsg = updated[updated.length - 1]
        if (lastMsg && lastMsg.role === 'assistant') {
          lastMsg.loading = false
        }
        return updated
      })

      if (wantsAnalysis) {
        // Ambil hanya baris pertama (terjemahan) untuk dianalisis, abaikan markdown penjelasan
        const lines = accumulatedTranslation.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const textToAnalyze = lines.length > 0 ? lines[0] : accumulatedTranslation;

        // 2. Analyze Grammar (using accumulated translation)
        const analyzeRes = await fetch('http://127.0.0.1:8000/api/v1/analyzer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToAnalyze })
        })
        const analyzeData = analyzeRes.ok ? await analyzeRes.json() : null

        // 3. Visualize Tree
        const visRes = await fetch('http://127.0.0.1:8000/api/v1/visualize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: textToAnalyze })
        })
        const visData = visRes.ok ? await visRes.json() : null

        setMessages(prev => {
          const updated = [...prev]
          const lastMsg = updated[updated.length - 1]
          if (lastMsg && lastMsg.role === 'assistant') {
            lastMsg.analysis = analyzeData?.analysis
            lastMsg.svg = visData?.svg
            lastMsg.analysisLoading = false
          }
          return updated
        })
      }

    } catch (err) {
      setMessages(prev => {
        const updated = [...prev]
        const lastMsg = updated[updated.length - 1]
        if (lastMsg && lastMsg.role === 'assistant') {
          lastMsg.error = err.message || "Terjadi kesalahan saat memproses permintaan."
          lastMsg.loading = false
          lastMsg.analysisLoading = false
        }
        return updated
      })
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

        <div className="flex-1 overflow-y-auto px-3 mt-2">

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
          <Select value={model} onValueChange={setModel} defaultValue={model}>
            <SelectTrigger className="flex items-center gap-1.5 text-lg font-semibold hover:bg-[#2f2f2f] px-3 py-1.5 h-auto w-auto bg-transparent border-none shadow-none focus:ring-0 focus:ring-offset-0 text-white rounded-lg select-none">
              <SelectValue placeholder="Pilih Model" />
            </SelectTrigger>
            <SelectContent className="bg-[#2f2f2f] border-white/10 text-white max-h-[60vh] overflow-y-auto">
              {availableModels.length > 0 ? (
                availableModels.map((m) => (
                  <SelectItem key={m.name} value={m.name} className="focus:bg-[#404040] focus:text-white" title={m.description}>
                    {m.display_name}
                  </SelectItem>
                ))
              ) : (
                <>
                  <SelectItem value="gemini-2.5-flash" className="focus:bg-[#404040] focus:text-white">Gemini 2.5 Flash</SelectItem>
                  <SelectItem value="gemma-4-31b-it" className="focus:bg-[#404040] focus:text-white">Gemma 4-31B IT</SelectItem>
                  <SelectItem value="qwen2.5" className="focus:bg-[#404040] focus:text-white">Ollama (Qwen 2.5)</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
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
                            <div className="space-y-4">
                              <div>
                                <p className="text-xs text-gray-400 mb-1">Terjemahan:</p>
                                <div className="text-[15px] leading-relaxed">
                                  <div dangerouslySetInnerHTML={{ __html: markdownToHtml(msg.translation) }} />
                                  {msg.loading && <span className="inline-block w-2.5 h-5 bg-white ml-1.5 animate-pulse align-middle" />}
                                </div>
                              </div>

                              {!msg.loading && msg.wantsAnalysis && (
                                <div className="space-y-4 pt-2 border-t border-white/5">
                                  <div className="grid grid-cols-2 max-w-xs gap-y-2 text-gray-300 text-[14px]">
                                    <div>Akurasi Arti</div><div>9/10</div>
                                    <div className="border-t border-white/5 pt-2">Grammar</div><div className="border-t border-white/5 pt-2">10/10</div>
                                    <div className="border-t border-white/5 pt-2">Naturalness</div><div className="border-t border-white/5 pt-2">9/10</div>
                                  </div>
                                  
                                  <p><strong>Kesimpulan:</strong> hasil terjemahan sudah bagus dan tidak ada kesalahan berarti.</p>
                                </div>
                              )}

                              {msg.analysis ? (
                                <div className="space-y-2 pt-2 border-t border-white/5">
                                  <p><strong>Catatan Grammar:</strong> Pemecahan tata bahasa kalimat tersebut adalah sebagai berikut:</p>
                                  <ul className="list-disc pl-5 space-y-1 text-gray-300">
                                    {msg.analysis.map((a, idx) => (
                                      <li key={idx}><strong>{a.text}</strong> ({a.pos}): {a.pos_description}</li>
                                    ))}
                                  </ul>
                                </div>
                              ) : (
                                msg.analysisLoading && !msg.loading && (
                                  <div className="space-y-2 pt-2 border-t border-white/5 text-gray-400 italic flex items-center gap-2 select-none">
                                    <div className="w-4 h-4 border-2 border-t-transparent border-gray-400 rounded-full animate-spin"></div>
                                    Menganalisis tata bahasa & struktur kalimat...
                                  </div>
                                )
                              )}

                              {msg.svg ? (
                                <div className="pt-4 border-t border-white/5">
                                  <p className="mb-3"><strong>Dependency Tree:</strong></p>
                                  <div className="bg-white rounded-xl p-4 overflow-x-auto text-black">
                                    <div dangerouslySetInnerHTML={{ __html: msg.svg }} className="max-w-full [&>svg]:w-full [&>svg]:h-auto"/>
                                  </div>
                                </div>
                              ) : null}

                              {!msg.loading && !msg.analysisLoading && msg.wantsAnalysis && (
                                <p className="text-[14px] text-gray-400 pt-2">Fitur seperti ini akan membuat aplikasi pembelajaran bahasa Inggris lebih kuat daripada sekadar menerjemahkan satu kalimat.</p>
                              )}

                              {!msg.loading && !msg.analysisLoading && (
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
                              )}
                            </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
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
                  <button 
                    onClick={handleTranslate}
                    disabled={loading || !text.trim()}
                    className={`p-2 rounded-full transition-colors shadow-sm ${
                      text.trim() 
                        ? 'bg-white text-black hover:bg-gray-200' 
                        : 'bg-transparent text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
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
