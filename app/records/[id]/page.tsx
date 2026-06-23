'use client'

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "../../../lib/supabase"

export default function RecordPage(){
  const params = useParams()
  const id = String(params.id)
  const [r,setR] = useState<any>(null)
  const [error,setError] = useState("")

  useEffect(() => {
    load()
  }, [id])

  async function load(){
    const { data, error } = await supabase
      .from("records")
      .select("*")
      .eq("id", id)
      .single()

    if(error){
      setError(error.message)
      return
    }

    setR(data)
  }

  if(error) return <div className="box"><p>{error}</p></div>
  if(!r) return <div className="box"><p>Loading...</p></div>

  return <div className="box">
    <h1>{r.artist || "Unknown Artist"} - {r.side_a || "Untitled"} / {r.side_b || "Untitled"}</h1>

    <div>
      {r.scan_a_url && <img className="scan" src={r.scan_a_url}/>}
      {r.scan_b_url && <img className="scan" src={r.scan_b_url}/>}
      {r.extra_photo_url && <img className="scan" src={r.extra_photo_url}/>}
    </div>

    <p className="meta">Artist: {r.artist || ""}</p>
    <p className="meta">Side A: {r.side_a || ""}</p>
    <p className="meta">Side B: {r.side_b || ""}</p>
    <p className="meta">Label: {r.label || "Unknown"} | Label No: {r.label_no || "None"} | Year: {r.year || "Unknown"}</p>
    <p className="meta">Producer: {r.producer || "Unknown"}</p>
    <p className="meta">Matrix A: {r.matrix_a || ""}</p>
    <p className="meta">Matrix B: {r.matrix_b || ""}</p>

    <h2>Description</h2>
    <p>{r.description || "No description yet."}</p>

    {(r.audio_a_url || r.audio_b_url) && <h2>Audio previews</h2>}
    {r.audio_a_url && <p><a href={r.audio_a_url} download>Download Side A one-minute preview</a></p>}
    {r.audio_b_url && <p><a href={r.audio_b_url} download>Download Side B one-minute preview</a></p>}

    {r.lyrics && <>
      <h2>Lyrics / transcription</h2>
      <pre>{r.lyrics}</pre>
    </>}
  </div>
}