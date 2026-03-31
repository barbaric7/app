from fastapi import FastAPI, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.core.credentials import AzureKeyCredential
from preprocess import preprocess_from_bytes
from supabase import create_client, Client
import os
import re
import base64
import json
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

AZURE_ENDPOINT = os.getenv("AZURE_ENDPOINT")
AZURE_KEY      = os.getenv("AZURE_KEY")

azure_client = DocumentIntelligenceClient(
    endpoint=AZURE_ENDPOINT,
    credential=AzureKeyCredential(AZURE_KEY)
)
SUPABASE_URL   = os.getenv("SUPABASE_URL")
SUPABASE_KEY   = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


RE_DATE     = re.compile(
    r'\b(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}'
    r'|\d{4}[\/\-]\d{2}[\/\-]\d{2}'
    r'|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4})\b',
    re.IGNORECASE
)
RE_GSTIN    = re.compile(r'\b(\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d][Z][A-Z\d])\b')
RE_CIN      = re.compile(r'\b([LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6})\b')
RE_IFSC     = re.compile(r'\b([A-Z]{4}0[A-Z0-9]{6})\b')
RE_PHONE    = re.compile(r'(?<!\d)(\+?91[\s\-]?)?([6-9]\d{9})(?!\d)')
RE_EMAIL    = re.compile(r'\b([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})\b')
RE_AMOUNT   = re.compile(r'(?<![A-Z%\d])(\d{1,3}(?:,\d{2,3})*(?:\.\d{1,2})?)(?!\d)')
RE_PERCENT  = re.compile(r'(\d+(?:\.\d+)?)\s*%')
RE_IRN      = re.compile(r'\b([0-9a-f]{64})\b', re.IGNORECASE)
RE_HEX_ONLY = re.compile(r'^[0-9a-fA-F]+$')
RE_ACK_NO   = re.compile(r'(?:ack(?:nowledgement)?\s*(?:no|number)?[\s:.\-]*)(\d{15})', re.IGNORECASE)
RE_EWAYNO   = re.compile(r'(?:e[\s\-]?way\s*bill\s*(?:no|number)?[\s:.\-]*)(\d{12})', re.IGNORECASE)
RE_TIME     = re.compile(r'\b(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)\b', re.IGNORECASE)


