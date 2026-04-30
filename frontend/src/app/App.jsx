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

  const handleMount= (editor) =>{
    editorRef.current = editor

    new MonacoBinding(
      yText,
      editorRef.current.getModel(),
      new Set ([editorRef.current])
    )
    
  }

  const handleJoin=(e)=>{
    e.preventDefault()
    setUsername(e.target.username.value) 
    window.history.pushState({}, "", "?username="+e.target.username.value)
  }


  useEffect(()=>{
    if(username){
      const provider= new SocketIOProvider(
      "/",
      "monaco",
      ydoc, {
        autoConnect: true
      }
    )

    provider.awareness.setLocalStateField("user", {username})
    const states= Array.from(provider.awareness.getStates().values())
    setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))

    provider.awareness.on("change", (changes)=>{
      const states= Array.from(provider.awareness.getStates().values())
      setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))
    })

    function handleBeforeunload(){
      provider.awareness.setLocalStateField("user", null)
    }

    window.addEventListener("beforeunload", handleBeforeunload)
    

    

    return ()=>{
      provider.disconnect()
      window.removeEventListener("beforeunload", handleBeforeunload)
      
      
    }
    }
  }, [ username])

  

  if(!username){
    return (
      <main className="h-screen w-full bg-gray-900 flex gap-4 p-2 items-center justify-center" >
        <form onSubmit={handleJoin}
         className="flex flex-col gap-4" >
          <input
        className="bg-slate-600 text-white p-2 rounded-lg"
        type="text"
        placeholder="Username"
        name="username"
        />
        <button className="p-2 rounded-lg bg-amber-50 text-gray-950 font-bold" 
        >Join</button>
        </form>
       </main>
    )
  }


  return (
   <main className="h-screen w-full bg-gray-900 flex gap-4 p-2" >
    <aside className="h-full w-1/4 bg-mist-400 rounded-lg" >
    <h2 className="text-2xl font-bold p-4 border-b border-gray-300">Users</h2>
        <ul className="p-4">
          {users.map((user, index) => (
            <li key={index} className="p-2 bg-gray-800 text-white rounded mb-2">
              {user.username}
            </li>
          ))}
        </ul>
    </aside>
    <section className="w-3/4 bg-neutral-700 rounded-lg" >
    <Editor
    height="100%"
    theme="vs-dark"
    defaultLanguage="javascript"
    defaultValue="//write code here"
    onMount={handleMount}
    />
    </section>
   </main>)
}

export default App
