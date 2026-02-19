import { useState, useEffect } from "react"
import { type postResponseType } from "@/utils/validation"
import { Link, Outlet, useMatch } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"

export default function Posts(){
    const { token, isAuthenticated } = useAuth()
    if (!isAuthenticated){
        return <div>
            <h2>Please Sign In First</h2>
        </div>
    }
    const [posts, setPosts] = useState<postResponseType[] | null>(null)

    const isPostDetail = useMatch("/posts/:id")
    const isPostEdit = useMatch("/posts/:id/edit")

    useEffect(() => {
        const loadPosts = async () => {
        try {
        const url = "http://localhost:4000/posts"
        const res = await fetch(url, {
            method: "GET",
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
         if (!res.ok) {
            throw new Error(`HTTP error! status : ${res.status}`)
        }
        const resData = await res.json()

        setPosts(resData)
        } catch (err){
            console.error(err)
        }
    }

    loadPosts()

    console.log(posts)

    }, [])

    if(!posts){
        return <h2>
            Posts
        </h2>
    }
    return <div className="pt-32">{ 
         !isPostDetail && !isPostEdit && 
         <div className="w-screen h-full px-6 py-4 flex flex-col justify-center space-y-2">
        {
            posts && posts.map(post => (
                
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
}
    <Outlet/>
    </div>



}