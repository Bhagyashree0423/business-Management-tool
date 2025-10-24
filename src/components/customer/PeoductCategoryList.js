import React, { useState, useEffect } from "react";  
import AnchorTag from "../../components/Anchortag";  
import Table from "../../components/table/Table";  
import Banner from "../../common/banner/banner";  
import { getDatabase, ref, get } from "firebase/database";  
import { app } from "../../firebase/firebase";  

const ProductCategoryList = () => {  
  const [categories, setCategories] = useState([]);  
  const [products, setProducts] = useState([]);  
  const [showErrorMsg, setShowErrorMsg] = useState(false);  
  const [errorMessage, setErrorMessage] = useState("");  

  const columnList = ["Category ID", "Name", "Total Product", "Action"]; // Removed "CID"  

  const fetchCategories = async () => {  
    const db = getDatabase(app);  
    const dbRef = ref(db, "productcategory");  
    try {  
      const snapshot = await get(dbRef);  
      if (snapshot.exists()) {  
        const categories = Object.entries(snapshot.val()).map(([key, value]) => ({  
          cid: key, // Keep cid internally for reference  
          categoryId: value.categoryId,  
          categoryName: value.categoryName,  
        }));  
        setCategories(categories);  
      } else {  
        setCategories([]);  
        setErrorMessage("No categories found.");  
        setShowErrorMsg(true);  
        setTimeout(() => {  
          setShowErrorMsg(false);  
        }, 5000);  
      }  
    } catch (error) {  
      setErrorMessage("Failed to fetch categories. Please try again later.");  
      setShowErrorMsg(true);  
      setTimeout(() => {  
        setShowErrorMsg(false);  
      }, 5000);  
      console.error(error);  
    }  
  };  

  const fetchProducts = async () => {  
    const db = getDatabase(app);  
    const dbRef = ref(db, "products");  
    try {  
      const snapshot = await get(dbRef);  
      if (snapshot.exists()) {  
        setProducts(Object.values(snapshot.val()));  
      } else {  
        setProducts([]);  
      }  
    } catch (error) {  
      setErrorMessage("Failed to fetch products. Please try again later.");  
      setShowErrorMsg(true);  
      setTimeout(() => {  
        setShowErrorMsg(false);  
      }, 5000);  
      console.error("Failed to fetch products:", error);  
    }  
  };  

  const updateCategoryCounts = () => {  
    const categoryCounts = categories.map((category) => ({  
      ...category,  
      total_products: products.filter((product) => product.category === category.categoryName).length,  
    }));  
    setCategories(categoryCounts);  
  };  

  useEffect(() => {  
    fetchCategories();  
    fetchProducts();  
  }, []);  

  useEffect(() => {  
    updateCategoryCounts();  
  }, [products,updateCategoryCounts]);  

  return (  
    <div className="admin-content mx-auto">  
      {showErrorMsg && <Banner type="error" message={errorMessage} />}  
      <div className="w-100 mb-5">  
        <AnchorTag   
          link="/app/shop/product-category/create"   
          className="btn btn-warning float-right"   
          itemValue="Create Category"   
          iconClass={"bi bi-plus-circle"}  
        />  
        <h4>Product Category List</h4>  
      </div>  
      <Table  
        className="table table-striped"  
        columnList={columnList}   
        tableData={categories.length > 0 ? categories : []}   
        isView={true}   
        isDelete={false}   
        renderActionLink={(category) => category.cid} // Continue to use cid for the action link  
        linkPrefix="/app/shop/product-category"   
        emptyMessage="No categories found"  
      />  
    </div>  
  );  
};  

export default ProductCategoryList;  