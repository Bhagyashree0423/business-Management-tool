import React, { Component } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import PageHeader from "../../components/PageHeader";
import { getDatabase, ref, get } from "firebase/database";
import "./dashboard.css";
import emp from "./emp.png";
import cat from "./category.png";
import sells from "./sells.png";
import box from "./box.png"

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

class DashboardPage extends Component {
  state = {
    lowStockItems: [],
    loading: true,
    error: null,
    totalCategories: 0, // State for total categories
    _todaysProfit: 0, // State for today's profit
    totalEmployees: 0, // State for total employees
    totalProducts: 0, // New state for total products
    recentSoldProducts: [] ,// New state for recently sold products
    weeklySalesData: [], // New state for weekly sales data
    todaysSalesCount: 0, // Add this line
    salesByCategory: [], // New state for sales by category
    todaysTotalSales: 0, // New state for today's total sales

  };

  barData = () => ({
    labels: ["Day 7", "Day 6", "Day 5", "Day 4", "Day 3", "Day 2", "Today"],
    datasets: [
      {
        label: "Sales in Last 7 Days",
        data: this.state.weeklySalesData, // Use the last 7 days sales data from state
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
    ],
  });

  barOptions = {
    scales: {
      x: { title: { display: true, text: "Pages" } },
      y: { title: { display: true, text: "Sales(₹)" } },
    },
  };
  
    

  componentDidMount() {
    this.fetchLowStockItems();
    this.startLowStockAlertTimer(); // Start the timer for sending SMS alerts
    this.fetchTotalCategories(); // Fetch total categories when the component mounts
    this.fetchTodaysProfit();
    this.fetchTotalEmployees(); // Fetch total employees
    this.fetchTotalProducts(); // Fetch total products when the component mounts    
    this.fetchRecentlySoldProducts(); // Fetch recently sold products when the component mounts
    this.fetchLast7DaysSalesData  ();
    this.fetchTodaysSalesCount(); // Add this line
    this.fetchSalesByCategory(); // Fetch sales by category
    this.fetchTodaysTotalSales(); // Fetch today's total sales
  }


fetchTodaysTotalSales = async () => {
    try {
        const db = getDatabase();
        const salesRef = ref(db, "sales"); // Path to sales

        const snapshot = await get(salesRef);
        if (snapshot.exists()) {
            const sales = snapshot.val();
            const todayDate = new Date().toISOString().split("T")[0];

            let totalSales = 0;

            // Loop through sales to calculate today's total sales
            Object.values(sales).forEach(sale => {
                const saleDate = new Date(sale.date).toISOString().split("T")[0];
                if (saleDate === todayDate) {
                    totalSales += sale.amount || 0; // Assuming each sale has an amount
                }
            });

            this.setState({
                todaysTotalSales: totalSales, // Update state with today's total sales
                loading: false,
                error: null,
            });
        } else {
            this.setState({
                todaysTotalSales: 0, // Set total sales to 0 if no sales found
                loading: false,
                error: null,
            });
        }
    } catch (error) {
        console.error("Error fetching today's total sales:", error);
        this.setState({
            loading: false,
            error: "Failed to load today's total sales. Please try again later.",
        });
    }
};


fetchSalesByCategory = async () => {
    try {
        const db = getDatabase();
        const dbRef = ref(db, "sales");
        const snapshot = await get(dbRef);

        if (snapshot.exists()) {
            const sales = snapshot.val();
            const today = new Date();
            const last7DaysSales = {};
            let totalProductsSold = 0; // Initialize total products sold

            // Loop through sales and categorize them
            Object.values(sales).forEach(sale => {
                const saleDate = new Date(sale.date);
                const dayDifference = Math.floor((today - saleDate) / (1000 * 60 * 60 * 24));

                if (dayDifference >= 0 && dayDifference < 7) {
                    const category = sale.category; // Assuming each sale has a category
                    const quantity = sale.quantity || 0; // Assuming each sale has a quantity

                    // Aggregate sales by category
                    if (!last7DaysSales[category]) {
                        last7DaysSales[category] = 0;
                    }
                    last7DaysSales[category] += quantity; // Count the number of products sold
                    totalProductsSold += quantity; // Add to total products sold
                }
            });

            // Prepare data for pie chart with percentages
            const salesByCategory = Object.entries(last7DaysSales).map(([category, count]) => ({
                category,
                count,
                percentage: totalProductsSold > 0 ? ((count / totalProductsSold) * 100).toFixed(2) : 0, // Calculate percentage
            }));

            this.setState({
                salesByCategory,
                loading: false,
                error: null,
            });
        } else {
            this.setState({
                salesByCategory: [],
                loading: false,
                error: null,
            });
        }
    } catch (error) {
        console.error("Error fetching sales by category:", error);
        this.setState({
            loading: false,
            error: "Failed to load sales by category. Please try again later.",
        });
    }
};

  startLowStockAlertTimer = () => {
    // Check if an SMS has been sent in the last hour
    const lastSentTime = localStorage.getItem('lastSentTime');
    const now = Date.now();
    const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds

    if (!lastSentTime || (now - lastSentTime) >= oneHour) {
      this.sendLowStockAlert(this.state.lowStockItems);
      localStorage.setItem('lastSentTime', now); // Update the last sent time
    }

    // Set an interval to check every minute
    this.lowStockAlertInterval = setInterval(() => {
      const lastSentTime = localStorage.getItem('lastSentTime');
      if (lastSentTime && (now - lastSentTime) >= oneHour) {
        this.sendLowStockAlert(this.state.lowStockItems);
        localStorage.setItem('lastSentTime', Date.now()); // Update the last sent time
      }
    }, 60000); // Check every minute
  };

  fetchLowStockItems = async () => {
    try {
        const db = getDatabase(); // Use Realtime Database
        const dbRef = ref(db, "products"); // Path to products

        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            const products = snapshot.val();

            // Convert products object into an array and filter low-stock items
            const lowStockItems = Object.entries(products)
                .map(([key, data]) => {
                    const stockAlertThreshold = data.stockAlertThreshold || 15; // Fetch threshold for each product
                    console.log(`Product: ${data.productName}, Threshold: ${stockAlertThreshold}`);

                    return {
                        id: key,
                        productId: key, // Key is the product ID in Realtime DB
                        productName: data.productName,
                        quantity: typeof data.quantity === "string" ? parseInt(data.quantity, 10) : (data.quantity || 0),
                        category: data.category,
                        stockAlertThreshold, // Store threshold
                    };
                })
                .filter((item) => item.quantity <= item.stockAlertThreshold); // Filter by product-specific threshold

            this.setState({
                lowStockItems,
                loading: false,
                error: null,
            });

            // Send SMS alert if low stock items are found
             if (lowStockItems.length > 0) {
                await this.sendLowStockAlert(lowStockItems);
             }
        } else {
            this.setState({
                lowStockItems: [],
                loading: false,
                error: null,
            });
        }
    } catch (error) {
        console.error("Error fetching low stock items:", error);
        this.setState({
            loading: false,
            error: "Failed to load low stock items. Please try again later.",
        });
    }
};


