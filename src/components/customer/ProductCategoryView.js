import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { getDatabase, ref, get, update, set } from "firebase/database";
import { app } from "../../firebase/firebase";
import InputFormGroup from "../input/InputFormGroup";
import Banner from "../../common/banner/banner";
import "react-datepicker/dist/react-datepicker.css";
import AnchorTag from "../../components/Anchortag";

const ProductCategoryView = () => {
  const { cid } = useParams(); // Get pid from URL
  console.log("✅ Received pid from URL:", cid, "Type:", typeof cid);
  const location = useLocation();
  const [category, setCategory] = useState(location.state?.category || null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);
  
  const fetchCategoryDetails = async () => {
    const db = getDatabase(app);
    const dbref = ref(db, `productcategory/${cid}`);

    try {
      const snapshot = await get(dbref);
      if (snapshot.exists()) {
        console.log("Category details:", snapshot.val());
        setCategory(snapshot.val());
      } else {
        setErrorMessage("Category not found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch category details.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      console.error("Error fetching category:", error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!cid) return;

    const db = getDatabase(app);
    const categoryRef = ref(db, `productcategory/${cid}`);
    const productsRef = ref(db, "products");

    try {
      const snapshot = await get(categoryRef);
      if (!snapshot.exists()) {
        setErrorMessage("Category not found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
        return;
      }
      const oldCategoryName = snapshot.val().categoryName;

      await update(categoryRef, { categoryName: category.categoryName });
      const productsSnapshot = await get(productsRef);
      if (productsSnapshot.exists()) {
        const updates = {};
        productsSnapshot.forEach((productSnapshot) => {
          const productId = productSnapshot.key;
          const productData = productSnapshot.val();

          if (productData.category === oldCategoryName) {
            updates[`products/${productId}/category`] = category.categoryName;
          }
        });

        await update(ref(db), updates);
      }

      setSuccessMessage("Category updated successfully!");
      setShowSuccessMsg(true);
      setTimeout(() => {
        setShowSuccessMsg(false);
      }, 5000);

    } catch (error) {
      setErrorMessage("Failed to update category.");
      setShowErrorMsg(true);
      console.error("Error updating category:", error);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
    }
  };

  useEffect(() => {
    if (!cid) {
      console.error("🚨 Category ID (cid) is missing from URL");
      return;
    }
    fetchCategoryDetails();
  }, [cid,fetchCategoryDetails]);

  if (!category) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mt-4">
      <AnchorTag link="/app/shop/product-category/list" className="btn btn-primary float-right" itemValue="Back to Category List" iconClass={"bi bi-arrow-left"} />
      <h4>Category Details</h4>

      {showErrorMsg && <Banner type="error" message={errorMessage} />}
      {showSuccessMsg && <Banner type="success" message={successMessage} />}

      <form onSubmit={handleUpdate}>
        <table className="table">
          <tbody>
            <tr>
              <th>Category ID</th>
              <td>{category.categoryId}</td>
            </tr>
            <tr>
              <th>Category Name</th>
              <td>
                <InputFormGroup name="categoryName" value={category.categoryName}
                  onChange={(e) =>
                    setCategory((prev) => ({
                      ...prev,
                      categoryName: e.target.value === "" ? "" : (e.target.value),
                    }))
                  } />
              </td>
            </tr>
          </tbody>
        </table>

        <button type="submit" className="btn btn-success ml-3 bi bi-arrow-repeat"> Update Category</button>
      </form>
    </div>
  );
};

export default ProductCategoryView;