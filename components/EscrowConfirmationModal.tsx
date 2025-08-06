import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView
} from 'react-native';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Shield, 
  AlertTriangle,
  User,
  DollarSign
} from 'lucide-react-native';
import { usePayment } from '@/hooks/payment-store';
import { useAuth } from '@/hooks/auth-store';
import { Colors } from '@/constants/colors';
import { EscrowTransaction } from '@/types';

interface EscrowConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  escrowTransaction: EscrowTransaction;
  userType: 'buyer' | 'seller';
}

export function EscrowConfirmationModal({
  visible,
  onClose,
  escrowTransaction,
  userType
}: EscrowConfirmationModalProps) {
  const { confirmTransaction, isLoading, formatCurrency } = usePayment();
  const { user } = useAuth();
  
  const [notes, setNotes] = useState<string>('');
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);

  const isAlreadyConfirmed = userType === 'buyer' 
    ? escrowTransaction.confirmations.buyerConfirmed
    : escrowTransaction.confirmations.sellerConfirmed;

  const otherPartyConfirmed = userType === 'buyer'
    ? escrowTransaction.confirmations.sellerConfirmed
    : escrowTransaction.confirmations.buyerConfirmed;

  const canConfirm = !isAlreadyConfirmed && 
    escrowTransaction.status === 'held' &&
    (!escrowTransaction.releaseConditions.requiresAdminApproval || escrowTransaction.confirmations.adminApproved);

  const handleConfirm = async () => {
    if (!user) return;

    try {
      const result = await confirmTransaction(escrowTransaction.id, user.id, userType);
      
      if (result.success) {
        Alert.alert(
          'Transaction Confirmed',
          result.released 
            ? 'Both parties have confirmed! Funds have been released to the seller.'
            : 'Your confirmation has been recorded. Waiting for the other party to confirm.',
          [{ text: 'OK', onPress: onClose }]
        );
      } else {
        Alert.alert('Error', result.error || 'Failed to confirm transaction');
      }
    } catch (error) {
      console.error('Confirmation error:', error);
      Alert.alert('Error', 'Failed to confirm transaction. Please try again.');
    }
    
    setShowConfirmDialog(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'held': return Colors.warning;
      case 'released': return Colors.success;
      case 'disputed': return Colors.error;
      case 'refunded': return Colors.info;
      default: return Colors.textLight;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'held': return <Clock size={20} color={Colors.warning} />;
      case 'released': return <CheckCircle size={20} color={Colors.success} />;
      case 'disputed': return <AlertTriangle size={20} color={Colors.error} />;
      case 'refunded': return <XCircle size={20} color={Colors.info} />;
      default: return <Shield size={20} color={Colors.textLight} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Shield size={24} color={Colors.primary} />
            <Text style={styles.headerTitle}>Escrow Confirmation</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <XCircle size={24} color={Colors.textLight} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Transaction Status */}
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              {getStatusIcon(escrowTransaction.status)}
              <Text style={[styles.statusText, { color: getStatusColor(escrowTransaction.status) }]}>
                {escrowTransaction.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
            <Text style={styles.statusDescription}>
              {escrowTransaction.status === 'held' && 'Funds are securely held in escrow'}
              {escrowTransaction.status === 'released' && 'Funds have been released to the seller'}
              {escrowTransaction.status === 'disputed' && 'Transaction is under dispute review'}
              {escrowTransaction.status === 'refunded' && 'Funds have been refunded to the buyer'}
            </Text>
          </View>

          {/* Transaction Details */}
          <View style={styles.detailsCard}>
            <Text style={styles.cardTitle}>Transaction Details</Text>
            
            <View style={styles.detailRow}>
              <DollarSign size={16} color={Colors.textLight} />
              <Text style={styles.detailLabel}>Amount:</Text>
              <Text style={styles.detailValue}>
                {formatCurrency(escrowTransaction.amount, escrowTransaction.currency)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Shield size={16} color={Colors.textLight} />
              <Text style={styles.detailLabel}>Commission:</Text>
              <Text style={styles.detailValue}>
                {formatCurrency(escrowTransaction.commission, escrowTransaction.currency)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <User size={16} color={Colors.textLight} />
              <Text style={styles.detailLabel}>Seller receives:</Text>
              <Text style={[styles.detailValue, styles.sellerAmount]}>
                {formatCurrency(escrowTransaction.amount - escrowTransaction.commission, escrowTransaction.currency)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Clock size={16} color={Colors.textLight} />
              <Text style={styles.detailLabel}>Auto-release:</Text>
              <Text style={styles.detailValue}>
                {formatDate(escrowTransaction.autoReleaseDate)}
              </Text>
            </View>
          </View>

          {/* Confirmation Status */}
          <View style={styles.confirmationCard}>
            <Text style={styles.cardTitle}>Confirmation Status</Text>
            
            <View style={styles.confirmationRow}>
              <View style={styles.confirmationUser}>
                <User size={16} color={Colors.textLight} />
                <Text style={styles.confirmationLabel}>Buyer</Text>
              </View>
              <View style={styles.confirmationStatus}>
                {escrowTransaction.confirmations.buyerConfirmed ? (
                  <CheckCircle size={20} color={Colors.success} />
                ) : (
                  <Clock size={20} color={Colors.warning} />
                )}
                <Text style={[
                  styles.confirmationText,
                  { color: escrowTransaction.confirmations.buyerConfirmed ? Colors.success : Colors.warning }
                ]}>
                  {escrowTransaction.confirmations.buyerConfirmed ? 'Confirmed' : 'Pending'}
                </Text>
              </View>
            </View>

            <View style={styles.confirmationRow}>
              <View style={styles.confirmationUser}>
                <User size={16} color={Colors.textLight} />
                <Text style={styles.confirmationLabel}>Seller</Text>
              </View>
              <View style={styles.confirmationStatus}>
                {escrowTransaction.confirmations.sellerConfirmed ? (
                  <CheckCircle size={20} color={Colors.success} />
                ) : (
                  <Clock size={20} color={Colors.warning} />
                )}
                <Text style={[
                  styles.confirmationText,
                  { color: escrowTransaction.confirmations.sellerConfirmed ? Colors.success : Colors.warning }
                ]}>
                  {escrowTransaction.confirmations.sellerConfirmed ? 'Confirmed' : 'Pending'}
                </Text>
              </View>
            </View>

            {escrowTransaction.releaseConditions.requiresAdminApproval && (
              <View style={styles.confirmationRow}>
                <View style={styles.confirmationUser}>
                  <Shield size={16} color={Colors.textLight} />
                  <Text style={styles.confirmationLabel}>Admin</Text>
                </View>
                <View style={styles.confirmationStatus}>
                  {escrowTransaction.confirmations.adminApproved ? (
                    <CheckCircle size={20} color={Colors.success} />
                  ) : (
                    <Clock size={20} color={Colors.warning} />
                  )}
                  <Text style={[
                    styles.confirmationText,
                    { color: escrowTransaction.confirmations.adminApproved ? Colors.success : Colors.warning }
                  ]}>
                    {escrowTransaction.confirmations.adminApproved ? 'Approved' : 'Pending'}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Confirmation Instructions */}
          {canConfirm && (
            <View style={styles.instructionsCard}>
              <Text style={styles.cardTitle}>Confirmation Required</Text>
              <Text style={styles.instructionsText}>
                {userType === 'buyer' 
                  ? 'Please confirm that you have received the animal/item as described and are satisfied with the transaction.'
                  : 'Please confirm that you have delivered the animal/item to the buyer and the transaction is complete.'
                }
              </Text>
              
              {otherPartyConfirmed && (
                <View style={styles.urgentNotice}>
                  <AlertTriangle size={16} color={Colors.warning} />
                  <Text style={styles.urgentText}>
                    The other party has already confirmed. Once you confirm, funds will be released immediately.
                  </Text>
                </View>
              )}
            </View>
          )}

          {isAlreadyConfirmed && (
            <View style={styles.alreadyConfirmedCard}>
              <CheckCircle size={24} color={Colors.success} />
              <Text style={styles.alreadyConfirmedText}>
                You have already confirmed this transaction.
              </Text>
              <Text style={styles.alreadyConfirmedSubtext}>
                {otherPartyConfirmed 
                  ? 'Both parties have confirmed. Funds have been released.'
                  : 'Waiting for the other party to confirm.'
                }
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        {canConfirm && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => setShowConfirmDialog(true)}
              disabled={isLoading}
            >
              <CheckCircle size={20} color={Colors.white} />
              <Text style={styles.confirmButtonText}>
                {isLoading ? 'Confirming...' : 'Confirm Transaction'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Confirmation Dialog */}
      <Modal
        visible={showConfirmDialog}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmDialog(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogContainer}>
            <Text style={styles.dialogTitle}>Confirm Transaction</Text>
            <Text style={styles.dialogMessage}>
              Are you sure you want to confirm this transaction? This action cannot be undone.
            </Text>
            
            <TextInput
              style={styles.notesInput}
              placeholder="Optional notes (visible to admin)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirmDialog(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.confirmDialogButton}
                onPress={handleConfirm}
                disabled={isLoading}
              >
                <Text style={styles.confirmDialogButtonText}>
                  {isLoading ? 'Confirming...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusDescription: {
    fontSize: 14,
    color: Colors.textLight,
  },
  detailsCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textLight,
    marginLeft: 8,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  sellerAmount: {
    color: Colors.success,
    fontWeight: '600',
  },
  confirmationCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  confirmationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  confirmationUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confirmationLabel: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 8,
  },
  confirmationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confirmationText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  instructionsCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  instructionsText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  urgentNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.warning + '20',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  urgentText: {
    fontSize: 13,
    color: Colors.warning,
    marginLeft: 8,
    flex: 1,
  },
  alreadyConfirmedCard: {
    backgroundColor: Colors.success + '20',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  alreadyConfirmedText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.success,
    marginTop: 8,
    textAlign: 'center',
  },
  alreadyConfirmedSubtext: {
    fontSize: 14,
    color: Colors.success,
    marginTop: 4,
    textAlign: 'center',
  },
  actions: {
    padding: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  confirmButton: {
    backgroundColor: Colors.success,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  dialogOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  dialogMessage: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: Colors.text,
    marginBottom: 20,
    textAlignVertical: 'top',
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: '500',
  },
  confirmDialogButton: {
    flex: 1,
    backgroundColor: Colors.success,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  confirmDialogButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});