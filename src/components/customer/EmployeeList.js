import React, { useState, useEffect, useCallback } from "react";
import AnchorTag from "../../components/Anchortag";
import InputFormGroup from "../../components/input/InputFormGroup";
import SelectFormGroup from "../../components/input/SelectFormGroup";
import Table from "../../components/table/Table";
import Banner from "../../common/banner/banner";
import { getDatabase, ref, get, remove } from "firebase/database";
import { app } from "../../firebase/firebase";
import { useLocation, useHistory } from "react-router-dom";

import RoleProtectedPage from "../../components/RoleProtectedPage"; 

const EmployeeList = () => {
  // eslint-disable-next-line no-unused-vars
  const [user, setUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchName, setSearchName] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showErrorMsg, setShowErrorMsg] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const location = useLocation();
  const history = useHistory();

  const columnList = ["Employee ID", "Name", "Email ID", "Phone No.", "Role", "Action"];
  const roleData = [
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


  const fetchEmployees = async () => {
    const db = getDatabase(app);
    const dbRef = ref(db, "users/employees");
    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const employees = Object.entries(snapshot.val()).map(([key, value]) => ({
          eid: String(key),
          empid: value.empid,
          empname: value.empname,
          email: value.email,
          phone: value.phone,
          role: value.role,
        }));
        setEmployees(employees);
        setFilteredEmployees(employees);
      } else {
        setEmployees([]);
        setFilteredEmployees([]);
        setErrorMessage("No employees found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
      }, 2000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch employees. Please try again later.");
      setShowErrorMsg(true);
      setTimeout(() => {
        setShowErrorMsg(false);
    }, 5000);
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
      const db = getDatabase(app);
      const employeeRef = ref(db, `users/employees/${id}`);
  
      try {
        await remove(employeeRef);
        setSuccessMessage("Employee deleted successfully!");
        setShowSuccessMsg(true);
          setTimeout(() => {
            setShowSuccessMsg(false);
          }, 5000);
        fetchEmployees();
        
      } catch (error) {
        console.error("Error deleting employee:", error);
      }
    };

  // const handleSearch = () => {
  //   const filteredEmployees = employees.filter((employee) => {
  //     const matchesEmail = searchEmail ? employee.email.toLowerCase().includes(searchEmail.toLowerCase()) : true;
  //     const matchesName = searchName ? employee.empname.toLowerCase().includes(searchName.toLowerCase()) : true;
  //     const matchesRole = selectedRole ? employee.role === selectedRole : true;
  //     return matchesEmail && matchesName && matchesRole;
  //   });

  //   setFilteredEmployees(filteredEmployees);
  // //   setShowErrorMsg(filteredEmployees.length === 0);
  // //   setErrorMessage(filteredEmployees.length === 0 ? "No results found." : "");
  // //   setTimeout(() => {
  // //     setShowErrorMsg(false);
  // // }, 5000);
  // };

  const handleSearch = useCallback((name, email, role) => {
    const filteredEmployees = employees.filter((employee) => {
      const matchesName = name ? employee.empname.toLowerCase().includes(name.toLowerCase()) : true;
      const matchesEmail = email ? employee.email.toLowerCase().includes(email.toLowerCase()) : true;
      const matchesRole = role ? employee.role === role : true;
      return matchesName && matchesEmail && matchesRole;
    });

    if (email || name || role) {
      if (filteredEmployees.length === 0) {
        setErrorMessage("No results found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      } else {
        setShowErrorMsg(false);
      }
    } else {
      setShowErrorMsg(false);
    }

    setFilteredEmployees(filteredEmployees);
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "searchName") setSearchName(value);
    if (name === "searchEmail") setSearchEmail(value);
    if (name === "selectedRole") setSelectedRole(value);

    const query = new URLSearchParams(location.search);
    query.set("name", name === "searchName" ? value : searchName);
    query.set("email", name === "searchEmail" ? value : searchEmail);
    query.set("role", name === "selectedRole" ? value : selectedRole);
    history.push({ search: query.toString() });
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser?.uid) {
      setUser(storedUser);
      fetchUserData(storedUser.uid);
      fetchEmployees();
    } else {
      setErrorMessage("No user selected for viewing.");
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
      const query = new URLSearchParams(location.search);
      const name = query.get("name") || "";
      const email = query.get("email") || "";
      const role = query.get("role") || "";
  
      setSearchName(name);
      setSearchEmail(email);
      setSelectedRole(role);
  
      handleSearch(name, email, role);
    }, [location.search,handleSearch]);

  return (
    <RoleProtectedPage 
      userRole={isAdmin ? "admin" : "user"} 
      loading={isLoading}
      error={errorMessage}
    >
    <div className="admin-content mx-auto">
      {showErrorMsg && <Banner type="error" message={errorMessage} />}
      {showSuccessMsg && <Banner type="success" message={successMessage} />}
      <div className="w-100 mb-5">
        <AnchorTag link="/app/shop/employee/create" className="btn btn-warning float-right" itemValue="Create Employee" iconClass={"bi bi-plus-circle"}/>
        <h4>Employee List</h4>
      </div>
      <div className="row mb-5">
        <div className="col-12"><p><b>Search Box</b></p></div>
        <div className="col-2">
          <InputFormGroup name="searchEmail" placeholder="Employee Email" onChange={handleInputChange} />
        </div>
        <div className="col-2">
          <InputFormGroup name="searchName" placeholder="Employee Name" onChange={handleInputChange} />
        </div>
        <div className="col-2">
          <SelectFormGroup name="selectedRole" selectData={roleData} onChange={handleInputChange} />
        </div>
        <div className="col-2">
          <button type="button" className="btn btn-sm btn-success" value="Search" onClick={handleSearch}>
          <i className="bi bi-search"> </i>
          Search
          </button>
        </div>
      </div>
      <Table
        className="table table-striped"
        columnList={columnList}
        tableData={filteredEmployees}
        isView={true}
        isDelete={true}
        handleDelete={handleDelete}
        renderActionLink={(employee) => employee.eid}
        linkPrefix="/app/shop/employee"
        emptyMessage="No employees found"
      />
    </div>
    </RoleProtectedPage>
  );
};

export default EmployeeList;