import { useState } from 'react';
import { AlertCircle, MessageSquare, Clock, DollarSign, CheckCircle, XCircle, RefreshCw, Phone, Mail, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface OrderIssue {
  id: string;
  orderId: string;
  issue: string;
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'rejected';
  createdAt: string;
  response?: string;
}

const OrderIssues = () => {
  const navigate = useNavigate();
  const [selectedIssue, setSelectedIssue] = useState('');
  const [description, setDescription] = useState('');
  const [orderId, setOrderId] = useState('');
  const [contactMethod, setContactMethod] = useState<'phone' | 'email'>('phone');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [issues, setIssues] = useState<OrderIssue[]>([]);

  const issueTypes = [
    { id: 'wrong_items', label: 'Wrong Items Delivered', icon: AlertCircle },
    { id: 'missing_items', label: 'Missing Items', icon: MessageSquare },
    { id: 'late_delivery', label: 'Late Delivery', icon: Clock },
    { id: 'damaged_food', label: 'Damaged Food', icon: XCircle },
    { id: 'wrong_quantity', label: 'Incorrect Quantity', icon: RefreshCw },
    { id: 'taste_quality', label: 'Taste/Quality Issue', icon: AlertCircle },
    { id: 'payment_issue', label: 'Payment Problem', icon: DollarSign },
    { id: 'other', label: 'Other Issue', icon: MessageSquare },
  ];

  const handleSubmitIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedIssue || !description || !orderId) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    
    try {
      // Simulate API call
      const newIssue: OrderIssue = {
        id: Date.now().toString(),
        orderId,
        issue: selectedIssue,
        description,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      // Simulate saving to backend
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIssues(prev => [newIssue, ...prev]);
      toast.success('Issue reported successfully! We\'ll respond within 30 minutes.');
      
      // Reset form
      setSelectedIssue('');
      setDescription('');
      setOrderId('');
      setContactInfo('');
      
    } catch (error) {
      toast.error('Failed to submit issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'investigating': return 'text-blue-600 bg-blue-50';
      case 'resolved': return 'text-green-600 bg-green-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Clock;
      case 'investigating': return RefreshCw;
      case 'resolved': return CheckCircle;
      case 'rejected': return XCircle;
      default: return AlertCircle;
    }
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Report Order Issues</h1>
          <p className="text-gray-600">Having problems with your order? We're here to help!</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Report New Issue Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  Report New Issue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitIssue} className="space-y-4">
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Issue Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Type *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {issueTypes.map((issue) => {
                        const Icon = issue.icon;
                        return (
                          <button
                            key={issue.id}
                            type="button"
                            onClick={() => setSelectedIssue(issue.id)}
                            className={`p-3 text-left border rounded-lg transition-all ${
                              selectedIssue === issue.id
                                ? 'border-orange-500 bg-orange-50 text-orange-700'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              <span className="text-sm font-medium">{issue.label}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Please describe your issue in detail..."
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    />
                  </div>

                  {/* Contact Method */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Contact Method
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="phone"
                          checked={contactMethod === 'phone'}
                          onChange={(e) => setContactMethod(e.target.value as 'phone' | 'email')}
                          className="mr-2"
                        />
                        <Phone className="h-4 w-4 mr-1" />
                        Phone Call
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          value="email"
                          checked={contactMethod === 'email'}
                          onChange={(e) => setContactMethod(e.target.value as 'phone' | 'email')}
                          className="mr-2"
                        />
                        <Mail className="h-4 w-4 mr-1" />
                        Email
                      </label>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {contactMethod === 'phone' ? 'Phone Number' : 'Email Address'}
                    </label>
                    <input
                      type={contactMethod === 'phone' ? 'tel' : 'email'}
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder={contactMethod === 'phone' ? '+91 98765 43210' : 'your@email.com'}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-orange-500 hover:bg-orange-600"
                  >
                    {submitting ? 'Submitting...' : 'Report Issue'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Issues */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-orange-500" />
                  Your Recent Issues
                </CardTitle>
              </CardHeader>
              <CardContent>
                {issues.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No issues reported yet</p>
                    <p className="text-sm text-gray-400 mt-1">
                      All your order issues will appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {issues.map((issue) => {
                      const StatusIcon = getStatusIcon(issue.status);
                      return (
                        <motion.div
                          key={issue.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border rounded-lg p-4"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-gray-900">
                                {issueTypes.find(t => t.id === issue.issue)?.label}
                              </p>
                              <p className="text-sm text-gray-500">
                                Order: {issue.orderId}
                              </p>
                            </div>
                            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                              <StatusIcon className="h-3 w-3" />
                              {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(issue.createdAt).toLocaleString()}
                          </p>
                          {issue.response && (
                            <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                              <p className="text-sm text-green-800">{issue.response}</p>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Emergency Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Card className="bg-red-50 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-3 rounded-full">
                  <Phone className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-red-900">Need Immediate Help?</h3>
                  <p className="text-red-700 text-sm">
                    Call our 24/7 customer support: <strong>1800-RAILBITES</strong>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default OrderIssues;
