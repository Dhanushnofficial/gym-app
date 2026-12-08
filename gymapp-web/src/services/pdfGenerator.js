import { jsPDF } from "jspdf";

/**
 * Generates and downloads a branded PDF receipt for a member payment
 */
export function generatePaymentReceiptPDF(payment, user) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a5",
  });

  // Background Header styling
  doc.setFillColor(15, 23, 42); // slate 900
  doc.rect(0, 0, 148, 35, "F");

  // Accent Line
  doc.setFillColor(59, 130, 246); // blue 500
  doc.rect(0, 35, 148, 2, "F");

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("GYMPRO FITNESS CLUB", 15, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate 400
  doc.text("Official Payment & Membership Receipt", 15, 26);

  // Receipt Number & Date (Right aligned)
  doc.setFontSize(8);
  doc.text(`Receipt #: ${payment.id || "REC-" + Date.now().toString().slice(-6)}`, 133, 18, { align: "right" });
  doc.text(`Date: ${payment.paidDate || payment.dueDate || new Date().toISOString().split("T")[0]}`, 133, 24, { align: "right" });

  // Body: Member Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(15, 45, 118, 32, 3, 3, "FD");

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text("MEMBER DETAILS", 20, 52);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(user?.name || payment.userName || "Valued Member", 20, 60);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Phone: ${user?.phone || "N/A"}`, 20, 66);
  doc.text(`Membership: ${(user?.membershipType || "Standard").toUpperCase()}`, 75, 60);
  doc.text(`Status: ${(payment.status || "PAID").toUpperCase()}`, 75, 66);

  // Payment Breakdown Table
  const startY = 86;
  doc.setFillColor(241, 245, 249);
  doc.rect(15, startY, 118, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text("Description", 20, startY + 5.5);
  doc.text("Payment Mode", 75, startY + 5.5);
  doc.text("Amount (INR)", 128, startY + 5.5, { align: "right" });

  // Row 1
  doc.setFont("helvetica", "normal");
  doc.setTextColor(15, 23, 42);
  doc.text(`Gym Membership Fee (${(user?.membershipType || "Monthly").toUpperCase()})`, 20, startY + 16);
  doc.text((payment.mode || "Cash/UPI").toUpperCase(), 75, startY + 16);
  doc.setFont("helvetica", "bold");
  doc.text(`Rs. ${(payment.amount || 0).toLocaleString()}`, 128, startY + 16, { align: "right" });

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(15, startY + 22, 133, startY + 22);

  // Total Box
  doc.setFillColor(239, 246, 255); // light blue
  doc.roundedRect(70, startY + 28, 63, 14, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 138);
  doc.text("TOTAL PAID:", 75, startY + 36.5);
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text(`Rs. ${(payment.amount || 0).toLocaleString()}`, 128, startY + 37, { align: "right" });

  // Notes & Reference
  if (payment.referenceId) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Transaction Reference: ${payment.referenceId}`, 15, startY + 48);
  }

  // Footer / Terms
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text("Thank you for training with GymPro! Keep this receipt for verification.", 74, 195, { align: "center" });
  doc.text("GymPro Fitness Center - 24/7 Access • Support: support@gympro.com", 74, 200, { align: "center" });

  // Save the PDF
  doc.save(`GymPro-Receipt-${payment.id || "REC"}.pdf`);
}

/**
 * Exports data to CSV file
 */
export function exportToCSV(data, filename = "gympro-export.csv") {
  if (!data || !data.length) return;

  const headers = Object.keys(data[0]);
  const rows = data.map((obj) =>
    headers
      .map((header) => {
        const val = obj[header] === null || obj[header] === undefined ? "" : String(obj[header]);
        return `"${val.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
