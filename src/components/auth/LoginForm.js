import React, { useState } from "react";  
// import { Link } from "react-router-dom";  
import { signInWithEmailAndPassword } from "firebase/auth";  
import { auth } from "../../firebase/firebase";  
import { getDatabase, ref, get } from "firebase/database";  
import { withRouter } from "react-router-dom";  

const LoginForm = (props) => {  
  const [email, setEmail] = useState("");  
  const [password, setPassword] = useState("");  
  const [errorMessage, setErrorMessage] = useState("");  

  const handleLogin = async (e) => {  
    e.preventDefault();  
    setErrorMessage("");  

    try {  
      // Sign in the user  
      const userCredential = await signInWithEmailAndPassword(auth, email, password);  
      const user = userCredential.user;  
      
      console.log("Logged in user:", user);  

      // Retrieve user role from the database  
      const db = getDatabase();  
      const userRef = ref(db, `users/${user.uid}`);   
      const employeeRef = ref(db, `users/employees/${user.uid}`); // Reference for employees  

      // Check User Role  
      let userData;  
      let role;  

      const userSnapshot = await get(userRef);  
      if (userSnapshot.exists()) {  
        userData = userSnapshot.val();  
        role = 'admin'; // Admin found  
      } else {  
        const employeeSnapshot = await get(employeeRef);  
        if (employeeSnapshot.exists()) {  
          // eslint-disable-next-line no-unused-vars
          userData = employeeSnapshot.val();  
          role = 'employee'; // Employee found  
        } else {  
          console.log('No user data found');  
          setErrorMessage("User data not found.");  
          return;  
        }  
      }  

      // Store user information and role in local storage  
      localStorage.setItem("user", JSON.stringify({ uid: user.uid, email: user.email, role: role, password: password }));   
      console.log("User data stored in local storage", { uid: user.uid, email: user.email, role: role });  

      // Redirect based on role  
      props.history.push("/app/dashboard");  
    
    } catch (error) {  
      setErrorMessage(error.message); // Set error message for wrong credentials  
    }  
  };  

  return (  
    <div className="auth mx-auto">  
      {errorMessage && <p className="alert alert-danger">{errorMessage}</p>}  

      <form onSubmit={handleLogin}>  
        <div className="form-group">  
          <h4 className="text-center pb-3">User Login</h4>  
        </div>  

        <div className="form-group">  
          <label>Email</label>  
          <input  
            type="email"  
            className="form-control"  
            value={email}  
            onChange={(e) => setEmail(e.target.value)}  
            required  
          />  
        </div>  

        <div className="form-group">  
          <label>Password</label>  
          <input  
            type="password"  
            className="form-control"  
            value={password}  
            onChange={(e) => setPassword(e.target.value)}  
            required  
          />  
        </div>  

        <div className="form-group">  
          <button type="submit" className="btn btn-primary w-100 mt-2">  
            Login  
          </button>  
        </div>  

        <div>  
          <p>  
            New user? <Link to="/registration">Click to Register</Link>  
          </p>  
        </div>  
      </form>  
    </div>  
  );  
};  

export default withRouter(LoginForm);  