LABEL_ALIASES: dict[str, list[str]] = {
    "IRN":               ["irn", "irn no", "irn number"],
    "Ack No":            ["ack no", "ack. no", "acknowledgement no", "acknowledgement number", "ack number"],
    "Ack Date":          ["ack date", "ack. date", "acknowledgement date"],
    "Invoice No":        ["invoice no", "invoice number", "invoice #", "inv no", "inv. no",
                          "tax inv. no", "tax invoice no", "bill no", "bill number",
                          "document no", "doc no", "invoice no.", "tax inv no",
                          "serial no. of invoice", "serial no of invoice"],
    "Invoice Date":      ["invoice date", "bill date", "date of invoice", "inv date",
                          "document date", "date", "dated", "dt"],
    "Due Date":          ["due date", "payment due", "pay by", "due on"],
    "Challan No":        ["challan no", "challan number", "your challan no", "dc no",
                          "delivery challan no", "challan no.", "dc number"],
    "Challan Date":      ["challan date", "dc date"],
    "Order No":          ["order no", "order number", "order no."],
    "Order Date":        ["order date"],
    "PO Number":         ["po no", "po number", "p.o. no", "p.o. no.", "p.o. number",
                          "purchase order no", "purchase order number", "purchase order",
                          "po no.", "buyer's order no", "buyer order no"],
    "PO Date":           ["po date", "purchase order date"],
    "OC Number":         ["oc number", "oc no", "oc no."],
    "OC Date":           ["oc date"],
    "Reference No":      ["reference no", "ref no", "reference number", "ref. no",
                          "other reference", "other reference(s)", "int. ref. no", "internal ref"],
    "Vendor Name":       ["vendor name", "supplier name", "invoice from", "billed from",
                          "seller", "sold by", "company name", "manufactured by", "supplier"],
    "Vendor GSTIN":      ["vendor gstin", "supplier gstin", "our gstin", "gstin of supplier",
                          "seller gstin", "gstin", "gstin/uin", "gst st no", "gst no",
                          "gstin/unique id"],
    "Vendor PAN":        ["vendor pan", "supplier pan", "pan no", "pan number", "pan no.",
                          "pan:", "pan no:-"],
    "Vendor CIN":        ["vendor cin", "cin", "cin no", "corporate identity number", "iec no"],
    "Vendor Address":    ["vendor address", "supplier address", "from address", "seller address",
                          "registered office", "registered address", "supplying location address"],
    "Vendor Phone":      ["vendor phone", "supplier phone", "contact", "phone", "tel",
                          "mobile", "ph no", "ph. no", "phone no", "contact no",
                          "contact number", "ph.no."],
    "Vendor Email":      ["vendor email", "supplier email", "email", "e-mail", "email id", "e-mail id"],
    "Vendor Bank":       ["bank name", "banker", "bank"],
    "Vendor Account No": ["account no", "account number", "a/c no", "acc no"],
    "Vendor IFSC":       ["ifsc", "ifsc code", "rtgs/neft ifsc"],
    "Vendor State":      ["vendor state", "supplier state"],
    "Vendor State Code": ["vendor state code", "supplier state code"],
    "Vendor Code":       ["vendor code", "vendor code no", "vendor code no.", "vendor code -", "supplier code"],
    "Buyer Name":        ["bill to", "billed to", "invoice to", "buyer name",
                          "customer name", "client name", "buyer/recipient",
                          "details of receiver (billed to)", "details of receiver",
                          "buyer / recipient", "bill to party", "name"],
    "Buyer GSTIN":       ["buyer gstin", "recipient gstin", "customer gstin",
                          "gstin of buyer", "buyer's gstin", "buyer gstin/uin"],
    "Buyer PAN":         ["buyer pan", "customer pan"],
    "Buyer Address":     ["billing address", "buyer address", "bill to address", "customer address", "address"],
    "Buyer Phone":       ["buyer phone", "customer phone", "tel no", "tel no."],
    "Buyer Email":       ["buyer email", "customer email"],
    "Buyer State":       ["buyer state", "customer state", "state name", "state"],
    "Buyer State Code":  ["buyer state code", "state code", "code"],
    "Consignee Name":    ["shipped to", "ship to", "consignee", "consignee name",
                          "deliver to", "delivery to",
                          "details of consignee (shipped to)", "details of consignee",
                          "ship to party"],
    "Consignee Address": ["consignee address", "ship to address", "delivery address", "shipping address"],
    "Consignee GSTIN":   ["consignee gstin", "ship to gstin", "consignee gstin/uin"],
    "Consignee State":   ["consignee state", "ship to state"],
    "Consignee State Code": ["consignee state code", "ship to state code"],
    "Place of Supply":   ["place of supply", "pos", "state of supply"],
    "Place of Delivery": ["place of delivery", "delivery state", "destination"],
    "Mode of Transport": ["mode of transport", "transport mode", "mode of dispatch",
                          "shipped via", "dispatch mode"],
    "Transport":         ["transport", "transporter", "transporter name", "carrier"],
    "Vehicle No":        ["vehicle no", "vehicle number", "lorry no", "truck no",
                          "transport vehicle no", "vehicle no."],
    "Vehicle Type":      ["vehicle type"],
    "LR No":             ["lr no", "lr number", "lorry receipt no", "consignment no",
                          "lr no.", "lr/rr no", "lr no:"],
    "LR Date":           ["lr date"],
    "E-Way Bill No":     ["e-way bill no", "eway bill", "e-way bill number", "ewb no",
                          "e way bill no", "e-way bill no."],
    "Dispatch Doc No":   ["dispatch doc no", "despatch document no", "dispatch document no."],
    "Dispatched Through":["dispatched through", "despatch through", "dispatch through"],
    "Terms of Delivery": ["terms of delivery", "delivery terms", "inco terms", "incoterms"],
    "Payment Term":      ["payment term", "payment terms", "terms of payment",
                          "credit days", "mode/terms of payment"],
    "Date of Supply":    ["date of supply", "supply date", "date of removal",
                          "date & time of supply", "date and time of supply"],
    "Time of Supply":    ["time of supply", "supply time"],
    "Reverse Charge":    ["reverse charge", "rcm", "reverse charge applicable",
                          "whether tax is payable under reverse charge mechanism"],
    "GST Commodity":     ["name of gst commodity", "gst commodity", "commodity name",
                          "nature of goods", "commodity", "commodity -"],
    "HSN/SAC Code":      ["hsn", "sac", "hsn/sac", "hsn code", "sac code",
                          "hsn no", "hsn no.", "hsn no :-"],
    "Taxable Amount":    ["taxable amount", "taxable value", "total taxable value",
                          "total taxable amount", "assessable value", "basic amount",
                          "net value", "kst value", "total invoice value"],
    "CGST Rate":         ["cgst rate", "cgst %", "output cgst", "in: central gst",
                          "add : cgst", "cgst@", "sale cgst"],
    "CGST Amount":       ["cgst amount", "cgst amt", "c.gst", "central gst"],
    "SGST Rate":         ["sgst rate", "sgst %", "output sgst", "in: state gst",
                          "add : sgst", "sgst@", "sost/utgst"],
    "SGST Amount":       ["sgst amount", "sgst amt", "s.gst", "state gst",
                          "sgst/utgst amt", "sost/utgst value"],
    "IGST Rate":         ["igst rate", "igst %", "add : igst", "igst@"],
    "IGST Amount":       ["igst amount", "igst amt", "i.gst", "integrated gst"],
    "CESS Amount":       ["cess", "cess amount", "cess amt"],
    "TCS Amount":        ["tcs", "tcs amount", "tcs @", "tax collected at source"],
    "TDS Amount":        ["tds", "tds amount", "tax deducted at source"],
    "Discount":          ["discount", "less discount", "trade discount",
                          "cash disc", "in-bill disc", "discount @"],
    "Freight":           ["freight", "freight charges", "transportation charges",
                          "delivery charges", "packing & forwarding", "packing & ford.",
                          "insurance", "p & f"],
    "Other Charges":     ["other charges", "misc charges", "miscellaneous",
                          "additional value", "additional charges"],
    "Round Off":         ["round off", "rounding", "rounded off", "round off +/-"],
    "Total Amount":      ["total amount", "grand total", "invoice total", "net payable",
                          "amount payable", "grand total rs.", "total invoice value",
                          "total amount with tax", "net amount", "grand total amount"],
    "Amount in Words":   ["amount in words", "rupees in words", "total in words",
                          "amount (in words)", "rs. in words",
                          "total invoice amount in words", "amount chargeable (in words)",
                          "tax invoice value rs. in words"],
    "Currency":          ["currency", "currency code"],
    "Narration":         ["narration", "remarks", "remark", "note", "notes", "declaration"],
    "Terms":             ["terms", "terms & conditions", "terms and conditions"],
    "Contact Person":    ["contact person", "attn", "attention"],
    "GRN No":            ["grn no", "grn number", "grn no."],
    "Delivery No":       ["delivery no", "delivery note", "delivery note no"],
}

