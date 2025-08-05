import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  TrendingUp,
  Eye,
  FileText,
  Flag
} from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { usePayment } from '@/hooks/payment-store';
import { Colors } from '@/constants/colors';
import { EscrowTransaction } from '@/types';

export function AdminEscrowDashboard() {
  const { user, canApproveEscrow, canAccessEscrowAdmin, logAuditEvent } = useAuth();
  const {
    getEscrowTransactionsRequiringApproval,
    getFlaggedTransactions,
    getHighRiskTransactions,
    adminApproveEscrow,
    adminRejectEscrow,
    getTransactionStats,
    formatCurrency,
    isLoading
  } = usePayment();

  const [activeTab, setActiveTab] = useState<'overview' | 'pending' | 'flagged' | 'audit'>('overview');
  const [selectedTransaction, setSelectedTransaction] = useState<EscrowTransaction | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Check permissions
  if (!canAccessEscrowAdmin()) {
    return (
      <View style={styles.accessDenied}>
        <Shield size={48} color={Colors.error} />
        <Text style={styles.accessDeniedText}>Access Denied</Text>
        <Text style={styles.accessDeniedSubtext}>
          You don&apos;t have permission to access the escrow dashboard
        </Text>
      </View>
    );
  }

  const stats = getTransactionStats();
  const pendingApproval = getEscrowTransactionsRequiringApproval();
  const flaggedTransactions = getFlaggedTransactions();
  const highRiskTransactions = getHighRiskTransactions();

  const handleApproveTransaction = async (escrowId: string) => {
    if (!user || !canApproveEscrow()) {
      Alert.alert('Access Denied', 'You do not have permission to approve transactions');
      return;
    }

    Alert.alert(
      'Approve Transaction',
      'Are you sure you want to approve this escrow transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          style: 'default',
          onPress: async () => {
            const result = await adminApproveEscrow(escrowId, user.id, user.role);
            if (result.success) {
              Alert.alert('Success', 'Transaction approved successfully');
              await logAuditEvent('escrow_approved', user.id, user.role, { escrowId });
            } else {
              Alert.alert('Error', result.error || 'Failed to approve transaction');
            }
          }
        }
      ]
    );
  };

  const handleRejectTransaction = async () => {
    if (!user || !canApproveEscrow() || !selectedTransaction) {
      Alert.alert('Access Denied', 'You do not have permission to reject transactions');
      return;
    }

    if (!rejectReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for rejection');
      return;
    }

    const result = await adminRejectEscrow(selectedTransaction.id, user.id, user.role, rejectReason);
    if (result.success) {
      Alert.alert('Success', 'Transaction rejected and refunded');
      await logAuditEvent('escrow_rejected', user.id, user.role, {
        escrowId: selectedTransaction.id,
        reason: rejectReason
      });
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedTransaction(null);
    } else {
      Alert.alert('Error', result.error || 'Failed to reject transaction');
    }
  };

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Escrow Overview</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Shield size={24} color={Colors.primary} />
          <Text style={styles.statValue}>{stats.escrowTransactions}</Text>
          <Text style={styles.statLabel}>Total Escrow</Text>
        </View>
        
        <View style={styles.statCard}>
          <Clock size={24} color={Colors.warning} />
          <Text style={styles.statValue}>{stats.pendingApproval}</Text>
          <Text style={styles.statLabel}>Pending Approval</Text>
        </View>
        
        <View style={styles.statCard}>
          <Flag size={24} color={Colors.error} />
          <Text style={styles.statValue}>{stats.flaggedTransactions}</Text>
          <Text style={styles.statLabel}>Flagged</Text>
        </View>
        
        <View style={styles.statCard}>
          <AlertTriangle size={24} color={Colors.accent} />
          <Text style={styles.statValue}>{stats.highRiskTransactions}</Text>
          <Text style={styles.statLabel}>High Risk</Text>
        </View>
      </View>

      <View style={styles.recentTransactions}>
        <Text style={styles.sectionTitle}>Recent High-Risk Transactions</Text>
        {highRiskTransactions.slice(0, 5).map(transaction => (
          <TouchableOpacity
            key={transaction.id}
            style={styles.transactionItem}
            onPress={() => setSelectedTransaction(transaction)}
          >
            <View style={styles.transactionHeader}>
              <Text style={styles.transactionId}>#{transaction.id.slice(-8)}</Text>
              <View style={[styles.riskBadge, { backgroundColor: getRiskColor(transaction.releaseConditions.riskLevel) }]}>
                <Text style={styles.riskBadgeText}>{transaction.releaseConditions.riskLevel?.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.transactionAmount}>
              {formatCurrency(transaction.amount, transaction.currency)}
            </Text>
            <Text style={styles.transactionDate}>
              {new Date(transaction.createdAt).toLocaleDateString()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPendingApproval = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Pending Approval ({pendingApproval.length})</Text>
      
      {pendingApproval.map(transaction => (
        <View key={transaction.id} style={styles.pendingItem}>
          <View style={styles.pendingHeader}>
            <Text style={styles.pendingId}>#{transaction.id.slice(-8)}</Text>
            <View style={[styles.riskBadge, { backgroundColor: getRiskColor(transaction.releaseConditions.riskLevel) }]}>
              <Text style={styles.riskBadgeText}>{transaction.releaseConditions.riskLevel?.toUpperCase()}</Text>
            </View>
          </View>
          
          <Text style={styles.pendingAmount}>
            {formatCurrency(transaction.amount, transaction.currency)}
          </Text>
          
          <Text style={styles.pendingRisk}>
            Risk Score: {transaction.riskScore}/100
          </Text>
          
          <Text style={styles.pendingDate}>
            Created: {new Date(transaction.createdAt).toLocaleString()}
          </Text>
          
          {canApproveEscrow() && (
            <View style={styles.pendingActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => handleApproveTransaction(transaction.id)}
                disabled={isLoading}
              >
                <CheckCircle size={16} color={Colors.white} />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={() => {
                  setSelectedTransaction(transaction);
                  setShowRejectModal(true);
                }}
                disabled={isLoading}
              >
                <XCircle size={16} color={Colors.white} />
                <Text style={styles.actionButtonText}>Reject</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.viewButton]}
                onPress={() => setSelectedTransaction(transaction)}
              >
                <Eye size={16} color={Colors.white} />
                <Text style={styles.actionButtonText}>View</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
      
      {pendingApproval.length === 0 && (
        <View style={styles.emptyState}>
          <CheckCircle size={48} color={Colors.success} />
          <Text style={styles.emptyStateText}>No transactions pending approval</Text>
        </View>
      )}
    </View>
  );

  const renderFlagged = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Flagged Transactions ({flaggedTransactions.length})</Text>
      
      {flaggedTransactions.map(transaction => (
        <View key={transaction.id} style={styles.flaggedItem}>
          <View style={styles.flaggedHeader}>
            <Text style={styles.flaggedId}>#{transaction.id.slice(-8)}</Text>
            <Flag size={20} color={Colors.error} />
          </View>
          
          <Text style={styles.flaggedAmount}>
            {formatCurrency(transaction.amount, transaction.currency)}
          </Text>
          
          <Text style={styles.flaggedReason}>
            Reason: {transaction.flaggedReason}
          </Text>
          
          <Text style={styles.flaggedDate}>
            Flagged: {new Date(transaction.updatedAt).toLocaleString()}
          </Text>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.viewButton]}
            onPress={() => setSelectedTransaction(transaction)}
          >
            <Eye size={16} color={Colors.white} />
            <Text style={styles.actionButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      ))}
      
      {flaggedTransactions.length === 0 && (
        <View style={styles.emptyState}>
          <Shield size={48} color={Colors.success} />
          <Text style={styles.emptyStateText}>No flagged transactions</Text>
        </View>
      )}
    </View>
  );

  const renderAuditLog = () => {
    // Get audit entries from all escrow transactions
    const allAuditEntries = highRiskTransactions
      .flatMap(et => et.auditLog || [])
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 50);

    return (
      <View style={styles.tabContent}>
        <Text style={styles.tabTitle}>Audit Log (Last 50 entries)</Text>
        
        {allAuditEntries.map(entry => (
          <View key={entry.id} style={styles.auditItem}>
            <View style={styles.auditHeader}>
              <Text style={styles.auditAction}>{entry.action.replace(/_/g, ' ').toUpperCase()}</Text>
              <Text style={styles.auditTime}>
                {new Date(entry.timestamp).toLocaleString()}
              </Text>
            </View>
            
            <Text style={styles.auditPerformer}>
              By: {entry.performedBy} ({entry.performedByRole})
            </Text>
            
            {entry.details && Object.keys(entry.details).length > 0 && (
              <Text style={styles.auditDetails}>
                Details: {JSON.stringify(entry.details, null, 2)}
              </Text>
            )}
          </View>
        ))}
        
        {allAuditEntries.length === 0 && (
          <View style={styles.emptyState}>
            <FileText size={48} color={Colors.textLight} />
            <Text style={styles.emptyStateText}>No audit entries found</Text>
          </View>
        )}
      </View>
    );
  };

  const getRiskColor = (riskLevel?: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low': return Colors.success;
      case 'medium': return Colors.warning;
      case 'high': return Colors.error;
      default: return Colors.textLight;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <TrendingUp size={20} color={activeTab === 'overview' ? Colors.primary : Colors.textLight} />
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
          onPress={() => setActiveTab('pending')}
        >
          <Clock size={20} color={activeTab === 'pending' ? Colors.primary : Colors.textLight} />
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
            Pending ({pendingApproval.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'flagged' && styles.activeTab]}
          onPress={() => setActiveTab('flagged')}
        >
          <Flag size={20} color={activeTab === 'flagged' ? Colors.primary : Colors.textLight} />
          <Text style={[styles.tabText, activeTab === 'flagged' && styles.activeTabText]}>
            Flagged ({flaggedTransactions.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'audit' && styles.activeTab]}
          onPress={() => setActiveTab('audit')}
        >
          <FileText size={20} color={activeTab === 'audit' ? Colors.primary : Colors.textLight} />
          <Text style={[styles.tabText, activeTab === 'audit' && styles.activeTabText]}>
            Audit
          </Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.content}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'pending' && renderPendingApproval()}
        {activeTab === 'flagged' && renderFlagged()}
        {activeTab === 'audit' && renderAuditLog()}
      </ScrollView>
      
      {/* Reject Modal */}
      <Modal
        visible={showRejectModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reject Transaction</Text>
            <Text style={styles.modalSubtitle}>
              Please provide a reason for rejecting this transaction:
            </Text>
            
            <TextInput
              style={styles.textInput}
              placeholder="Enter rejection reason..."
              value={rejectReason}
              onChangeText={setRejectReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleRejectTransaction}
                disabled={!rejectReason.trim() || isLoading}
              >
                <Text style={styles.confirmButtonText}>Reject & Refund</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Transaction Details Modal */}
      <Modal
        visible={!!selectedTransaction && !showRejectModal}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTransaction(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailsModalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Transaction Details</Text>
              
              {selectedTransaction && (
                <View>
                  <Text style={styles.detailLabel}>Transaction ID:</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.id}</Text>
                  
                  <Text style={styles.detailLabel}>Amount:</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(selectedTransaction.amount, selectedTransaction.currency)}
                  </Text>
                  
                  <Text style={styles.detailLabel}>Commission:</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(selectedTransaction.commission, selectedTransaction.currency)}
                  </Text>
                  
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.status}</Text>
                  
                  <Text style={styles.detailLabel}>Risk Level:</Text>
                  <Text style={[styles.detailValue, { color: getRiskColor(selectedTransaction.releaseConditions.riskLevel) }]}>
                    {selectedTransaction.releaseConditions.riskLevel?.toUpperCase()}
                  </Text>
                  
                  <Text style={styles.detailLabel}>Risk Score:</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.riskScore}/100</Text>
                  
                  <Text style={styles.detailLabel}>Created:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedTransaction.createdAt).toLocaleString()}
                  </Text>
                  
                  {selectedTransaction.flaggedReason && (
                    <>
                      <Text style={styles.detailLabel}>Flagged Reason:</Text>
                      <Text style={styles.detailValue}>{selectedTransaction.flaggedReason}</Text>
                    </>
                  )}
                  
                  <Text style={styles.detailLabel}>Confirmations:</Text>
                  <Text style={styles.detailValue}>
                    Buyer: {selectedTransaction.confirmations.buyerConfirmed ? '✅' : '❌'}
                  </Text>
                  <Text style={styles.detailValue}>
                    Seller: {selectedTransaction.confirmations.sellerConfirmed ? '✅' : '❌'}
                  </Text>
                  <Text style={styles.detailValue}>
                    Admin: {selectedTransaction.confirmations.adminApproved ? '✅' : '❌'}
                  </Text>
                </View>
              )}
            </ScrollView>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.closeButton]}
              onPress={() => setSelectedTransaction(null)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.error,
    marginTop: 16,
    marginBottom: 8,
  },
  accessDeniedSubtext: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    marginLeft: 4,
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '500',
  },
  activeTabText: {
    color: Colors.primary,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  tabTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: Colors.text,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
  },
  recentTransactions: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: Colors.text,
  },
  transactionItem: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  transactionId: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  riskBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.white,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: Colors.textLight,
  },
  pendingItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pendingId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  pendingAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  pendingRisk: {
    fontSize: 14,
    color: Colors.warning,
    marginBottom: 4,
  },
  pendingDate: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 12,
  },
  pendingActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  approveButton: {
    backgroundColor: Colors.success,
  },
  rejectButton: {
    backgroundColor: Colors.error,
  },
  viewButton: {
    backgroundColor: Colors.info,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  flaggedItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  flaggedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  flaggedId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  flaggedAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  flaggedReason: {
    fontSize: 14,
    color: Colors.error,
    marginBottom: 4,
  },
  flaggedDate: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 12,
  },
  auditItem: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  auditAction: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  auditTime: {
    fontSize: 12,
    color: Colors.textLight,
  },
  auditPerformer: {
    fontSize: 12,
    color: Colors.text,
    marginBottom: 4,
  },
  auditDetails: {
    fontSize: 10,
    color: Colors.textLight,
    fontFamily: 'monospace',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 16,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  detailsModalContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    marginBottom: 16,
    minHeight: 80,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.divider,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  confirmButton: {
    backgroundColor: Colors.error,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
  closeButton: {
    backgroundColor: Colors.primary,
    marginTop: 16,
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.textLight,
  },
});