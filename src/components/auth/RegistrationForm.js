import React, { useState } from "react";  
import { Link } from "react-router-dom";  
import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";  
import { getDatabase, ref, set } from "firebase/database";  
import { app } from "../../firebase/firebase"; // Ensure these are properly initialized in firebase.js  
import Banner from "../../common/banner/banner"; // Import the Banner component  

const RegistrationForm = () => {  
  const [username, setUsername] = useState("");  
  const [birthDate, setBirthDate] = useState("");  
  const [email, setEmail] = useState("");  
  const [phone, setPhone] = useState("");  
  const [address, setAddress] = useState("");  
  const [password, setPassword] = useState("");  
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);  
  const [showErrorMsg, setShowErrorMsg] = useState(false);  
  const [successMessage, setSuccessMessage] = useState("");  
  const [errorMessage, setErrorMessage] = useState("");  

  const authInstance = getAuth(app); // Initialize Firebase Authentication  
  const googleProvider = new GoogleAuthProvider(); // Google Auth Provider  

  const handleGoogleSignIn = async () => {  
    try {  
      const result = await signInWithPopup(authInstance, googleProvider);  
      const user = result.user;  
  
      if (user) {  
        // Use user.uid instead of user.userId  
        const db = getDatabase(app);  
        const userRef = ref(db, `users/${user.uid}`); // Create a reference for the user  
        await set(userRef, {  
          // uid: user.uid,
          email: user.email,  
          firstName: user.displayName ? user.displayName.split(" ")[0] : "",  
          lastName: user.displayName ? user.displayName.split(" ")[1] : "",  
          password: "",
          role: "admin", // Set role as admin  
          employees: {}  
        });  
  
        setSuccessMessage("Google Sign-In Successful!");  
        setShowSuccessMsg(true);  
      }  
    } catch (error) {  
      setErrorMessage(error.message);  
      setShowErrorMsg(true);  
    }  
  }; 

  const saveUser = async (e) => {  
    e.preventDefault();  
  
    try {  
      if (!username || !birthDate || !email || !phone || !address || !password) {  
        throw new Error("All fields are required!");  
      }  
  
      // Create user with email and password  
      const userCredential = await createUserWithEmailAndPassword(authInstance, email, password);  
      const userId = userCredential.user.uid; // Get the UID  
  
      const db = getDatabase(app);  
      // Store user data in the database using the UID  
      await set(ref(db, `users/${userId}`), {  
        username,  
        birthDate,  
        email,  
        phone,  
        address,  
        role: "admin", // Set role as admin  
        password,
        employees: {}  
      });  
  
      setSuccessMessage("User registered successfully!");  
      setShowSuccessMsg(true);  
  
      // Reset form fields  
      setUsername("");  
      setBirthDate("");  
      setEmail("");  
      setPhone("");  
      setAddress("");  
      setPassword("");  
      setShowErrorMsg(false);  
    } catch (error) {  
      setErrorMessage(error.message);  
      setShowErrorMsg(true);  
      setShowSuccessMsg(false);  
    }  
  }; 

  const SuccessBanner = () => (  
    <Banner type="info" message={successMessage} onClose={() => setShowSuccessMsg(false)} />  
  );  

  const ErrorBanner = () => (  
    <Banner type="error" message={errorMessage} onClose={() => setShowErrorMsg(false)} />  
  );  

  return (  
    <div className="auth mx-auto">  
      {showSuccessMsg && <SuccessBanner />}  
      {showErrorMsg && <ErrorBanner />}  
      <form onSubmit={saveUser}>  
        <h3 className="text-center pb-3">User Registration</h3>  
        <div className="form-group">  
          <label>Enter Your Name</label>  
          <input type="text" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required />  
        </div>  

        <div className="form-group">  
          <label>Enter Your Birth Date</label>  
          <input type="date" className="form-control" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required />  
        </div>  

        <div className="form-group">  
          <label>Enter Your Email</label>  
          <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />  
        </div>  

        <div className="form-group">  
          <label>Phone Number</label>  
          <input type="number" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required />  
        </div>  

        <div className="form-group">  
          <label>Address</label>  
          <input type="text" className="form-control" value={address} onChange={(e) => setAddress(e.target.value)} required />  
        </div>  

        <div className="form-group">  
          <label>Password</label>  
          <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />  
        </div>  

        <div className="form-group form-check">  
          <input type="checkbox" className="form-check-input" id="terms" required />  
          <label className="form-check-label" htmlFor="terms">I agree to all terms & conditions</label>  
        </div>  

        <div className="form-group">  
          <button type="submit" className="btn btn-primary w-100 mt-2">  
            Register  
          </button>  
        </div>  

        <div className="form-group">  
          <button type="button" className="btn btn-danger w-100 mt-2" onClick={handleGoogleSignIn}>  
            Sign in with Google  
          </button>  
        </div>  

        <div>  
          <p>  
            Already a user? <Link to="/login">Click to Login</Link>  
          </p>  
        </div>  
      </form>  
    </div>  
  );  
};  

export default RegistrationForm;