  sendLowStockAlert = async (lowStockItems) => {
    const message = `Low stock alert! The following items are low in stock: ${lowStockItems.map(item => `${item.productName} (Quantity: ${item.quantity})`).join(', ')} `;
    const phoneNumber = '+918850254477'; // Replace with a dynamic phone number if needed

    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000'; // Use environment variable or default

    try {
      const response = await fetch(`${apiUrl}/send-sms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, to: phoneNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to send SMS');
      }

      console.log('SMS alert sent successfully');
    } catch (error) {
      console.error('Error sending SMS alert:', error);
    }
  };

  fetchTodaysSalesCount = async () => {
    try {
        const db = getDatabase(); // Use Realtime Database
        const dbRef = ref(db, "sales"); // Path to sales

        const snapshot = await get(dbRef); // Fetch data from the sales path
        if (snapshot.exists()) {
            const sales = snapshot.val(); // Get the sales data

            // Get today's date in YYYY-MM-DD format
            const todayDate = new Date().toISOString().split("T")[0];

            // Count total sales entries for today
            const todaysSalesCount = Object.values(sales).filter(sale => {
                const saleDate = new Date(sale.date).toISOString().split("T")[0]; // Extract the date
                return saleDate === todayDate; // Check if the sale date is today
            }).length; // Count the number of sales for today

            this.setState({
                todaysSalesCount, // Update state with today's total sales count
                loading: false,
                error: null,
            });
        } else {
            this.setState({
                todaysSalesCount: 0, // Set count to 0 if no sales found
                loading: false,
                error: null,
            });
        }
    } catch (error) {
        console.error("Error fetching today's total sales count:", error);
        this.setState({
            loading: false,
            error: "Failed to load today's total sales count. Please try again later.",
        });
    }
};


  fetchTotalCategories = async () => {
    try {
      const db = getDatabase(); // Use Realtime Database
      const dbRef = ref(db, "productcategory"); // Path to product categories

      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const categories = snapshot.val();
        const totalCategories = Object.keys(categories).length; // Count the number of categories

        this.setState({
          totalCategories, // Update state with the total categories count
          loading: false,
          error: null,
        });
      } else {
        this.setState({
          totalCategories: 0, // Set count to 0 if no categories found
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error("Error fetching total categories:", error);
      this.setState({
        loading: false,
        error: "Failed to load total categories. Please try again later.",
      });
    }
  };


  fetchTodaysProfit = async () => {
    try {
      const db = getDatabase();
      const productsRef = ref(db, "products"); // Path to products
      const salesRef = ref(db, "sales"); // Path to sales

      const [productsSnapshot, salesSnapshot] = await Promise.all([
        get(productsRef),
        get(salesRef),
      ]);

      if (productsSnapshot.exists() && salesSnapshot.exists()) {
        const products = productsSnapshot.val();
        const sales = salesSnapshot.val();
        const todayDate = new Date().toISOString().split("T")[0];

        let totalSellingPrice = 0;
        let totalBuyingPrice = 0;

        // Loop through sales to calculate today's profit
        Object.values(sales).forEach(sale => {
          const saleDate = new Date(sale.date).toISOString().split("T")[0];
          if (saleDate === todayDate) {
            const productId = sale.productId; // Assuming each sale has a productId
            const product = products[productId];

            if (product) {
              const sellingPrice = product.sellingPrice || 0; // Get selling price from product
              const buyingPrice = product.buyingPrice || 0; // Get buying price from product
              const quantity = sale.quantity || 1; // Get quantity from sale, default to 1 if not present

              totalSellingPrice += sellingPrice * quantity; // Calculate total selling price
              totalBuyingPrice += buyingPrice * quantity; // Calculate total buying price
            }
          }
        });

        const todaysProfit = totalSellingPrice - totalBuyingPrice; // Calculate profit

        this.setState({
          todaysProfit, // Update state with today's profit
          loading: false,
          error: null,
        });
      } else {
        this.setState({
          todaysProfit: 0, // Set profit to 0 if no sales found
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error("Error fetching today's profit:", error);
      this.setState({
        loading: false,
        error: "Failed to load today's profit. Please try again later.",
      });
    }
    console.log("Today's profit:", this.state.todaysProfit); // Debugging
  };


  fetchTotalEmployees = async () => {
    try {
      const db = getDatabase();
      const dbRef = ref(db, "users/employees"); // Path to employees
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const employees = snapshot.val();
        const totalEmployees = Object.keys(employees).length; // Count the number of employees

        this.setState({
          totalEmployees,
          loading: false,
          error: null,
        });
      } else {
        this.setState({
          totalEmployees: 0, // Set count to 0 if no employees found
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error("Error fetching total employees:", error);
      this.setState({
        loading: false,
        error: "Failed to load total employees. Please try again later.",
      });
    }
  };

  fetchTotalProducts = async () => {
    try {
      const db = getDatabase();
      const dbRef = ref(db, "products"); // Path to products

      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const products = snapshot.val();
        const totalProducts = Object.keys(products).length; // Count the number of products

        this.setState({
          totalProducts, // Update state with the total products count
          loading: false,
          error: null,
        });
      } else {
        this.setState({
          totalProducts: 0, // Set count to 0 if no products found
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error("Error fetching total products:", error);
      this.setState({
        loading: false,
        error: "Failed to load total products. Please try again later.",
      });
    }
  };
  fetchRecentlySoldProducts = async () => {
    try {
      const db = getDatabase(); // Use Realtime Database
      const dbRef = ref(db, "sales"); // Path to sales
  
      const snapshot = await get(dbRef);
      if (snapshot.exists()) {
        const sales = snapshot.val();
        console.log("Sales data:", sales); // Log the sales data for debugging
  
        const recentSoldProducts = Object.entries(sales)
          .map(([key, data]) => ({
            id: key,
            name: data.productName, // Assuming the sales data has productName
            category: data.category, // Assuming the sales data has category
            amount: data.amount !== undefined ? parseFloat(data.amount) : 0
          }))
          .slice(-4); // Get the last 4 sold products
  
        this.setState({
          recentSoldProducts, // Update state with recently sold products
          loading: false,
          error: null,
        });
      } else {
        this.setState({
          recentSoldProducts: [],
          loading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error("Error fetching recently sold products:", error);
      this.setState({
        loading: false,
        error: "Failed to load recently sold products. Please try again later.",
      });
    }
  };

  fetchLast7DaysSalesData = async () => {
    try {
        const db = getDatabase();
        const dbRef = ref(db, "sales");

        const snapshot = await get(dbRef);
        if (snapshot.exists()) {
            const sales = snapshot.val();
            const last7DaysSales = Array(7).fill(0);

            // Normalize today's date to remove time components
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            Object.values(sales).forEach(sale => {
                const saleDate = new Date(sale.date); 
                saleDate.setHours(0, 0, 0, 0); // Normalize the sale date too

                const dayDifference = Math.floor((today - saleDate) / (1000 * 60 * 60 * 24));

                if (dayDifference >= 0 && dayDifference < 7) {
                    last7DaysSales[6 - dayDifference] += sale.amount; // Adjust index to store correctly
                }
            });

            console.log('Last 7 Days Sales Data:', last7DaysSales); // Debugging
            this.setState({
                weeklySalesData: last7DaysSales,
                loading: false,
                error: null,
            });
        } else {
            this.setState({
                weeklySalesData: Array(7).fill(0),
                loading: false,
                error: null,
            });
        }
    } catch (error) {
        console.error("Error fetching last 7 days sales data:", error);
        this.setState({
            loading: false,
            error: "Failed to load last 7 days sales data. Please try again later.",
        });
    }
    
};

preparePieChartData = () => {
    const { salesByCategory } = this.state;
    const labels = salesByCategory.map(item => item.category);
    const data = salesByCategory.map(item => item.percentage); // Use percentage for pie chart data

    return {
        labels,
        datasets: [
            {
                data,
                backgroundColor: ["#007bff", "#28a745", "#ffc107", "#6f42c1", "#dc3545"],
            },
        ],
    };
};

  render() {
    // eslint-disable-next-line no-unused-vars
    const { lowStockItems, loading, error, todaysSalesCount, totalCategories, todaysProfit, totalEmployees , totalProducts, recentSoldProducts  } = this.state;
    // const { lowStockItems, loading, error, todaysSalesCount, totalCategories, todaysProfit, totalEmployees , totalProducts, recentSoldProducts  } = this.state;
    
    return (
      
      <div>
        <b><h1>Welcome To Dashboard</h1></b>
        <PageHeader title="Dashboard" />
        <div className="card-container">
        <div className="customer-card card-6">
    <div className="customer-info">
        <h2>₹{this.state.todaysTotalSales.toFixed(2)}</h2> {/* Display today's total sales */}
        <p>Today's Total Sales</p>
    </div>
    <div className="icon">
        <img src={sells} alt="Total Sales" />
    </div>
    </div>
          <div className="customer-card card-1">
            <div className="customer-info">
            <h2>{this.state.todaysSalesCount}</h2> {/* Display today's sales count */}             
             <p>Today's Sells</p>
            </div>
            <div className="icon">
              <img src={sells} alt="Sells" />
            </div>
          </div>
          <div className="customer-card card-2">
            <div className="customer-info">
              <h2>{totalCategories}</h2> {/* Display total categories count */}
              <p>Category</p>
            </div>
            <div className="icon">
              <img src={cat} alt="Category" />
            </div>
          </div>
          {/* <div className="customer-card card-3">
            <div className="customer-info">
            <h2>₹{this.state.todaysProfit.toFixed(2)}</h2> 
            <p>Profit</p>
            </div>
            <div className="icon">
              <img src={profit} alt="Profit" />
            </div>
          </div>  */}
          <div className="customer-card card-4">
            <div className="customer-info">
              <h2>{totalEmployees}</h2>
              <p>Employees</p>
            </div>
            <div className="icon">
              <img src={emp} alt="Employees" />
            </div>
          </div>
          <div className="customer-card card-5">
            <div className="customer-info">
              <h2>{totalProducts}</h2>
              <p>Total Product</p>
            </div>
            <div className="icon">
              <img src={box} alt="Employees" />
            </div>
          </div>
          
        </div>

        {/* Pie chart and bar chart */}
        <div className="chart-container" style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
          <div className="chart" style={{ flex: 1, padding: "1rem", background: "rgba(0,0,0,0.05)", borderRadius: "10px", boxShadow: "0 0px 3px rgba(0,0,0,1.5)" }}>
            <h3>Categories</h3>
            <Pie data={this.preparePieChartData()} />
          </div>
          <div className="chart" style={{ flex: 1, padding: "1rem", background: "rgba(0,0,0,0.05)", borderRadius: "10px", boxShadow: "0 0px 3px rgba(0,0,0,1.5)" }}>
    <h3>Sales in Last 7 Days</h3>
    <Bar height={"300px"} data={this.barData()} options={this.barOptions} />
    </div>
        </div>

        {/* Low Stock Table */}
        <div className="chart-container" style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
          <div className="" style={{ marginTop: "10px", borderRadius: "10px", boxShadow: "0 0px 3px rgba(0,0,0,1.5)" }}>
            <h3 style={{ padding: "20px" }}>Low Stocks</h3>
            <div className="container mx-auto p-4" style={{ marginRight: "10px" }}>
              {loading ? (
                <p style={{ padding: "20px" }}>Loading low stock items...</p>
              ) : error ? (
                <p className="error">{error}</p>
              ) : lowStockItems.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th className="border border-gray-300 px-4 py-2">Product Name</th>
                      <th className="border border-gray-300 px-4 py-2">Category</th>
                      <th className="border border-gray-300 px-4 py-2">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map(item => (
                      <tr key={item.id}>
                        <td className="border border-gray-300 px-4 py-2">{item.productName}</td>
                        <td className="border border-gray-300 px-4 py-2">{item.category}</td>
                        <td className="border border-gray-300 px-4 py-2">{item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No low stock items found</p>
              )}
            </div>
          </div>

          {/* Recently Sold Products */}
          <div className="" style={{ marginTop: "10px", borderRadius: "10px", boxShadow: "0 0px 3px rgba(0,0,0,1.5)" }}>
      <h3 style={{ padding: "20px" }}>Recently Sales Products</h3>
      <div className="container mx-auto p-4" style={{ marginRight: "10px" }}>
        <table className="table-auto">
          <thead>
            <tr>
              <th className="">Product Name</th>
              <th className="">Category</th>
              <th className="">Price</th>
            </tr>
          </thead>
          <tbody>
      {this.state.recentSoldProducts.map((item) => (
        <tr key={item.id} className="text-center">
          <td className="border border-gray-300 px-4 py-2">{item.name}</td>
          <td className="border border-gray-300 px-4 py-2">{item.category}</td>
          <td className="border border-gray-300 px-4 py-2">₹ {Number(item.amount).toFixed(2)}</td>
          </tr>
      ))}
    </tbody>
        </table>
      </div>
    </div>
            </div>
          </div>
        );
  }
}

export default DashboardPage;