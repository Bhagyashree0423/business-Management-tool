import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // ✅ Explicit import

const generateDailyInvoicePDF = (sales, date) => {
    const doc = new jsPDF();

    // ✅ Use built-in Helvetica font
    doc.setFont("helvetica");
    doc.text(`Daily Invoice - ${date}`, 14, 10);

    const tableData = sales.map((sale, index) => [
        index + 1,
        sale.productName,
        sale.quantity,
        `₹ ${sale.amount.toFixed(2)}` // ✅ Rupee symbol should work
    ]);

    // ✅ Pass `doc` explicitly to `autoTable`
    autoTable(doc, {
        head: [["Sr.no", "Product Name", "Quantity", "Amount"]],
        body: tableData,
    });

    const filename = `Daily_Invoice_${date}.pdf`;
    doc.save(filename);
};

export { generateDailyInvoicePDF };