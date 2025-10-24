import React, { useState, useRef } from "react";
import AnchorTag from "../../components/Anchortag";
import Banner from "../../common/banner/banner"; // Import Banner for alerts
import { getDatabase, ref, get, push } from "firebase/database";
import { app } from "../../firebase/firebase";

const ProductCategoryForm = () => {
  // eslint-disable-next-line no-unused-vars
  const [categoryId, setCategoryId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);

  const formRef = useRef(null); // ✅ Form reference

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "categoryId") setCategoryId(value);
    if (name === "categoryName") setCategoryName(value);
  };

  const getNextCategoryId = async () => {  
    const db = getDatabase(app);  
    const dbRef = ref(db, "productcategory");  

    try {  
        const snapshot = await get(dbRef);  
        let highestId = "C000"; // Start with the lowest ID  

        if (snapshot.exists()) {  
            Object.values(snapshot.val()).forEach(category => {  
                const currentId = category.categoryId; // Assuming you saved the categoryId as a string like "C001"  
                if (currentId > highestId) {  
                    highestId = currentId;  
                }  
            });  
        }  

        // Increment the category ID  
        const numberPart = parseInt(highestId.slice(1), 10); // Remove "C" and convert to number  
        const nextId = `C${String(numberPart + 1).padStart(3, '0')}`; // Increment and format  

        return nextId; // Return the new ID  
    } catch (error) {  
        console.error("Error fetching category IDs:", error);  
        return null; // Handle error gracefully  
    }  
};  

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newCategoryId = await getNextCategoryId();

    if (!newCategoryId || !categoryName) {
      setErrorMessage("All fields are required!");
      setShowErrorMsg(true);
      setTimeout(() => setShowErrorMsg(false), 2000);
      return;
    }

    const db = getDatabase(app);
    const dbRef = ref(db, "productcategory");

    try {
      await push(dbRef, { categoryId: newCategoryId, categoryName });

      setSuccessMessage("Category created successfully!");
      setShowSuccessMsg(true);
      setShowErrorMsg(false);
        setTimeout(() => {
          setShowSuccessMsg(false);
        }, 5000);

      // ✅ Reset form fields
      setCategoryId("");
      setCategoryName("");

      // ✅ Reset the form itself
      if (formRef.current) {
        formRef.current.reset();
      }

    } catch (error) {
      setErrorMessage("Failed to create category. Please try again later.");
      setShowErrorMsg(true);
      console.error(error);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 2000);
    }
  };

  return (
    <div className="admin-content mx-auto">
      {showSuccessMsg && <Banner type="success" message={successMessage} />}
      {showErrorMsg && <Banner type="error" message={errorMessage} />}

      <div className="w-100 mb-5">
        <AnchorTag
          link="/app/shop/product-category/list"
          className="btn btn-primary float-right"
          itemValue="Back to Category List"
          iconClass={"bi bi-arrow-left"}
        />
        <h4>Create Product Category</h4>
      </div>

      <div className="w-75">
        <form onSubmit={handleSubmit} ref={formRef}>
          <div className="container-fluid">
            <div className="row">
              <div className="col-6">
                <div className="form-group">
                  <label className="mb-2">Category Name</label>
                  <input
                    type="text"
                    className="form-control"
                    name="categoryName"
                    onChange={handleInputChange}
                    value={categoryName}
                  />
                </div>
              </div>

              <div className="col-12 mt-3">
                <div className="form-group">
                  <input
                    type="submit"
                    className="btn btn-success ml-3"
                    value="Submit"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductCategoryForm;