FIELD_ORDER = [
    "IRN", "Ack No", "Ack Date",
    "Invoice No", "Invoice Date", "Due Date",
    "Challan No", "Challan Date", "Order No", "Order Date",
    "PO Number", "PO Date", "OC Number", "OC Date", "Reference No",
    "Vendor Name", "Vendor GSTIN", "Vendor PAN", "Vendor CIN",
    "Vendor Address", "Vendor Phone", "Vendor Email",
    "Vendor Bank", "Vendor Account No", "Vendor IFSC",
    "Vendor State", "Vendor State Code", "Vendor Code",
    "Buyer Name", "Buyer GSTIN", "Buyer PAN",
    "Buyer Address", "Buyer Phone", "Buyer Email",
    "Buyer State", "Buyer State Code",
    "Consignee Name", "Consignee Address", "Consignee GSTIN",
    "Consignee State", "Consignee State Code",
    "Place of Supply", "Place of Delivery",
    "Mode of Transport", "Transport", "Vehicle No", "Vehicle Type",
    "LR No", "LR Date", "E-Way Bill No",
    "Dispatch Doc No", "Dispatched Through",
    "Terms of Delivery", "Payment Term",
    "Date of Supply", "Time of Supply",
    "Reverse Charge", "GST Commodity", "HSN/SAC Code", "Currency",
    "Taxable Amount",
    "CGST Rate", "CGST Amount",
    "SGST Rate", "SGST Amount",
    "IGST Rate", "IGST Amount",
    "CESS Amount", "TCS Amount", "TDS Amount",
    "Discount", "Freight", "Other Charges", "Round Off",
    "Total Amount", "Amount in Words",
    "Contact Person", "GRN No", "Delivery No",
    "Narration", "Terms",
]

ITEM_COL_HINTS: dict[str, list[str]] = {
    "sr_no":       ["sr", "sr.", "s.no", "serial", "#", "no."],
    "po_no":       ["po", "p.o", "purchase order", "po no"],
    "hsn_sac":     ["hsn", "sac", "hsn/sac", "hsn code"],
    "description": ["description", "desc", "particulars", "item", "goods",
                     "material description", "product", "component"],
    "item_code":   ["item code", "code", "drawing", "part no", "component code",
                     "material code", "drawing code"],
    "grade":       ["grade", "material", "specification"],
    "uom":         ["uom", "unit", "per", "u/m"],
    "qty":         ["qty", "quantity", "nos", "pcs", "inv. qty"],
    "rate":        ["rate", "unit price", "price", "rate per"],
    "amount":      ["amount", "total", "value", "net value", "amount rs.", "amount (rs.)"],
}


def get_field_value(field) -> str | None:
    if field is None:
        return None
    for attr in ("value_string", "value_date", "value_number", "value_currency", "value", "content"):
        v = getattr(field, attr, None)
        if v is None:
            continue
        if hasattr(v, "amount"):
            code = getattr(v, "currency_code", "") or ""
            return f"{v.amount} {code}".strip()
        if hasattr(v, "strftime"):
            return v.strftime("%d/%m/%Y")
        s = str(v).strip()
        if s:
            return s
    return None


def clean_amount(val: str) -> str:
    val = str(val).strip()
    val = re.sub(r'[₹$€£]', '', val)
    val = re.sub(r'\b(Rs\.?|INR|USD)\b', '', val, flags=re.IGNORECASE)
    val = re.sub(r'[^\d,.\-]', '', val).strip()
    return val


def parse_amount(val: str) -> float:
    try:
        return float(clean_amount(str(val)).replace(',', ''))
    except Exception:
        return 0.0


def normalise_date(val: str) -> str:
    val = val.strip()
    if re.match(r'^\d{2}/\d{2}/\d{4}$', val):
        return val
    m = re.match(r'^(\d{1,2})[.\-](\d{1,2})[.\-](\d{2,4})$', val)
    if m:
        y = m.group(3)
        if len(y) == 2:
            y = "20" + y
        return f"{int(m.group(1)):02d}/{int(m.group(2)):02d}/{y}"
    m = re.match(r'^(\d{4})[.\-](\d{2})[.\-](\d{2})$', val)
    if m:
        return f"{m.group(3)}/{m.group(2)}/{m.group(1)}"
    for fmt in ("%d %b %Y", "%d %B %Y", "%d-%b-%Y", "%d %b, %Y", "%d-%B-%Y", "%d/%b/%Y"):
        try:
            return datetime.strptime(val, fmt).strftime("%d/%m/%Y")
        except ValueError:
            continue
    return val


def is_noise(text: str) -> bool:
    t = text.strip()
    if not t or len(t) < 2:
        return True
    if re.match(r'^[\s:.\-,|\/\\]+$', t):
        return True
    t_l = t.lower()
    for aliases in LABEL_ALIASES.values():
        for alias in aliases:
            if t_l == alias:
                return True
    return False


