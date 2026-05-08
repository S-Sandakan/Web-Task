import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchOrders } from '../../store/slices/salesOrdersSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorAlert from '../../components/ErrorAlert';

const SORT_ICONS = { asc: '↑', desc: '↓' };

const columns = [
  { key: 'orderId', label: 'Order #', width: 'w-24' },
  { key: 'clientName', label: 'Client', width: 'flex-1' },
  { key: 'invoiceNo', label: 'Invoice No', width: 'w-36' },
  { key: 'invoiceDate', label: 'Date', width: 'w-32' },
  { key: 'totalExcl', label: 'Excl. Tax', width: 'w-32', align: 'right' },
  { key: 'totalIncl', label: 'Total', width: 'w-32', align: 'right' },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: orders, loading, error } = useSelector((s) => s.salesOrders);
  const [sortKey, setSortKey] = useState('orderId');
  const [sortDir, setSortDir] = useState('desc');
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filtered = useMemo(() => {
    let result = [...orders];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.clientName?.toLowerCase().includes(q) ||
          o.invoiceNo?.toLowerCase().includes(q) ||
          String(o.orderId).includes(q)
      );
    }
    result.sort((a, b) => {
      let aVal = a[sortKey];
      let bVal = b[sortKey];
      if (sortKey === 'invoiceDate') {
        aVal = aVal ? new Date(aVal).getTime() : 0;
        bVal = bVal ? new Date(bVal).getTime() : 0;
      }
      if (sortKey === 'totalExcl' || sortKey === 'totalIncl') {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      }
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal || '').toLowerCase();
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [orders, sortKey, sortDir, search]);

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-AU', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  const formatCurrency = (v) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency', currency: 'AUD',
    }).format(v || 0);
  };



  if (loading) return <LoadingSpinner text="Loading orders..." />;
  if (error) return <ErrorAlert message={error} onRetry={() => dispatch(fetchOrders())} />;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Sales Orders</h2>
          <p className="text-surface-400 text-sm mt-0.5">
            {orders.length} order{orders.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="relative">
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="search-orders"
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10 w-72"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-surface-800 flex items-center justify-center">
              <span className="text-3xl">📋</span>
            </div>
            <p className="text-surface-400 font-medium">No orders found</p>
            <p className="text-surface-500 text-sm mt-1">
              {search ? 'Try a different search term' : 'Create your first sales order to get started'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" id="orders-table">
              <thead>
                <tr className="border-b border-surface-700/50">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className={`table-header ${col.align === 'right' ? 'text-right' : ''}`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {col.label}
                        {sortKey === col.key && (
                          <span className="text-primary-400 text-[10px]">
                            {SORT_ICONS[sortDir]}
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                  <th className="table-header w-20 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order, idx) => (
                  <tr
                    key={order.orderId}
                    className="table-row cursor-pointer"
                    onClick={() => navigate(`/order/${order.orderId}`)}
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className="table-cell">
                      <span className="font-mono text-primary-400 font-semibold">
                        #{String(order.orderId).padStart(4, '0')}
                      </span>
                    </td>
                    <td className="table-cell font-medium text-white">
                      {order.clientName}
                    </td>
                    <td className="table-cell font-mono text-surface-300">
                      {order.invoiceNo || '—'}
                    </td>
                    <td className="table-cell text-surface-300">
                      {formatDate(order.invoiceDate)}
                    </td>
                    <td className="table-cell text-right font-mono text-surface-300">
                      {formatCurrency(order.totalExcl)}
                    </td>
                    <td className="table-cell text-right font-mono font-semibold text-accent-400">
                      {formatCurrency(order.totalIncl)}
                    </td>
                    <td className="table-cell text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/order/${order.orderId}`);
                        }}
                        className="btn-ghost text-xs px-3 py-1.5"
                        id={`edit-order-${order.orderId}`}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
