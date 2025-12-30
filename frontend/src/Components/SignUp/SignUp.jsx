import styles from "./signUp.module.css";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useState } from "react";
import axios from "axios";
import {Bars} from "react-loader-spinner"
// import { toast } from "react-toastify";
export default function SignUp() {
  const [errMsg, setErrmsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isLoading,setIsLoading]=useState(false)

  const navigate = useNavigate();

  function validateData(values) {
    setErrmsg(null);

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passwordRegex = /^[a-zA-Z0-9\W_]{8,14}$/;
    const errors = {};
    if (values.username.length < 5 || values.username.length > 20) {
      errors.username =
        "Name must be at least 4 characters and at most 20 characters ";
    }
     if (values.companyname.length < 5 || values.companyname.length > 20) {
      errors.companyname =
        "Company Name must be at least 4 characters and at most 20 characters ";
    }
    if (emailRegex.test(values.email) === false) {
      errors.email = "Invalid email address";
    }

    if (passwordRegex.test(values.password) === false) {
      errors.password =
        "Weak password, The password is between 8 and 14 characters long";
    }

    return errors;
  }

  const formikObject = useFormik({
    initialValues: {
      username: "",
      companyname:"",
      email: "",
      password: "",
    },

    validate: validateData,

    onSubmit: async function (values, { resetForm }) {
      // console.log(values)
     setIsLoading(true)
      try {
        const res = await axios.post(
          `https://chatbotdemo.digipresence.net/User/addUser`,
          values
        );
        // console.log({ ResponseInRegister: res?.data });

        if (res?.data.success) {
             setSuccessMsg("Account created successfully");
            setTimeout(function () {
            setIsLoading(false)
            navigate("/login");
          }, 3000);
        }
        resetForm();
      } catch (error) {
        console.log({ catchedErrorWhenRegister: error });
        setErrmsg(error.response.data.message);
        setIsLoading(false)
      }
    },
  });

  return (
    <>
      <div  className={styles.signUpPage}>
  
          <form
            onSubmit={formikObject.handleSubmit}
            className={styles.signupForm}
          >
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
            {errMsg ? <div className="alert alert-danger mb-4">{errMsg} </div> : ""}
            {successMsg ? ( <div className="alert alert-success mb-4">{successMsg} </div>
            ) : (
              ""
            )}
               
          <h6 className={`${styles.textColor} text-light my-3 fw-lighter`}>Create your account to get started</h6>

            <label htmlFor="username" className="mb-2 bt-3 text-light">
              Full Name
            </label>

            <input
              type="text"
              name="username"
              autoComplete="user-name"
              value={formikObject.values.username}
              onBlur={formikObject.handleBlur}
              onChange={formikObject.handleChange}
              id="username"
              placeholder="enter your full name"
               className={`py-2 form-control bg-dark mb-3 text-white ${styles.myInput}`}
            />
            {formikObject.errors.username &&
            formikObject.touched.username === true ? (
              <div className="alert alert-danger mt-3">
                {formikObject.errors.username}
              </div>
            ) : (
              ""
            )}
          {/* TO DO Add Company name and edit in validation and any place  */}

            <label htmlFor="companyname" className="mb-2 bt-3 text-light">
              Company Name
            </label>

            <input
              type="text"
              name="companyname"
              autoComplete="company-name"
              value={formikObject.values.companyname}
              onBlur={formikObject.handleBlur}
              onChange={formikObject.handleChange}
              id="companyname"
              placeholder="enter your company name"
               className={` py-2 form-control bg-dark mb-3 text-white ${styles.myInput}`}
            />
            {formikObject.errors.companyname &&
            formikObject.touched.companyname === true ? (
              <div className="alert alert-danger mt-3">
                {formikObject.errors.companyname}
              </div>
            ) : (
              ""
            )}




            <label htmlFor="email" className="mb-2 bt-3 text-light">
              Email
            </label>
            <input
              type="email"
              name="email"
              
              autoComplete="new-email"
              value={formikObject.values.email}
              onBlur={formikObject.handleBlur}
              onChange={formikObject.handleChange}
              id="email"
              placeholder="enter your email"
             className={` py-2 form-control bg-dark mb-3 text-white ${styles.myInput}`}
            />
            {formikObject.errors.email &&
            formikObject.touched.email === true ? (
              <div className="alert alert-danger mt-3">
                {formikObject.errors.email}
              </div>
            ) : (
              ""
            )}

            <label htmlFor="password" className="mb-2 bt-3 text-light">
              Password
            </label>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="............"
              value={formikObject.values.password}
              onBlur={formikObject.handleBlur}
              onChange={formikObject.handleChange}
              id="password"
               className={` mb-5 py-2 form-control bg-dark mb-3 text-white ${styles.myInput}`}
            />
            {formikObject.errors.password &&
            formikObject.touched.password === true ? (
              <div className="alert alert-danger mt-3">
                {formikObject.errors.password}
              </div>
            ) : (
              ""
            )}

            <button type="submit"  className={`btn text-light  w-100 ${styles.mainBgColor} ${styles.loginBtn}`}  style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
              {isLoading ?<Bars
      height="40"
      width="40"
      color="#6fa36eff"
      ariaLabel="loading"
      wrapperStyle={{}}
      wrapperClass=""
      visible={true}
    /> :'Sign Up'}
             
            </button>

            <h5 className={`${styles.mainColor} text-center mt-4 fs-6 fw-light`}>
              Already have an account?{" "}
              <Link to="/login" className={`${styles.mainColor}  text-decoration-none`}>
                Login here
              </Link>
            </h5>
          </form>
        </div>
      
    </>
  );
}
