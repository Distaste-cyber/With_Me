"use client"
import { useAuth } from "@/context/AuthContext"
import type { userWithPostsResponseType} from "@/utils/validation"
import { jwtDecode } from "jwt-decode"
import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"

export default function Users(){
    const { token, isAuthenticated} = useAuth()
    const payload  = jwtDecode<{ sub: string}>(token)
    const navigate = useNavigate();
    const [user, setUser] = useState<userWithPostsResponseType | undefined>()
    console.log(payload)

        useEffect(() => {
                if (!token) return
        
                const fetchUserAndPosts = async () => {
                    try {
                        const res = await fetch(`http://localhost:4000/users/${payload.sub}/page`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        })
        
                        if (!res.ok) {
                            throw new Error(`HTTP error! status: ${res.status}`)
                        }
        
                        const data = await res.json()
                        console.log(data)
                        setUser(data)
                    } catch (err) {
                        console.error(err)
                    }
                    
                }
        
                fetchUserAndPosts()
        
            }, [token])

    if (!isAuthenticated){
        navigate("/signin", { replace: true})
        return
    }

    return<div className="w-screen flex flex-row">
    <div className="w-[70%] mt-15 min-h-screen flex flex-col items-center">
        <div className="w-full h-full px-6 py-4 flex flex-col justify-center space-y-2">
        {
            user && user.Posts.map(post => (
                
                <div key={post.ID} className="border border-[#94A3B8] rounded-md py-2 px-4 w-[90%] flex flex-row">
                    <img src={post.MediaImage} height={400} width={200} alt={post.Title} className=" object-cover rounded-md mr-4" />

                    <div className="flex flex-col space-y-1">
                        <Link to={'/posts/' + post.ID}>
                        <h2 className="text-xl text-white">{post.Title===""?"Title Not Set":post.Title}</h2>
                        </Link>
                        <h3 className="text-lg text-white">{post.MediaTitle}</h3>
                        <p className="text-white">Rating: {post.Rating} With Me</p>
                    </div>
                </div>
            ))
        }
    </div>
    </div>
        { 
            user &&
            <div className="w-[30%] mt-15 min-h-screen flex flex-col items-center">
                <h2 className="text-center font-bold md:text-3xl py-1 text-2xl text-[#F1F5F9]">{ user.Username }</h2>
                <label htmlFor="username" className="text-md md:text-lg text-[#94A3B8] text-left">{ user.Email }</label>
            </div>
            
        }
    </div>
}