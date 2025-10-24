// import React, { Component } from "react";  
// import { getDatabase, ref, get, update } from "firebase/database";  
// import {app} from "../../firebase/firebase";  
// import ProductForm from "./ProductForm"; // Assuming you want to maintain structure  
// import { withRouter } from "react-router-dom"; // HOC for router props  

// class ProductEdit extends Component {  
//   state = {  
//     productId: "",  
//     productName: "",  
//     importDate: null,  
//     buyingPrice: "",  
//     sellingPrice: "",  
//     quantity: "",  
//     category: "",  
//     stockAlertThreshold: "",  
//     categories: [],  
//     showSuccessMsg: false,  
//     showErrorMsg: false,  
//     successMessage: "",  
//     errorMessage: "",  
//   };  

//   componentDidMount() {  
//     this.fetchProductData();  
//     this.fetchCategories();  
//   }  

//   fetchCategories = async () => {  
//     const db = getDatabase(app);  
//     const dbRef = ref(db, "productcategory");  
//     try {  
//       const snapshot = await get(dbRef);  
//       // Similar as before to set categories  
//       if (snapshot.exists()) {  
//         const categories = Object.entries(snapshot.val()).map(([key, value]) => ({  
//           name: value.categoryName,  
//         }));  
//         this.setState({ categories });  
//       } else {  
//         this.setState({  
//           categories: [],  
//           errorMessage: "No categories found.",  
//           showErrorMsg: true,  
//         });  
//       }  
//     } catch (error) {  
//       this.setState({  
//         errorMessage: "Failed to fetch categories. Please try again later.",  
//         showErrorMsg: true,  
//       });  
//       console.error(error);  
//     }  
//   };  

//   fetchProductData = async () => {  
//     const productId = this.props.match.params.productId; // Get ID from URL  
//     const db = getDatabase(app);  
//     const dbRef = ref(db, `products/${productId}`);  
//     try {  
//       const snapshot = await get(dbRef);  
//       if (snapshot.exists()) {  
//         const product = snapshot.val();  
//         this.setState({  
//           productId: product.productId,  
//           productName: product.productName,  
//           importDate: new Date(product.importDate),  
//           buyingPrice: product.buyingPrice,  
//           sellingPrice: product.sellingPrice,  
//           quantity: product.quantity,  
//           category: product.category,  
//           stockAlertThreshold: product.stockAlertThreshold,  
//         });  
//       } else {  
//         this.setState({  
//           errorMessage: "Product not found.",  
//           showErrorMsg: true,  
//         });  
//       }  
//     } catch (error) {  
//       this.setState({  
//         errorMessage: "Failed to fetch product. Please try again later.",  
//         showErrorMsg: true,  
//       });  
//       console.error(error);  
//     }  
//   };  

//   handleUpdate = async (e) => {  
//     e.preventDefault();  
//     const {  
//       productId,  
//       productName,  
//       importDate,  
//       buyingPrice,  
//       sellingPrice,  
//       quantity,  
//       category,  
//       stockAlertThreshold,  
//     } = this.state;  

//     const formattedImportDate = importDate ? importDate.toISOString().split("T")[0] : null;  

//     const db = getDatabase(app);  
//     const dbRef = ref(db, `products/${productId}`);  

//     try {  
//       await update(dbRef, {  
//         productName,  
//         importDate: formattedImportDate,  
//         buyingPrice: parseFloat(buyingPrice),  
//         sellingPrice: parseFloat(sellingPrice),  
//         quantity: parseInt(quantity, 10),  
//         category,  
//         stockAlertThreshold,  
//       });  

//       this.setState({  
//         showSuccessMsg: true,  
//         successMessage: "Product updated successfully!",  
//         // Reset fields if needed  
//       });  
//     } catch (error) {  
//       this.setState({  
//         errorMessage: "Failed to update product. Please try again later.",  
//         showErrorMsg: true,  
//       });  
//       console.error("Error updating product:", error);  
//     }  
//   };  

//   render() {  
//     return (  
//       <ProductForm  
//         onSubmit={this.handleUpdate}  
//         formData={this.state} // Pass form data for pre-filling  
//       />  
//     );  
//   }  
// }  

// export default withRouter(ProductEdit);