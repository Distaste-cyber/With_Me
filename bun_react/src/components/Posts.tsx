import { useState, useEffect } from "react"
import { type postResponseType } from "@/utils/validation"
import { Link, Outlet, useMatch } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import ThumbUpIcon from "@mui/icons-material/ThumbUp"
import ThumbDownIcon from "@mui/icons-material/ThumbDown"
import { jwtDecode } from "jwt-decode"

export default function Posts(){
    const { token, isAuthenticated } = useAuth()
    const payload  = token ? jwtDecode<{ sub: string}>(token) : null
        if (!payload) return;

    const [posts, setPosts] = useState<postResponseType[] | null>(null)

    const isPostDetail = useMatch("/posts/:id")
    const isPostEdit = useMatch("/posts/:id/edit")
    const [refresh, setRefresh] = useState<number>(0)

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


    }, [refresh])

    const updateReaction = async (type : string, postID: number) => {
        const url = "http://localhost:4000/posts/reaction";
        const res = await fetch(url, {
            method: "PATCH",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ID: postID,
                Reaction: type
             })
        })

        if (!res.ok){
            console.error("reaction failed")
            return
        }

        setRefresh(prev => prev + 1)
    }

    if (!isAuthenticated){
        return <div>
            <h2>Please Sign In First</h2>
        </div>
    }

    if(!posts){
        return <h2>
            Posts
        </h2>
    }
    return <div className="pt-32">{ 
         !isPostDetail && !isPostEdit && 
         <div className="w-screen h-full px-6 py-4 flex flex-col justify-center space-y-2">
        {
            posts && posts.map(post =>{ 
                const hasReaction = post.Reactions?.find(rect => rect.UserID === Number(payload.sub))

                const type = hasReaction?.Type
                return (
                
                <div key={post.ID} className="border border-[#94A3B8] rounded-md py-2 px-4 w-[90%] flex flex-row">
                    <img src={post.MediaImage} height={400} width={200} alt={post.Title} className=" object-cover rounded-md mr-4" />

                    <div className="flex flex-col space-y-1">
                        <Link to={'/posts/' + post.ID}>
                        <h2 className="text-xl text-white">{post.Title===""?"Title Not Set":post.Title}</h2>
                        </Link>
                        <h3 className="text-lg text-white">{post.MediaTitle}</h3>
                        <p className="text-white">Rating: {post.Rating} With Me</p>
                        <div className="flex flex-row mt-2 ml-4">
                            <button onClick={() => updateReaction("like", post.ID)}  className={`px-2 flex flex-row py-2 rounded-l-full ${type === "like" ? "bg-white text-black" : ""} border-white border cursor-pointer`}>
                               
                                <p className="mr-2">{post.Likes}</p>
                                 <ThumbUpIcon></ThumbUpIcon>
                            </button>
                            <button onClick={() => updateReaction("dislike", post.ID)}  className={`px-2 flex flex-row py-2 rounded-r-full ${type === "dislike" ? "bg-white text-black" : ""} border-white border cursor-pointer`}>
                                
                                <p className="mr-2">{post.Dislikes}</p>
                                <ThumbDownIcon></ThumbDownIcon>
                            </button>
                        </div>
                    </div>
                </div>
            )
    })}
        
    </div>
}
    <Outlet/>
    </div>



}