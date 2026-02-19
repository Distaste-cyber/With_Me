"use client"

import {z} from "zod"
import { ratingSchema, Rating, type postResponseType} from "@/utils/validation"
import MdEditor from "react-markdown-editor-lite"
import MarkdownIt from "markdown-it"
import { useState,useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import "react-markdown-editor-lite/lib/index.css"
import { toast } from "sonner"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { jwtDecode } from "jwt-decode"




const editPostSchema = z.object({
    post_title: z.string()
                .min(1, { message : "Please set a Post title!"}) 
                .max(100, { message: "Post title must not be longer than 100 characters."}),
    media_title: z.string().min(1, { message: "The media title is required."}),
    media_link_url: z.httpUrl({ message: "Please add a valid media url."}),
    media_image_url: z.httpUrl({ message: "Please add a valid image url for your media"}),
    rating: ratingSchema,
    body: z.string()
            .min(1, { message: "Please add a content body"})
            .min(500, { message: "The post body must be at least 500 characters long"}),

})

type editPostValues = z.infer<typeof editPostSchema>

export default function EditPost(){
    const [error, setError] = useState<string | null>(null)
    const mdParser = new MarkdownIt()
    const naviagate = useNavigate()
    const { id } = useParams()
    const [post, setPost] = useState<postResponseType | null>(null)
    const navigate = useNavigate()
    const { token, isAuthenticated} = useAuth()
    const payload  = jwtDecode<{ sub: string}>(token)
    console.log(payload)
    const form = useForm<editPostValues>({
        resolver: zodResolver(editPostSchema),
        defaultValues: {
            post_title: "",
            media_title: "",
            media_link_url: "",
            media_image_url: "",
            rating: Rating["APPRECIATE"],
            body: "",
        }
    })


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
                    console.log(data)
                    setPost(data)
                } catch (err) {
                    console.error(err)
                }
                
            }
    
            fetchPost()
    
        }, [id, token])
    
    useEffect(() => {
        if (!post) return

        form.reset({
            post_title: post.Title,
            media_title: post.MediaTitle,
            media_link_url: post.MediaLink,
            media_image_url: post.MediaImage,
            rating: post.Rating,
            body: post.Body,
        })
    }, [post, form])

    if (!isAuthenticated){
        navigate("/signin", { replace: true})
        return
    }

    

    console.log(payload.sub)
    console.log(post?.UserID)
    



    const errors = form.formState.errors
    const loading = form.formState.isSubmitting

    const onSubmit = async (data: editPostValues) => {
        try {
        const url = `http://localhost:4000/posts/${id}`

        const res = await fetch(url, {
            method: "PATCH",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                Title: data.post_title,
                MediaTitle: data.media_title,
                MediaLink: data.media_link_url,
                MediaImage: data.media_image_url,
                Rating: data.rating,
                Body: data.body
            })

            
        })

        if (!res.ok) {
            throw new Error(`HTTP error! status : ${res.status}`)
        }
        const resData = await res.json()
        window.location.href = "/";
        console.log(resData)
        navigate("/", { replace: true})
        toast.success("Post Updated Successfuly")
    } catch (err) {
        console.error(err)
        toast.error("Failed to update post")
        setError("Failed to update post")
    }

    }

    const bodyLength = form.watch("body")?.length ?? 0

    return <div className="flex items-center justify-center w-screen h-full">
    <div className="bg-[#1E293B] mt-24 w-[80%] md:w-[50%] h-[70%] overflow-y-auto scroll rounded-xl flex flex-col py-2 px-2 items-center justify-center">
        <h2 className="text-center font-bold md:text-3xl py-1 text-2xl text-[#F1F5F9]">Edit Post</h2>
        <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col w-[70%] space-y-2 py-2">
        <label htmlFor="post-title" className="text-md md:text-lg text-[#94A3B8] text-left">Post Title</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter the Post Title" {...form.register("post_title")}/>
        { errors.post_title && (
            <p className="text-sm text-red-600">
                { errors.post_title.message}
            </p>
        )}
        <label htmlFor="media-title" className="text-md md:text-lg text-[#94A3B8] text-left">Media Title</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter the Media Title" {...form.register("media_title")}/>
        { errors.media_title && (
            <p className="text-sm text-red-600">
                { errors.media_title.message}
            </p>
        )}
        <label htmlFor="media-link-url" className="text-md md:text-lg text-[#94A3B8] text-left">Media Link</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter the url of the Media" {...form.register("media_link_url")}/>
        { errors.media_link_url && (
            <p className="text-sm text-red-600">
                { errors.media_link_url.message}
            </p>
        )}
        <label htmlFor="media-image-url" className="text-md md:text-lg text-[#94A3B8] text-left">Media Image</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter the url of the Media Image" {...form.register("media_image_url")}/>
        { errors.media_image_url && (
            <p className="text-sm text-red-600">
                { errors.media_image_url.message}
            </p>
        )}
        <label className="text-md md:text-lg text-[#94A3B8] text-left" >Opinion</label>
        <select {...form.register("rating")} className="w-[80%] py-2 px-3 rounded-md border border-white bg-[#0F172A]  text-[#F1F5F9] focus:outline-none focus:ring-2  focus:ring-[#38BDF8]">
            <option value="">Select Rating</option>
            {
                ratingSchema.options.map((rating) => (
                    <option key={rating} value={rating}>
                        { rating}
                    </option>
                ))
            }
        </select>

        {errors.rating && (
            <p className="text-sm text-red-600">
                {errors.rating.message}
            </p>
        )}

        <label className="text-md md:text-lg text-[#94A3B8] text-left" >Post Body (Markdown)</label>
        <Controller name="body" control={form.control} defaultValue=""
                    render={({ field }) => (
                        <MdEditor
                        value={field.value}
                        style={{ height: "300px"}}
                        renderHTML={(text) => mdParser.render(text)}
                        onChange={({text}) => field.onChange(text)}
                        />
                    )} />
        <p className="text-xs text-gray-400">
        {bodyLength} / 500 characters
        </p>

        
        <button className="w-[80%] bg-[#38BDF8] disabled:bg-gray-400 text-[#0F172A] text-lg hover:text-xl px-4 py-2 rounded-md font-bold mt-8 mb-2"  type="submit" disabled={loading || bodyLength<500} > Edit Post </button>
        
        {error && (
              <div role="alert" className="text-sm text-red-600">
                {error}
              </div>
        )}
        </form>
    </div>        
    </div>
}