class UniversalExtractor:

    def __init__(self, invoice_result, layout_result):
        self.invoice_result = invoice_result
        self.layout_result  = layout_result
        self.lines          = self._build_lines()
        self.full_text      = "\n".join(self.lines)
        self.kv_pairs       = self._build_kv_pairs()

    def _build_lines(self) -> list[str]:
        lines = []
        for page in self.layout_result.pages:
            for line in (page.lines or []):
                c = line.content.strip()
                if c:
                    lines.append(c)
        return lines

    def _build_kv_pairs(self) -> dict[str, str]:
        kv = {}
        for pair in (getattr(self.layout_result, "key_value_pairs", None) or []):
            if pair.key and pair.value:
                k = (pair.key.content or "").strip().lower()
                v = (pair.value.content or "").strip()
                if k and v and k not in kv:
                    kv[k] = v
        return kv

    def _tier1(self) -> dict[str, str]:
        out = {}
        if not self.invoice_result.documents:
            return out
        doc  = self.invoice_result.documents[0]
        flds = doc.fields or {}
        mapping = {
            "Invoice No":        ["InvoiceId"],
            "Invoice Date":      ["InvoiceDate"],
            "Due Date":          ["DueDate"],
            "PO Number":         ["PurchaseOrder"],
            "Vendor Name":       ["VendorName"],
            "Vendor GSTIN":      ["VendorTaxId"],
            "Vendor Address":    ["VendorAddress", "VendorAddressRecipient"],
            "Vendor Phone":      ["VendorPhone"],
            "Vendor Email":      ["VendorEmail"],
            "Buyer Name":        ["CustomerName", "BillingAddressRecipient"],
            "Buyer GSTIN":       ["CustomerTaxId"],
            "Buyer Address":     ["BillingAddress"],
            "Consignee Name":    ["ShippingAddressRecipient"],
            "Consignee Address": ["ShippingAddress"],
            "Total Amount":      ["InvoiceTotal", "AmountDue"],
            "Taxable Amount":    ["SubTotal"],
            "Currency":          ["CurrencyCode"],
        }
        for canon, keys in mapping.items():
            for k in keys:
                v = get_field_value(flds.get(k))
                if v:
                    out[canon] = v
                    break
        return out

    def _tier2(self) -> dict[str, str]:
        out = {}
        for canon, aliases in LABEL_ALIASES.items():
            for alias in aliases:
                v = self.kv_pairs.get(alias.lower())
                if v and not is_noise(v):
                    out[canon] = v
                    break
        return out

    def _tier3(self, existing: dict) -> dict[str, str]:
        out  = {}
        text = self.full_text

        if "IRN" not in existing:
            irn = self._extract_irn(text)
            if irn:
                out["IRN"] = irn

        if "Ack No" not in existing:
            m = RE_ACK_NO.search(text)
            if m:
                out["Ack No"] = m.group(1)
            else:
                for i, line in enumerate(self.lines):
                    if re.search(r'\back', line, re.IGNORECASE) and "irn" not in line.lower():
                        digits = re.findall(r'\b(\d{15})\b', line)
                        if digits:
                            out["Ack No"] = digits[0]
                            break
                        if i + 1 < len(self.lines):
                            digits = re.findall(r'\b(\d{15})\b', self.lines[i + 1])
                            if digits:
                                out["Ack No"] = digits[0]
                                break

        if "E-Way Bill No" not in existing:
            m = RE_EWAYNO.search(text)
            if m:
                out["E-Way Bill No"] = m.group(1)

        gstins = list(dict.fromkeys(RE_GSTIN.findall(text)))
        if gstins and "Vendor GSTIN" not in existing:
            out["Vendor GSTIN"] = gstins[0]
        if len(gstins) > 1 and "Buyer GSTIN" not in existing:
            out["Buyer GSTIN"] = gstins[1]
        if len(gstins) > 2 and "Consignee GSTIN" not in existing:
            out["Consignee GSTIN"] = gstins[2]

        if "Vendor CIN" not in existing:
            m = RE_CIN.search(text)
            if m:
                out["Vendor CIN"] = m.group(1)

        if "Vendor IFSC" not in existing:
            m = RE_IFSC.search(text)
            if m:
                out["Vendor IFSC"] = m.group(1)

        phones = list(dict.fromkeys(m.group(2) for m in RE_PHONE.finditer(text)))
        if phones and "Vendor Phone" not in existing:
            out["Vendor Phone"] = phones[0]
        if len(phones) > 1 and "Buyer Phone" not in existing:
            out["Buyer Phone"] = phones[1]

        emails = list(dict.fromkeys(RE_EMAIL.findall(text)))
        if emails and "Vendor Email" not in existing:
            out["Vendor Email"] = emails[0]
        if len(emails) > 1 and "Buyer Email" not in existing:
            out["Buyer Email"] = emails[1]

        return out

    def _extract_irn(self, text: str) -> str:
        m = RE_IRN.search(text)
        if m:
            return m.group(1).lower()
        fragments = []
        for i, line in enumerate(self.lines):
            s = line.strip().replace(' ', '').replace('-', '')
            if RE_HEX_ONLY.match(s) and 10 <= len(s) <= 64:
                fragments.append((i, s))
        for a in range(len(fragments)):
            idx_a, fa = fragments[a]
            if len(fa) == 64:
                return fa.lower()
            for b in range(a + 1, len(fragments)):
                idx_b, fb = fragments[b]
                if idx_b - idx_a > 4:
                    break
                for combo in (fa + fb, fb + fa):
                    if len(combo) == 64:
                        return combo.lower()
        for i, line in enumerate(self.lines):
            if line.strip().lower().startswith("irn"):
                hex_part = re.sub(r'[^0-9a-fA-F]', '', line)
                for j in range(i + 1, min(i + 4, len(self.lines))):
                    hex_part += re.sub(r'[^0-9a-fA-F]', '', self.lines[j])
                    if len(hex_part) >= 64:
                        return hex_part[:64].lower()
        return ""

    def _tier4(self, existing: dict) -> dict[str, str]:
        out   = {}
        lines = self.lines
        n     = len(lines)
        alias_map: dict[str, str] = {}
        for canon, aliases in LABEL_ALIASES.items():
            for alias in aliases:
                alias_map[alias.lower()] = canon
        sorted_aliases = sorted(alias_map.keys(), key=len, reverse=True)
        for i, line in enumerate(lines):
            line_l = line.strip().lower()
            for alias in sorted_aliases:
                canon = alias_map[alias]
                if canon in existing or canon in out:
                    continue
                if not line_l.startswith(alias):
                    continue
                remainder = line.strip()[len(alias):].strip()
                remainder = re.sub(r'^[\s:.\-]+', '', remainder).strip()
                remainder = re.sub(r'[\s:]+$',    '', remainder).strip()
                if remainder and not is_noise(remainder):
                    out[canon] = remainder
                    break
                for offset in (1, 2):
                    if i + offset < n:
                        nxt = re.sub(r'^[\s:.\-]+', '', lines[i + offset].strip()).strip()
                        if nxt and not is_noise(nxt):
                            out[canon] = nxt
                            break
                break
        return out

    def _tier5(self, fields: dict) -> dict:
        f = dict(fields)
        for df in ["Invoice Date", "Due Date", "Date of Supply", "Ack Date",
                   "PO Date", "Challan Date", "OC Date", "LR Date"]:
            if df in f:
                m = RE_DATE.search(f[df])
                f[df] = normalise_date(m.group(0)) if m else normalise_date(f[df])
        if "Time of Supply" in f:
            m = RE_TIME.search(f["Time of Supply"])
            if m:
                f["Time of Supply"] = m.group(1)
        for gf in ["Vendor GSTIN", "Buyer GSTIN", "Consignee GSTIN"]:
            if gf in f:
                val = f[gf].upper().replace(" ", "")
                m   = RE_GSTIN.search(val)
                f[gf] = m.group(1) if m else val
        for gstin_f, pan_f in [("Vendor GSTIN", "Vendor PAN"), ("Buyer GSTIN", "Buyer PAN")]:
            if gstin_f in f and pan_f not in f and len(f[gstin_f]) >= 12:
                f[pan_f] = f[gstin_f][2:12]
        for af in ["Taxable Amount", "CGST Amount", "SGST Amount", "IGST Amount",
                   "CESS Amount", "TCS Amount", "TDS Amount", "Discount",
                   "Freight", "Other Charges", "Round Off", "Total Amount"]:
            if af in f:
                f[af] = clean_amount(f[af])
        for rf in ["CGST Rate", "SGST Rate", "IGST Rate"]:
            if rf in f:
                m = RE_PERCENT.search(str(f[rf]))
                if m:
                    f[rf] = m.group(1) + "%"
                else:
                    num = re.sub(r'[^\d.]', '', str(f[rf]))
                    if num:
                        f[rf] = num + "%"
        total = parse_amount(f.get("Total Amount", "0"))
        for rate_f, amt_f in [("CGST Rate", "CGST Amount"),
                               ("SGST Rate", "SGST Amount"),
                               ("IGST Rate", "IGST Amount")]:
            if amt_f in f:
                v = parse_amount(f[amt_f])
                if 0 < v <= 30 and total > 1000:
                    if rate_f not in f:
                        f[rate_f] = str(v) + "%"
                    real = self._find_gst_amount(rate_f.split()[0], f.get("Taxable Amount", ""))
                    if real:
                        f[amt_f] = real
                    else:
                        f.pop(amt_f)
        if "Invoice No" in f:
            for alias in LABEL_ALIASES["Invoice No"]:
                if f["Invoice No"].lower().startswith(alias):
                    f["Invoice No"] = f["Invoice No"][len(alias):].lstrip(":. -\t").strip()
        if "Amount in Words" in f and re.match(r'^[\d,. ]+$', f["Amount in Words"].strip()):
            f.pop("Amount in Words")
        for pf in ["Vendor Phone", "Buyer Phone"]:
            if pf in f:
                m = RE_PHONE.search(f[pf])
                f[pf] = m.group(2) if m else re.sub(r'[^\d+]', '', f[pf])
        if "E-Way Bill No" in f:
            f["E-Way Bill No"] = re.sub(r'\D', '', f["E-Way Bill No"])
        if "IRN" in f:
            irn = re.sub(r'[^0-9a-fA-F]', '', f["IRN"])
            if len(irn) == 64:
                f["IRN"] = irn.lower()
            elif len(irn) > 64:
                f["IRN"] = irn[:64].lower()
            else:
                recovered = self._extract_irn(self.full_text)
                f["IRN"] = recovered if recovered else f.pop("IRN", None)
        if "Ack No" in f:
            digits = re.sub(r'\D', '', f["Ack No"])
            f["Ack No"] = digits if len(digits) == 15 else f.pop("Ack No", None)
        f = {k: v for k, v in f.items() if v and str(v).strip()}
        return f

    def _find_gst_amount(self, gst_type: str, taxable_str: str) -> str:
        taxable = parse_amount(taxable_str)
        for i, line in enumerate(self.lines):
            if gst_type.lower() in line.lower():
                for check in self.lines[i:i + 4]:
                    for a in RE_AMOUNT.findall(check):
                        v = parse_amount(a)
                        if v > 30 and (taxable == 0 or v < taxable * 0.4):
                            return a
        return ""

    def _items_from_invoice_model(self) -> list[dict]:
        items = []
        if not self.invoice_result.documents:
            return items
        flds      = self.invoice_result.documents[0].fields or {}
        inv_items = flds.get("Items")
        if not inv_items:
            return items
        for idx, item in enumerate(getattr(inv_items, "value_array", None) or [], start=1):
            f = getattr(item, "value_object", None) or {}
            def gf(*keys):
                for k in keys:
                    v = get_field_value(f.get(k))
                    if v:
                        return v
                return ""
            desc = gf("Description", "ItemDescription")
            hsn  = gf("HSN", "HSNCode")
            if not hsn:
                m = re.search(r'\b(\d{4,8})\b', desc)
                if m:
                    hsn = m.group(1)
            rate   = gf("UnitPrice", "Rate", "Price")
            amount = gf("Amount", "LineTotal", "Total")
            items.append({
                "sr_no":       str(idx),
                "po_no":       gf("PurchaseOrder", "PONumber"),
                "hsn_sac":     hsn,
                "description": desc,
                "item_code":   gf("ProductCode", "ItemCode", "DrawingCode"),
                "grade":       gf("Grade", "Material"),
                "uom":         gf("Unit", "UnitOfMeasure", "UOM"),
                "qty":         gf("Quantity", "Qty"),
                "rate":        clean_amount(rate) if rate else "",
                "amount":      clean_amount(amount) if amount else "",
            })
        return items

    def _match_col(self, header: str) -> str | None:
        h = header.lower().strip()
        for field, hints in ITEM_COL_HINTS.items():
            for hint in hints:
                if hint in h:
                    return field
        return None

    def _items_from_tables(self) -> list[dict]:
        tables = getattr(self.layout_result, "tables", None) or []
        if not tables:
            return []
        best_table, best_score = None, 0
        for table in tables:
            cells     = getattr(table, "cells", None) or []
            row_count = getattr(table, "row_count", 0)
            col_count = getattr(table, "column_count", 0)
            hdr_cells = [c for c in cells if getattr(c, "row_index", 99) == 0]
            hdr_text  = " ".join(c.content for c in hdr_cells).lower()
            score     = sum(1 for hints in ITEM_COL_HINTS.values()
                            for hint in hints if hint in hdr_text)
            score    += row_count * 0.1
            if score > best_score and row_count >= 2 and col_count >= 2:
                best_score = score
                best_table = table
        if best_table is None:
            return []
        cells     = getattr(best_table, "cells", None) or []
        row_count = getattr(best_table, "row_count",    0)
        col_count = getattr(best_table, "column_count", 0)
        grid: dict[int, dict[int, str]] = {}
        for cell in cells:
            ri = getattr(cell, "row_index",    0)
            ci = getattr(cell, "column_index", 0)
            grid.setdefault(ri, {})[ci] = (cell.content or "").strip()
        col_map: dict[int, str] = {}
        for ci in range(col_count):
            field = self._match_col(grid.get(0, {}).get(ci, ""))
            if field:
                col_map[ci] = field
        data_start = 1
        if len(col_map) < 2:
            col_map2 = {}
            for ci in range(col_count):
                field = self._match_col(grid.get(1, {}).get(ci, ""))
                if field:
                    col_map2[ci] = field
            if len(col_map2) >= len(col_map):
                col_map    = col_map2
                data_start = 2
        SKIP_KW = {"total", "grand total", "sub total", "amount in words",
                   "cgst", "sgst", "igst", "taxable", "tax amount",
                   "packing", "freight", "round off", "tcs", "tds"}
        items    = []
        item_idx = 1
        for ri in range(data_start, row_count):
            row      = grid.get(ri, {})
            row_text = " ".join(row.values()).strip()
            if not row_text:
                continue
            if any(kw in row_text.lower() for kw in SKIP_KW):
                continue
            item: dict[str, str] = {k: "" for k in ITEM_COL_HINTS}
            item["sr_no"] = str(item_idx)
            for ci, field in col_map.items():
                val = row.get(ci, "").strip()
                if val:
                    item[field] = val
            if not item["description"]:
                longest = max(row.values(), key=len, default="")
                if len(longest) > 3:
                    item["description"] = longest
            for af in ("rate", "amount"):
                if item[af]:
                    item[af] = clean_amount(item[af])
            if item["description"] or item["amount"]:
                items.append(item)
                item_idx += 1
        return items

    def extract_line_items(self) -> list[dict]:
        items = self._items_from_invoice_model()
        if not items:
            items = self._items_from_tables()
        return items

    def extract_all(self) -> list[tuple[str, str]]:
        t1     = self._tier1()
        t2     = self._tier2()
        merged = {**t2, **t1}
        t3     = self._tier3(merged)
        merged = {**t3, **merged}
        t4     = self._tier4(merged)
        merged = {**t4, **merged}
        merged = self._tier5(merged)
        seen    = set()
        ordered = []
        for field in FIELD_ORDER:
            val = merged.get(field, "")
            if val:
                ordered.append((field, val))
            seen.add(field)
        for field, val in merged.items():
            if field not in seen and val:
                ordered.append((field, val))
        return ordered


