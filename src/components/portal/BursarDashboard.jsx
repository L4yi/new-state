import React, { useState } from 'react';
import {
  CheckCircle2, XCircle, Clock, CreditCard, Check, X,
  Loader2, Search, Receipt
} from 'lucide-react';
import SuccessModal from './SuccessModal';
import PortalShell from './PortalShell';

const defaultFeePayments = [
  {
    id: 'RCP-2026-002',
    paymentId: 'RCP-2026-002',
    studentId: 'NSHS/2026/004',
    studentName: 'Chidimma Okonkwo',
    amount: '₦125,000',
    bankName: 'GTBank Mobile App',
    reference: 'GTB-TRF-4412093',
    dateSubmitted: '2026-08-25',
    status: 'Pending',
    class: 'SSS 3C (Commerce)',
  },
  {
    id: 'RCP-2026-003',
    paymentId: 'RCP-2026-003',
    studentId: 'NSHS/2026/007',
    studentName: 'Ibrahim Danjuma',
    amount: '₦125,000',
    bankName: 'Zenith Bank Transfer',
    reference: 'ZEN-PAY-7762190',
    dateSubmitted: '2026-08-27',
    status: 'Pending',
    class: 'SSS 1A (Science)',
  },
  {
    id: 'RCP-2026-001',
    paymentId: 'RCP-2026-001',
    studentId: 'NSHS/2026/001',
    studentName: 'Oluwaseun Adeleke',
    amount: '₦125,000',
    bankName: 'First Bank Nigeria',
    reference: 'FBN-TRF-9823411',
    dateSubmitted: '2026-08-22',
    status: 'Approved',
    class: 'SSS 3A (Science)',
  },
];

