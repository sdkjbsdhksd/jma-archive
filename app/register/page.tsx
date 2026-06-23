'use client'
import { useState } from "react"
import { supabase } from "../../lib/supabase"

export default function Register(){
  const [email,setEmail]=useState("")
  const [password,setPassword]=useState("")
  const [msg,setMsg]=useState("")
  async function submit(e:any){
    e.preventDefault()
    const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo: window.location.origin + "/login"}})
    setMsg(error ? error.message : "Account created. Check your email and confirm it.")
  }
  return <div className="box"><h1>Register</h1>
    <form onSubmit={submit}>
      <label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} />
      <label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button>Create account</button>
    </form><p>{msg}</p>
  </div>
}
