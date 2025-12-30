import { useState } from "react";
import { useForm } from "react-hook-form";
import styles from "./Login.module.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {Bars} from 'react-loader-spinner'
import {Eye,EyeSlash} from 'react-bootstrap-icons'
export default function Login() {
  const [successMSg, setSuccessMsg] = useState(null);
  const [errMsg, setErrMsg] = useState(null);
  const [isLoading,setIsLoading]=useState(false)
  const [showEyeIcon,setShowEyeIcon]=useState(false)
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onsubmit = async (data) => {
    setIsLoading(true)
    console.log(data);

    try {
      const res = await axios.post(
        `https://chatbotdemo.digipresence.net/User/login`,
        data
      );
      console.log(res.data);
      setSuccessMsg("Logged In Successfully");
      //save token in local storage
      // console.log(res.data.token);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", res.data.user.username);
      
      setErrMsg(null);
      toast.success(successMSg);
      
      
      setTimeout(() => {
      setIsLoading(false)
      navigate("/connectWhatsApp");
      }, 3000);
    } catch (error) {
      console.log("error in onsubmit function ", error?.response.data);
      setErrMsg(error?.response.data.message);
    }
  };
  return (
    <>
      <div className={styles.loginPage}>
        <form onSubmit={handleSubmit(onsubmit)} className={styles.loginForm}>
          <div className="d-flex justify-content-center align-items-center">
           <div className={`${styles.mainBgColor} p-2 rounded-3 mx-2`}> <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              className="lucide lucide-message-square w-6 h-6 text-primary-foreground text-light"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg></div>
            <h3 className={`${styles.mainColor}`}>ChatBot Manager</h3>
          </div>
          <h6 className="text-light my-3 fw-lighter">Sign in to manage your chatbots</h6>
          <label htmlFor="email" className="mb-2 bt-3 text-light">
            Email
          </label>
          <input
            type="email"
            id="email"
            placeholder="enter your email"
             className={`mb-5 py-2 form-control bg-dark mb-3 text-white ${styles.myInput}`}
            {...register("email", { required: "Email is required" })}
            onChange={() => setErrMsg(null)}
          />
          {errors.email ? (
            <div className="alert alert-danger">{errors.email.message}</div>
          ) : (
            ""
          )}
          <label htmlFor="password" className="mb-2 text-light">
            Password
          </label>
          <div className={`input-group d-flex align-items-center ${styles.passwordWrapper}`}>
            <input
            type={showEyeIcon?"text":'password'}
            placeholder="enter password"
            className={`${styles.myInput} form-control mb-5 py-2`}
            {...register("password", { required: "password is required" })}
            onChange={() => setErrMsg(null)}
          />
          <button type="button" className={`${styles.eyeButton} mb-5` }
          onClick={()=>setShowEyeIcon(!showEyeIcon)}
          >
            {showEyeIcon?<Eye className="text-light"/>:<EyeSlash className="text-light"/>}
          </button>
          </div>
          
          {errors.password ? (
            <div className="alert alert-danger">{errors.password.message}</div>
          ) : (
            ""
          )}

          {errMsg ? <div className="alert alert-danger">{errMsg}</div> : ""}
          <button type="submit" className={`btn text-light  w-100 ${styles.mainBgColor} ${styles.loginBtn}`} style={{ display: "flex", justifyContent: "center", alignItems: "center" }} >   {isLoading?(<Bars
height="40"
width="40"
color="#6fa36eff"
ariaLabel="bars-loading"
wrapperStyle={{}}
wrapperClass=""
visible={true}
/>):"SIGN IN"}</button>

          <h4 className={`${styles.mainColor} text-center mt-4 fs-6 fw-light`}>
            Don't have an Account ?{" "}
            <Link to="/register" className={`${styles.mainColor}  text-decoration-none`}>
         
              Sign Up Now !
            </Link>{" "}
          </h4>
        </form>
      </div>
    </>
  );
}
