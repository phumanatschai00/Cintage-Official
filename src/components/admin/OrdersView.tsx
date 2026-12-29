import { useMemo, useState } from 'react';
import { Receipt, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatus } from '../../types/store';
import {
  formatDateTimeTH,
  formatTHB,
  getOrderStatusLabel,
  getOrderStatusStyle,
  getPaymentMethodLabel,
  getTotalStock,
} from '../../utils/format';

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'preparing', 'shipped', 'completed', 'cancelled'];

export function OrdersView() {
  const { orders, members, products, updateOrderStatus, openReceipt } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const kpis = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const lowStock = products.filter((p) => getTotalStock(p) <= 10).length;
    const customerMembers = members.filter((m) => m.role === 'member').length;
    return { revenue, orderCount: orders.length, customerMembers, lowStock };
  }, [orders, products, members]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.customerEmail ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-[#1C1917]">ภาพรวมยอดขายและคำสั่งซื้อ</h2>
        <p className="text-xs text-[#78716C]">ติดตามรายการสั่งซื้อออนไลน์และบิลหน้าร้าน POS</p>
      </div>

      {/* KPI Strip — Flat architectural grid with hairline borders */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E2DFDA] bg-[#FFFFFF]">
        <div className="p-5 border-r border-b border-[#E2DFDA]">
          <p className="text-xs text-[#78716C]">ยอดขายสุทธิ (ไม่รวมยกเลิก)</p>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-[#1C1917]">
            {formatTHB(kpis.revenue)}
          </p>
        </div>
        <div className="p-5 border-r border-b border-[#E2DFDA]">
          <p className="text-xs text-[#78716C]">คำสั่งซื้อทั้งหมด</p>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-[#1C1917]">
            {kpis.orderCount}
          </p>
        </div>
        <div className="p-5 border-r border-b border-[#E2DFDA]">
          <p className="text-xs text-[#78716C]">สมาชิกทั้งหมด</p>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-[#1C1917]">
            {kpis.customerMembers}
          </p>
        </div>
        <div className="p-5 border-r border-b border-[#E2DFDA]">
          <p className="text-xs text-[#78716C]">สินค้าสต็อกต่ำ (≤ 10 ตัว)</p>
          <p className="mt-2 font-mono-num text-2xl font-semibold text-[#A0714F]">
            {kpis.lowStock}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto bg-[#F0EFED] p-1">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
              statusFilter === 'all'
                ? 'bg-[#FFFFFF] text-[#1C1917] font-medium'
                : 'text-[#57534E]'
            }`}
          >
            ทั้งหมด
          </button>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#FFFFFF] text-[#1C1917] font-medium'
                  : 'text-[#57534E]'
              }`}
            >
              {getOrderStatusLabel(st)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#78716C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาเลขที่บิล หรือชื่อลูกค้า..."
            className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] pl-9 pr-3 text-xs focus:border-[#A0714F] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
            <tr>
              <th className="py-3 px-4 font-medium">เลขที่บิล</th>
              <th className="py-3 px-4 font-medium">วันที่</th>
              <th className="py-3 px-4 font-medium">ลูกค้า / ช่องทาง</th>
              <th className="py-3 px-4 font-medium">วิธีชำระ</th>
              <th className="py-3 px-4 font-medium text-right">ยอดสุทธิ</th>
              <th className="py-3 px-4 font-medium">สถานะ</th>
              <th className="py-3 px-4 font-medium text-right">ใบเสร็จ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DFDA]">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[#78716C]">
                  ไม่พบรายการคำสั่งซื้อตามเงื่อนไขที่เลือก
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF9F7] transition-colors">
                  <td className="py-3 px-4 font-mono-num font-semibold text-[#1C1917]">
                    {order.orderNumber}
                  </td>
                  <td className="py-3 px-4 text-[#57534E] whitespace-nowrap">
                    {formatDateTimeTH(order.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#1C1917]">{order.customerName}</p>
                    <p className="text-[11px] text-[#78716C]">
                      {order.channel === 'pos' ? 'หน้าร้าน POS' : 'สั่งซื้อออนไลน์'} ·{' '}
                      {order.items.reduce((s, i) => s + i.quantity, 0)} ชิ้น
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">
                    {getPaymentMethodLabel(order.payment.method)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num font-medium text-[#1C1917]">
                    {formatTHB(order.total)}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className={`h-8 border border-[#E2DFDA] bg-[#FAF9F7] px-2 text-xs font-medium focus:border-[#A0714F] focus:outline-none ${getOrderStatusStyle(
                        order.status,
                      )}`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st} className="text-[#1C1917]">
                          {getOrderStatusLabel(st)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openReceipt(order)}
                      className="inline-flex h-8 items-center gap-1 border border-[#E2DFDA] px-2.5 text-xs text-[#1C1917] hover:border-[#A0714F]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>ดูบิล</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
