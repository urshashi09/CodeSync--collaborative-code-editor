import "./App.css"
import { Editor } from "@monaco-editor/react"
import { MonacoBinding } from "y-monaco"
import { useMemo, useRef , useState, useEffect, use} from "react"
import * as Y from "yjs"
import {SocketIOProvider} from "y-socket.io"

function App() {

  const editorRef = useRef(null)
  const [username, setUsername] = useState(()=>{
    return new URLSearchParams(window.location.search).get("username") || ""
  });
  const[users, setUsers] = useState([])

  const ydoc =useMemo(() => new Y.Doc(),[])
  const yText= useMemo(() => ydoc.getText("monaco"),[ydoc])
  const providerRef = useRef(null)
  const typingTimeout = useRef(null)

  useEffect(() => {
    const handlePopState = () => {
      setUsername(new URLSearchParams(window.location.search).get("username") || "");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleMount= (editor) =>{
    editorRef.current = editor

    new MonacoBinding(
      yText,
      editorRef.current.getModel(),
      new Set ([editorRef.current])
    )

    editor.onKeyDown(() => {
      if (providerRef.current) {
        const currentUserState = providerRef.current.awareness.getLocalState()?.user;
        if (currentUserState && !currentUserState.isTyping) {
          providerRef.current.awareness.setLocalStateField("user", { ...currentUserState, isTyping: true });
        }
        
        clearTimeout(typingTimeout.current);
        typingTimeout.current = setTimeout(() => {
          const userState = providerRef.current.awareness.getLocalState()?.user;
          if (userState) {
            providerRef.current.awareness.setLocalStateField("user", { ...userState, isTyping: false });
          }
        }, 1500);
      }
    });
  }

  const handleJoin=(e)=>{
    e.preventDefault()
    const name = e.target.username.value;
    if (name.trim()) {
      setUsername(name) 
      window.history.pushState({}, "", "?username="+name)
    }
  }

  const handleDownload = () => {
    if (!editorRef.current) return;
    const content = editorRef.current.getValue();
    const blob = new Blob([content], { type: "text/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codesync.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLeave = () => {
    setUsername("");
    window.history.pushState({}, "", "/");
  };

  useEffect(()=>{
    if(username){
      const provider= new SocketIOProvider(
      "http://localhost:3000",
      "monaco",
      ydoc, {
        autoConnect: true
      }
    )
    providerRef.current = provider;

    provider.awareness.setLocalStateField("user", {username})
    const states= Array.from(provider.awareness.getStates().values())
    setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))

    provider.awareness.on("change", (changes)=>{
      const states= Array.from(provider.awareness.getStates().values())
      setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))

      if (changes.added && changes.added.length > 0) {
        const myState = provider.awareness.getLocalState()?.user;
        if (myState) {
          provider.awareness.setLocalStateField("user", { ...myState, _t: Date.now() });
        }
      }
    })

    function handleBeforeunload(){
      provider.awareness.setLocalStateField("user", null)
    }

    window.addEventListener("beforeunload", handleBeforeunload)

    return ()=>{
      provider.awareness.setLocalStateField("user", null)
      setTimeout(() => {
        provider.disconnect()
      }, 100)
      window.removeEventListener("beforeunload", handleBeforeunload)
    }
    }
  }, [ username])

  if(!username){
    return (
      <main className="min-h-screen w-full bg-slate-950 flex items-center justify-center font-sans text-slate-100 selection:bg-indigo-500/30">
        <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
              CodeSync
            </h1>
            <p className="text-slate-400">Collaborate on code in real-time</p>
          </div>

          <form onSubmit={handleJoin} className="flex flex-col gap-5">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-slate-300 ml-1">
                Choose a username
              </label>
              <input
                id="username"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-600"
                type="text"
                placeholder="e.g. Alex"
                name="username"
                required
              />
            </div>
            <button 
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 mt-2"
            >
              <span>Join Workspace</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </form>
        </div>
      </main>
    )
  }

  return (
   <main className="h-screen w-full bg-slate-950 flex font-sans text-slate-100 overflow-hidden" >
    {/* Sidebar */}
    <aside className="h-full w-64 bg-slate-900 border-r border-slate-800 flex flex-col shadow-xl z-10" >
      {/* Branding */}
      <div className="h-14 flex items-center px-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
            CodeSync
          </h1>
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Users</h2>
          <span className="bg-indigo-500/20 text-indigo-400 text-xs font-semibold px-2 py-0.5 rounded-full">
            {users.length}
          </span>
        </div>
        <ul className="space-y-2">
          {users.map((user, index) => (
            <li key={index} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-800">
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-sm font-medium text-slate-300">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-slate-200 truncate" title={user.username}>
                  {user.username} {user.username === username ? "(You)" : ""}
                </span>
                {user.isTyping && (
                  <span className="text-[10px] text-indigo-400 font-medium italic animate-pulse">
                    typing...
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Leave Room Button */}
      <div className="p-4 border-t border-slate-800 shrink-0">
        <button 
          onClick={handleLeave}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium transition-colors border border-red-500/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Leave Room
        </button>
      </div>

    </aside>

    {/* Editor Section */}
    <section className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]" >

      {/* Editor Header */}
      <div className="h-14 bg-[#1e1e1e] border-b border-[#2d2d2d] flex items-center justify-end px-4 shrink-0">
        <button 
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2d2d2d] hover:bg-[#3e3e3e] text-slate-300 text-sm font-medium transition-colors border border-[#3e3e3e]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download Code
        </button>
      </div>
      
      {/* Editor Container */}
      <div className="flex-1 relative">
        <Editor
          height="100%"
          theme="vs-dark"
          defaultLanguage="javascript"
          defaultValue="// Welcome to CodeSync - Real-time collaborative code editor\n// Start typing below..."
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            padding: { top: 16 },
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            formatOnPaste: true,
          }}
        />
      </div>
    </section>
   </main>
  )
}

export default App
