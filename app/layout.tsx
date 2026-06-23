import "./globals.css"
import Link from "next/link"
import { categories } from "../lib/categories"

export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>
    <div className="top"><div className="wrap">
      <Link href="/" className="logo">JMA</Link>
      <div className="sub">Jamaican Music Archive</div>
    </div></div>
    <div className="nav"><div className="wrap">
      {categories.map(c=><Link key={c.slug} href={`/categories/${c.slug}`}>{c.name}</Link>)}
      <Link href="/add-record">Add Record</Link>
      <Link href="/admin">Admin</Link>
      <Link href="/login">Login</Link>
    </div></div>
    <main className="wrap">{children}</main>
  </body></html>
}
