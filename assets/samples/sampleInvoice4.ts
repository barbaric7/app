import { Chapter, Field, ProductField } from "../../components/InvoiceFields";

export const providerFields: Chapter[] = [
{
title: "Provider Details",
fields: [
{ label: "Name", value: "Suyog Engineers" },
{ label: "Address", value: "B-5, General Block, Near Philips India, MIDC Bhosari" },
{ label: "City", value: "Pune" },
{ label: "State", value: "Maharashtra" },
{ label: "Country", value: "India" },
{ label: "Pincode", value: "411026" },
{ label: "Contact No.", value: "" },
{ label: "PAN No.", value: "AAUFS0563L" },
{ label: "GSTIN", value: "27AAUFS0563L1ZJ" },
{ label: "CIN No.", value: "" },
{ label: "TAN", value: "" },
{ label: "Email", value: "[suyog07_engineers@yahoo.co.in](mailto:suyog07_engineers@yahoo.co.in)" },
{ label: "Bank Name", value: "IDBI Bank" },
{ label: "Account No.", value: "0007651100001922" },
{ label: "IFSC Code", value: "IBKL0000007" },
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
{ label: "Invoice ID", value: "428" },
{ label: "Date of Invoice", value: "12/01/2026" },
{ label: "Place of Supply", value: "Maharashtra (27)" },
{ label: "Vendor Code", value: "376638" },
{ label: "Due Date", value: "" },
{ label: "Order Number", value: "9910411203" },
{ label: "Transporter", value: "" },
],
},
];

export const products: ProductField[] = [
{
itemNo: 1,
itemCode: "",
description: "Delivery Bend Motor Stool",
hsnSac: "73082019",
qty: "1",
rate: "55334.50",
totalBaseValue: "55334.50",
cgstRate: "9",
cgstValue: "4980.11",
sgstRate: "9",
sgstValue: "4980.11",
totalGst: "9960.22",
totalAmount: "65294.72",
},
];

export const totals: Field[] = [
{ label: "Overall CGST", value: "4980.11" },
{ label: "Overall SGST", value: "4980.11" },
{ label: "Overall Total Amount", value: "65294.72" },
];
