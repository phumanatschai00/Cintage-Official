import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Member, MemberRole, MemberTier } from '../../types/store';
import { formatDateTH, formatTHB } from '../../utils/format';

interface MemberFormState {
  id?: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: MemberRole;
  tier: MemberTier;
  address: string;
  postalCode: string;
}

const EMPTY_MEMBER: MemberFormState = {
  name: '',
  email: '',
  phone: '',
  password: '123456',
  role: 'member',
  tier: 'Classic',
  address: '',
  postalCode: '',
};

export function MembersView() {
  const { members, orders, saveMember, deleteMember, addToast, currentUser } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<MemberFormState>(EMPTY_MEMBER);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openEdit = (m: Member) => {
    setForm({
      id: m.id,
      name: m.name,
      email: m.email,
      phone: m.phone,
      password: m.password,
      role: m.role,
      tier: m.tier,
      address: m.address,
      postalCode: m.postalCode,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveMember({
      id: form.id,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password.trim() || '123456',
      role: form.role,
      tier: form.tier,
      address: form.address.trim(),
      postalCode: form.postalCode.trim(),
    });
    if (!res.ok) {
      addToast(res.error ?? 'ไม่สามารถบันทึกข้อมูลสมาชิกได้', 'error');
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-[#1C1917]">จัดการรายชื่อสมาชิกและสิทธิ์ผู้ใช้</h2>
          <p className="text-xs text-[#78716C]">
            เพิ่ม แก้ไข ลบ สมาชิก ปรับระดับสมาชิก (Classic / Silver / Gold) หรือสิทธิ์ Admin
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_MEMBER);
            setModalOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#A0714F] px-5 text-xs font-medium text-white hover:bg-[#885C3C] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มสมาชิก</span>
        </button>
      </div>

      <div className="overflow-x-auto border border-[#E2DFDA] bg-[#FFFFFF]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-[#E2DFDA] bg-[#FAF9F7] text-[#57534E]">
            <tr>
              <th className="py-3 px-4 font-medium">ชื่อ-นามสกุล</th>
              <th className="py-3 px-4 font-medium">อีเมล / โทร</th>
              <th className="py-3 px-4 font-medium">บทบาท / ระดับ</th>
              <th className="py-3 px-4 font-medium text-right">ยอดซื้อสะสม</th>
              <th className="py-3 px-4 font-medium">วันที่สมัคร</th>
              <th className="py-3 px-4 font-medium text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DFDA]">
            {members.map((m) => {
              const memberSpend = orders
                .filter(
                  (o) =>
                    o.status !== 'cancelled' &&
                    (o.memberId === m.id || o.customerEmail === m.email),
                )
                .reduce((s, o) => s + o.total, 0);

              return (
                <tr key={m.id} className="hover:bg-[#FAF9F7]">
                  <td className="py-3 px-4 font-medium text-[#1C1917]">
                    {m.name}
                    {currentUser?.id === m.id && (
                      <span className="ml-2 text-[10px] text-[#A0714F]">(กำลังใช้งาน)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">
                    <p>{m.email}</p>
                    <p className="font-mono-num text-[11px] text-[#78716C]">{m.phone || '-'}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[#1C1917] font-medium">
                      {m.role === 'admin' ? 'Admin' : 'Member'}
                    </span>
                    <span className="mx-1.5 text-[#78716C]">·</span>
                    <span className="text-[#A0714F]">{m.tier}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1C1917]">
                    {formatTHB(memberSpend)}
                  </td>
                  <td className="py-3 px-4 text-[#57534E]">{formatDateTH(m.createdAt)}</td>
                  <td className="py-3 px-4 text-right">
                    {confirmDeleteId === m.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteMember(m.id);
                            if (!res.ok) addToast(res.error ?? 'ลบไม่ได้', 'error');
                            setConfirmDeleteId(null);
                          }}
                          className="bg-[#A63A3A] px-2.5 py-1 text-[11px] text-white"
                        >
                          ยืนยันลบ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="border border-[#E2DFDA] px-2 py-1 text-[11px]"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="inline-flex h-8 items-center gap-1 border border-[#E2DFDA] px-2.5 hover:border-[#A0714F]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          disabled={currentUser?.id === m.id}
                          onClick={() => setConfirmDeleteId(m.id)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[#E2DFDA] text-[#57534E] hover:border-[#A63A3A] hover:text-[#A63A3A] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#FAF9F7] border border-[#E2DFDA] p-6 space-y-4 animate-modal-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2DFDA] pb-3">
              <h3 className="text-base font-semibold text-[#1C1917]">
                {form.id ? 'แก้ไขข้อมูลสมาชิก' : 'เพิ่มสมาชิกใหม่'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#57534E]" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#57534E] mb-1">ชื่อ-นามสกุล</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#57534E] mb-1">อีเมล</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 focus:border-[#A0714F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#57534E] mb-1">เบอร์โทรศัพท์</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[#57534E] mb-1">สิทธิ์</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, role: e.target.value as MemberRole }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#57534E] mb-1">ระดับสมาชิก</label>
                  <select
                    value={form.tier}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tier: e.target.value as MemberTier }))
                    }
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2"
                  >
                    <option value="Classic">Classic</option>
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#57534E] mb-1">รหัสผ่าน</label>
                  <input
                    type="text"
                    value={form.password}
                    onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                    className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-2 font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">ที่อยู่จัดส่ง</label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                  className="w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 py-2 focus:border-[#A0714F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#57534E] mb-1">รหัสไปรษณีย์</label>
                <input
                  type="text"
                  value={form.postalCode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, postalCode: e.target.value }))
                  }
                  className="h-9 w-full border border-[#E2DFDA] bg-[#FFFFFF] px-3 font-mono-num focus:border-[#A0714F] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E2DFDA] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 border border-[#E2DFDA] bg-[#FFFFFF] px-4 text-xs text-[#57534E]"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-9 bg-[#A0714F] px-5 text-xs font-medium text-white hover:bg-[#885C3C]"
              >
                บันทึกสมาชิก
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
