import React, { useState, useEffect } from "react";
import AnchorTag from "../../components/Anchortag";
import InputFormGroup from "../input/InputFormGroup";
import RoleProtectedPage from "../../components/RoleProtectedPage";
import { getDatabase, ref, get } from "firebase/database";
import { app } from "../../firebase/firebase";

const ShopView = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [shopData, setShopData] = useState({
    firstName: "Aditya",
    lastName: "Pawar",
    email: "adityapawar@gmail.com",
    status: "Active",
    shopName: "Innoavative Electronics",
    totalEmployees: "10",
    totalProducts: "11",
    shopStatus: "Open"
  });

  useEffect(() => {
    const fetchUserData = async () => {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser?.uid) {
        setErrorMessage("No user found. Please login again.");
        setIsLoading(false);
        return;
      }

      const db = getDatabase(app);
      // Check both possible locations for user data
      const refs = [
        ref(db, `users/${storedUser.uid}`),
        ref(db, `users/employees/${storedUser.uid}`)
      ];

      try {
        let userFound = false;
        
        for (const dbRef of refs) {
          const snapshot = await get(dbRef);
          if (snapshot.exists()) {
            const data = snapshot.val();
            setIsAdmin(data.role === "admin" || data.role === "All Access");
            
            // Set shop data if available
            if (data.shopInfo) {
              setShopData({
                firstName: data.firstName || "",
                lastName: data.lastName || "",
                email: data.email || "",
                status: data.status || "",
                shopName: data.shopInfo.name || "",
                totalEmployees: data.shopInfo.totalEmployees || "0",
                totalProducts: data.shopInfo.totalProducts || "0",
                shopStatus: data.shopInfo.status || ""
              });
            }
            
            userFound = true;
            break;
          }
        }

        if (!userFound) {
          setErrorMessage("User data not found.");
        }
      } catch (error) {
        setErrorMessage("Failed to fetch user details. Please try again later.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  return (
    <RoleProtectedPage
      userRole={isAdmin ? "admin" : "user"}
      loading={isLoading}
      error={errorMessage}
    >
      <div className="admin-content mx-auto">
        <div className="w-100 mb-5">
          <h4>Shop Details</h4>
        </div>
        <div className="w-75">
          <form>
            <div className="container-fluid">
              <div className="row">
                <div className="col-12">
                  <p><b>Shop Owner Information</b></p>
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.firstName} 
                    label="First Name" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.lastName} 
                    label="Last Name" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.email} 
                    label="Email" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.status} 
                    label="Status" 
                  />
                </div>

                <div className="col-12 mt-3">
                  <p><b>Shop Information</b></p>
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.shopName} 
                    label="Shop Name" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.totalEmployees} 
                    label="Total Employees" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.totalProducts} 
                    label="Total Products" 
                  />
                </div>
                <div className="col-6">
                  <InputFormGroup 
                    inputClassName="form-control" 
                    labelClassName="mb-2" 
                    isReadOnly={true} 
                    value={shopData.shopStatus} 
                    label="Status" 
                  />
                </div>

                {/* {isAdmin && (
                  <div className="col-12 mt-4">
                    <div className="form-group">
                      <AnchorTag 
                        className="btn btn-sm btn-warning" 
                        itemValue="Edit Shop" 
                        link="/app/shop/edit" 
                      />
                    </div>
                  </div>
                )} */}
              </div>
            </div>
          </form>
        </div>
      </div>
    </RoleProtectedPage>
  );
};

export default ShopView;