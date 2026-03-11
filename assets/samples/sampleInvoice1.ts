import { Chapter, Field, ProductField } from "../../components/InvoiceFields";

export const providerFields: Chapter[] = [
  {
    title: "Provider Details",
    fields: [
      { label: "Name", value: "Intellivise Engineering Services Pvt. Ltd." },
      { label: "Address", value: "Mont Vert 2 C 13 Pashan Sus Road" },
      { label: "City", value: "Pune" },
      { label: "State", value: "Maharashtra" },
      { label: "Country", value: "India" },
      { label: "Pincode", value: "411021" },
      { label: "Contact No.", value: "+91 9923287358" },
      { label: "PAN No.", value: "AAHCI7345C" },
      { label: "GSTIN", value: "27AAHCI7345C1ZL" },
      { label: "CIN No.", value: "U71100PN2024PTC232132" },
      { label: "TAN", value: "" },
      { label: "Email", value: "info@intellivise.in" },
      { label: "Bank Name", value: "ICICI Bank" },
      { label: "Account No.", value: "238905500275" },
      { label: "IFSC Code", value: "ICIC0002389" },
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
      { label: "Invoice ID", value: "25-26/IES-0417" },
      { label: "Date of Invoice", value: "13/01/2026" },
      { label: "Place of Supply", value: "Maharashtra (27)" },
      { label: "Vendor Code", value: "540406" },
      { label: "Due Date", value: "12/02/2026" },
      { label: "Order Number", value: "9910335294" },
      { label: "Transporter", value: "" },
    ],
  },
];

export const products: ProductField[] = [
  {
    itemNo: 1870,
    itemCode: "8124030",
    description: "S.C END MILL DIA 4.00 MM",
    hsnSac: "82077010",
    qty: "10",
    rate: "1443",
    totalBaseValue: "14430",
    cgstRate: "9",
    cgstValue: "1298.7",
    sgstRate: "9",
    sgstValue: "1298.7",
    totalGst: "2597",
    totalAmount: "17027.40",
  },
  {
    itemNo: 1880,
    itemCode: "8124031",
    description: "S.C END MILL DIA 5.00 MM",
    hsnSac: "82077010",
    qty: "10",
    rate: "1716",
    totalBaseValue: "17160",
    cgstRate: "9",
    cgstValue: "1544.4",
    sgstRate: "9",
    sgstValue: "1544.4",
    totalGst: "3089",
    totalAmount: "20248.80",
  },
  {
    itemNo: 1900,
    itemCode: "8124033",
    description: "S.C END MILL DIA 8.00 MM",
    hsnSac: "82077010",
    qty: "7",
    rate: "2340",
    totalBaseValue: "16380",
    cgstRate: "9",
    cgstValue: "210.60",
    sgstRate: "9",
    sgstValue: "210.60",
    totalGst: "2948",
    totalAmount: "19328.40",
  },
];

export const totals: Field[] = [
  { label: "Overall CGST", value: "5835.9" },
  { label: "Overall SGST", value: "5835.9" },
  { label: "Overall Total Amount", value: "114509.56" },
];