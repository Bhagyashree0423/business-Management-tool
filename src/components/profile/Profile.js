import React, { useState, useEffect } from "react";
import { getDatabase, ref, get, update } from "firebase/database";
import { app } from "../../firebase/firebase";
import InputFormGroup from "../input/InputFormGroup";
import Banner from "../../common/banner/banner";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState({
    username: "",
    email: "",
    birthDate: "",
    age: "",
    phone: "",
    address: "",
    salary: "",
    role: ""
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showErrorMsg, setShowErrorMsg] = useState(false);
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchUserData = async (uid) => {
    const db = getDatabase(app);
    const refs = [
      ref(db, `users/${uid}`),
      ref(db, `users/employees/${uid}`)
    ];
  
    try {
      let userFound = false;
      
      for (const dbRef of refs) {
        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
          const data = snapshot.val();
          setUserData({ 
            ...data, 
            birthDate: data.birthDate || data.birthdate || "", 
            age: calculateAge(data.birthDate || data.birthdate) 
          });
          setIsAdmin(data.role === "admin" || data.role === "All Access");
          userFound = true;
          break;
        }
      }
  
      if (!userFound) {
        setErrorMessage("User not found in any location.");
      }
    } catch (error) {
      setErrorMessage("Failed to fetch user details. Please try again later.");
      console.error(error);
    }
  };  

  const calculateAge = (birthDate) => {
    if (!birthDate) return "";
    
    const birthDateObj = new Date(birthDate);
    if (isNaN(birthDateObj.getTime())) return "";
    
    const ageDiff = Date.now() - birthDateObj.getTime();
    return Math.abs(new Date(ageDiff).getUTCFullYear() - 1970);
  };
  

  const handleInputChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    const db = getDatabase(app);
    // Try updating both possible locations
    const refs = [
      ref(db, `users/${user.uid}`),
      ref(db, `users/employees/${user.uid}`)
    ];

    try {
      let updateSuccess = false;
      
      for (const dbRef of refs) {
        try {
          await update(dbRef, userData);
          updateSuccess = true;
        } catch (err) {
          console.log(`No data at ${dbRef.path} to update`);
        }
      }

      if (updateSuccess) {
        setSuccessMessage("User updated successfully!");
        setShowSuccessMsg(true);
        setErrorMessage("");
      } else {
        throw new Error("User not found in any location");
      }
    } catch (error) {
      setErrorMessage("Failed to update user. Please try again later.");
      setShowErrorMsg(true);
      console.error("Error updating user:", error);
    }
  };
  
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser?.uid) {
      setUser(storedUser);
      fetchUserData(storedUser.uid);
    } else {
      setErrorMessage("No user selected for viewing.");
    }
  }, [fetchUserData]);

  return (
    <div className="admin-content mx-auto">
      {showSuccessMsg && <Banner type="success" message={successMessage} onClose={() => setShowSuccessMsg(false)} />}
      {showErrorMsg && <Banner type="error" message={errorMessage} onClose={() => setShowErrorMsg(false)} />}
      
      <div className="w-100 mb-5">
        <h4>Edit User Profile</h4>
      </div>
      
      <div className="w-75">
        <form onSubmit={handleUpdate}>
          <div className="container-fluid">
            <div className="row">
              <div className="col-6">
                <InputFormGroup 
                  label="Name" 
                  name="username" 
                  inputClassName="form-control" 
                  onChange={handleInputChange} 
                  value={userData.username||userData.empname} 
                  disabled={!isAdmin} 
                />
              </div>
              <div className="col-6">
                <InputFormGroup 
                  label="Email Id" 
                  name="email" 
                  inputClassName="form-control" 
                  onChange={handleInputChange} 
                  value={userData.email} 
                  disabled={!isAdmin} 
                />
              </div>
              <div className="col-6">
                <InputFormGroup 
                  label="Birthdate" 
                  name="birthDate" 
                  inputClassName="form-control" 
                  onChange={handleInputChange} 
                  value={userData.birthDate||userData.birthdate} 
                  disabled={!isAdmin} 
                />
              </div>
              <div className="col-6">
                <InputFormGroup 
                  label="Age" 
                  inputClassName="form-control" 
                  value={userData.age} 
                  disabled={true} 
                />
              </div>
              <div className="col-6">
                <InputFormGroup 
                  label="Phone No" 
                  name="phone" 
                  inputClassName="form-control" 
                  onChange={handleInputChange} 
                  value={userData.phone} 
                  disabled={!isAdmin} 
                />
              </div>
              <div className="col-6">
                <InputFormGroup 
                  label="Address" 
                  name="address" 
                  inputClassName="form-control" 
                  onChange={handleInputChange} 
                  value={userData.address} 
                  disabled={!isAdmin} 
                />
              </div>
              {userData.salary && (
                <div className="col-6">
                  <InputFormGroup 
                    label="Salary" 
                    name="salary" 
                    inputClassName="form-control" 
                    onChange={handleInputChange} 
                    value={userData.salary} 
                    disabled={true} 
                  />
                </div>
              )}
              <div className="col-6">
                <InputFormGroup 
                  label="Role" 
                  name="role" 
                  inputClassName="form-control" 
                  value={userData.role} 
                  disabled={true} 
                />
              </div>
              <div className="col-12 mt-3">
                {isAdmin && (
                  <button type="submit" className="btn btn-success ml-3">
                    <i className="bi bi-arrow-repeat"></i> Update User
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;