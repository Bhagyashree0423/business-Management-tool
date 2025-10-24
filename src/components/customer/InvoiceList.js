import React, { useEffect, useState } from "react";
import { getDatabase, ref, get } from "firebase/database";
import { app } from "../../firebase/firebase";
import { generateDailyInvoicePDF } from "../customer/generateInvoicePDF";
import Banner from "../../common/banner/banner";

const InvoiceList = () => {
    const [invoices, setInvoices] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [showErrorMsg, setShowErrorMsg] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [showSuccessMsg, setShowSuccessMsg] = useState(false);
    const [infoMessage, setInfoMessage] = useState("");
    const [showInfoMsg, setShowInfoMsg] = useState(false);

    // Fetch invoices on component mount
    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        const db = getDatabase(app);
        const dbRef = ref(db, "invoices/dailyinvoices");
    
        try {
            const snapshot = await get(dbRef);
            if (snapshot.exists()) {
                console.log("Fetched Invoices Data:", snapshot.val());  // Debug log
                const invoicesData = snapshot.val();
    
                // Convert Firebase object into an array
                const invoicesArray = Object.entries(invoicesData).map(([date, data]) => ({
                    date,
                    totalAmount: data.totalAmount || 0,
                    sales: data.sales || [],
                }));
    
                setInvoices(invoicesArray);
                setShowErrorMsg(false);
            } else {
                console.warn("No invoices found in Firebase.");
                setInvoices([]);
                setErrorMessage("No invoices found.");
                setShowErrorMsg(true);
                setTimeout(() => setShowErrorMsg(false), 5000);
            }
        } catch (error) {
            console.error("Error fetching invoices:", error);
            setErrorMessage("Failed to fetch invoices. Please try again later.");
            setShowErrorMsg(true);
            setTimeout(() => setShowErrorMsg(false), 5000);
        }
    };
    

    const handleViewInvoice = (invoice) => {
        const invoiceDetails = invoice.sales.map(
            sale => `${sale.productName} - ${sale.quantity} pcs - ₹${sale.amount}`
        ).join("\n");

        // setInfoMessage(`Invoice Date: ${invoice.date}\n Total Amount: ₹${invoice.totalAmount}\n\n Sales:\n${invoiceDetails}`);
        setInfoMessage(
            <>
              <strong>Invoice Date:</strong> {invoice.date} <br />
              <strong>Total Amount:</strong> ₹{invoice.totalAmount} <br /><br />
              <strong>Sales:</strong> <br />
              {invoiceDetails.split("\n").map((item, index) => (
                <span key={index}>{item} <br /></span>
              ))}
            </>
          );
          
        setShowInfoMsg(true);
        setTimeout(() => setShowInfoMsg(false), 5000);
    };

    const handleDownloadInvoice = (invoice) => {
        generateDailyInvoicePDF(invoice.sales, invoice.date);
        setSuccessMessage(`Invoice for ${invoice.date} downloaded successfully.`);
        setShowSuccessMsg(true);
        setTimeout(() => setShowSuccessMsg(false), 5000);
    };

    return (
        <div className="container mt-4">
            <h4 className="mb-4">Invoices</h4>

            {/* Success Banner */}
            {showSuccessMsg && <Banner type="success" message={successMessage} />}
            
            {/* Info Banner */}
            {showInfoMsg && <Banner type="info" message={infoMessage} />}
            
            {/* Error Banner */}
            {showErrorMsg && <Banner type="error" message={errorMessage} />}

            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Total Amount (₹)</th>
                        <th>View</th>
                        <th>Download</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.length > 0 ? (
                        invoices.map((invoice, index) => (
                            <tr key={index}>
                                <td>{invoice.date}</td>
                                <td>₹ {invoice.totalAmount.toFixed(2)}</td>
                                <td>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleViewInvoice(invoice)}
                                    >
                                        <i className="bi bi-eye"></i> View
                                    </button>
                                </td>
                                <td>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleDownloadInvoice(invoice)}
                                    >
                                        <i className="bi bi-download"></i> Download
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="4" className="text-center">No invoices available</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default InvoiceList;