def _build_record(filename: str, uploaded_by: str, fields: dict, items: list) -> dict:
    record = {
        "filename":             filename,
        "uploaded_by":          uploaded_by,
        "uploaded_at":          datetime.utcnow().isoformat(),
        "irn":                  fields.get("IRN"),
        "ack_no":               fields.get("Ack No"),
        "ack_date":             fields.get("Ack Date"),
        "invoice_no":           fields.get("Invoice No"),
        "invoice_date":         fields.get("Invoice Date"),
        "due_date":             fields.get("Due Date"),
        "challan_no":           fields.get("Challan No"),
        "challan_date":         fields.get("Challan Date"),
        "order_no":             fields.get("Order No"),
        "order_date":           fields.get("Order Date"),
        "po_number":            fields.get("PO Number"),
        "po_date":              fields.get("PO Date"),
        "oc_number":            fields.get("OC Number"),
        "oc_date":              fields.get("OC Date"),
        "reference_no":         fields.get("Reference No"),
        "vendor_name":          fields.get("Vendor Name"),
        "vendor_gstin":         fields.get("Vendor GSTIN"),
        "vendor_pan":           fields.get("Vendor PAN"),
        "vendor_cin":           fields.get("Vendor CIN"),
        "vendor_address":       fields.get("Vendor Address"),
        "vendor_phone":         fields.get("Vendor Phone"),
        "vendor_email":         fields.get("Vendor Email"),
        "vendor_bank":          fields.get("Vendor Bank"),
        "vendor_account_no":    fields.get("Vendor Account No"),
        "vendor_ifsc":          fields.get("Vendor IFSC"),
        "vendor_state":         fields.get("Vendor State"),
        "vendor_state_code":    fields.get("Vendor State Code"),
        "vendor_code":          fields.get("Vendor Code"),
        "buyer_name":           fields.get("Buyer Name"),
        "buyer_gstin":          fields.get("Buyer GSTIN"),
        "buyer_pan":            fields.get("Buyer PAN"),
        "buyer_address":        fields.get("Buyer Address"),
        "buyer_phone":          fields.get("Buyer Phone"),
        "buyer_email":          fields.get("Buyer Email"),
        "buyer_state":          fields.get("Buyer State"),
        "buyer_state_code":     fields.get("Buyer State Code"),
        "consignee_name":       fields.get("Consignee Name"),
        "consignee_address":    fields.get("Consignee Address"),
        "consignee_gstin":      fields.get("Consignee GSTIN"),
        "consignee_state":      fields.get("Consignee State"),
        "consignee_state_code": fields.get("Consignee State Code"),
        "place_of_supply":      fields.get("Place of Supply"),
        "place_of_delivery":    fields.get("Place of Delivery"),
        "mode_of_transport":    fields.get("Mode of Transport"),
        "transport":            fields.get("Transport"),
        "vehicle_no":           fields.get("Vehicle No"),
        "vehicle_type":         fields.get("Vehicle Type"),
        "lr_no":                fields.get("LR No"),
        "lr_date":              fields.get("LR Date"),
        "eway_bill_no":         fields.get("E-Way Bill No"),
        "dispatch_doc_no":      fields.get("Dispatch Doc No"),
        "dispatched_through":   fields.get("Dispatched Through"),
        "terms_of_delivery":    fields.get("Terms of Delivery"),
        "payment_term":         fields.get("Payment Term"),
        "date_of_supply":       fields.get("Date of Supply"),
        "time_of_supply":       fields.get("Time of Supply"),
        "reverse_charge":       fields.get("Reverse Charge"),
        "gst_commodity":        fields.get("GST Commodity"),
        "hsn_sac_code":         fields.get("HSN/SAC Code"),
        "currency":             fields.get("Currency"),
        "taxable_amount":       fields.get("Taxable Amount"),
        "cgst_rate":            fields.get("CGST Rate"),
        "cgst_amount":          fields.get("CGST Amount"),
        "sgst_rate":            fields.get("SGST Rate"),
        "sgst_amount":          fields.get("SGST Amount"),
        "igst_rate":            fields.get("IGST Rate"),
        "igst_amount":          fields.get("IGST Amount"),
        "cess_amount":          fields.get("CESS Amount"),
        "tcs_amount":           fields.get("TCS Amount"),
        "tds_amount":           fields.get("TDS Amount"),
        "discount":             fields.get("Discount"),
        "freight":              fields.get("Freight"),
        "other_charges":        fields.get("Other Charges"),
        "round_off":            fields.get("Round Off"),
        "total_amount":         fields.get("Total Amount"),
        "amount_in_words":      fields.get("Amount in Words"),
        "contact_person":       fields.get("Contact Person"),
        "grn_no":               fields.get("GRN No"),
        "delivery_no":          fields.get("Delivery No"),
        "narration":            fields.get("Narration"),
        "terms":                fields.get("Terms"),
        "items":                items,
    }
    return {k: v for k, v in record.items() if v is not None}


