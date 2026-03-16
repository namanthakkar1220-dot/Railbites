import { useState } from 'react';
import { DollarSign, Clock, CheckCircle, XCircle, AlertCircle, RefreshCw, FileText, CreditCard, Wallet, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface RefundRequest {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  description: string;
  refundMethod: 'original' | 'wallet' | 'bank';
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
  estimatedDate?: string;
  trackingId?: string;
}

const RefundSystem = () => {
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [refundMethod, setRefundMethod] = useState<'original' | 'wallet' | 'bank'>('original');
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    ifsc: '',
    accountHolder: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<RefundRequest[]>([]);

  const refundReasons = [
    { id: 'wrong_items', label: 'Wrong Items Delivered', estimatedTime: '2-3 hours' },
    { id: 'missing_items', label: 'Missing Items', estimatedTime: '2-3 hours' },
    { id: 'late_delivery', label: 'Delivery > 45 mins late', estimatedTime: '1-2 hours' },
    { id: 'damaged_food', label: 'Damaged Food', estimatedTime: '2-3 hours' },
    { id: 'poor_quality', label: 'Poor Food Quality', estimatedTime: '3-4 hours' },
    { id: 'duplicate_order', label: 'Duplicate Order', estimatedTime: '1-2 hours' },
    { id: 'payment_issue', label: 'Payment Charged Incorrectly', estimatedTime: '4-6 hours' },
    { id: 'cancelled_order', label: 'Order Cancelled by Restaurant', estimatedTime: '1-2 hours' },
    { id: 'other', label: 'Other Reason', estimatedTime: '3-5 hours' },
  ];

  const refundMethods = [
    { 
      id: 'original', 
      label: 'Original Payment Method', 
      icon: CreditCard,
      description: 'Refund to the same card/wallet used for payment',
      timeframe: '2-4 hours'
    },
    { 
      id: 'wallet', 
      label: 'Railbites Wallet', 
      icon: Wallet,
      description: 'Instant refund to your Railbites wallet',
      timeframe: 'Instant'
    },
    { 
      id: 'bank', 
      label: 'Bank Account', 
      icon: DollarSign,
      description: 'Direct transfer to your bank account',
      timeframe: '3-5 business days'
    }
  ];

  const handleSubmitRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!orderId || !amount || !reason || !description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (refundMethod === 'bank' && (!bankDetails.accountNumber || !bankDetails.ifsc || !bankDetails.accountHolder)) {
      toast.error('Please fill in all bank details');
      return;
    }

    setSubmitting(true);
    
    try {
      // Simulate API call
      const newRequest: RefundRequest = {
        id: Date.now().toString(),
        orderId,
        amount: parseFloat(amount),
        reason,
        description,
        refundMethod,
        status: 'pending',
        createdAt: new Date().toISOString(),
        estimatedDate: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString() // 3 hours from now
      };

      // Simulate saving to backend
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setRequests(prev => [newRequest, ...prev]);
      toast.success('Refund request submitted successfully! We\'ll process it within the estimated timeframe.');
      
      // Reset form
      setOrderId('');
      setAmount('');
      setReason('');
      setDescription('');
      setBankDetails({ accountNumber: '', ifsc: '', accountHolder: '' });
      
    } catch (error) {
      toast.error('Failed to submit refund request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'approved': return 'text-green-600 bg-green-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      case 'completed': return 'text-green-700 bg-green-100';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Clock;
      case 'processing': return RefreshCw;
      case 'approved': return CheckCircle;
      case 'rejected': return XCircle;
      case 'completed': return CheckCircle;
      default: return AlertCircle;
    }
  };

  const getEstimatedTime = (reasonId: string) => {
    const reason = refundReasons.find(r => r.id === reasonId);
    return reason?.estimatedTime || '3-5 hours';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/track')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Order Tracking
          </button>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Refund System</h1>
          <p className="text-gray-600">Request a refund for your order issues</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Refund Request Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  Request Refund
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitRefund} className="space-y-4">
                  {/* Order ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Order ID *
                    </label>
                    <input
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="e.g., ORD-2024-0314-1234"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Refund Amount */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Refund Amount (₹) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-gray-500">₹</span>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  {/* Refund Reason */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Refund Reason *
                    </label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select a reason</option>
                      {refundReasons.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label} (Est. {r.estimatedTime})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Please describe why you need a refund..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Refund Method */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Refund Method *
                    </label>
                    <div className="space-y-2">
                      {refundMethods.map((method) => {
                        const Icon = method.icon;
                        return (
                          <label
                            key={method.id}
                            className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
                              refundMethod === method.id
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="radio"
                              value={method.id}
                              checked={refundMethod === method.id}
                              onChange={(e) => setRefundMethod(e.target.value as 'original' | 'wallet' | 'bank')}
                              className="mt-1 mr-3"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Icon className="h-4 w-4 text-green-600" />
                                <span className="font-medium text-gray-900">{method.label}</span>
                                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                                  {method.timeframe}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">{method.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bank Details (if bank refund selected) */}
                  {refundMethod === 'bank' && (
                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg border">
                      <h4 className="font-medium text-gray-900">Bank Account Details</h4>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Account Holder Name *
                        </label>
                        <input
                          type="text"
                          value={bankDetails.accountHolder}
                          onChange={(e) => setBankDetails(prev => ({ ...prev, accountHolder: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Account Number *
                        </label>
                        <input
                          type="text"
                          value={bankDetails.accountNumber}
                          onChange={(e) => setBankDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          IFSC Code *
                        </label>
                        <input
                          type="text"
                          value={bankDetails.ifsc}
                          onChange={(e) => setBankDetails(prev => ({ ...prev, ifsc: e.target.value }))}
                          placeholder="e.g., HDFC0001234"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    {submitting ? 'Submitting...' : 'Submit Refund Request'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Refund Requests */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-500" />
                  Your Refund Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {requests.length === 0 ? (
                  <div className="text-center py-8">
                    <DollarSign className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No refund requests yet</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Your refund history will appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.map((request) => {
                      const StatusIcon = getStatusIcon(request.status);
                      const selectedReason = refundReasons.find(r => r.id === request.reason);
                      const selectedMethod = refundMethods.find(m => m.id === request.refundMethod);
                      
                      return (
                        <motion.div
                          key={request.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border rounded-lg p-4"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-gray-900">
                                ₹{request.amount.toFixed(2)}
                              </p>
                              <p className="text-sm text-gray-500">
                                Order: {request.orderId}
                              </p>
                            </div>
                            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                              <StatusIcon className="h-3 w-3" />
                              {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                            </div>
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-2">
                            <p><strong>Reason:</strong> {selectedReason?.label}</p>
                            <p><strong>Method:</strong> {selectedMethod?.label}</p>
                            {request.trackingId && (
                              <p><strong>Tracking ID:</strong> {request.trackingId}</p>
                            )}
                          </div>
                          
                          <p className="text-xs text-gray-500 mb-2">{request.description}</p>
                          
                          <div className="flex items-center justify-between text-xs text-gray-400">
                            <span>Requested: {new Date(request.createdAt).toLocaleString()}</span>
                            {request.estimatedDate && (
                              <span>Est. completion: {new Date(request.estimatedDate).toLocaleString()}</span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Refund Policy Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-3 rounded-full">
                  <AlertCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2">Refund Policy</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Refunds are processed within 1-6 hours depending on the reason</li>
                    <li>• Instant refunds available for Railbites wallet</li>
                    <li>• Bank transfers take 3-5 business days</li>
                    <li>• Original payment method refunds take 2-4 hours</li>
                    <li>• All refund requests are reviewed by our team</li>
                    <li>• You'll receive email/SMS updates on your refund status</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default RefundSystem;
