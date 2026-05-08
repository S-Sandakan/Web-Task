import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchClients } from '../../store/slices/clientsSlice';
import { fetchItems } from '../../store/slices/itemsSlice';
import {
  fetchOrderById,
  addOrder,
  editOrder,
  clearCurrentOrder,
  clearErrors,
} from '../../store/slices/salesOrdersSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorAlert from '../../components/ErrorAlert';
import { getClientById } from '../../services/api';

const TAX_RATE = 10; // GST 10%

const emptyLine = () => ({
  itemId: '',
  note: '',
  quantity: 1,
  price: 0,
  taxRate: TAX_RATE,
  exclAmount: 0,
  taxAmount: 0,
  inclAmount: 0,
});

export default function SalesOrderPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { list: clients } = useSelector((s) => s.clients);
  const { list: items } = useSelector((s) => s.items);
  const { currentOrder, loading, saving, saveError } = useSelector((s) => s.salesOrders);

  const [clientAddress, setClientAddress] = useState({
    address1: '', address2: '', address3: '',
    suburb: '', state: '', postCode: '',
  });

  const [form, setForm] = useState({
    clientId: '',
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    referenceNo: '',
    note: '',
    lines: [emptyLine()],
  });

  const [errors, setErrors] = useState({});

  // Load reference data
  useEffect(() => {
    dispatch(fetchClients());
    dispatch(fetchItems());
    if (!isNew) {
      dispatch(fetchOrderById(id));
    }
    return () => {
      dispatch(clearCurrentOrder());
      dispatch(clearErrors());
    };
  }, [dispatch, id, isNew]);

  // Populate form from existing order
  useEffect(() => {
    if (!isNew && currentOrder) {
      setForm({
        clientId: currentOrder.clientId || '',
        invoiceNo: currentOrder.invoiceNo || '',
        invoiceDate: currentOrder.invoiceDate
          ? currentOrder.invoiceDate.split('T')[0]
          : '',
        referenceNo: currentOrder.referenceNo || '',
        note: currentOrder.note || '',
        lines:
          currentOrder.lines?.length > 0
            ? currentOrder.lines.map((l) => ({
                itemId: l.itemId || '',
                note: l.note || '',
                quantity: l.quantity || 0,
                price: l.price || 0,
                taxRate: l.taxRate ?? TAX_RATE,
                exclAmount: l.exclAmount || 0,
                taxAmount: l.taxAmount || 0,
                inclAmount: l.inclAmount || 0,
              }))
            : [emptyLine()],
      });

      // Fetch client address for display
      if (currentOrder.clientId) {
        getClientById(currentOrder.clientId).then((res) => {
          const c = res.data;
          setClientAddress({
            address1: c.address1 || '', address2: c.address2 || '',
            address3: c.address3 || '', suburb: c.suburb || '',
            state: c.state || '', postCode: c.postCode || '',
          });
        }).catch(() => {});
      }
    }
  }, [isNew, currentOrder]);

  // Auto-populate client address when client changes
  const handleClientChange = useCallback(
    async (clientId) => {
      setForm((prev) => ({ ...prev, clientId }));
      if (clientId) {
        try {
          const res = await getClientById(clientId);
          const c = res.data;
          setClientAddress({
            address1: c.address1 || '', address2: c.address2 || '',
            address3: c.address3 || '', suburb: c.suburb || '',
            state: c.state || '', postCode: c.postCode || '',
          });
        } catch {
          // Ignore, address display is supplementary
        }
      } else {
        setClientAddress({
          address1: '', address2: '', address3: '',
          suburb: '', state: '', postCode: '',
        });
      }
    },
    []
  );

  // Line item helpers
  const recalcLine = (line) => {
    const qty = Number(line.quantity) || 0;
    const price = Number(line.price) || 0;
    const taxRate = Number(line.taxRate) || 0;
    const exclAmount = qty * price;
    const taxAmount = exclAmount * (taxRate / 100);
    const inclAmount = exclAmount + taxAmount;
    return { ...line, exclAmount, taxAmount, inclAmount };
  };

  const updateLine = (idx, field, value) => {
    setForm((prev) => {
      const lines = [...prev.lines];
      lines[idx] = recalcLine({ ...lines[idx], [field]: value });
      return { ...prev, lines };
    });
  };

  const handleItemSelect = (idx, itemId) => {
    const item = items.find((i) => i.itemId === Number(itemId));
    setForm((prev) => {
      const lines = [...prev.lines];
      lines[idx] = recalcLine({
        ...lines[idx],
        itemId: itemId,
        price: item?.price || 0,
      });
      return { ...prev, lines };
    });
  };

  const addLine = () => {
    setForm((prev) => ({ ...prev, lines: [...prev.lines, emptyLine()] }));
  };

  const removeLine = (idx) => {
    setForm((prev) => ({
      ...prev,
      lines: prev.lines.length > 1 ? prev.lines.filter((_, i) => i !== idx) : prev.lines,
    }));
  };

  // Totals
  const totalExcl = form.lines.reduce((sum, l) => sum + (Number(l.exclAmount) || 0), 0);
  const totalTax = form.lines.reduce((sum, l) => sum + (Number(l.taxAmount) || 0), 0);
  const totalIncl = form.lines.reduce((sum, l) => sum + (Number(l.inclAmount) || 0), 0);

  // Validation
  const validate = () => {
    const errs = {};
    if (!form.clientId) errs.clientId = 'Client is required';
    if (!form.invoiceDate) errs.invoiceDate = 'Date is required';
    if (form.lines.length === 0 || !form.lines.some((l) => l.itemId)) {
      errs.lines = 'At least one line item is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      clientId: Number(form.clientId),
      invoiceNo: form.invoiceNo || null,
      invoiceDate: form.invoiceDate || null,
      referenceNo: form.referenceNo || null,
      note: form.note || null,
      totalExcl,
      totalTax,
      totalIncl,
      lines: form.lines
        .filter((l) => l.itemId)
        .map((l) => ({
          itemId: Number(l.itemId),
          note: l.note || null,
          quantity: Number(l.quantity),
          price: Number(l.price),
          taxRate: Number(l.taxRate),
          exclAmount: Number(l.exclAmount),
          taxAmount: Number(l.taxAmount),
          inclAmount: Number(l.inclAmount),
        })),
    };

    let result;
    if (isNew) {
      result = await dispatch(addOrder(payload));
    } else {
      result = await dispatch(editOrder({ id: Number(id), orderData: payload }));
    }

    if (!result.error) {
      navigate('/');
    }
  };

  const formatCurrency = (v) =>
    new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(v || 0);

  if (!isNew && loading) return <LoadingSpinner text="Loading order..." />;

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-ghost text-sm mb-2 -ml-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Orders
            </button>
            <h2 className="text-2xl font-bold text-white">
              {isNew ? 'New Sales Order' : `Edit Order #${String(id).padStart(4, '0')}`}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {!isNew && (
              <button
                type="button"
                onClick={() => navigate(`/order/${id}/print`)}
                className="btn-secondary text-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="btn-primary text-sm"
              id="save-order"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {isNew ? 'Create Order' : 'Update Order'}
                </>
              )}
            </button>
          </div>
        </div>

        {saveError && <ErrorAlert message={saveError} />}

        {/* Client & Invoice Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Client */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-primary-600/20 flex items-center justify-center text-primary-400 text-xs">1</span>
              Client Details
            </h3>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1.5">Client *</label>
              <select
                id="client-select"
                value={form.clientId}
                onChange={(e) => handleClientChange(e.target.value)}
                className={`select-field ${errors.clientId ? 'border-red-500/60 ring-1 ring-red-500/30' : ''}`}
              >
                <option value="">Select a client...</option>
                {clients.map((c) => (
                  <option key={c.clientId} value={c.clientId}>
                    {c.clientName}
                  </option>
                ))}
              </select>
              {errors.clientId && <p className="text-red-400 text-xs mt-1">{errors.clientId}</p>}
            </div>

            {/* Client Address (read-only display) */}
            {form.clientId && (
              <div className="p-3 bg-surface-800/30 rounded-xl border border-surface-700/20 space-y-1 animate-fade-in">
                <p className="text-xs font-medium text-surface-500 uppercase tracking-wider mb-1.5">Client Address</p>
                {clientAddress.address1 && <p className="text-sm text-surface-300">{clientAddress.address1}</p>}
                {clientAddress.address2 && <p className="text-sm text-surface-300">{clientAddress.address2}</p>}
                {clientAddress.address3 && <p className="text-sm text-surface-300">{clientAddress.address3}</p>}
                {(clientAddress.suburb || clientAddress.state || clientAddress.postCode) && (
                  <p className="text-sm text-surface-300">
                    {[clientAddress.suburb, clientAddress.state, clientAddress.postCode].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right: Invoice */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-primary-600/20 flex items-center justify-center text-primary-400 text-xs">2</span>
              Invoice Details
            </h3>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1.5">Invoice Number</label>
              <input
                id="invoice-no"
                type="text"
                value={form.invoiceNo}
                onChange={(e) => setForm((p) => ({ ...p, invoiceNo: e.target.value }))}
                className="input-field"
                placeholder="e.g. INV-0001"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1.5">Invoice Date *</label>
              <input
                id="invoice-date"
                type="date"
                value={form.invoiceDate}
                onChange={(e) => setForm((p) => ({ ...p, invoiceDate: e.target.value }))}
                className={`input-field ${errors.invoiceDate ? 'border-red-500/60 ring-1 ring-red-500/30' : ''}`}
              />
              {errors.invoiceDate && <p className="text-red-400 text-xs mt-1">{errors.invoiceDate}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1.5">Reference Number</label>
              <input
                type="text"
                value={form.referenceNo}
                onChange={(e) => setForm((p) => ({ ...p, referenceNo: e.target.value }))}
                className="input-field"
                placeholder="Optional reference"
              />
            </div>

            {/* Summary Card */}
            <div className="mt-4 p-4 bg-surface-800/50 rounded-xl border border-surface-700/30 space-y-2.5">
              <h4 className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">Order Summary</h4>
              <div className="flex justify-between text-sm">
                <span className="text-surface-400">Subtotal (Excl. Tax)</span>
                <span className="font-mono text-surface-200">{formatCurrency(totalExcl)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-surface-400">Tax (GST 10%)</span>
                <span className="font-mono text-surface-200">{formatCurrency(totalTax)}</span>
              </div>
              <div className="border-t border-surface-600/30 pt-2.5 flex justify-between">
                <span className="font-semibold text-white">Total (Incl. Tax)</span>
                <span className="font-mono font-bold text-lg text-accent-400">
                  {formatCurrency(totalIncl)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Note */}
        <div className="glass-card p-6 space-y-3">
          <label className="block text-xs font-medium text-surface-400">Order Note</label>
          <textarea
            value={form.note}
            onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
            className="input-field min-h-[60px] resize-y"
            placeholder="Optional note for this order..."
            rows={2}
          />
        </div>

        {/* Line Items */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-surface-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-primary-600/20 flex items-center justify-center text-primary-400 text-xs">3</span>
              Line Items
            </h3>
            <button type="button" onClick={addLine} className="btn-secondary text-sm" id="add-line">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Add Line
            </button>
          </div>

          {errors.lines && (
            <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {errors.lines}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full" id="line-items-table">
              <thead>
                <tr className="border-b border-surface-700/50">
                  <th className="table-header w-8">#</th>
                  <th className="table-header">Item</th>
                  <th className="table-header">Note</th>
                  <th className="table-header w-24 text-right">Qty</th>
                  <th className="table-header w-32 text-right">Price</th>
                  <th className="table-header w-28 text-right">Excl.</th>
                  <th className="table-header w-24 text-right">Tax</th>
                  <th className="table-header w-32 text-right">Incl.</th>
                  <th className="table-header w-12"></th>
                </tr>
              </thead>
              <tbody>
                {form.lines.map((line, idx) => (
                  <tr key={idx} className="table-row animate-fade-in">
                    <td className="table-cell text-surface-500 text-xs font-mono">{idx + 1}</td>
                    <td className="table-cell min-w-[200px]">
                      <select
                        value={line.itemId}
                        onChange={(e) => handleItemSelect(idx, e.target.value)}
                        className="select-field text-sm py-2"
                      >
                        <option value="">Select item...</option>
                        {items.map((item) => (
                          <option key={item.itemId} value={item.itemId}>
                            {item.itemCode} — {item.description}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="table-cell">
                      <input
                        type="text"
                        value={line.note}
                        onChange={(e) => updateLine(idx, 'note', e.target.value)}
                        className="input-field text-sm py-2"
                        placeholder="Note..."
                      />
                    </td>
                    <td className="table-cell">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={line.quantity}
                        onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                        className="input-field text-sm py-2 text-right font-mono"
                      />
                    </td>
                    <td className="table-cell">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={line.price}
                        onChange={(e) => updateLine(idx, 'price', e.target.value)}
                        className="input-field text-sm py-2 text-right font-mono"
                      />
                    </td>
                    <td className="table-cell text-right font-mono text-surface-300 text-sm">
                      {formatCurrency(line.exclAmount)}
                    </td>
                    <td className="table-cell text-right font-mono text-surface-400 text-sm">
                      {formatCurrency(line.taxAmount)}
                    </td>
                    <td className="table-cell text-right font-mono font-semibold text-accent-400">
                      {formatCurrency(line.inclAmount)}
                    </td>
                    <td className="table-cell">
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        className="p-1.5 rounded-lg text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Remove line"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </form>
    </div>
  );
}
