import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchOrderById, clearCurrentOrder } from '../../store/slices/salesOrdersSlice';
import { getClientById } from '../../services/api';
import { useState } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorAlert from '../../components/ErrorAlert';

export default function PrintPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentOrder, loading, error } = useSelector((s) => s.salesOrders);
  const [clientAddress, setClientAddress] = useState(null);

  useEffect(() => {
    dispatch(fetchOrderById(id));
    return () => dispatch(clearCurrentOrder());
  }, [dispatch, id]);

  // Fetch client address for print display
  useEffect(() => {
    if (currentOrder?.clientId) {
      getClientById(currentOrder.clientId).then((res) => {
        setClientAddress(res.data);
      }).catch(() => {});
    }
  }, [currentOrder?.clientId]);

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-AU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (v) =>
    new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(v || 0);

  if (loading) return <LoadingSpinner text="Loading order..." />;
  if (error) return <ErrorAlert message={error} />;
  if (!currentOrder) return <LoadingSpinner text="Loading..." />;

  const order = currentOrder;

  return (
    <div className="animate-fade-in">
      {/* Action bar (hidden in print) */}
      <div className="no-print flex items-center gap-3 mb-6">
        <button onClick={() => navigate(`/order/${id}`)} className="btn-ghost text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Order
        </button>
        <button onClick={() => window.print()} className="btn-primary text-sm" id="print-button">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Print Invoice
        </button>
      </div>

      {/* Print Content */}
      <div className="glass-card p-8 print:bg-white print:shadow-none print:border-gray-200 max-w-4xl mx-auto" id="print-content">
        {/* Header */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b border-surface-700/50 print:border-gray-300">
          <div>
            <h1 className="text-3xl font-bold text-white print:text-black tracking-tight">
              INVOICE
            </h1>
            <p className="text-surface-400 print:text-gray-500 mt-1 text-sm">
              SalesFlow Order Management
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-surface-400 print:text-gray-500">Invoice Number</p>
            <p className="text-xl font-bold font-mono text-primary-400 print:text-indigo-600">
              {order.invoiceNo || '—'}
            </p>
            <p className="text-sm text-surface-400 print:text-gray-500 mt-2">Date</p>
            <p className="text-sm font-medium text-surface-200 print:text-black">
              {formatDate(order.invoiceDate)}
            </p>
          </div>
        </div>

        {/* Client Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <p className="text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider mb-2">
              Bill To
            </p>
            <p className="text-lg font-semibold text-white print:text-black">
              {order.clientName}
            </p>
            {clientAddress && (
              <>
                {clientAddress.address1 && <p className="text-sm text-surface-300 print:text-gray-600">{clientAddress.address1}</p>}
                {clientAddress.address2 && <p className="text-sm text-surface-300 print:text-gray-600">{clientAddress.address2}</p>}
                {clientAddress.address3 && <p className="text-sm text-surface-300 print:text-gray-600">{clientAddress.address3}</p>}
                {(clientAddress.suburb || clientAddress.state || clientAddress.postCode) && (
                  <p className="text-sm text-surface-300 print:text-gray-600">
                    {[clientAddress.suburb, clientAddress.state, clientAddress.postCode].filter(Boolean).join(', ')}
                  </p>
                )}
              </>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider mb-2">
              Order Number
            </p>
            <p className="text-lg font-mono font-bold text-primary-400 print:text-indigo-600">
              #{String(order.orderId).padStart(4, '0')}
            </p>
            {order.referenceNo && (
              <>
                <p className="text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider mt-3 mb-1">
                  Reference
                </p>
                <p className="text-sm text-surface-200 print:text-black">{order.referenceNo}</p>
              </>
            )}
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto mb-8">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-surface-600/50 print:border-gray-400">
                <th className="text-left text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Item
                </th>
                <th className="text-left text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Description
                </th>
                <th className="text-right text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Qty
                </th>
                <th className="text-right text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Price
                </th>
                <th className="text-right text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Excl.
                </th>
                <th className="text-right text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Tax
                </th>
                <th className="text-right text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider py-3">
                  Incl.
                </th>
              </tr>
            </thead>
            <tbody>
              {order.lines?.map((line, idx) => (
                <tr key={idx} className="border-b border-surface-800/50 print:border-gray-200">
                  <td className="py-3 text-sm font-mono text-surface-200 print:text-black">
                    {line.itemCode}
                  </td>
                  <td className="py-3 text-sm text-surface-300 print:text-gray-600">
                    {line.note || line.description || '—'}
                  </td>
                  <td className="py-3 text-sm text-right font-mono text-surface-200 print:text-black">
                    {line.quantity}
                  </td>
                  <td className="py-3 text-sm text-right font-mono text-surface-200 print:text-black">
                    {formatCurrency(line.price)}
                  </td>
                  <td className="py-3 text-sm text-right font-mono text-surface-200 print:text-black">
                    {formatCurrency(line.exclAmount)}
                  </td>
                  <td className="py-3 text-sm text-right font-mono text-surface-300 print:text-gray-500">
                    {formatCurrency(line.taxAmount)}
                  </td>
                  <td className="py-3 text-sm text-right font-mono font-semibold text-surface-100 print:text-black">
                    {formatCurrency(line.inclAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-surface-400 print:text-gray-500">Subtotal (Excl. Tax)</span>
              <span className="font-mono text-surface-200 print:text-black">{formatCurrency(order.totalExcl)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-surface-400 print:text-gray-500">Tax (GST)</span>
              <span className="font-mono text-surface-200 print:text-black">{formatCurrency(order.totalTax)}</span>
            </div>
            <div className="border-t-2 border-surface-600/50 print:border-gray-400 pt-3 flex justify-between">
              <span className="font-bold text-white print:text-black text-lg">Total (Incl. Tax)</span>
              <span className="font-mono font-bold text-xl text-accent-400 print:text-green-700">
                {formatCurrency(order.totalIncl)}
              </span>
            </div>
          </div>
        </div>

        {/* Note */}
        {order.note && (
          <div className="mt-8 p-4 bg-surface-800/30 rounded-xl print:bg-gray-50 border border-surface-700/20 print:border-gray-200">
            <p className="text-xs font-semibold text-surface-400 print:text-gray-500 uppercase tracking-wider mb-1">Note</p>
            <p className="text-sm text-surface-300 print:text-gray-600">{order.note}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-surface-800/50 print:border-gray-200 text-center">
          <p className="text-xs text-surface-500 print:text-gray-400">
            Thank you for your business. Payment is due within 30 days.
          </p>
        </div>
      </div>
    </div>
  );
}
