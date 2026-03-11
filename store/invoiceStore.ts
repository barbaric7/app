import { create } from "zustand";
import { sampleInvoices } from "../assets/samples/sampleInvoices";

export type InvoiceStatus =
  | "Paid"
  | "Processing"
  | "Draft"
  | "Rejected";

export type InvoiceDirection =
  | "incoming"
  | "outgoing";

export type Invoice = {
  id: string;
  title: string;
  amount: number;
  date: string;
  status: InvoiceStatus;
  direction: InvoiceDirection;
  image?: string;
  fields: {
    label: string;
    value: string;
  }[];
};

type InvoiceStore = {
  invoices: Invoice[];

  addInvoice: (invoice: Invoice) => void;

  deleteInvoice: (id: string) => void;

  updateInvoiceField: (
    id: string,
    index: number,
    value: string
  ) => void;

  getInvoice: (id: string) => Invoice | undefined;
};

export const useInvoiceStore = create<InvoiceStore>((set, get) => ({
  invoices: sampleInvoices,

  addInvoice: (invoice) =>
    set((state) => ({
      invoices: [invoice, ...state.invoices],
    })),

  deleteInvoice: (id) =>
    set((state) => ({
      invoices: state.invoices.filter((i) => i.id !== id),
    })),

  updateInvoiceField: (id, index, value) =>
    set((state) => ({
      invoices: state.invoices.map((inv) => {
        if (inv.id !== id) return inv;

        const updatedFields = [...inv.fields];
        updatedFields[index] = {
          ...updatedFields[index],
          value,
        };

        return {
          ...inv,
          fields: updatedFields,
        };
      }),
    })),

  getInvoice: (id) => {
    return get().invoices.find((i) => i.id === id);
  },
}));