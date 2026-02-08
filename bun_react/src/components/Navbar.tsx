import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link
} from "react-router-dom";
import Home from "./Home";
import About from "./About";
import Users from "./Users";
import Posts from "./Posts";
import SigninForm from "./SigninForm";
import SignupForm from "./SignupForm";
import CreatePost from "./CreatePost";
import Post from "./Post";


export default function Navbar() {

  const Authtoken = localStorage.getItem("JWT_token")
  const [token, setToken] = useState<string | null>(Authtoken)

  const onLogout = () => {
    setToken("")
    localStorage.setItem("JWT_token", "")
  }
  return (
    <Router>
        <nav className="space-x-2 top-0 left-0 py-2 fixed w-full bg-gray-300 flex flex-row px-2">
        <h1 className="w-[30%] md:w-[15%] px-4 font-bold text-[#0C4A6E] text-2xl">With Me</h1>
          <ul className="flex flex-row space-x-4 w-full items-center justify-center">

            <li className="hover:text-gray-400 text-black cursor-pointer active:text-white transition-colors duration-300">
              <Link to="/">Home</Link>
            </li>
            <li className="hover:text-gray-400 text-black cursor-pointer active:text-white transition-colors duration-300">
              <Link to="/about">About</Link>
            </li>
           <li className="hover:text-gray-400 text-black cursor-pointer active:text-white transition-colors duration-300">
              <Link to="/users">Users</Link>
            </li>
            <li className="hover:text-gray-400 text-black cursor-pointer active:text-white transition-colors duration-300">
              <Link to="/posts">Posts</Link>
            </li>
            <div className="w-full px-2 flex flex-row-reverse">
                {
                  token != "" ? (
                <button onClick={onLogout} className="py-2 font-bold px-4 mx-1 rounded-md bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B] transition-colors duration-300 cursor-pointer active:bg-black">
                    <Link to="/">
                        Log Out
                    </Link>
                </button>
                  ) : (
                <button className="py-2 font-bold px-4 mx-1 rounded-md bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B] transition-colors duration-300 cursor-pointer active:bg-black">
                    <Link to="signin">
                        Sign In
                    </Link>
                </button>
                  )
                }
                {token != "" ? (
                <button className="py-2 font-bold px-4 mx-1 rounded-md bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B] transition-colors duration-300 cursor-pointer active:bg-black">
                    <Link to="createpost">
                        Create Post
                    </Link>
                </button>
                
                ) : (
                <button className="py-2 font-bold px-4 mx-1 rounded-md bg-[#0C4A6E] text-gray-200 hover:bg-[#1E293B] transition-colors duration-300 cursor-pointer active:bg-black">
                    <Link to="signup">
                        Sign up
                    </Link>
                </button>
                )}

               
            </div>
          </ul>
        </nav>

        <Routes>
          <Route path="/about" element={<About/>}></Route>
          <Route path="/users" element={<Users/>}></Route>
          <Route path="/posts" element={<Posts/>}>
            <Route path=":id" element={<Post/>}/> 
          </Route>
          <Route path="/signin" element={<SigninForm/>}></Route>
          <Route path="/signup" element={<SignupForm/>}></Route>
          <Route path="/createpost" element={<CreatePost/>}></Route>
          <Route path="/" element={<Home/>}></Route>
          
        </Routes>
    </Router>
  );
}