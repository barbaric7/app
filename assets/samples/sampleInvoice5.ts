import { Chapter, Field, ProductField } from "../../components/InvoiceFields";

export const providerFields: Chapter[] = [
{
title: "Provider Details",
fields: [
{ label: "Name", value: "Ghanshyam Engineering" },
{ label: "Address", value: "Gat No. 1567, Dehu-Alandi Road, Chikhali" },
{ label: "City", value: "Pune" },
{ label: "State", value: "Maharashtra" },
{ label: "Country", value: "India" },
{ label: "Pincode", value: "412114" },
{ label: "Contact No.", value: "+91 98220 44563" },
{ label: "PAN No.", value: "ABCPG1234L" },
{ label: "GSTIN", value: "27ABCPG1234L1Z5" },
{ label: "CIN No.", value: "" },
{ label: "TAN", value: "" },
{ label: "Email", value: "" },
{ label: "Bank Name", value: "State Bank of India" },
{ label: "Account No.", value: "32567891234" },
{ label: "IFSC Code", value: "SBIN0001234" },
],
},
];

export const receiverFields: Chapter[] = [
{
title: "Receiver Details",
fields: [
{ label: "Name", value: "WILO Mather and Platt Pumps Pvt. Ltd." },
{ label: "Address", value: "Mumbai-Pune Road, Chinchwad" },
{ label: "City", value: "Pune" },
{ label: "State", value: "Maharashtra" },
{ label: "Country", value: "India" },
{ label: "Pincode", value: "411019" },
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
{ label: "Invoice ID", value: "GE/2025-26/214" },
{ label: "Date of Invoice", value: "10/01/2026" },
{ label: "Place of Supply", value: "Maharashtra (27)" },
{ label: "Vendor Code", value: "" },
{ label: "Due Date", value: "" },
{ label: "Order Number", value: "9910398762" },
{ label: "Transporter", value: "" },
],
},
];

export const products: ProductField[] = [
{
itemNo: 1,
itemCode: "",
description: "Machined Pump Housing Component",
hsnSac: "84819090",
qty: "4",
rate: "8500",
totalBaseValue: "34000",
cgstRate: "9",
cgstValue: "3060",
sgstRate: "9",
sgstValue: "3060",
totalGst: "6120",
totalAmount: "40120",
},
];

export const totals: Field[] = [
{ label: "Overall CGST", value: "3060" },
{ label: "Overall SGST", value: "3060" },
{ label: "Overall Total Amount", value: "40120" },
];