async def _run_extraction(file_bytes: bytes, content_type: str):
    invoice_poller = azure_client.begin_analyze_document(
        model_id="prebuilt-invoice",
        body=file_bytes,
        content_type=content_type
    )
    layout_poller = azure_client.begin_analyze_document(
        model_id="prebuilt-layout",
        body=file_bytes,
        content_type=content_type
    )
    invoice_result = invoice_poller.result()
    layout_result  = layout_poller.result()
    extractor      = UniversalExtractor(invoice_result, layout_result)
    fields_ordered = extractor.extract_all()
    fields         = dict(fields_ordered)
    raw_items      = extractor.extract_line_items()
    items          = [{k: v for k, v in item.items() if v and str(v).strip()} for item in raw_items]
    return fields, items


@app.get("/")
async def root():
    return {"status": "Invoice Extractor API is running"}


@app.post("/extract")
async def extract_invoice(
    file: UploadFile = File(None),
    file_path: str = Query(default=None, description="Local file path"),
    uploaded_by: str = Query(default="anonymous", description="Name or ID of the uploader")
):
    ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".tiff", ".tif", ".webp", ".gif", ".pdf"}

    try:
        # --- Local file path first ---
        if file_path:
            if not os.path.exists(file_path):
                return {"success": False, "error": f"File not found: {file_path}"}
            ext = os.path.splitext(file_path)[1].lower()
            if ext not in ALLOWED_EXTENSIONS:
                return {"success": False, "error": f"Unsupported file type: {ext}"}
            with open(file_path, "rb") as f:
                raw_bytes = f.read()
            filename = os.path.basename(file_path)
            is_pdf = ext == ".pdf"

        # --- Uploaded file fallback ---
        elif file:
            ext = os.path.splitext(file.filename)[1].lower()
            raw_bytes = await file.read()
            filename = file.filename
            is_pdf = ext == ".pdf"

        else:
            return {"success": False, "error": "Provide either 'file_path' or uploaded file"}

        # --- Preprocess image if needed ---
        if is_pdf:
            file_bytes = raw_bytes
            content_type = "application/pdf"
        else:
            file_bytes = preprocess_from_bytes(raw_bytes)
            content_type = "image/jpeg"

        fields, items = await _run_extraction(file_bytes, content_type)
        record = _build_record(filename, uploaded_by, fields, items)
        supabase.table("invoices").insert(record).execute()

        return {"success": True, "fields": fields, "items": items}

    except Exception as e:
        import traceback
        return {"success": False, "error": str(e), "trace": traceback.format_exc()}


