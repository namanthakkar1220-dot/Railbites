import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Import autoTable directly and use it as a standalone function passing doc!
export const generateInvoicePDF = (order: any) => {
  const doc = new jsPDF();
  
  // Create a structured Invoice Form
  const invoiceNumber = `INV-${Math.floor(Math.random() * 1000000)}`;
  const orderId = order.id || order.order_id || 'N/A';
  const dateStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  // 1. Header Section
  doc.setFontSize(22);
  doc.setTextColor(220, 38, 38); // Red color for branding
  doc.text("Train Food Delivery", 14, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Invoice Number: ${invoiceNumber}`, 14, 30);
  doc.text(`Order ID: ${orderId}`, 14, 35);
  doc.text(`Date & Time: ${dateStr}`, 14, 40);

  // Divider
  doc.setLineWidth(0.5);
  doc.setDrawColor(200);
  doc.line(14, 45, 196, 45);

  // 2. Customer & Journey Details
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.text("Customer & Journey Details", 14, 55);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Mobile Number: ${order.passenger?.phone || order.user_phone || 'N/A'}`, 14, 62);
  doc.text(`PNR Number: ${order.pnr_number || order.pnr || 'N/A'}`, 14, 68);
  doc.text(`Train Details: ${order.train_name || 'Train Express'} (${order.train_number || 'N/A'})`, 14, 74);
  
  doc.text(`Boarding Station: ${order.boarding_station || 'N/A'}`, 110, 62);
  doc.text(`Delivery Station: ${order.delivery_station || 'N/A'}`, 110, 68);
  doc.text(`Coach/Seat: ${order.passenger?.coach || 'N/A'} / ${order.passenger?.seat || 'N/A'}`, 110, 74);

  // Divider
  doc.line(14, 80, 196, 80);

  // 3. Restaurant Details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text("Restaurant Details", 14, 90);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const vendorName = order.items && order.items.length > 0 && order.items[0].restaurant ? order.items[0].restaurant : 'Train Eats Vendor';
  doc.text(`Restaurant Name: ${vendorName}`, 14, 98);
  doc.text(`Station: ${order.delivery_station || 'N/A'}`, 110, 98);

  // 4. Food Order Details Table
  const itemsToPrint = order.items?.filter((item: any) => !item._meta) || [];
  const tableData = itemsToPrint.map((item: any) => [
    item.name || 'Item',
    (item.quantity || 1).toString(),
    `Rs. ${item.price || 0}`,
    `Rs. ${(item.price || 0) * (item.quantity || 1)}`
  ]);

  autoTable(doc, {
    startY: 105,
    head: [['Item Name', 'Quantity', 'Price', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [220, 38, 38] },
    margin: { top: 10 },
  });

  // Calculate Subtotals if not directly provided
  const finalTotal = order.total || order.total_amount || 0;
  const tax = Number(order.tax) || Number(order.tax_amount) || Math.round(finalTotal * 0.05);
  const deliveryFee = order.delivery || 20; 
  const subtotal = finalTotal - tax - deliveryFee > 0 ? finalTotal - tax - deliveryFee : finalTotal;

  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 10 : 120;

  // 5. Pricing Summary
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Subtotal: Rs. ${subtotal}`, 140, finalY);
  doc.text(`GST / Taxes (5%): Rs. ${tax}`, 140, finalY + 6);
  doc.text(`Delivery Charge: Rs. ${deliveryFee}`, 140, finalY + 12);
  
  doc.setFontSize(12);
  doc.text(`Total Amount Paid: Rs. ${finalTotal}`, 140, finalY + 20);

  // 6. Passenger Details Segment
  doc.setFontSize(11);
  doc.text("Passenger Information", 14, finalY + 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const passengerName = order.passenger?.name || order.user_name || 'Primary Passenger';
  const coach = order.passenger?.coach || order.coach || 'N/A';
  const seat = order.passenger?.seat || order.seat || 'N/A';
  doc.text(`${passengerName} - Coach ${coach} - Seat ${seat}`, 14, finalY + 28);

  // 7. Footer Section
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(150);
  doc.text(`Payment Status: SUCCESS`, 14, 280);
  doc.text(`Thank you for ordering with Train Food Delivery!`, 105, 280, { align: 'center' });

  // Save the PDF
  doc.save(`Invoice_${orderId}.pdf`);
};
