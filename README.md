# Wilo Invoice Mobile App

Mobile application for viewing, editing, and managing invoices captured from images.  
Built with Expo, React Native, Expo Router, and Zustand.

The app allows users to browse invoices, inspect detailed invoice data extracted from documents, edit fields, and submit invoices to an external system.

---

## Features

| Feature | Description |
|-------|-------------|
| Invoice List | Displays all invoices with amount, status, and direction |
| Invoice Detail | Shows full invoice information including provider, receiver, products, and totals |
| Editable Fields | All extracted fields can be corrected before submission |
| Product Table | Multi-item invoice support with tax calculations |
| Image Viewer | Full screen zoomable invoice image |
| Image Export | Download or share invoice images |
| Filters | Filter invoices by status or direction |
| Sample Data | Local invoice samples used for development |

---

## Tech Stack

| Layer | Technology |
|------|-----------|
| Framework | React Native |
| Platform | Expo |
| Routing | Expo Router |
| State Management | Zustand |
| Image Viewer | react-native-image-zoom-viewer |
| Modals | react-native-modal |
| Media Handling | expo-media-library |
| Sharing | expo-sharing |
| Language | TypeScript |

---

## Project Structure

```

app/
index.tsx
invoices.tsx
connect.tsx
settings.tsx
invoice/
[id].tsx

assets/
images/
logos/
samples/

components/
InvoiceFields.tsx
ThemedText.tsx

hooks/
useTheme.ts

store/
invoiceStore.ts
themeStore.ts

```

---

## Invoice Data Model

| Field | Type | Description |
|------|------|-------------|
| id | string | Unique invoice ID |
| title | string | Provider name or invoice title |
| amount | number | Total invoice amount |
| date | string | Invoice date |
| status | enum | Draft, Paid, Processing, Rejected |
| direction | enum | incoming, outgoing |
| provider | object | Provider details |
| receiver | object | Receiver details |
| invoiceInfo | object | Invoice metadata |
| products | array | Line item products |
| totals | object | CGST, SGST, total amount |

---

## Invoice Sections

### Provider Details

| Field |
|------|
| Name |
| Address |
| City |
| State |
| Country |
| Pincode |
| Contact No |
| PAN |
| GSTIN |
| CIN |
| TAN |
| Email |
| Bank Name |
| Account Number |
| IFSC |

### Receiver Details

| Field |
|------|
| Name |
| Address |
| City |
| State |
| Country |
| Pincode |
| Contact No |
| PAN |
| GSTIN |
| CIN |
| TAN |
| Email |

### Invoice Details

| Field |
|------|
| Invoice ID |
| Invoice Date |
| Place of Supply |
| Vendor Code |
| Due Date |
| Order Number |
| Transporter |

### Product Fields

| Field | Description |
|------|-------------|
| itemNo | Line item number |
| itemCode | Product code |
| description | Product description |
| hsnSac | HSN/SAC tax code |
| qty | Quantity |
| rate | Unit price |
| totalBaseValue | Base value |
| cgstRate | CGST rate |
| cgstValue | CGST amount |
| sgstRate | SGST rate |
| sgstValue | SGST amount |
| totalGst | Total tax |
| totalAmount | Final line value |

---

## Setup Instructions

### Install Dependencies

```

npm install

```

### Install Expo Dependencies

```

npx expo install

```

### Run Development Server

```

npx expo start

```

### Run Android Development Build

```

npx expo run:android

```

---

## Permissions

The app requires the following permissions.

| Permission | Purpose |
|-----------|---------|
| Media Library | Save invoice images |
| File Sharing | Share invoices externally |

Configured in `app.json`.

---

## Sample Data

Invoice samples are stored in:

```

assets/samples/

```

Each sample contains:

| File | Purpose |
|-----|--------|
| sampleInvoiceX.ts | Parsed invoice data |
| invoice image | Source invoice image |

These are combined in:

```

sampleInvoices.ts

```

---

## State Management

Zustand store manages invoices.

File:

```

store/invoiceStore.ts

```

Main actions:

| Action | Purpose |
|------|--------|
| addInvoice | Add new invoice |
| deleteInvoice | Remove invoice |
| updateInvoiceField | Update field values |
| getInvoice | Fetch invoice by ID |

---

## Image Viewer

The invoice image supports:

| Feature |
|--------|
| Pinch zoom |
| Swipe to dismiss |
| Download to device |
| Share to external apps |

---

## Future Improvements

| Feature | Description |
|--------|-------------|
| OCR Integration | Automatic invoice extraction |
| Cloud Sync | Upload invoices to backend |
| Desktop Sync | Send invoices to connected PC |
| Invoice Validation | Automatic GST validation |
| Search | Invoice search by vendor or ID |
| Analytics | Spending and invoice metrics |

---

## License

Internal project for Wilo engineering workflow.