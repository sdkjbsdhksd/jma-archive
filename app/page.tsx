'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "../lib/supabase"
import { categories } from "../lib/categories"

export default function Home(){
  const [latest,setLatest] = useState<any[]>([])
  const [results,setResults] = useState<any[]>([])
  const [query,setQuery] = useState("")

  useEffect(() => {
    loadLatest()
  }, [])

  async function loadLatest(){
    const { data } = await supabase
      .from("records")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending:false })
      .limit(3)

    setLatest(data || [])
  }

  async function searchRecords(value:string){
    setQuery(value)

    if(value.trim().length < 2){
      setResults([])
      return
    }

    const q = value.trim()

    const { data, error } = await supabase
      .from("records")
      .select("*")
      .eq("status", "published")
      .or(
        `artist.ilike.%${q}%,side_a.ilike.%${q}%,side_b.ilike.%${q}%,label.ilike.%${q}%,producer.ilike.%${q}%,matrix_a.ilike.%${q}%,matrix_b.ilike.%${q}%,year.ilike.%${q}%`
      )
      .order("created_at", { ascending:false })
      .limit(20)

    if(error){
      console.log(error)
      return
    }

    setResults(data || [])
  }

  return <div className="box">
    <h1>Welcome to JMA</h1>

    <p>Jamaican Music Archive is an online discography for Jamaican vinyl records, labels, artists and recordings from mento to dancehall. The goal is to become one of the most complete Jamaican music archives online, with proper pages for each vinyl, not only song names.</p>

    <p>Every record added to the site can have side A and side B, label details, producer, matrix numbers, scans, one-minute audio previews, lyrics when available and a real description written by hand.</p>

    <h2>Search</h2>
    <input
      placeholder="Search artist, title, label, producer, matrix, year..."
      value={query}
      onChange={(e) => searchRecords(e.target.value)}
    />

    {results.length > 0 && (
      <div>
        <h2>Search results</h2>
        {results.map(r => (
          <div className="card" key={r.id}>
            <h3>
              <Link href={`/records/${r.id}`}>
                {r.artist || "Unknown Artist"} - {r.side_a || "Untitled"} / {r.side_b || "Untitled"}
              </Link>
            </h3>
            <p className="meta">
              {r.label || "Unknown label"} | {r.year || "Unknown year"} | Producer: {r.producer || "Unknown"}
            </p>
          </div>
        ))}
      </div>
    )}

    {query.length >= 2 && results.length === 0 && (
      <p className="small">No results found.</p>
    )}

    <h2>Archive sections</h2>
    {categories.map(c => (
      <p key={c.slug}>
        <Link href={`/categories/${c.slug}`}>{c.name}</Link>
      </p>
    ))}

    <h2>Latest additions</h2>

    {latest.length === 0 && (
      <p className="small">No records published yet.</p>
    )}

    {latest.map(r => (
      <div className="card" key={r.id}>
        <h3>
          <Link href={`/records/${r.id}`}>
            {r.artist || "Unknown Artist"} - {r.side_a || "Untitled"} / {r.side_b || "Untitled"}
          </Link>
        </h3>
        <p className="meta">
          {r.label || "Unknown label"} | {r.year || "Unknown year"} | Producer: {r.producer || "Unknown"}
        </p>
      </div>
    ))}
  </div>
}