import React, { useState, useEffect } from "react";
import SelectFormGroup from "../input/SelectFormGroup";
import { getDatabase, ref, get, update, push } from "firebase/database";
import { app } from "../../firebase/firebase";
import Banner from "../../common/banner/banner";
import InputFormGroup from "../input/InputFormGroup";

const ProductSell = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);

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
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setErrorMessage("Failed to fetch categories. Please try again later.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
    }
  };

  const fetchProducts = async (category) => {
    const db = getDatabase(app);
    const dbRef = ref(db, "products");
    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const productsData = Object.entries(snapshot.val())
          .map(([key, value]) => ({
            id: key,
            ...value,
          }))
          .filter((product) => product.category === category);
        setProducts(productsData);
        setSelectedProduct(null);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setErrorMessage("Failed to fetch products. Please try again later.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedProduct || quantity < 1 || quantity > selectedProduct.quantity) {
        setErrorMessage("Invalid quantity or product selection.");
        setShowErrorMsg(true);
        setTimeout(() => setShowErrorMsg(false), 5000);
        return; // ✅ Stop execution if input is invalid
    }

    const db = getDatabase(app);
    const productRef = ref(db, `products/${selectedProduct.id}`);
    const salesRef = ref(db, "sales");
    const todayDate = new Date().toISOString().split("T")[0];
    const invoiceRef = ref(db, `invoices/dailyinvoices/${todayDate}`);

    try {
        const newQuantity = selectedProduct.quantity - quantity;
        await update(productRef, { quantity: newQuantity });

        const saleData = {
            productName: selectedProduct.productName,
            category: selectedCategory,
            quantity,
            amount: selectedProduct.sellingPrice * quantity,
            date: new Date().toISOString(),
        };

        await push(salesRef, saleData);
        console.log("✅ Sale record added successfully!");

        // Check if invoice data exists
        const invoiceSnapshot = await get(invoiceRef);
        let invoiceData = invoiceSnapshot.exists() ? invoiceSnapshot.val() : { totalAmount: 0, sales: [] };

        // ✅ Fix: Ensure `sales` array exists before pushing data
        if (!invoiceData.sales) {
            invoiceData.sales = [];
        }

        invoiceData.sales.push(saleData);
        invoiceData.totalAmount = (invoiceData.totalAmount || 0) + saleData.amount;

        await update(invoiceRef, invoiceData);
        console.log("✅ Sale added to invoice:", invoiceData);

        setSuccessMessage("Product sold successfully!");
        setShowSuccessMsg(true);
        setTimeout(() => setShowSuccessMsg(false), 5000);

        setSelectedProduct(null);
        setQuantity(1);
        fetchProducts(selectedCategory);
    } catch (error) {
        console.error("❌ Error processing sale:", error);
        setErrorMessage("Failed to process sale. Please try again later.");
        setShowErrorMsg(true);
        setTimeout(() => setShowErrorMsg(false), 5000);
    }
};


  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setProducts([]);
    setSelectedProduct(null);
    fetchProducts(category);
  };

  const handleProductChange = (productName) => {
    const product = products.find((p) => p.productName === productName);
    setSelectedProduct(product);
  };

  const handleQuantityChange = (e) => {
    const newQuantity = Math.min(selectedProduct ? selectedProduct.quantity : 1, Math.max(1, +e.target.value));
    setQuantity(newQuantity);
  };

  return (  
    <div className="container mt-5">  
      {showSuccessMsg && <Banner type="success" message={successMessage} />}  
      {showErrorMsg && <Banner type="error" message={errorMessage} />}  
      <h4>Sell Product</h4>  

      <form onSubmit={handleSubmit}>  
        <div className="row">  
          <div className="col-md-3">  
            <SelectFormGroup  
              labelClassName="mb-2"  
              label="Category"  
              name="category"  
              selectClassName="form-select"  
              selectData={categories}  
              onChange={(e) => handleCategoryChange(e.target.value)}  
              value={selectedCategory}  
              placeholder="Select a category"  
            />  
          </div>  

          <div className="col-md-3">  
            <SelectFormGroup  
              labelClassName="mb-2"  
              label="Product"  
              name="product"  
              selectClassName="form-select"  
              selectData={products.map((product) => ({ name: product.productName }))}  
              onChange={(e) => handleProductChange(e.target.value)}  
              value={selectedProduct ? selectedProduct.productName : ""}  
              placeholder="Select a product"  
              disabled={!products.length}  
            />  
          </div>  
          
          <div className="col-md-3">  
            <InputFormGroup  
              type="number"  
              min="1"  
              max={selectedProduct ? selectedProduct.quantity : 1}  
              inputClassName="form-control"  
              labelClassName="mb-2"  
              disabled={!selectedProduct}  
              value={quantity}  
              onChange={handleQuantityChange}  
              label="Quantity"  
            />  
          </div>  

          <div className="row">
          <div className="col-md-3">  
            <InputFormGroup  
              inputClassName="form-control"  
              labelClassName="mb-2"  
              isReadOnly={true}  
              value={selectedProduct ? selectedProduct.quantity : ""}  
              label="Stock"  
            />  
          </div>  

          <div className="col-md-3">  
            <InputFormGroup  
              inputClassName="form-control"  
              labelClassName="mb-2"  
              isReadOnly={true}  
              value={selectedProduct ? `₹ ${selectedProduct.sellingPrice}` : ""}  
              label="Price"  
            />  
          </div>  

          <div className="col-md-3">  
            <InputFormGroup  
              inputClassName="form-control"  
              labelClassName="mb-2"  
              isReadOnly={true}  
              value={selectedProduct ? `₹ ${(selectedProduct.sellingPrice * quantity).toFixed(2)}` : ""}  
              label="Total Price"  
            />  
          </div>  
          </div>

          <div className="col-12">  
            <button type="submit" className="btn btn-success btn-block">  
              Submit  
            </button>  
          </div>  
        </div>  
      </form>  
    </div>  
  );  
};  

export default ProductSell;  