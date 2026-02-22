export function buildInvoicePrompt(data) {
    const currencySymbols = {
        USD: '$',
        IDR: 'Rp',
        EUR: '€',
        GBP: '£',
    };
    const sym = currencySymbols[data.currency] || data.currency || '$';

    const formatAmount = (amount) => {
        if (data.currency === 'IDR') {
            return `${sym}${Math.round(amount).toLocaleString('id-ID')}`;
        }
        return `${sym}${Number(amount).toLocaleString()}`;
    };

    const itemsTable = data.items
        .map(
            (item, i) =>
                `| ${i + 1} | ${item.description} | ${item.quantity} | ${formatAmount(item.unitPrice)} | ${formatAmount(item.quantity * item.unitPrice)} |`
        )
        .join('\n');

    const subtotal = data.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
    );
    const taxAmount = subtotal * (data.taxRate / 100);
    const total = subtotal + taxAmount;

    const dueDateStr = data.dueDate || 'Upon receipt';

    return `You are a professional accountant. Generate a professional invoice document in Markdown format.

CRITICAL RULES:
- Output ONLY the invoice markdown. Do NOT include any explanation, introduction, or commentary before or after the invoice.
- Do NOT start with "Okay, here's..." or any similar preamble.
- Do NOT invent payment instructions. Only output the Bank Details provided.
- Do NOT include "Status" anywhere in the invoice.
- STRICT DUE DATE: You MUST use EXACTLY the Due Date provided in the input (${dueDateStr}). Do NOT write "Net 30" or invent any other date.
- All amounts must use the currency: ${data.currency} (symbol: ${sym})

**INPUT DATA:**
- Company: ${data.companyName}, ${data.companyAddress}, ${data.companyEmail}, ${data.companyPhone}
- Client: ${data.clientName}, ${data.clientAddress}, ${data.clientEmail}
- Invoice Number: ${data.invoiceNumber}
- Invoice Date: ${data.invoiceDate}
- Due Date: ${dueDateStr}
- Tax Rate: ${data.taxRate}%
- Currency: ${data.currency} (${sym})
${data.notes ? `- Notes: ${data.notes}` : ''}
${data.bankDetails ? `- Bank Details: ${data.bankDetails}` : ''}

**Items:**
| # | Description | Qty | Unit Price | Amount |
|---|-------------|-----|-----------|--------|
${itemsTable}

**Calculated Values:**
- Subtotal: ${formatAmount(subtotal)}
- Tax (${data.taxRate}%): ${formatAmount(taxAmount)}
- **Total: ${formatAmount(total)}**

**GENERATE THE INVOICE WITH EXACTLY THIS STRUCTURE (no other sections):**

# INVOICE

(Use a 2-column table for From and Bill To, side by side on the same row)

| From | Bill To |
|------|---------|
| **${data.companyName}** | **${data.clientName}** |
| ${data.companyAddress} | ${data.clientAddress} |
| ${data.companyEmail} | ${data.clientEmail} |
| ${data.companyPhone || ''} | |

## Invoice Details
| Invoice # | Date | Due Date |
|-----------|------|----------|
| ${data.invoiceNumber} | ${data.invoiceDate} | ${dueDateStr} |

## Items & Services
(Generate the items table with # | Description | Qty | Unit Price | Amount columns, using ${sym} for currency)

## Summary
(Subtotal, Tax, Total — use ${sym} for all amounts)
${data.bankDetails ? `\n## Bank Details\n${data.bankDetails}` : ''}
${data.notes ? `\n## Notes\n${data.notes}` : ''}

## Terms & Conditions
1. Payment is due by ${dueDateStr}.
2. Late payments may incur a fee of 1.5% per month on the outstanding balance.
3. Please include the invoice number (${data.invoiceNumber}) as reference when making payment.

Generate the complete invoice now. Remember: output ONLY the markdown, no preamble, no explanation, no "Payment Instructions", no "Status".`;
}
