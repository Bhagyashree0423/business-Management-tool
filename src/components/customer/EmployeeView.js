import React, { useEffect, useState,useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { getDatabase, ref, get, update } from "firebase/database";
import { app } from "../../firebase/firebase";
import InputFormGroup from "../input/InputFormGroup";
import SelectFormGroup from "../input/SelectFormGroup";
import Banner from "../../common/banner/banner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import AnchorTag from "../../components/Anchortag";
import RoleProtectedPage from "../../components/RoleProtectedPage"; 

const EmployeeView = () => {
  const { eid } = useParams(); // Get pid from URL
  console.log("✅ Received pid from URL:", eid, "Type:", typeof eid);
  const location = useLocation();
  const [employee, setEmployee] = useState(location.state?.employee || null);
//   const [age, setAge] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);
// eslint-disable-next-line no-unused-vars
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const role = [
    { name: "All Access" },
    { name: "Product Handling" },
    { name: "View Only" }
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

  const fetchEmployeeDetails = async () => {
    const db = getDatabase(app);
    const employeeRef = ref(db, `users/employees/${eid}`);

    try {
      const snapshot = await get(employeeRef);
      if (snapshot.exists()) {
        console.log("Employee details:", snapshot.val());
        setEmployee(snapshot.val());
      } else {
        setErrorMessage("Employee not found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch employee details.");
      setShowErrorMsg(true);
      console.error("Error fetching employee:", error);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setEmployee((prevProduct) => {
      let newValue = value;

      if (["phone", "salary", "age"].includes(name)) {
        newValue = value === "" ? "0" : Number(value);
      }

      if (name === "birthdate") {
        calculateAge(value);
      }

      return { ...prevProduct, [name]: newValue };
    });
  };

  const calculateAge = (birthdate) => {
    if (birthdate) {
      const birthdateObj = new Date(birthdate);
      const ageDiff = Date.now() - birthdateObj.getTime();
      const ageDate = new Date(ageDiff);
      const calculatedAge = Math.abs(ageDate.getUTCFullYear() - 1970);

      setEmployee((prevEmployee) => ({
        ...prevEmployee,
        age: calculatedAge,
      }));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!eid) return;

    const db = getDatabase(app);
    const dbRef = ref(db, `users/employees/${eid}`);

    try {
      await update(dbRef, employee);
      setSuccessMessage("Employee updated successfully!");
      setShowSuccessMsg(true);
      setTimeout(() => {
        setShowSuccessMsg(false);
      }, 5000);
    } catch (error) {
      setErrorMessage("Failed to update employee.");
      setShowErrorMsg(true);
      console.error("Error updating employee:", error);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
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
  }, []);

  useEffect(() => {
    if (!eid) {
      console.error("🚨 Employee ID (eid) is missing from URL");
      return;
    }
    fetchEmployeeDetails();
  }, [eid,fetchEmployeeDetails]);

  useEffect(() => {
    if (employee?.birthdate) {
      calculateAge(employee.birthdate);
    }
  }, [employee?.birthdate]);

  

  if (!employee) {
    return <div>Loading...</div>;
  }

  return (
    <RoleProtectedPage 
      userRole={isAdmin ? "admin" : "user"} 
      loading={isLoading}
      error={errorMessage}
    >
    <div className="container mt-4">
      <AnchorTag link="/app/shop/employee/list" className="btn btn-primary float-right" itemValue="Back to Employee List" iconClass={"bi bi-arrow-left"} />
      <h4>Employee Details</h4>

      {showErrorMsg && <Banner type="error" message={errorMessage} />}
      {showSuccessMsg && <Banner type="success" message={successMessage} />}

      <form onSubmit={handleUpdate}>
        <table className="table">
          <tbody>
            <tr>
              <th>Employee ID</th>
              <td>{eid}</td>
            </tr>
            <tr>
              <th>Name</th>
              <td>
                <InputFormGroup name="empname" value={employee.empname}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      empname: e.target.value === "" ? "" : (e.target.value),
                    }))
                  } />
              </td>
            </tr>
            <tr>
              <th>Email ID</th>
              <td>
                <InputFormGroup name="email" value={employee.email}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      email: e.target.value === "" ? "" : (e.target.value),
                    }))
                  } />
              </td>
            </tr>
            <tr>
              <th>Birthdate</th>
              <td>
                {/* <InputFormGroup name="birthdate" value={employee.birthdate} 
                onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      productName: e.target.value === "" ? "" : (e.target.value),
                    }))
                  }/> */}
                <DatePicker selected={new Date(employee.birthdate)} onChange={(date) => setEmployee({ ...employee, birthdate: date.toISOString().split("T")[0] })} className="form-control" />
              </td>
            </tr>
            <tr>
              <th>Age</th>
              <td>
                <InputFormGroup name="age" value={employee.age}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      age: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  } />
              </td>
            </tr>
            <tr>
              <th>Phone No</th>
              <td>
                <InputFormGroup name="phone" value={employee.phone}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      productName: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  } />
              </td>
            </tr>
            <tr>
              <th>Address</th>
              <td>
                <InputFormGroup name="address" value={employee.address}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      address: e.target.value === "" ? "" : (e.target.value),
                    }))
                  } />
              </td>
            </tr>
            <tr>
              <th>Role</th>
              <td>
                <SelectFormGroup name="role" value={employee.role} selectData={role} onChange={handleInputChange} />
              </td>
            </tr>
            <tr>
              <th>Salary</th>
              <td>
                <InputFormGroup name="salary" value={employee.salary}
                  onChange={(e) =>
                    setEmployee((prev) => ({
                      ...prev,
                      salary: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  } />
              </td>
            </tr>
          </tbody>
        </table>

        <button type="submit" className="btn btn-success ml-3 bi bi-arrow-repeat"> Update Employee</button>
      </form>
    </div>
    </RoleProtectedPage>
  );
};

export default EmployeeView;