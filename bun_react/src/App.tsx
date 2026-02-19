
import "./index.css";
import Navbar from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "@/components/Home";
import About from "@/components/About";
import Users from "@/components/Users";
import Posts from "@/components/Posts";
import SigninForm from "@/components/SigninForm";
import SignupForm from "@/components/SignupForm";
import CreatePost from "@/components/CreatePost";
import Post from "@/components/Post";
import EditPost from "@/components/EditPost";

export function App() {
  
  return (
    <AuthProvider>
      <BrowserRouter>
    <main>
      <Navbar></Navbar>
    </main>
            <Routes>
          <Route path="/about" element={<About/>}></Route>
          <Route path="/users" element={<Users/>}></Route>
          <Route path="/posts" element={<Posts/>}>
            <Route path=":id" element={<Post/>}>
                  <Route path="edit" element={<EditPost/>}/>            
             </Route>
          </Route>
          <Route path="/signin" element={<SigninForm/>}></Route>
          <Route path="/signup" element={<SignupForm/>}></Route>
          <Route path="/createpost" element={<CreatePost/>}></Route>

          <Route path="/" element={<Home/>}></Route>
          
        </Routes>
    </BrowserRouter>
    </AuthProvider>
    
  )
}

export default App;
