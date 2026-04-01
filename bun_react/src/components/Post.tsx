import { useParams, useNavigate, useMatch } from "react-router-dom"
import { useState, useEffect } from "react"
import { type postResponseType } from "@/utils/validation"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { useAuth } from "@/context/AuthContext"
import { jwtDecode } from "jwt-decode"
import { Outlet } from "react-router-dom"


export default function Post(){
    const { token, isAuthenticated} = useAuth()
    const navigate = useNavigate()
     const isPostEdit = useMatch("/posts/:id/edit")
    const [reaction, setReaction ] = useState<string>("")

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/signin", { replace: true })
        }
    }, [isAuthenticated, navigate])
    const payload  = token ? jwtDecode<{ sub: string}>(token) : null
    if (!payload) return;

    

    const [post, setPost] = useState<postResponseType | null>(null)

    const {id} = useParams()


    



    // fetch post
    useEffect(() => {
        if (!id || !token) return

        const fetchPost = async () => {
            try {
                const res = await fetch(`http://localhost:4000/posts/${id}`, {
                    headers: {
                       'Authorization': `Bearer ${token}`,
                    },
                })

                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`)
                }

                const data = await res.json()
                console.log(data)
                setPost(data)
            } catch (err) {
                console.error(err)
            }
            
        }


        fetchPost()

    }, [id, token])

    useEffect(() => {
        if (!post?.Reactions) return

        const rect = post.Reactions.find(
            r => r.UserID === Number(payload?.sub)
        )

        if (rect) {
            setReaction(rect.Type)
        }

    }, [post, payload])


    const updateReaction = async (type : string) => {
        const url = "http://localhost:4000/posts/reaction";
        const res = await fetch(url, {
            method: "PATCH",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ID: post?.ID,
                Reaction: type
             })
        })

        if (!res.ok){
            console.error("reaction failed")
            return
        }

        setReaction(prev => prev === type ? "" : type)

    }



    if(!post){
        return <h2>
        Post Not Found
        </h2>
    }
    const isOwner = Number(payload?.sub) === post.UserID
    const handleDelete = async () => {
        try {
                const res = await fetch(`http://localhost:4000/posts/${id}`, {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`)
                }

                navigate("/posts")
            } catch (err) {
                console.error(err)
            }
    }


    

    return (
    <>{
        !isPostEdit  &&
    <div className="w-[70%] min-h-screen flex flex-col items-center">
    <div className="flex flex-row px-4 py-2 pt-4 mt-4  place-items-end w-full pl-24">
            
            <img src={post.MediaImage} alt={post.Title} width={250}  className="h-80 rounded-md shadow-md shadow-[#a3cdfd] mr-2 " />
            <div className="flex flex-col space-y-1 px-8 pt-8 h-80 items-center ">
            <h2 className="text-2xl font-bold text-white mt-2">
            {post.Title? post.Title : "Title Not Found"}
            </h2>
            <a href={post.MediaLink}><h2 className="text-xl font-bold text-[#60A5FA]">{post.MediaTitle}</h2></a>
            <h3 className="font-bold text-lg text-white">Post Author : {post.Author?.Username}</h3>
            <div className="w-[200px] h-[60px] rounded-[30px] mt-4 bg-[#3767a2] flex items-center justify-center">
                <p className="text-lg font-bold text-white text-center">{post.Rating} With Me</p>
            </div>
            </div>
        </div>

        <article className="prose prose-invert max-w-none text-white mt-8 px-16">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {post.Body}
            </ReactMarkdown>
        </article>
     { isOwner && 
        <div className="px-6 py-2 flex flex-row w-full">
            <button onClick={() => { navigate(`/posts/${id}/edit`)}} className="py-2 font-bold px-4 mx-1 rounded-md text-[#0C4A6E] bg-gray-200 hover:text-[#1E293B] transition-colors duration-300 cursor-pointer active:text-black">
                 Edit Post
            </button>
            <button onClick={handleDelete}  className="py-2 ml-auto font-bold px-4 mx-1 rounded-md bg-[#b80101] text-white hover:bg-[#770000] transition-colors duration-300 cursor-pointer active:bg-[#760000]">
                 Delete Post
            </button>
        </div>
    }
    <div className="px-6 py-2 flex flex-row w-full items-center justify-center">
         <button onClick={() => {updateReaction("like")}} className={`py-2 font-bold px-4 mx-1 rounded-md ${reaction === "like" ?  "text-[#0C4A6E] bg-gray-200 hover:text-[#1E293B]" : "bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B]"} transition-colors duration-300 cursor-pointer active:text-black`}>
                 Like
        </button>
         <button onClick={() => {updateReaction("dislike")}}  className={`py-2 font-bold px-4 mx-1 rounded-md ${reaction === "dislike" ?  "text-[#0C4A6E] bg-gray-200 hover:text-[#1E293B]" : "bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B]"} transition-colors duration-300 cursor-pointer active:text-black`}>
                 Dislike
        </button>
    </div>
        
    </div>
    }
    <Outlet></Outlet>
    </>
    )
}