'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { supabase } from "../../../lib/supabase"
import { categories } from "../../../lib/categories"

export default function Category(){
  const params = useParams()
  const slug = String(params.slug)
  const cat = categories.find(c => c.slug === slug)

  const [records, setRecords] = useState<any[]>([])
  const [page, setPage] = useState(1)

  const perPage = 13

  useEffect(() => {
    load()
    setPage(1)
  }, [slug])

  async function load(){
    const { data, error } = await supabase
      .from("records")
      .select("*")
      .eq("category", slug)
      .eq("status", "published")
      .order("created_at", { ascending:false })

    if(error){
      console.log(error)
      return
    }

    setRecords(data || [])
  }

  const totalPages = Math.ceil(records.length / perPage)

  const visibleRecords = records.slice(
    (page - 1) * perPage,
    page * perPage
  )

  return <div className="box">
    <h1>{cat?.name || slug}</h1>
    <p>{cat?.text}</p>

    <h2>Records</h2>

    {records.length === 0 && (
      <p className="small">No records published in this section yet.</p>
    )}

    {visibleRecords.map(r => (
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

    {totalPages > 1 && (
      <div style={{marginTop:"20px"}}>
        {Array.from({length: totalPages}, (_, i) => (
          <button
            key={i}
            onClick={() => setPage(i + 1)}
            style={{marginRight:"5px"}}
          >
            {i + 1}
          </button>
        ))}
      </div>
    )}
  </div>
}