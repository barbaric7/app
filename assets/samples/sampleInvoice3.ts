import { Chapter, Field, ProductField } from "../../components/InvoiceFields";

export const providerFields: Chapter[] = [
{
title: "Provider Details",
fields: [
{ label: "Name", value: "Sachin Enterprises" },
{ label: "Address", value: "160, 2nd Floor, Sunrays Shopping Centre, Sector No. 5, Charkop, Kandivali (W)" },
{ label: "City", value: "Mumbai" },
{ label: "State", value: "Maharashtra" },
{ label: "Country", value: "India" },
{ label: "Pincode", value: "400067" },
{ label: "Contact No.", value: "+91 9920498799 / +91 9869523972" },
{ label: "PAN No.", value: "ARXPS8309N" },
{ label: "GSTIN", value: "27ARXPS8309N1ZK" },
{ label: "CIN No.", value: "" },
{ label: "TAN", value: "" },
{ label: "Email", value: "[admin@sachinshim.com](mailto:admin@sachinshim.com)" },
{ label: "Bank Name", value: "HDFC Bank Ltd" },
{ label: "Account No.", value: "05912000000447" },
{ label: "IFSC Code", value: "HDFC0000591" },
],
},
];

export const receiverFields: Chapter[] = [
{
title: "Receiver Details",
fields: [
{ label: "Name", value: "WILO Mather and Platt Pumps Pvt. Ltd." },
{ label: "Address", value: "Plot No. I-9, I-10, C-1, Ground Floor, Chordia Industrial Park, Opp. Pune-Bangalore Highway" },
{ label: "City", value: "Khandala, Satara" },
{ label: "State", value: "Maharashtra" },
{ label: "Country", value: "India" },
{ label: "Pincode", value: "412802" },
{ label: "Contact No.", value: "" },
{ label: "PAN No.", value: "AABCD3568L" },
{ label: "GSTIN", value: "27AABCD3568L1ZC" },
{ label: "CIN No.", value: "" },
{ label: "TAN", value: "" },
{ label: "Email", value: "" },
],
},
];

export const invoiceFields: Chapter[] = [
{
title: "Invoice Details",
fields: [
{ label: "Invoice ID", value: "SE1806" },
{ label: "Date of Invoice", value: "02/01/2026" },
{ label: "Place of Supply", value: "Maharashtra (27)" },
{ label: "Vendor Code", value: "" },
{ label: "Due Date", value: "" },
{ label: "Order Number", value: "80399517" },
{ label: "Transporter", value: "" },
],
},
];

export const products: ProductField[] = [
{
itemNo: 1,
itemCode: "80399517",
description: "Safety Washer M10 2MP-9/41 R1 SS304 (Make: Sachin)",
hsnSac: "72181000",
qty: "2",
rate: "7.20",
totalBaseValue: "14.40",
cgstRate: "9",
cgstValue: "1.30",
sgstRate: "9",
sgstValue: "1.30",
totalGst: "2.60",
totalAmount: "17.00",
},
];

export const totals: Field[] = [
{ label: "Overall CGST", value: "1.30" },
{ label: "Overall SGST", value: "1.30" },
{ label: "Overall Total Amount", value: "17.00" },
];