export default function BursarDashboard({ data, onApprovePayment, onRejectPayment, shellProps }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [processingAction, setProcessingAction] = useState('');
  const [modalFeedback, setModalFeedback] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  const rawPayments =
    Array.isArray(data?.feePayments) && data.feePayments.length > 0
      ? data.feePayments
      : defaultFeePayments;

  const filteredPayments = rawPayments.filter((p) => {
    const matchesFilter = filterStatus === 'All' || p.status === filterStatus;
    const matchesSearch =
      !searchTerm ||
      p.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.id && p.id.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const totalCollected = rawPayments
    .filter((p) => p.status === 'Approved')
    .reduce((acc, p) => acc + parseInt(String(p.amount || 0).replace(/[^0-9]/g, '') || 0), 0);

  const pendingCount = rawPayments.filter((p) => p.status === 'Pending').length;
  const approvedCount = rawPayments.filter((p) => p.status === 'Approved').length;
  const declinedCount = rawPayments.filter((p) => p.status === 'Declined').length;

  const navSections = [
    {
      section: 'Fee Ledger',
      items: [
        { id: 'All', label: 'All Receipts', icon: Receipt, badge: rawPayments.length },
        {
          id: 'Pending',
          label: 'Pending Review',
          icon: Clock,
          badge: pendingCount || null,
          badgeTone: pendingCount > 0 ? 'alert' : 'default',
        },
        { id: 'Approved', label: 'Approved', icon: CheckCircle2, badge: approvedCount || null },
        { id: 'Declined', label: 'Declined', icon: XCircle, badge: declinedCount || null },
      ],
    },
  ];

  const handleApprove = async (payment) => {
    const payId = payment.id || payment.paymentId || payment.reference;
    setProcessingId(payId);
    setProcessingAction('approve');

    try {
      if (onApprovePayment) {
        await onApprovePayment(payId);
      }
      setActionFeedback(`Payment for ${payment.studentName} (${payment.amount}) approved. Fee clearance issued.`);
      setModalFeedback({
        isOpen: true,
        title: 'Payment Approved & Cleared',
        message: `Fee clearance issued for ${payment.studentName} (${payment.amount} · ${payment.reference}). Student can now access report cards.`,
        type: 'success',
      });
      setTimeout(() => setActionFeedback(''), 4500);
    } catch (err) {
      console.error('Approval failed:', err);
    } finally {
      setProcessingId(null);
      setProcessingAction('');
    }
  };

  const handleReject = async (payment) => {
    const payId = payment.id || payment.paymentId || payment.reference;
    setProcessingId(payId);
    setProcessingAction('reject');

    try {
      if (onRejectPayment) {
        await onRejectPayment(payId);
      }
      setActionFeedback(`Payment for ${payment.studentName} (${payment.amount}) declined.`);
      setModalFeedback({
        isOpen: true,
        title: 'Payment Record Declined',
        message: `Transfer submission (${payment.reference}) for ${payment.studentName} has been declined.`,
        type: 'delete',
      });
      setTimeout(() => setActionFeedback(''), 4500);
    } catch (err) {
      console.error('Rejection failed:', err);
    } finally {
      setProcessingId(null);
      setProcessingAction('');
    }
  };

  const pageTitleMap = {
    All: 'Fee Payment Approvals',
    Pending: 'Pending Receipt Verifications',
    Approved: 'Approved Fee Clearances',
    Declined: 'Declined Transfers',
  };

  return (
    <PortalShell
      {...shellProps}
      navSections={navSections}
      activeNavId={filterStatus}
      onSelectNav={setFilterStatus}
      pageTitle={pageTitleMap[filterStatus] || 'Fee Payment Approvals'}
      pageSubtitle="Review student transfer receipts and issue termly fee clearance"
    >
      <div className="space-y-6">
        {actionFeedback && (
          <div className="px-4 py-3 rounded-xl bg-[#EAF5EF] border border-[#C6E3D3] text-[13px] text-[#06452C] flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0B5D3B] flex-shrink-0" />
            <span>{actionFeedback}</span>
          </div>
        )}

        {/* Clean Responsive Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-3.5 sm:p-5 rounded-xl bg-white border border-[#E4EAE7]">
            <div className="text-[12px] sm:text-[13px] text-[#5C6963]">Approved Revenue</div>
            <div className="text-[18px] sm:text-[24px] font-bold text-[#06452C] mt-1 truncate">
              ₦{totalCollected.toLocaleString()}
            </div>
          </div>

          <div className="p-3.5 sm:p-5 rounded-xl bg-white border border-[#E4EAE7]">
            <div className="text-[12px] sm:text-[13px] text-[#5C6963]">Pending Approvals</div>
            <div className="text-[18px] sm:text-[24px] font-bold text-[#18221D] mt-1">
              {pendingCount} <span className="text-[12px] sm:text-[14px] font-normal text-[#5C6963]">receipts</span>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 sm:p-5 rounded-xl bg-white border border-[#E4EAE7] flex sm:block items-center justify-between gap-2">
            <div className="text-[12px] sm:text-[13px] text-[#5C6963]">School Account</div>
            <div className="text-right sm:text-left">
              <div className="text-[13px] sm:text-[15px] font-bold text-[#18221D] sm:mt-2">
                {data?.sessionInfo?.bankDetails?.bankName || 'First Bank Nigeria'}
              </div>
              <div className="text-[12px] sm:text-[13px] text-[#5C6963]">
                {data?.sessionInfo?.bankDetails?.accountNumber || '1029384756'}
              </div>
            </div>
          </div>
        </div>

        {/* Receipt Ledger */}
        <div className="bg-white rounded-xl border border-[#E4EAE7] overflow-hidden">
          <div className="p-3.5 sm:p-5 border-b border-[#EDF1EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[#6E7C76] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student, ID, or reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-[13px] text-[#18221D] placeholder:text-[#8A9791] focus:outline-none focus:bg-white focus:border-[#06452C]"
              />
            </div>

            <div className="grid grid-cols-4 sm:flex items-center gap-1.5 w-full sm:w-auto">
              {['All', 'Pending', 'Approved', 'Declined'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-2 sm:px-3 py-1.5 rounded-lg text-[12px] sm:text-[13px] transition-colors cursor-pointer text-center whitespace-nowrap ${
                    filterStatus === st
                      ? 'bg-[#06452C] text-white font-bold'
                      : 'text-[#45534D] bg-[#F5F7F6] sm:bg-transparent hover:bg-[#F2F6F4]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Card Feed */}
          <div className="block md:hidden divide-y divide-[#EDF1EF]">
            {filteredPayments.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#5C6963]">
                No payment receipts match the current filter.
              </div>
            ) : (
              filteredPayments.map((p) => {
                const payId = p.id || p.paymentId || p.reference;
                const isApproving = processingId === payId && processingAction === 'approve';
                const isRejecting = processingId === payId && processingAction === 'reject';

                return (
                  <div key={payId} className="p-4 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="font-bold text-[14px] text-[#18221D]">{p.studentName}</div>
                        <div className="text-[12px] text-[#5C6963]">
                          {p.studentId} {p.class ? `· ${p.class}` : ''}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[12px] font-bold ${
                          p.status === 'Approved'
                            ? 'bg-[#EAF5EF] text-[#06452C]'
                            : p.status === 'Declined'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[13px]">
                      <span className="font-bold text-[#06452C]">{p.amount}</span>
                      <span className="text-[#5C6963]">{p.bankName} · {p.reference}</span>
                    </div>

                    {p.status === 'Pending' && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApprove(p)}
                          disabled={isApproving || isRejecting}
                          className="py-2 px-3 bg-[#06452C] hover:bg-[#0B5D3B] text-white text-[13px] font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(p)}
                          disabled={isApproving || isRejecting}
                          className="py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 text-[13px] font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          {isRejecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                          <span>Decline</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] text-[#5C6963] border-b border-[#E8EEEB]">
                  <th className="py-3 px-5 font-bold whitespace-nowrap">Receipt</th>
                  <th className="py-3 px-4 font-bold">Student</th>
                  <th className="py-3 px-4 font-bold whitespace-nowrap">Amount</th>
                  <th className="py-3 px-4 font-bold">Bank Reference</th>
                  <th className="py-3 px-4 font-bold whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 font-bold whitespace-nowrap">Status</th>
                  <th className="py-3 px-5 font-bold text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EF]">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-10 text-center text-[#5C6963]">
                      No payment receipts match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => {
                    const payId = p.id || p.paymentId || p.reference;
                    const isApproving = processingId === payId && processingAction === 'approve';
                    const isRejecting = processingId === payId && processingAction === 'reject';

                    return (
                      <tr key={payId} className="hover:bg-[#FAFDFB] transition-colors">
                        <td className="py-3.5 px-5 font-bold text-[#18221D] whitespace-nowrap">
                          {payId}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#18221D]">{p.studentName}</div>
                          <div className="text-[12px] text-[#5C6963]">
                            {p.studentId} {p.class ? `· ${p.class}` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#06452C] whitespace-nowrap">
                          {p.amount}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-[#18221D]">{p.bankName}</div>
                          <div className="text-[12px] text-[#5C6963]">{p.reference}</div>
                        </td>
                        <td className="py-3.5 px-4 text-[#5C6963] whitespace-nowrap">
                          {p.dateSubmitted}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[12px] font-bold ${
                              p.status === 'Approved'
                                ? 'bg-[#EAF5EF] text-[#06452C]'
                                : p.status === 'Declined'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {p.status === 'Pending' ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleApprove(p)}
                                disabled={isApproving || isRejecting}
                                className="px-3 py-1.5 bg-[#06452C] hover:bg-[#0B5D3B] text-white text-[12px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-60 cursor-pointer"
                              >
                                {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReject(p)}
                                disabled={isApproving || isRejecting}
                                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-[12px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-60 cursor-pointer"
                              >
                                {isRejecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                                <span>Decline</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[12px] text-[#6E7C76]">Finalized</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <SuccessModal
          isOpen={modalFeedback.isOpen}
          onClose={() => setModalFeedback((prev) => ({ ...prev, isOpen: false }))}
          title={modalFeedback.title}
          message={modalFeedback.message}
          type={modalFeedback.type}
        />
      </div>
    </PortalShell>
  );
}
