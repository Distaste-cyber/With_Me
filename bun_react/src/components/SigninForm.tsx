"use client"

import {z} from "zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"

const signinSchema = z.object({
    email: z.email({ message: "Please enter a valid email"}),
    password: z.string().min(1, { message: "Please enter a password"})
})

type signinValues = z.infer<typeof signinSchema>

export default function SigninForm(){

    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()
    const { login } = useAuth()

    const form = useForm<signinValues>({
        resolver: zodResolver(signinSchema),
        defaultValues: {
            email: "",
            password: "",
        }
    })

    const onSubmit = async (data : signinValues) => {
        try{
        const url = "http://localhost:4000/users/login"
        const res = await fetch(url, {
            method: "POST",
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({
                Email: data.email,
                Password: data.password
            })
        })

        if (!res.ok) {
            throw new Error(`HTTP error! status : ${res.status}`)
        }
        const resData = await res.json()
        login(resData.AccessToken)
        toast.success("Sign In was succesful!")
        window.location.href = "/";
        navigate("/", { replace: true})
    } catch (err){
        console.error(err)
    }

    }

    const errors = form.formState.errors
    const loading = form.formState.isSubmitting

    return <div className="flex items-center justify-center w-screen h-full">
    <div className="bg-[#1E293B] w-[70%] md:w-[35%] rounded-xl flex flex-col py-2 px-2 items-center justify-center">
        <h2 className="text-center font-bold md:text-3xl py-1 text-2xl text-[#F1F5F9]">Sign In</h2>
        <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col w-[70%] space-y-2 py-2">
        <label htmlFor="email" className="text-md md:text-lg text-[#94A3B8] text-left">Email</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter your email" {...form.register("email")}/>
        { errors.email && (
            <p className="text-sm text-red-600">
                { errors.email.message}
            </p>
        )}
        <label htmlFor="password" className="text-md md:text-lg text-[#94A3B8] text-left">Password</label>
        <input type="password" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter your password" {...form.register("password")}/>
        { errors.password && (
            <p className="text-sm text-red-600">
                { errors.password.message}
            </p>
        )}

        <button className="w-[80%] bg-[#38BDF8] disabled:bg-gray-400 text-[#0F172A] text-lg hover:text-xl px-4 py-2 rounded-md font-bold mt-8 mb-2"  type="submit" disabled={loading} > Sign In </button>
        
        {error && (
              <div role="alert" className="text-sm text-red-600">
                {error}
              </div>
        )}
        </form>
    </div>        
    </div>
}