import React, { useState, useEffect, useCallback } from "react";
import AnchorTag from "../../components/Anchortag";
import Banner from "../../common/banner/banner"; // ✅ Import Banner for alerts  
import DatePicker from "react-datepicker";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import "react-datepicker/dist/react-datepicker.css";
import { getDatabase, ref, set, get } from "firebase/database";
import { app } from "../../firebase/firebase";
import RoleProtectedPage from "../../components/RoleProtectedPage"; 

const EmployeeForm = () => {
    // eslint-disable-next-line no-unused-vars
    const [empid, setEmpId] = useState("");
    const [empname, setEmpName] = useState("");
    const [email, setEmail] = useState("");
    const [birthdate, setBirthdate] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [password, setPassword] = useState("");
    const [salary, setSalary] = useState("");
    const [role, setRole] = useState("");
// eslint-disable-next-line no-unused-vars
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showSuccessMsg, setShowSuccessMsg] = useState(false);
    const [showErrorMsg, setShowErrorMsg] = useState(false);

    const roleOptions = [
        { name: "All Access" },
        { name: "Product Handling" },
        { name: "View Only" },
    ];

    //for role based access
    const fetchUserData = async (uid) => {
        const db = getDatabase(app);
        // Check both possible locations for user data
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
              const adminStatus = data.role === "admin" || data.role === "All Access";
              setIsAdmin(adminStatus);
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
        } finally {
          setIsLoading(false);
        }
      };

    // Function to get the next employee ID  
    const getNextEmployeeId = async () => {
        const db = getDatabase(app);
        const employeesRef = ref(db, "users/employees");

        try {
            const snapshot = await get(employeesRef);
            let highestId = "E000"; // Start with the lowest ID  

            if (snapshot.exists()) {
                Object.values(snapshot.val()).forEach(employee => {
                    const currentId = employee.empid; // Assuming you saved the empid as a string like "E001"  
                    if (currentId > highestId) {
                        highestId = currentId;
                    }
                });
            }

            // Increment the employee ID  
            const numberPart = parseInt(highestId.slice(1), 10); // Remove "E" and convert to number  
            const nextId = `E${String(numberPart + 1).padStart(3, '0')}`; // Increment and format  

            return nextId; // Return the new ID  
        } catch (error) {
            console.error("Error fetching employee IDs:", error);
            return null; // Handle error gracefully  
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newEmpId = await getNextEmployeeId(); // Get the next employee ID  

        if (!newEmpId || !empname || !email || !birthdate || !phone || !address || !password || !salary || !role) {
            setErrorMessage("All fields are required!");
            setShowErrorMsg(true);
            setTimeout(() => setShowErrorMsg(false), 2000);
            return;
        }

        const db = getDatabase(app);
        // eslint-disable-next-line no-unused-vars
        const employeesRef = ref(db, "users/employees");
        const auth = getAuth(app);

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Get the next sequential employee ID
            const empid = await getNextEmployeeId();
            if (!empid) {
                throw new Error("Could not generate employee ID");
            }

            // Create employee data object
            const employeeData = {
                empid,
                empname,
                email,
                birthdate: birthdate.toISOString().split("T")[0],
                phone,
                address,
                password,
                salary: parseFloat(salary),
                role,
                createdAt: new Date().toISOString()
            };
            await set(ref(db, `users/employees/${user.uid}`), employeeData);

            setSuccessMessage("Employee added successfully!");
            setShowSuccessMsg(true);
            setShowErrorMsg(false);
            setTimeout(() => {
                setShowSuccessMsg(false);
            }, 5000);

            // Reset form fields  
            setEmpId("");
            setEmpName("");
            setEmail("");
            setBirthdate("");
            setPhone("");
            setAddress("");
            setPassword("");
            setSalary("");
            setRole("");

        } catch (error) {
            let errorMsg = "Failed to add employee. Please try again later.";
            if (error.code === 'auth/email-already-in-use') {
                errorMsg = "Email already in use. Please use a different email.";
            } else if (error.code === 'auth/weak-password') {
                errorMsg = "Password should be at least 6 characters.";
            }
            
            setErrorMessage(errorMsg);
            setShowErrorMsg(true);
            console.error(error);
            setTimeout(() => setShowErrorMsg(false), 5000);
        }
    };
    
    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (storedUser?.uid) {
          setUser(storedUser);
          fetchUserData(storedUser.uid);
        } else {
          setErrorMessage("No user selected for viewing.");
          setIsLoading(false);
        }
      }, [fetchUserData]);

    return (
        <RoleProtectedPage 
      userRole={isAdmin ? "admin" : "user"} 
      loading={isLoading}
      error={errorMessage}
    >
        <div className="admin-content mx-auto">
            {showSuccessMsg && <Banner type="success" message={successMessage} />}
            {showErrorMsg && <Banner type="error" message={errorMessage} />}

            <div className="w-100 mb-5">
                <AnchorTag
                    link="/app/shop/employee/list"
                    className="btn btn-primary float-right"
                    itemValue="Back to Employee List"
                    iconClass={"bi bi-arrow-left"}
                />
                <h4>Create Employee</h4>
            </div>

            <div className="w-75">
                <form onSubmit={handleSubmit}>
                    <div className="container-fluid">
                        <div className="row">
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="empname"
                                        value={empname}
                                        onChange={(e) => setEmpName(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Email ID</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        name="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Phone No</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        name="phone"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Address</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="address"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        name="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="form-group">
                                    <label className="mb-2">Salary</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        name="salary"
                                        value={salary}
                                        onChange={(e) => setSalary(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="col-3">
                                <div className="form-group">
                                    <label className="mb-2">Role</label>
                                    <select
                                        className="form-control custom-select"
                                        name="role"
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                    >
                                        <option value="">Select Role</option>
                                        {roleOptions.map((opt, index) => (
                                            <option key={index} value={opt.name}>
                                                {opt.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="col-3">
                                <div className="form-group">
                                    <label className="mb-2">Birthdate</label><br />
                                    <DatePicker
                                        selected={birthdate}
                                        onChange={setBirthdate}
                                        className="form-control"
                                        placeholderText="Select a date"
                                    />
                                </div>
                            </div>
                            <div className="col-12 mt-3">
                                <div className="form-group">
                                    <input type="submit" className="btn btn-success ml-3" value="Submit" />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
        </RoleProtectedPage>
    );
};

export default EmployeeForm;  