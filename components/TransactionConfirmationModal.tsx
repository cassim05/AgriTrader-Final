import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { X, CheckCircle, Clock, Shield, AlertTriangle } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { usePayment } from '@/hooks/payment-store';
import { useAuth } from '@/hooks/auth-store';
import { EscrowTransaction, Transaction } from '@/types';
import { Button } from './Button';

interface TransactionConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  escrowTransaction: EscrowTransaction;
  userType: 'buyer' | 'seller';
  onConfirmed?: () => void;
}

export function TransactionConfirmationModal({
  visible,
  onClose,
  escrowTransaction,
  userType,
  onConfirmed,
}: TransactionConfirmationModalProps) {
  const { user } = useAuth();
  const { confirmTransaction, isLoading, formatCurrency } = usePayment();
  const [step, setStep] = useState<'confirm' | 'success'>('confirm');

  const isUserConfirmed = userType === 'buyer' 
    ? escrowTransaction.confirmations.buyerConfirmed
    : escrowTransaction.confirmations.sellerConfirmed;

  const otherPartyConfirmed = userType === 'buyer'
    ? escrowTransaction.confirmations.sellerConfirmed
    : escrowTransaction.confirmations.buyerConfirmed;

  const bothConfirmed = escrowTransaction.confirmations.buyerConfirmed && 
                       escrowTransaction.confirmations.sellerConfirmed;

  const handleConfirm = async () => {
    if (!user) return;

    Alert.alert(
      'Confirm Transaction',
      `Are you sure you want to confirm this transaction? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'default',
          onPress: async () => {
            const result = await confirmTransaction(
              escrowTransaction.id,
              user.id,
              userType
            );

            if (result.success) {
              setStep('success');
              onConfirmed?.();
              
              setTimeout(() => {
                onClose();
                setStep('confirm');
              }, 2000);
            }
          }
        }
      ]
    );
  };

  const renderConfirmationStep = () => (
    <ScrollView style={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Complete Transaction</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.transactionInfo}>
        <View style={styles.iconContainer}>
          <Shield size={32} color={Colors.primary} />
        </View>
        
        <Text style={styles.transactionTitle}>
          Transaction Amount: {formatCurrency(escrowTransaction.amount, escrowTransaction.currency)}
        </Text>
        
        <Text style={styles.transactionDescription}>
          {userType === 'buyer' 
            ? 'Confirm that you have received the animal and are satisfied with the transaction.'
            : 'Confirm that you have delivered the animal to the buyer.'
          }
        </Text>
      </View>

      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Transaction Status</Text>
        
        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            {isUserConfirmed ? (
              <CheckCircle size={20} color={Colors.success} />
            ) : (
              <Clock size={20} color={Colors.warning} />
            )}
          </View>
          <Text style={styles.statusText}>
            {userType === 'buyer' ? 'Buyer' : 'Seller'} Confirmation: {isUserConfirmed ? 'Confirmed' : 'Pending'}
          </Text>
        </View>

        <View style={styles.statusItem}>
          <View style={styles.statusIcon}>
            {otherPartyConfirmed ? (
              <CheckCircle size={20} color={Colors.success} />
            ) : (
              <Clock size={20} color={Colors.warning} />
            )}
          </View>
          <Text style={styles.statusText}>
            {userType === 'buyer' ? 'Seller' : 'Buyer'} Confirmation: {otherPartyConfirmed ? 'Confirmed' : 'Pending'}
          </Text>
        </View>
      </View>

      {!bothConfirmed && (
        <View style={styles.escrowInfo}>
          <View style={styles.escrowHeader}>
            <AlertTriangle size={20} color={Colors.warning} />
            <Text style={styles.escrowTitle}>Escrow Protection Active</Text>
          </View>
          <Text style={styles.escrowDescription}>
            Funds are safely held in escrow. Once both parties confirm, the seller receives 95% and AgriTrader keeps 5% commission.
          </Text>
          
          <View style={styles.paymentBreakdown}>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Seller receives:</Text>
              <Text style={styles.breakdownAmount}>
                {formatCurrency(escrowTransaction.amount - escrowTransaction.commission, escrowTransaction.currency)}
              </Text>
            </View>
            <View style={styles.breakdownItem}>
              <Text style={styles.breakdownLabel}>Commission (5%):</Text>
              <Text style={styles.breakdownAmount}>
                {formatCurrency(escrowTransaction.commission, escrowTransaction.currency)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {!isUserConfirmed && (
        <Button
          title={`Confirm as ${userType === 'buyer' ? 'Buyer' : 'Seller'}`}
          onPress={handleConfirm}
          loading={isLoading}
          style={styles.confirmButton}
          testID="confirm-transaction-button"
        />
      )}

      {isUserConfirmed && !otherPartyConfirmed && (
        <View style={styles.waitingMessage}>
          <Clock size={24} color={Colors.warning} />
          <Text style={styles.waitingText}>
            Waiting for {userType === 'buyer' ? 'seller' : 'buyer'} confirmation...
          </Text>
        </View>
      )}
    </ScrollView>
  );

  const renderSuccessStep = () => (
    <View style={styles.successContainer}>
      <View style={styles.successIcon}>
        <CheckCircle size={80} color={Colors.success} />
      </View>
      <Text style={styles.successTitle}>
        {bothConfirmed ? 'Transaction Completed!' : 'Confirmation Recorded!'}
      </Text>
      <Text style={styles.successMessage}>
        {bothConfirmed 
          ? 'Funds have been released to the seller. Thank you for using AgriTrader!'
          : `Your confirmation has been recorded. ${userType === 'buyer' ? 'Seller' : 'Buyer'} confirmation is still pending.`
        }
      </Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {step === 'confirm' && renderConfirmationStep()}
        {step === 'success' && renderSuccessStep()}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  transactionInfo: {
    alignItems: 'center',
    padding: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  transactionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  transactionDescription: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
  statusSection: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 15,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIcon: {
    marginRight: 12,
  },
  statusText: {
    fontSize: 14,
    color: Colors.text,
  },
  escrowInfo: {
    margin: 20,
    padding: 20,
    backgroundColor: Colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.warning + '20',
  },
  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  escrowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.warning,
    marginLeft: 8,
  },
  escrowDescription: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
    marginBottom: 15,
  },
  paymentBreakdown: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    paddingTop: 15,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  breakdownLabel: {
    fontSize: 14,
    color: Colors.textLight,
  },
  breakdownAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  confirmButton: {
    margin: 20,
    backgroundColor: Colors.success,
  },
  waitingMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    margin: 20,
    backgroundColor: Colors.warning + '10',
    borderRadius: 8,
  },
  waitingText: {
    fontSize: 14,
    color: Colors.warning,
    marginLeft: 10,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  successIcon: {
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 15,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
});