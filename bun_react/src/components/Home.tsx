import { useState } from "react"
export default function Home(){
    const [token, setToken] = useState<string | null>(localStorage.getItem("JWT_token"))
    return <div>
        <h1>Home</h1>
    </div>
}