@app.post("/upload")
async def upload_file(
    file: UploadFile = File(None),
    file_path: str = Query(default=None),
    uploaded_by: str = Query(default="anonymous")
):
    return await extract_invoice(file=file, file_path=file_path, uploaded_by=uploaded_by)

@app.post("/extract/base64")
async def extract_invoice_base64(
    payload: dict,
    uploaded_by: str = Query(default="anonymous", description="Name or ID of the uploader")
):
    ALLOWED_TYPES = {
        "image/jpeg", "image/jpg", "image/png", "image/bmp",
        "image/tiff", "image/webp", "image/gif", "application/pdf",
    }

    try:
        image_data   = payload.get("image")
        content_type = (payload.get("content_type") or "image/jpeg").lower()
        filename     = payload.get("filename", "upload")

        if not image_data:
            return {"success": False, "error": "Missing 'image' field in request body"}

        if content_type not in ALLOWED_TYPES:
            return {
                "success": False,
                "error":   f"Unsupported content_type '{content_type}'. "
                           f"Accepted: JPG, PNG, BMP, TIFF, WEBP, GIF, PDF"
            }

        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        raw_bytes = base64.b64decode(image_data)

        is_pdf = content_type == "application/pdf"
        if is_pdf:
            file_bytes = raw_bytes
            azure_ct   = "application/pdf"
        else:
            file_bytes = preprocess_from_bytes(raw_bytes)
            azure_ct   = "image/jpeg"

        fields, items = await _run_extraction(file_bytes, azure_ct)
        record = _build_record(filename, uploaded_by, fields, items)
        supabase.table("invoices").insert(record).execute()

        return {
            "success": True,
            "fields":  fields,
            "items":   items,
        }

    except Exception as e:
        import traceback
        return {"success": False, "error": str(e), "trace": traceback.format_exc()}


