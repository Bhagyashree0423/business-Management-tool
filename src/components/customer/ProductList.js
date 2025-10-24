import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Table from "../../components/table/Table";
import AnchorTag from "../../components/Anchortag";
import InputFormGroup from "../../components/input/InputFormGroup";
import SelectFormGroup from "../../components/input/SelectFormGroup";
import Banner from "../../common/banner/banner";
import { getDatabase, ref, get, remove } from "firebase/database";
import { app } from "../../firebase/firebase";
import { useLocation, useHistory } from "react-router-dom";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [searchPrice, setSearchPrice] = useState("");
  const [showSuccessMsg, setShowSuccessMsg] = useState(false);
  const [showErrorMsg, setShowErrorMsg] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const location = useLocation();
  const history = useHistory();

  const columnList = ["Product ID", "Name", "Category Name", "Import Date", "Selling Price", "In Stock", "Action"];

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const name = query.get("name") || "";
    const category = query.get("category") || "";
    const price = query.get("price") || "";

    setSearchName(name);
    setSearchCategory(category);
    setSearchPrice(price);

    handleSearch(name, category, price);
  }, [location.search]);

  const fetchProducts = async () => {
    const db = getDatabase(app);
    const dbRef = ref(db, "products");
    try {
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const products = Object.entries(snapshot.val()).map(([key, value]) => ({
          pid: String(key),  // Ensure pid is a string
          productId: value.productId,
          productName: value.productName,
          category: value.category,
          importDate: value.importDate,
          sellingPrice: value.sellingPrice,
          quantity: value.quantity
        }));
        setProducts(products);
        setFilteredProducts(products);
      } else {
        setProducts([]);
        setFilteredProducts([]);
        setErrorMessage("No products in your inventory.");
        setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
      }, 2000);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch products. Please try again later.");
      setShowErrorMsg(true);
        setTimeout(() => {
          setShowErrorMsg(false);
        }, 5000);
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    const db = getDatabase(app);
    const productRef = ref(db, `products/${id}`);

    try {
      await remove(productRef);
      setSuccessMessage("Product deleted successfully!");
      setShowSuccessMsg(true);
        setTimeout(() => {
          setShowSuccessMsg(false);
        }, 5000);
      fetchProducts();
      
    } catch (error) {
      console.error("Error deleting product:", error);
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

  const handleSearch = (name, category, price) => {
    const filteredProducts = products.filter((product) => {
      const matchesName = name ? product.productName.toLowerCase().includes(name.toLowerCase()) : true;
      const matchesCategory = category ? product.category === category : true;
      const matchesPrice = price ? parseFloat(product.buyingPrice) <= parseFloat(price) : true;
      return matchesName && matchesCategory && matchesPrice;
    });

    if (name || category || price) {
      if (filteredProducts.length === 0) {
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

    setFilteredProducts(filteredProducts);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "searchName") setSearchName(value);
    if (name === "searchCategory") setSearchCategory(value);
    if (name === "searchPrice") setSearchPrice(value);

    const query = new URLSearchParams(location.search);
    query.set("name", name === "searchName" ? value : searchName);
    query.set("category", name === "searchCategory" ? value : searchCategory);
    query.set("price", name === "searchPrice" ? value : searchPrice);
    history.push({ search: query.toString() });
  };

  return (
    <div className="admin-content mx-auto">
      {showErrorMsg && <Banner type="error" message={errorMessage} />}
      {showSuccessMsg && <Banner type="success" message={successMessage} />}
      <div className="w-100 mb-5">
        <AnchorTag link="/app/shop/product/create" className="btn btn-warning float-right" itemValue="Create Product" iconClass={"bi bi-plus-circle"} />
        <h4>Product List</h4>
      </div>
      <div className="row mb-5">
        <div className="col-12">
          <p>
            <b>Search Box</b>
          </p>
        </div>
        <div className="col-2">
          <InputFormGroup
            labelClassName="mb-2"
            label=""
            inputClassName="form-control form-control-sm"
            placeholder="Product Name"
            name="searchName"
            value={searchName}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-2">
          <SelectFormGroup
            labelClassName="mb-2"
            label=""
            selectClassName="custom-select custom-select-sm"
            name="searchCategory"
            selectData={categories}
            value={searchCategory}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-2">
          <InputFormGroup
            labelClassName="mb-2"
            inputClassName="form-control form-control-sm"
            placeholder="Max Price"
            name="searchPrice"
            value={searchPrice}
            onChange={handleInputChange}
          />
        </div>
        <div className="col-2">
          <div className="form-group">
            <button type="button" className="btn btn-sm btn-success" value="Search" onClick={() => handleSearch(searchName, searchCategory, searchPrice)}>
              <i className="bi bi-search"> </i>
              Search
            </button>
          </div>
        </div>
      </div>
      <Table
        className="table table-striped"
        columnList={columnList}
        tableData={filteredProducts} // Keep pid in objects
        isView={true}
        isDelete={true}
        handleDelete={handleDelete}
        renderActionLink={(product) => product.pid} // Ensure pid is passed
        linkPrefix="/app/shop/product"
        emptyMessage="No products in your inventory"
      />
    </div>
  );
};

export default ProductList;