import { useParams, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import { type userResponseType, type postResponseType } from "@/utils/validation"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"


export default function Post(){
    const token = localStorage.getItem("JWT_token")
    const navigate = useNavigate()

    const [post, setPost] = useState<postResponseType | null>(null)
    const [user, setUser] = useState<userResponseType | null>(null)

    const {id} = useParams()

     useEffect(() => {
        if (!token) {
            navigate("/signin", { replace: true })
        }
    }, [token, navigate])

    // fetch post
    useEffect(() => {
        if (!id || !token) return

        const fetchPost = async () => {
            try {
                const res = await fetch(`http://localhost:4000/posts/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`)
                }

                const data = await res.json()
                setPost(data)
            } catch (err) {
                console.error(err)
            }
        }

        fetchPost()
    }, [id, token])

    // fetch user AFTER post exists
    useEffect(() => {
        if (!post?.UserID || !token) return

        const fetchUser = async () => {
            try {
                const res = await fetch(
                    `http://localhost:4000/users/${post.UserID}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )

                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`)
                }

                const data = await res.json()
                setUser(data)
            } catch (err) {
                console.error(err)
            }
        }

        fetchUser()
    }, [post?.UserID, token])
   

    if(!post){
        return <h2>
        Post Not Found
        </h2>
    }




    console.log(user)

    return <div className="-w-screen h-full flex align-center justify-center flex-col">
        <h1 className="text-2xl font-bold text-white">{post.Title}</h1>
        <div className="flex flex-row px-4 py-2 mt-4">
            <img src={post.MediaImage} alt={post.Title} className=" w-[40%] max-h-[40%] rounded-md shadow-md shadow-[#a3cdfd] mr-2" />
            <div className="flex flex-col space-y-1 px-2 max-w-[60%] h-[40%]">
            <a href={post.MediaLink}><h2 className="text-xl font-bold text-[#60A5FA]">{post.MediaTitle}</h2></a>
            <h3 className="font-bold text-lg text-white">Post Author : {user?.Username}</h3>
            <div className="w-[200] h-[60] rounded-[30] mt-4 bg-[#60A5FA] flex items-center justify-center">
                <p className="text-lg font-bold text-white text-center">{post.Rating} With Me</p>
            </div>
            </div>
        </div>

        <article className="prose prose-invert max-w-none text-white mt-8 px-16">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {post.Body}
            </ReactMarkdown>
        </article>
    </div>
}