@app.post("/extract/json")
async def extract_invoice_json(
    payload: dict,
    uploaded_by: str = Query(default="anonymous", description="Name or ID of the uploader")
):
    ALLOWED_TYPES = {
        "image/jpeg", "image/jpg", "image/png", "image/bmp",
        "image/tiff", "image/webp", "image/gif", "application/pdf",
    }

    try:
        url          = payload.get("url")
        image_data   = payload.get("image")
        content_type = (payload.get("content_type") or "image/jpeg").lower()
        filename     = payload.get("filename", "upload")

        if not url and not image_data:
            return {"success": False, "error": "Provide either 'url' or 'image' (base64) in the request body"}

        if content_type not in ALLOWED_TYPES:
            return {"success": False, "error": f"Unsupported content_type '{content_type}'"}

        if url:
            import httpx
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(url)
                resp.raise_for_status()
                raw_bytes    = resp.content
                content_type = resp.headers.get("content-type", content_type).split(";")[0].strip()
        else:
            if "," in image_data:
                image_data = image_data.split(",", 1)[1]
            raw_bytes = base64.b64decode(image_data)

        is_pdf = content_type == "application/pdf"
        if is_pdf:
            file_bytes = raw_bytes
            azure_ct   = "application/pdf"
        else:
            file_bytes = preprocess_from_bytes(raw_bytes)
            azure_ct   = "image/jpeg"

        fields, items = await _run_extraction(file_bytes, azure_ct)
        record = _build_record(filename, uploaded_by, fields, items)
        supabase.table("invoices").insert(record).execute()

        return {
            "success": True,
            "fields":  fields,
            "items":   items,
        }

    except Exception as e:
        import traceback
        return {"success": False, "error": str(e), "trace": traceback.format_exc()}


@app.get("/invoices")
async def get_invoices(
    invoice_no:  str | None = Query(default=None, description="Filter by invoice number"),
    vendor_name: str | None = Query(default=None, description="Filter by vendor name (partial match)"),
    date_from:   str | None = Query(default=None, description="Filter from date DD/MM/YYYY"),
    date_to:     str | None = Query(default=None, description="Filter to date DD/MM/YYYY"),
    uploaded_by: str | None = Query(default=None, description="Filter by uploader"),
    limit:       int        = Query(default=50,   description="Max records to return"),
    offset:      int        = Query(default=0,    description="Pagination offset"),
):
    try:
        query = supabase.table("invoices").select("*")

        if invoice_no:
            query = query.ilike("invoice_no", f"%{invoice_no}%")
        if vendor_name:
            query = query.ilike("vendor_name", f"%{vendor_name}%")
        if uploaded_by:
            query = query.ilike("uploaded_by", f"%{uploaded_by}%")

        if date_from:
            try:
                dt_from = datetime.strptime(date_from, "%d/%m/%Y").isoformat()
                query   = query.gte("uploaded_at", dt_from)
            except ValueError:
                pass
        if date_to:
            try:
                dt_to = datetime.strptime(date_to, "%d/%m/%Y").isoformat()
                query  = query.lte("uploaded_at", dt_to)
            except ValueError:
                pass

        query    = query.order("uploaded_at", desc=True).range(offset, offset + limit - 1)
        response = query.execute()

        return {
            "success": True,
            "count":   len(response.data),
            "data":    response.data,
        }

    except Exception as e:
        import traceback
        return {"success": False, "error": str(e), "trace": traceback.format_exc()}


@app.get("/invoices/{invoice_id}")
async def get_invoice_by_id(invoice_id: int):
    try:
        response = supabase.table("invoices").select("*").eq("id", invoice_id).execute()
        if not response.data:
            return {"success": False, "error": "Invoice not found"}
        return {"success": True, "data": response.data[0]}
    except Exception as e:
        import traceback
        return {"success": False, "error": str(e), "trace": traceback.format_exc()}