import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import './App.css'

const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '/')

function App() {
  const invoiceRef = useRef(null)

  const [form, setForm] = useState({
    businessName: '',
    businessAddress: '',
    businessPhone: '',
    toName: '',
    toCompany: '',
    toAddress: '',
    invoiceNumber: '1',
    date: today,
    items: [{ quantity: '1', description: '', total: '' }],
    paymentName: '',
    sortCode: '',
    accountNumber: '',
  })

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const updateItem = (i, field, value) => {
    const items = [...form.items]
    items[i] = { ...items[i], [field]: value }
    setForm(f => ({ ...f, items }))
  }

  const addItem = () =>
    setForm(f => ({ ...f, items: [...f.items, { quantity: '', description: '', total: '' }] }))

  const removeItem = i => {
    if (form.items.length === 1) return
    setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }))
  }

  const totalDue = form.items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0)
  const formatAmount = n => (Number.isInteger(n) ? n.toString() : n.toFixed(2))

  const generatePDF = async () => {
    const el = invoiceRef.current
    const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`invoice-${form.invoiceNumber}.pdf`)
  }

  const emptyRows = Math.max(0, 7 - form.items.length)

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top Bar */}
      <header className="border-b border-gray-800 px-8 py-4 flex items-center justify-between sticky top-0 bg-gray-950 z-10">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-white rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-gray-950" fill="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z"/>
            </svg>
          </div>
          <span className="font-semibold tracking-tight">Invoice Generator</span>
        </div>
        <button
          onClick={generatePDF}
          className="flex items-center gap-2 bg-white text-gray-950 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 active:bg-gray-200 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 15V3m0 12-4-4m4 4 4-4M2 17l.621 2.485A2 2 0 0 0 4.561 21h14.878a2 2 0 0 0 1.94-1.515L22 17"/>
          </svg>
          Export PDF
        </button>
      </header>

      <div className="flex gap-0 max-w-screen-2xl mx-auto">
        {/* ── Form Panel ── */}
        <aside className="w-80 shrink-0 border-r border-gray-800 p-6 space-y-7 h-[calc(100vh-57px)] overflow-y-auto sticky top-14.25">

          {/* From */}
          <section className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">From</p>
            <input
              className="input"
              placeholder="Business Name"
              value={form.businessName}
              onChange={e => update('businessName', e.target.value)}
            />
            <textarea
              className="input resize-none"
              placeholder="Address (one line per row)"
              rows={3}
              value={form.businessAddress}
              onChange={e => update('businessAddress', e.target.value)}
            />
            <input
              className="input"
              placeholder="Phone"
              value={form.businessPhone}
              onChange={e => update('businessPhone', e.target.value)}
            />
          </section>

          {/* Invoice Details */}
          <section className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Invoice Details</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Invoice #</label>
                <input
                  className="input"
                  placeholder="1"
                  value={form.invoiceNumber}
                  onChange={e => update('invoiceNumber', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Date</label>
                <input
                  className="input"
                  placeholder="DD/MM/YYYY"
                  value={form.date}
                  onChange={e => update('date', e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Bill To */}
          <section className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Bill To</p>
            <input
              className="input"
              placeholder="Recipient Name"
              value={form.toName}
              onChange={e => update('toName', e.target.value)}
            />
            <input
              className="input"
              placeholder="Company Name"
              value={form.toCompany}
              onChange={e => update('toCompany', e.target.value)}
            />
            <textarea
              className="input resize-none"
              placeholder="Address (one line per row)"
              rows={3}
              value={form.toAddress}
              onChange={e => update('toAddress', e.target.value)}
            />
          </section>

          {/* Line Items */}
          <section className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Line Items</p>
            {form.items.map((item, i) => (
              <div key={i} className="p-3 bg-gray-900 rounded-lg border border-gray-800 space-y-2">
                <div className="grid grid-cols-5 gap-2">
                  <div className="col-span-2">
                    <label className="text-xs text-gray-500 mb-1 block">Qty</label>
                    <input
                      className="input text-center"
                      placeholder="1"
                      value={item.quantity}
                      onChange={e => updateItem(i, 'quantity', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="text-xs text-gray-500 mb-1 block">Total (£)</label>
                    <input
                      className="input"
                      placeholder="0.00"
                      value={item.total}
                      onChange={e => updateItem(i, 'total', e.target.value)}
                    />
                  </div>
                </div>
                <input
                  className="input"
                  placeholder="Description"
                  value={item.description}
                  onChange={e => updateItem(i, 'description', e.target.value)}
                />
                {form.items.length > 1 && (
                  <button
                    onClick={() => removeItem(i)}
                    className="text-xs text-red-500 hover:text-red-400 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addItem}
              className="w-full py-2.5 border border-dashed border-gray-700 rounded-lg text-sm text-gray-500 hover:border-gray-500 hover:text-gray-300 transition-colors"
            >
              + Add Line Item
            </button>
          </section>

          {/* Payment Details */}
          <section className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Payment Details</p>
            <input
              className="input"
              placeholder="Account Name"
              value={form.paymentName}
              onChange={e => update('paymentName', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Sort Code</label>
                <input
                  className="input"
                  placeholder="00-00-00"
                  value={form.sortCode}
                  onChange={e => update('sortCode', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Account No.</label>
                <input
                  className="input"
                  placeholder="12345678"
                  value={form.accountNumber}
                  onChange={e => update('accountNumber', e.target.value)}
                />
              </div>
            </div>
          </section>
        </aside>

        {/* ── Invoice Preview ── */}
        <main className="flex-1 p-8 overflow-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600 text-center mb-5">
            Live Preview
          </p>

          {/* A4 sheet */}
          <div
            ref={invoiceRef}
            className="bg-white mx-auto shadow-2xl"
            style={{
              width: '210mm',
              minHeight: '297mm',
              padding: '68px 76px',
              fontFamily: 'Arial, Helvetica, sans-serif',
              color: '#111',
              boxSizing: 'border-box',
            }}
          >
            {/* Header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
              <p style={{ fontWeight: 'bold', fontSize: '15pt', margin: 0 }}>
                {form.businessName || <span style={{ color: '#ccc' }}>Business Name</span>}
              </p>
              <p style={{ fontWeight: 'bold', fontSize: '20pt', color: '#9ca3af', margin: 0, letterSpacing: '2px' }}>
                INVOICE
              </p>
            </div>

            {/* Address row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '38px' }}>
              <div style={{ fontSize: '10pt', lineHeight: '1.6', color: '#374151' }}>
                {form.businessAddress
                  ? form.businessAddress.split('\n').map((line, i) => <div key={i}>{line}</div>)
                  : <span style={{ color: '#d1d5db' }}>Address</span>}
                {form.businessPhone && <div>Phone: {form.businessPhone}</div>}
              </div>
              <div style={{ fontSize: '10pt', textAlign: 'right', color: '#374151' }}>
                <div>INVOICE #{form.invoiceNumber}</div>
                <div>DATE: {form.date}</div>
              </div>
            </div>

            {/* TO */}
            <div style={{ marginBottom: '30px', fontSize: '10pt' }}>
              <p style={{ fontWeight: 'bold', margin: '0 0 10px 0' }}>TO:</p>
              <div style={{ color: '#374151', lineHeight: '1.6' }}>
                {form.toName && <div>{form.toName}</div>}
                {form.toCompany && <div>{form.toCompany}</div>}
                {form.toAddress
                  ? form.toAddress.split('\n').map((line, i) => <div key={i}>{line}</div>)
                  : !form.toName && !form.toCompany && <span style={{ color: '#d1d5db' }}>Recipient details</span>}
              </div>
            </div>

            {/* Table */}
            <div style={{ width: '100%', border: '1px solid #111', marginBottom: '30px', fontSize: '10pt', lineHeight: 1 }}>
              {/* Header */}
              <div style={{ display: 'flex', borderBottom: '1px solid #111', minHeight: '38px' }}>
                <div style={{ width: '100px', flexShrink: 0, padding: '10px 14px', fontWeight: 'bold', textAlign: 'center', borderRight: '1px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>QUANTITY</div>
                <div style={{ flex: 1, padding: '10px 14px', fontWeight: 'bold', borderRight: '1px solid #111', display: 'flex', alignItems: 'center' }}>DESCRIPTION</div>
                <div style={{ width: '90px', flexShrink: 0, padding: '10px 14px', fontWeight: 'bold', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>TOTAL</div>
              </div>
              {/* Data rows */}
              {form.items.map((item, i) => (
                <div key={i} style={{ display: 'flex', borderBottom: '1px solid #111', minHeight: '38px' }}>
                  <div style={{ width: '100px', flexShrink: 0, padding: '10px 14px', textAlign: 'center', borderRight: '1px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.quantity}</div>
                  <div style={{ flex: 1, padding: '10px 14px', borderRight: '1px solid #111', display: 'flex', alignItems: 'center' }}>{item.description}</div>
                  <div style={{ width: '90px', flexShrink: 0, padding: '10px 14px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.total ? `£${item.total}` : ''}</div>
                </div>
              ))}
              {/* Empty rows */}
              {Array.from({ length: emptyRows }).map((_, i) => (
                <div key={`e${i}`} style={{ display: 'flex', borderBottom: '1px solid #111', minHeight: '38px' }}>
                  <div style={{ width: '100px', flexShrink: 0, borderRight: '1px solid #111' }}></div>
                  <div style={{ flex: 1, borderRight: '1px solid #111' }}></div>
                  <div style={{ width: '90px', flexShrink: 0 }}></div>
                </div>
              ))}
              {/* Total row */}
              <div style={{ display: 'flex', minHeight: '38px' }}>
                <div style={{ flex: 1, padding: '10px 14px', textAlign: 'right', fontWeight: '500', borderRight: '1px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: '8pt' }}>TOTAL DUE</div>
                <div style={{ width: '90px', flexShrink: 0, padding: '10px 14px', textAlign: 'center', fontWeight: '500', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>£{formatAmount(totalDue)}</div>
              </div>
            </div>

            {/* Payment Info */}
            <div style={{ marginBottom: '60px', fontSize: '10pt', lineHeight: '1.7', color: '#374151' }}>
              <div>Please make all payments to;</div>
              {form.paymentName && <div style={{ fontWeight: 'bold', color: '#111' }}>{form.paymentName}</div>}
              {form.sortCode && (
                <div>
                  <span style={{ fontWeight: 'bold', color: '#111' }}>Sort code:</span> {form.sortCode}
                </div>
              )}
              {form.accountNumber && (
                <div>
                  <span style={{ fontWeight: 'bold', color: '#111' }}>Account number:</span> {form.accountNumber}
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: 'bold', fontSize: '10pt', letterSpacing: '0.5px', margin: 0 }}>
                THANK YOU FOR YOUR BUSINESS!
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
