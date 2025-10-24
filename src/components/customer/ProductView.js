import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { getDatabase, ref, get, update } from "firebase/database";
import { app } from "../../firebase/firebase";
import InputFormGroup from "../input/InputFormGroup";
import SelectFormGroup from "../input/SelectFormGroup";
import Banner from "../../common/banner/banner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import AnchorTag from "../../components/Anchortag";

const ProductView = () => {
  const { pid } = useParams(); // Get pid from URL
  console.log("✅ Received pid from URL:", pid, "Type:", typeof pid);
  const location = useLocation();
  const [product, setProduct] = useState(location.state?.product || null);
  const [categories, setCategories] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);

  const fetchProductDetails = async () => {
    const db = getDatabase(app);
    const productRef = ref(db, `products/${pid}`);

    try {
      const snapshot = await get(productRef);
      if (snapshot.exists()) {
        console.log("Product details:", snapshot.val());
        setProduct(snapshot.val());
      } else {
        setErrorMessage("Product not found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch product details.");
      setShowErrorMsg(true);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
      console.error("Error fetching product:", error);
    }
  };

  const fetchCategories = async () => {
    const db = getDatabase(app);
    const dbRef = ref(db, "productcategory");

    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const categories = Object.entries(snapshot.val()).map(([key, value]) => ({
          name: value.categoryName,
        }));
        setCategories(categories);
      } else {
        setErrorMessage("No categories found.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch categories.");
      setShowErrorMsg(true);
      console.error("Error fetching categories:", error);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setProduct((prevProduct) => {
      let newValue = value;

      // Convert numeric fields to numbers, but allow empty input
      if (["buyingPrice", "sellingPrice", "quantity"].includes(name)) {
        newValue = value === "" ? "0" : Number(value);
      }

      return { ...prevProduct, [name]: newValue };
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!pid || !product) {
      setErrorMessage("Invalid product ID or product data is missing.");
      setShowErrorMsg(true);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
    }
  
    const requiredFields = ["productName", "category", "importDate", "buyingPrice", "sellingPrice", "quantity", "stockAlertThreshold"];
    const missingFields = requiredFields.filter(field => !product[field] || product[field] === "");

    if (missingFields.length > 0) {
      setErrorMessage(`Missing fields: ${missingFields.join(", ")}`);
      setShowErrorMsg(true);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);
    }

    const db = getDatabase(app);
    const dbRef = ref(db, `products/${pid}`);

    const updatedProduct = {
      ...product,
      importDate: product.importDate ? new Date(product.importDate).toISOString().split("T")[0] : "",
      buyingPrice: parseFloat(product.buyingPrice) || 0,
      sellingPrice: parseFloat(product.sellingPrice) || 0,
      quantity: parseInt(product.quantity, 10) || 0,
      stockAlertThreshold: parseInt(product.stockAlertThreshold, 15),
    };

    try {
      console.log("🛠️ Updating Product in Firebase:", updatedProduct);
      await update(dbRef, updatedProduct);

      setSuccessMessage("Product updated successfully!");
      setShowSuccessMsg(true);
      setTimeout(() => {
        setShowSuccessMsg(false);
      }, 5000);

      fetchProductDetails();
    } catch (error) {
      setErrorMessage("Failed to update product. Please try again.");
      setShowErrorMsg(true);
      setTimeout(() => {
        setShowErrorMsg(false);
      }, 5000);

      console.error("Error updating product:", error);
    }
  };

  useEffect(() => {
      if (!pid) {
        console.error("🚨 Product ID (pid) is missing from URL");
        return;
      }
      fetchProductDetails();
      fetchCategories();
    }, [pid,fetchProductDetails]);

  if (!product) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mt-4">
      <AnchorTag link="/app/shop/product/list" className="btn btn-primary float-right" itemValue="Back to Product List" iconClass={"bi bi-arrow-left"} />
      <h4>Product Details</h4>

      {showErrorMsg && <Banner type="error" message={errorMessage} />}
      {showSuccessMsg && <Banner type="success" message={successMessage} />}

      <form onSubmit={handleUpdate}>
        <table className="table">
          <tbody>
            <tr>
              <th>Product ID</th>
              <td>{pid}</td>
            </tr>
            <tr>
              <th>Name</th>
              <td>
                <InputFormGroup
                  name="productName"
                  value={product.productName}
                  onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      productName: e.target.value === "" ? "" : (e.target.value),
                    }))
                  }
                />
              </td>
            </tr>
            <tr>
              <th>Category</th>
              <td>
                <SelectFormGroup name="category" value={product.category} selectData={categories} onChange={handleInputChange} />
              </td>
            </tr>
            <tr>
              <th>Import Date</th>
              <td>
                <DatePicker selected={new Date(product.importDate)} onChange={(date) => setProduct({ ...product, importDate: date.toISOString().split("T")[0] })} className="form-control" />
              </td>
            </tr>
            <tr>
              <th>Buying Price</th>
              <td>
                <InputFormGroup
                  name="buyingPrice"
                  value={product.buyingPrice}
                  onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      buyingPrice: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                />
              </td>
            </tr>
            <tr>
              <th>Selling Price</th>
              <td>
                <InputFormGroup
                  name="sellingPrice"
                  value={product.sellingPrice}
                  onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      sellingPrice: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                />
              </td>
            </tr>
            <tr>
              <th>Stock</th>
              <td>
                <InputFormGroup
                  name="quantity"
                  value={product.quantity}
                  onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      quantity: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                />
              </td>
            </tr>
            <tr>
              <th>Low Stock Alert</th>
              <td>
                <InputFormGroup
                  name="quantity"
                  value={product.stockAlertThreshold}
                  onChange={(e) =>
                    setProduct((prev) => ({
                      ...prev,
                      stockAlertThreshold: e.target.value === "" ? "" : Number(e.target.value),
                    }))
                  }
                />
              </td>
            </tr>
          </tbody>
        </table>
        <button type="submit" className="btn btn-success bi bi-arrow-repeat"> Update Product</button>
      </form>
    </div>
  );
};

export default ProductView;