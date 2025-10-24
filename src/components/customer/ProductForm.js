import React, { useState, useEffect, useRef } from "react";
import AnchorTag from "../../components/Anchortag";
import InputFormGroup from "../input/InputFormGroup";
import Banner from "../../common/banner/banner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import SelectFormGroup from "../input/SelectFormGroup";
import { getDatabase, ref, push, get } from "firebase/database";
import { app } from "../../firebase/firebase";

const ProductForm = () => {
  // eslint-disable-next-line no-unused-vars
  const [productId, setProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [importDate, setImportDate] = useState(null);
  const [buyingPrice, setBuyingPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");
  const [stockAlertThreshold, setStockAlertThreshold] = useState("");
  const [categories, setCategories] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);

  const formRef = useRef(null); // ✅ Form reference

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const db = getDatabase(app);
    const dbRef = ref(db, "productcategory");
    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const categoriesData = Object.entries(snapshot.val()).map(([key, value]) => ({
          name: value.categoryName,
        }));
        setCategories(categoriesData);
      } else {
        setCategories([]);
        setErrorMessage("No categories found.");
        setShowErrorMsg(true);
          setTimeout(() => {
            setShowErrorMsg(false);
          }, 5000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch categories.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      console.error("Error fetching categories:", error);
    }
  };

  const getNextProductId = async () => {  
    const db = getDatabase(app);  
    const dbRef = ref(db, "products");  
    
    try {  
        const snapshot = await get(dbRef);  
        let highestId = "P000"; // Start with the lowest ID  
  
        if (snapshot.exists()) {  
            Object.values(snapshot.val()).forEach(product => {  
                const currentId = product.productId; // Assuming you saved the productId as a string like "P001"  
                if (currentId > highestId) {  
                    highestId = currentId;  
                }  
            });  
        }  
  
        // Increment the product ID  
        const numberPart = parseInt(highestId.slice(1), 10); // Remove "P" and convert to number  
        const nextId = `P${String(numberPart + 1).padStart(3, '0')}`; // Increment and format  
  
        return nextId; // Return the new ID  
    } catch (error) {  
        console.error("Error fetching product IDs:", error);  
        return null; // Handle error gracefully  
    }  
};  

const handleSubmit = async (e) => {  
  e.preventDefault();  
  const newProductId = await getNextProductId(); // Get the next product ID  

  if (!newProductId || !productName || !importDate || isNaN(parseFloat(buyingPrice)) ||  
      isNaN(parseFloat(sellingPrice)) || isNaN(parseInt(quantity, 10)) || !category || !stockAlertThreshold) {  
      setErrorMessage("All fields are required!");  
      setShowErrorMsg(true); 
      setTimeout(() => setShowErrorMsg(false), 2000);
      return;  
  }  

    const formattedImportDate = importDate ? importDate.toISOString().split("T")[0] : null;
    const db = getDatabase(app);
    const dbRef = ref(db, "products");

    try {
      await push(dbRef, {
        productId: newProductId,
        productName,
        importDate: formattedImportDate,
        buyingPrice: parseFloat(buyingPrice),
        sellingPrice: parseFloat(sellingPrice),
        quantity: parseInt(quantity, 10),
        category,
        stockAlertThreshold: parseInt(stockAlertThreshold, 10),
      });

      setSuccessMessage("Product added successfully!");
      setShowSuccessMsg(true);
      setShowErrorMsg(false);
        setTimeout(() => {
          setShowSuccessMsg(false);
        }, 5000);

      // ✅ Reset form fields
      setProductId("");
      setProductName("");
      setImportDate(null);
      setBuyingPrice("");
      setSellingPrice("");
      setQuantity("");
      setCategory("");
      setStockAlertThreshold("");

      // ✅ Reset the form itself
      if (formRef.current) {
        formRef.current.reset();
      }

    } catch (error) {
      setErrorMessage("Failed to create product. Please try again later.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 2000);
      console.error("Error adding product:", error);
    }
  };

  return (
    <div className="admin-content mx-auto">
      {showSuccessMsg && <Banner type="success" message={successMessage} />}
      {showErrorMsg && <Banner type="error" message={errorMessage} />}

      <div className="w-100 mb-5">
        <AnchorTag
          link="/app/shop/product/list"
          className="btn btn-primary float-right"
          itemValue="Back to Product List"
          iconClass={"bi bi-arrow-left"}
        />
        <h4>Create Product</h4>
      </div>

      <div className="w-75">
        <form onSubmit={handleSubmit} ref={formRef}> {/* ✅ Form reference added */}
          <div className="container-fluid">
            <div className="row">
              <div className="col-6">
                <InputFormGroup
                  label="Product Name"
                  name="productName"
                  inputClassName="form-control"
                  onChange={(e) => setProductName(e.target.value)}
                  value={productName}
                />
              </div>
              <div className="col-6">
                <InputFormGroup
                  label="Buying Price"
                  name="buyingPrice"
                  inputClassName="form-control"
                  onChange={(e) => setBuyingPrice(e.target.value)}
                  value={buyingPrice}
                />
              </div>
              <div className="col-6">
                <InputFormGroup
                  label="Selling Price"
                  name="sellingPrice"
                  inputClassName="form-control"
                  onChange={(e) => setSellingPrice(e.target.value)}
                  value={sellingPrice}
                />
              </div>
              <div className="col-6">
                <InputFormGroup
                  label="Quantity"
                  name="quantity"
                  inputClassName="form-control"
                  onChange={(e) => setQuantity(e.target.value)}
                  value={quantity}
                />
              </div>
              <div className="col-6">
                <InputFormGroup
                  label="Alert me when stock is less than this amount"
                  name="stockAlertThreshold"
                  inputClassName="form-control"
                  onChange={(e) => setStockAlertThreshold(e.target.value)}
                  value={stockAlertThreshold}
                />
              </div>
              <div className="col-3">
              <label className="mb-2">Category</label><br/>
                <SelectFormGroup
                  
                  name="category"
                  selectClassName="custom-select dropdown-toggle"
                  selectData={categories}
                  onChange={(e) => setCategory(e.target.value)}
                  value={category}
                  placeholder="Select a category"
                />
              </div>
              <div className="col-3">
                <label className="mb-2">Import Date</label><br/>
                <DatePicker
                  selected={importDate}
                  onChange={(date) => setImportDate(date)}
                  className="form-control"
                  dateFormat="yyyy-MM-dd"
                  placeholderText="Select a date"
                />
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
  );
};

export default ProductForm;
