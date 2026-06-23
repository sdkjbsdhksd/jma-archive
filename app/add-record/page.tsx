'use client'
import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import { categories } from "../../lib/categories"

export default function AddRecord(){
  const [allowed,setAllowed]=useState(false)
  const [loading,setLoading]=useState(true)
  const [msg,setMsg]=useState("")
  const [form,setForm]=useState<any>({category:"mento",status:"pending"})

  useEffect(()=>{check()},[])
  async function check(){
    const {data:{user}}=await supabase.auth.getUser()
    if(!user){setLoading(false);return}
    const {data}=await supabase.from("profiles").select("*").eq("id",user.id).single()
    setAllowed(data?.role==="admin" || data?.role==="editor" || data?.can_add_records===true)
    setLoading(false)
  }
  function set(k:string,v:any){setForm({...form,[k]:v})}
  async function upload(file:File,folder:string){
    const path=`${folder}/${Date.now()}-${file.name}`
    const {error}=await supabase.storage.from("record-files").upload(path,file)
    if(error)throw error
    return supabase.storage.from("record-files").getPublicUrl(path).data.publicUrl
  }
  async function submit(e:any){
    e.preventDefault()
    setMsg("Saving...")
    try{
      const {data:{user}}=await supabase.auth.getUser()
      if(!user)throw new Error("Login first.")
      const f=e.target
      let scan_a_url="",scan_b_url="",extra_photo_url="",audio_a_url="",audio_b_url=""
      if(f.scan_a.files[0]) scan_a_url=await upload(f.scan_a.files[0],"scans")
      if(f.scan_b.files[0]) scan_b_url=await upload(f.scan_b.files[0],"scans")
      if(f.extra_photo.files[0]) extra_photo_url=await upload(f.extra_photo.files[0],"photos")
      if(f.audio_a.files[0]) audio_a_url=await upload(f.audio_a.files[0],"audio")
      if(f.audio_b.files[0]) audio_b_url=await upload(f.audio_b.files[0],"audio")
      const {error}=await supabase.from("records").insert({...form,scan_a_url,scan_b_url,extra_photo_url,audio_a_url,audio_b_url,created_by:user.id,status:"pending"})
      if(error)throw error
      setMsg("Vinyl added as pending. Admin can publish it.")
      f.reset()
    }catch(err:any){setMsg(err.message)}
  }
  if(loading)return <div className="box"><p>Loading...</p></div>
  if(!allowed)return <div className="box"><h1>Add Record</h1><p>You do not have Add Record permission.</p></div>

  return <div className="box">
    <h1>Add Record</h1>
    <p>This creates a full vinyl page. It is not only for one song.</p>
    <form onSubmit={submit}>
      <h2>Basic Info</h2>
      <div className="grid"><div>
        <label>Archive section</label><select onChange={e=>set("category",e.target.value)}>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <label>Artist / Group</label><input onChange={e=>set("artist",e.target.value)} />
        <label>Side A title</label><input onChange={e=>set("side_a",e.target.value)} />
        <label>Side B title</label><input onChange={e=>set("side_b",e.target.value)} />
        <label>Year</label><input onChange={e=>set("year",e.target.value)} />
      </div><div>
        <label>Label</label><input placeholder="Leave blank if unknown" onChange={e=>set("label",e.target.value)} />
        <label>Label number</label><input placeholder="Leave blank if none" onChange={e=>set("label_no",e.target.value)} />
        <label>Producer</label><input placeholder="Leave blank if unknown" onChange={e=>set("producer",e.target.value)} />
        <label>Matrix A</label><input onChange={e=>set("matrix_a",e.target.value)} />
        <label>Matrix B</label><input onChange={e=>set("matrix_b",e.target.value)} />
      </div></div>

      <h2>Description</h2>
      <textarea rows={8} onChange={e=>set("description",e.target.value)} placeholder="Describe the vinyl, pressing, sound, history, notes..." />

      <h2>Images</h2>
      <label>Scan label A</label><input name="scan_a" type="file" accept="image/*"/>
      <label>Scan label B</label><input name="scan_b" type="file" accept="image/*"/>
      <label>Extra photo</label><input name="extra_photo" type="file" accept="image/*"/>

      <h2>Audio Previews</h2>
      <p className="small">Upload already-cut one-minute previews.</p>
      <label>Side A audio preview</label><input name="audio_a" type="file" accept="audio/*"/>
      <label>Side B audio preview</label><input name="audio_b" type="file" accept="audio/*"/>

      <h2>Lyrics Optional</h2>
      <textarea rows={8} onChange={e=>set("lyrics",e.target.value)} placeholder="Only if you have lyrics or transcription." />

      <button>Add vinyl</button>
    </form>
    <p>{msg}</p>
  </div>
}
