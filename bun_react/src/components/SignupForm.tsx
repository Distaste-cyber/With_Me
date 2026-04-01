"use client"

import {z} from "zod"
import { passwordSchema } from "@/utils/validation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';


const signupSchema = z.object({
    username: z.string().min(1, "Username is required"),
    email: z.email({ message: "Please enter a valid email"}),
    password: passwordSchema,
    confirmPassword: z.string().min(1, { message: "Please confirm your password"})
})
.refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    }
)

type signupValues = z.infer<typeof signupSchema>

export default function SignupForm(){

    const [error, setError] = useState<string | null>(null)
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false)

    const navigate = useNavigate()

    const form = useForm<signupValues>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
            confirmPassword: ""
        }
    })

    const onSubmit = async (data : signupValues) => {
        try{
        const url = "http://localhost:4000/users"
        const res = await fetch(url, {
            method: "POST",
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({
                Username: data.username,
                Email: data.email,
                Password: data.password
            })
        })

        if (!res.ok) {
            throw new Error(`HTTP error! status : ${res.status}`)
        }
        const resData = await res.json()
        console.log(resData)
        toast.success("Sign Up was succesful!")
        navigate("/signin", { replace: true})
    } catch (err){
        console.error(err)
    }

    }

    const errors = form.formState.errors
    const loading = form.formState.isSubmitting

    return <div className="flex items-center justify-center w-screen h-full">
    <div className="bg-[#1E293B] w-[70%] md:w-[35%] rounded-xl flex flex-col py-2 px-2 items-center justify-center">
        <h2 className="text-center font-bold md:text-3xl py-1 text-2xl text-[#F1F5F9]">Create An Account</h2>
        <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col w-[70%] space-y-2 py-2">
        <label htmlFor="username" className="text-md md:text-lg text-[#94A3B8] text-left">Username</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter your username" {...form.register("username")}/>
        { errors.username && (
            <p className="text-sm text-red-600">
                { errors.username.message}
            </p>
        )}
        <label htmlFor="email" className="text-md md:text-lg text-[#94A3B8] text-left">Email</label>
        <input type="text" className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter your email" {...form.register("email")}/>

        { errors.email && (
            <p className="text-sm text-red-600">
                { errors.email.message}
            </p>
        )}
        <label htmlFor="password" className="text-md md:text-lg text-[#94A3B8] text-left">Password</label>
        <div className="flex flex-row space-x-4">
        <input type={showPassword? "text" : "password"} className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Enter your password" {...form.register("password")}/>
        <button type="button" className=" bg-[#38BDF8] disabled:bg-gray-400 text-[#0F172A] text-lg  px-2 py-2 rounded-md font-bold"  onClick={() => setShowPassword(prev => !prev)} > 
         { showPassword? 
            <VisibilityIcon className="text-[#0F172A]"/> :
            <VisibilityOffIcon className="text-[#0F172A]"/>
        }    
         </button>
        </div>
        { errors.password && (
            <p className="text-sm text-red-600">
                { errors.password.message}
            </p>
        )}
        <label htmlFor="confirmPassword" className="text-md md:text-lg text-[#94A3B8] text-left">Confirm Password</label>
        <div className="flex flex-row space-x-4">
        <input type={showConfirmPassword? "text" : "password"} className="w-[80%] placeholder:text-[#94A3B8] py-1.5 px-3 rounded-md border border-white" placeholder="Confirm your password" {...form.register("confirmPassword")}/>
        <button className="bg-[#38BDF8] disabled:bg-gray-400 text-[#0F172A] text-lg  px-2 py-2 rounded-md font-bold" type="button" onClick={() => setShowConfirmPassword(prev => !prev)} > 
         { showConfirmPassword? 
            <VisibilityIcon className="text-[#0F172A]"/> :
            <VisibilityOffIcon className="text-[#0F172A]"/>
        }    
         </button>
        </div>
        { errors.confirmPassword && (
            <p className="text-sm text-red-600">
                { errors.confirmPassword.message}
            </p>
        )}
        <button className="w-[80%] bg-[#38BDF8] disabled:bg-gray-400 text-[#0F172A] text-lg hover:text-xl px-4 py-2 rounded-md font-bold mt-8 mb-2"  type="submit" disabled={loading} > Create Account </button>
        
        {error && (
              <div role="alert" className="text-sm text-red-600">
                {error}
              </div>
        )}
        </form>
    </div>        
    </div>
}