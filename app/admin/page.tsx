'use client'
import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"

export default function Admin(){
  const [ok,setOk]=useState(false)
  const [users,setUsers]=useState<any[]>([])
  const [pending,setPending]=useState<any[]>([])
  const [msg,setMsg]=useState("")

  useEffect(()=>{load()},[])
  async function load(){
    const {data:{user}}=await supabase.auth.getUser()
    if(!user)return
    const {data:me}=await supabase.from("profiles").select("*").eq("id",user.id).single()
    if(me?.role!=="admin"){setOk(false);return}
    setOk(true)
    const u=await supabase.from("profiles").select("*").order("created_at",{ascending:false})
    setUsers(u.data || [])
    const r=await supabase.from("records").select("*").eq("status","pending").order("created_at",{ascending:false})
    setPending(r.data || [])
  }
  async function role(id:string,role:string,can:boolean){
    const {error}=await supabase.from("profiles").update({role,can_add_records:can}).eq("id",id)
    setMsg(error ? error.message : "User updated.")
    load()
  }
  async function publish(id:string,status:string){
    const {error}=await supabase.from("records").update({status}).eq("id",id)
    setMsg(error ? error.message : "Record updated.")
    load()
  }
  if(!ok)return <div className="box"><h1>Admin</h1><p>Admin only.</p></div>
  return <div className="box">
    <h1>Admin Page</h1>
    <h2>Users</h2>
    {users.map(u=><div className="card" key={u.id}>
      <p><b>{u.email}</b></p>
      <p className="meta">Role: {u.role} | Add Record: {u.can_add_records ? "yes" : "no"}</p>
      <button onClick={()=>role(u.id,"visitor",false)}>Visitor</button>
      <button onClick={()=>role(u.id,"contributor",true)}>Contributor</button>
      <button onClick={()=>role(u.id,"editor",true)}>Editor</button>
      <button onClick={()=>role(u.id,"admin",true)}>Admin</button>
    </div>)}

    <h2>Pending Records</h2>
    {pending.length===0 && <p className="small">No pending records.</p>}
    {pending.map(r=><div className="card" key={r.id}>
      <h3>{r.artist || "Unknown"} - {r.side_a || ""} / {r.side_b || ""}</h3>
      <p className="meta">{r.category} | {r.label || "Unknown label"} | {r.year || ""}</p>
      <button onClick={()=>publish(r.id,"published")}>Publish</button>
      <button onClick={()=>publish(r.id,"rejected")}>Reject</button>
    </div>)}
    <p>{msg}</p>
  </div>
}
