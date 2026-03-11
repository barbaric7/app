import * as invoice1 from "./sampleInvoice1";
import * as invoice2 from "./sampleInvoice2";
import * as invoice3 from "./sampleInvoice3";
import * as invoice4 from "./sampleInvoice4";
import * as invoice5 from "./sampleInvoice5";

function convert(id: string, image: any, data: any) {
  const provider = data.providerFields?.[0]?.fields || [];
  const receiver = data.receiverFields?.[0]?.fields || [];
  const invoiceInfo = data.invoiceFields?.[0]?.fields || [];
  const totals = data.totals || [];
  const products = data.products || [];

  const getValue = (arr: any[], label: string) =>
    arr.find((f) => f.label === label)?.value || "";

  const amount =
    Number(totals.find((t: any) => t.label === "Overall Total Amount")?.value) || 0;

  return {
    id,
    image,

    title: getValue(provider, "Name") || "Invoice",
    amount,
    date: getValue(invoiceInfo, "Date of Invoice") || "2026-01-01",

    status: "Draft",
    direction: "incoming",

    provider: {
      name: getValue(provider, "Name"),
      address: getValue(provider, "Address"),
      city: getValue(provider, "City"),
      state: getValue(provider, "State"),
      country: getValue(provider, "Country"),
      pincode: getValue(provider, "Pincode"),
      contactNo: getValue(provider, "Contact No."),
      panNo: getValue(provider, "PAN No."),
      gstin: getValue(provider, "GSTIN"),
      cinNo: getValue(provider, "CIN No."),
      tan: getValue(provider, "TAN"),
      email: getValue(provider, "Email"),
      bankDetails: {
        bankName: getValue(provider, "Bank Name"),
        accountNo: getValue(provider, "Account No."),
        ifscCode: getValue(provider, "IFSC Code"),
      },
    },

    receiver: {
      name: getValue(receiver, "Name"),
      address: getValue(receiver, "Address"),
      city: getValue(receiver, "City"),
      state: getValue(receiver, "State"),
      country: getValue(receiver, "Country"),
      pincode: getValue(receiver, "Pincode"),
      contactNo: getValue(receiver, "Contact No."),
      panNo: getValue(receiver, "PAN No."),
      gstin: getValue(receiver, "GSTIN"),
      cinNo: getValue(receiver, "CIN No."),
      tan: getValue(receiver, "TAN"),
      email: getValue(receiver, "Email"),
    },

    invoiceInfo: {
      invoiceId: getValue(invoiceInfo, "Invoice ID"),
      invoiceDate: getValue(invoiceInfo, "Date of Invoice"),
      placeOfSupply: getValue(invoiceInfo, "Place of Supply"),
      vendorCode: getValue(invoiceInfo, "Vendor Code"),
      dueDate: getValue(invoiceInfo, "Due Date"),
      orderNumber: getValue(invoiceInfo, "Order Number"),
      transporter: getValue(invoiceInfo, "Transporter"),
    },

    products,

    totals: {
      overallCgst: Number(getValue(totals, "Overall CGST")),
      overallSgst: Number(getValue(totals, "Overall SGST")),
      overallTotalAmount: amount,
    },
  };
}

export const sampleInvoices = [
  {
    ...convert(
      "sample-1",
      require("./WhatsApp Image 2026-03-11 at 5.14.18 PM.jpeg"),
      invoice1
    ),
    status: "Paid",
    direction: "incoming",
  },

  {
    ...convert(
      "sample-2",
      require("./WhatsApp Image 2026-03-11 at 5.14.19 PM.jpeg"),
      invoice2
    ),
    status: "Processing",
    direction: "outgoing",
  },

  {
    ...convert(
      "sample-3",
      require("./WhatsApp Image 2026-03-11 at 5.14.20 PM.jpeg"),
      invoice3
    ),
    status: "Draft",
    direction: "incoming",
  },

  {
    ...convert(
      "sample-4",
      require("./WhatsApp Image 2026-03-11 at 5.14.22 PM.jpeg"),
      invoice4
    ),
    status: "Rejected",
    direction: "outgoing",
  },

  {
    ...convert(
      "sample-5",
      require("./WhatsApp Image 2026-03-11 at 5.14.50 PM.jpeg"),
      invoice5
    ),
    status: "Paid",
    direction: "incoming",
  },
];