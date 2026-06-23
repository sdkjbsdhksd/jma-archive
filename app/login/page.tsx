'use client'
import { useState } from "react"
import { supabase } from "../../lib/supabase"
import Link from "next/link"

export default function Login(){
  const [email,setEmail]=useState("")
  const [password,setPassword]=useState("")
  const [msg,setMsg]=useState("")
  async function submit(e:any){
    e.preventDefault()
    const {error}=await supabase.auth.signInWithPassword({email,password})
    if(error)setMsg(error.message)
    else window.location.href="/"
  }
  async function logout(){
    await supabase.auth.signOut()
    setMsg("Logged out.")
  }
  return <div className="box"><h1>Login</h1>
    <form onSubmit={submit}>
      <label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} />
      <label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button>Login</button>
    </form>
    <p><Link href="/register">Register</Link></p>
    <button onClick={logout}>Logout</button>
    <p>{msg}</p>
  </div>
}
