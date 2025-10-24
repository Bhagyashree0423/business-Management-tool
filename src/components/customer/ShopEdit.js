import React, { useState, useEffect } from "react";
import AnchorTag from "../../components/Anchortag";
import TextFormGroup from "../../common/components/textFormGroup";
import Banner from "../../common/banner/banner";
import RoleProtectedPage from "../../components/RoleProtectedPage";
// eslint-disable-next-line no-unused-vars
import { getDatabase, ref, get, set, update, child } from "firebase/database";
import { app } from "../../firebase/firebase";

const ShopEdit = () => {
  const [shopData, setShopData] = useState({
    shopName: "",
    originalShopName: "",
    shopId: ""
  });
  const [ownerData, setOwnerData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    status: ""
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser?.uid) {
        setErrorMessage("No user found. Please login again.");
        setIsLoading(false);
        return;
      }

      const db = getDatabase(app);
      try {
        // 1. Fetch user details
        const userSnapshot = await get(ref(db, `users/${storedUser.uid}`));
        if (userSnapshot.exists()) {
          const userData = userSnapshot.val();
          setOwnerData({
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            email: userData.email || "",
            status: userData.status || ""
          });
          setIsAdmin(userData.role === "admin" || userData.role === "All Access");
        }

        // 2. Fetch shops and find if this user already has a shop
        const shopsSnapshot = await get(ref(db, "shops"));
        if (shopsSnapshot.exists()) {
          const shops = shopsSnapshot.val();
          let foundShopId = "";

          for (const key in shops) {
            const shop = shops[key];
            if (shop.ownerEmail === userSnapshot.val().email) {
              // Owner matched by email
              foundShopId = key;
              setShopData({
                shopName: shop.shopName || "",
                originalShopName: shop.shopName || "",
                shopId: key
              });
              break;
            }
          }

          if (!foundShopId) {
            setShopData((prev) => ({
              ...prev,
              shopId: "" // No shop found yet
            }));
          }
        }

      } catch (error) {
        console.error(error);
        setErrorMessage("Failed to fetch data. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleOnChange = (e) => {
    setShopData({ ...shopData, shopName: e.target.value });
  };

  const handleShopUpdate = async () => {
    if (shopData.shopName.trim() === "") {
      setErrorMessage("Shop name cannot be empty!");
      setShowErrorMsg(true);
      setShowSuccessMsg(false);
      return;
    }

    const db = getDatabase(app);
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser?.uid) {
      setErrorMessage("User session expired. Please login again.");
      setShowErrorMsg(true);
      return;
    }

    try {
      if (!shopData.shopId) {
        // ===> Insert New Shop (first time)
        const shopsSnapshot = await get(ref(db, "shops"));
        let shopNumber = 1;
        if (shopsSnapshot.exists()) {
          shopNumber = Object.keys(shopsSnapshot.val()).length + 1;
        }
        const newShopId = `shop${shopNumber}`;

        const shopRef = ref(db, `shops/${newShopId}`);
        await set(shopRef, {
          ownerFirstName: ownerData.firstName,
          ownerLastName: ownerData.lastName,
          ownerEmail: ownerData.email,
          ownerStatus: ownerData.status,
          shopName: shopData.shopName,
          totalEmployees: 0,
          totalProducts: 0,
          shopStatus: "active"
        });

        setShopData((prev) => ({
          ...prev,
          originalShopName: shopData.shopName,
          shopId: newShopId
        }));

        setSuccessMessage("Shop created successfully!");
      } else {
        // ===> Update Existing Shop (only shop info)
        const shopRef = ref(db, `shops/${shopData.shopId}`);
        await update(shopRef, {
          shopName: shopData.shopName
        });

        setShopData((prev) => ({
          ...prev,
          originalShopName: shopData.shopName
        }));

        setSuccessMessage("Shop updated successfully!");
      }

      setShowSuccessMsg(true);
      setShowErrorMsg(false);
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to save shop details. Please try again later.");
      setShowErrorMsg(true);
      setShowSuccessMsg(false);
    }
  };

  return (
    <RoleProtectedPage
      userRole={isAdmin ? "admin" : "user"}
      loading={isLoading}
      error={errorMessage}
    >
      <div className="mx-auto">
        <div className="w-100 mb-5">
          <h4>{shopData.shopId ? "Update Shop Details" : "Create Shop"}</h4>
        </div>
        <div className="w-75">
          <div className="container-fluid">
            <div className="row">
              {showSuccessMsg && (
                <div className="col-12">
                  <Banner
                    type="success"
                    message={successMessage}
                    onClose={() => setShowSuccessMsg(false)}
                  />
                </div>
              )}
              {showErrorMsg && (
                <div className="col-12">
                  <Banner
                    type="error"
                    message={errorMessage}
                    onClose={() => setShowErrorMsg(false)}
                  />
                </div>
              )}

              <div className="col-12 mt-3">
                <p><b>Shop Information</b></p>
              </div>
              <div className="col-12">
                <TextFormGroup
                  labelClassName="mb-2"
                  onChange={handleOnChange}
                  inputClassName="form-control"
                  label="Shop Name"
                  value={shopData.shopName}
                  placeholder="Enter shop name"
                />
              </div>

              {isAdmin && (
                <div className="col-12 mt-4">
                  <div className="form-group">
                    <AnchorTag
                      className="btn btn-sm btn-warning mr-3"
                      itemValue="View Shop"
                      link="/app/shop/view"
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={handleShopUpdate}
                    >
                      {shopData.shopId ? "Update" : "Create"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </RoleProtectedPage>
  );
};

export default ShopEdit;
