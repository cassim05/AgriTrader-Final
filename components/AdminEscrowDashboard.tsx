import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { 
  Shield, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp,
  Users,
  CreditCard,
  RefreshCw
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { usePayment } from '@/hooks/payment-store';
import { useAuth } from '@/hooks/auth-store';
import { EscrowTransaction, Transaction } from '@/types';
import { Button } from './Button';

interface AdminEscrowDashboardProps {
  onTransactionSelect?: (transaction: EscrowTransaction) => void;
}

export function AdminEscrowDashboard({ onTransactionSelect }: AdminEscrowDashboardProps) {
  const { user } = useAuth();
  const { 
    escrowTransactions, 
    transactions, 
    formatCurrency, 
    refundEscrowTransaction,
    confirmTransaction,
    isLoading 
  } = usePayment();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'held' | 'disputed' | 'expired'>('all');

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <View style={styles.unauthorizedContainer}>
        <Shield size={48} color={Colors.error} />
        <Text style={styles.unauthorizedText}>Admin access required</Text>
      </View>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    // In a real app, this would refresh data from the server
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getFilteredTransactions = () => {
    switch (selectedFilter) {
      case 'held':
        return escrowTransactions.filter(et => et.status === 'held');
      case 'disputed':
        return escrowTransactions.filter(et => et.status === 'disputed');
      case 'expired':
        return escrowTransactions.filter(et => 
          et.status === 'held' && new Date(et.autoReleaseDate) < new Date()
        );
      default:
        return escrowTransactions;
    }
  };

  const getEscrowStats = () => {
    const totalEscrow = escrowTransactions.reduce((sum, et) => sum + et.amount, 0);
    const heldTransactions = escrowTransactions.filter(et => et.status === 'held');
    const totalHeld = heldTransactions.reduce((sum, et) => sum + et.amount, 0);
    const disputedCount = escrowTransactions.filter(et => et.status === 'disputed').length;
    const completedCount = escrowTransactions.filter(et => et.status === 'released').length;
    const totalCommission = escrowTransactions
      .filter(et => et.status === 'released')
      .reduce((sum, et) => sum + et.commission, 0);

    return {
      totalEscrow,
      totalHeld,
      heldCount: heldTransactions.length,
      disputedCount,
      completedCount,
      totalCommission
    };
  };

  const handleForceRelease = async (escrowId: string) => {
    Alert.alert(
      'Force Release Funds',
      'Are you sure you want to manually release these escrow funds? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Release',
          style: 'destructive',
          onPress: async () => {
            const escrowTransaction = escrowTransactions.find(et => et.id === escrowId);
            if (escrowTransaction) {
              // Simulate admin confirmation for both parties
              await confirmTransaction(escrowId, 'admin', 'buyer');
              await confirmTransaction(escrowId, 'admin', 'seller');
            }
          }
        }
      ]
    );
  };

  const handleRefund = async (escrowId: string) => {
    Alert.alert(
      'Refund Transaction',
      'Enter the reason for refunding this transaction:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Refund',
          style: 'destructive',
          onPress: async () => {
            await refundEscrowTransaction(escrowId, 'Admin refund - dispute resolution');
          }
        }
      ]
    );
  };

  const stats = getEscrowStats();
  const filteredTransactions = getFilteredTransactions();

  const renderStatsCard = (title: string, value: string, icon: React.ReactNode, color: string) => (
    <View style={[styles.statsCard, { borderLeftColor: color }]}>
      <View style={styles.statsIcon}>
        {icon}
      </View>
      <View style={styles.statsContent}>
        <Text style={styles.statsValue}>{value}</Text>
        <Text style={styles.statsTitle}>{title}</Text>
      </View>
    </View>
  );

  const renderTransactionCard = (escrowTransaction: EscrowTransaction) => {
    const transaction = transactions.find(t => t.id === escrowTransaction.transactionId);
    const isExpired = new Date(escrowTransaction.autoReleaseDate) < new Date();
    const needsAttention = escrowTransaction.status === 'disputed' || isExpired;

    return (
      <TouchableOpacity
        key={escrowTransaction.id}
        style={[styles.transactionCard, needsAttention && styles.attentionCard]}
        onPress={() => onTransactionSelect?.(escrowTransaction)}
      >
        <View style={styles.transactionHeader}>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionAmount}>
              {formatCurrency(escrowTransaction.amount, escrowTransaction.currency)}
            </Text>
            <Text style={styles.transactionId}>ID: {escrowTransaction.id.slice(-8)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(escrowTransaction.status) }]}>
            <Text style={styles.statusText}>{escrowTransaction.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.transactionDetails}>
          <Text style={styles.detailText}>
            Buyer Confirmed: {escrowTransaction.confirmations.buyerConfirmed ? '✅' : '⏳'}
          </Text>
          <Text style={styles.detailText}>
            Seller Confirmed: {escrowTransaction.confirmations.sellerConfirmed ? '✅' : '⏳'}
          </Text>
          <Text style={styles.detailText}>
            Auto-release: {new Date(escrowTransaction.autoReleaseDate).toLocaleDateString()}
          </Text>
        </View>

        {escrowTransaction.status === 'held' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.releaseButton]}
              onPress={() => handleForceRelease(escrowTransaction.id)}
            >
              <CheckCircle size={16} color={Colors.white} />
              <Text style={styles.actionButtonText}>Force Release</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.refundButton]}
              onPress={() => handleRefund(escrowTransaction.id)}
            >
              <RefreshCw size={16} color={Colors.white} />
              <Text style={styles.actionButtonText}>Refund</Text>
            </TouchableOpacity>
          </View>
        )}

        {isExpired && escrowTransaction.status === 'held' && (
          <View style={styles.warningBanner}>
            <AlertTriangle size={16} color={Colors.warning} />
            <Text style={styles.warningText}>Transaction expired - requires admin action</Text>
          </View>
        )}
      </TouchableOpacity>
    );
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

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Escrow Management Dashboard</Text>
        <Text style={styles.subtitle}>Monitor and manage all escrow transactions</Text>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        {renderStatsCard(
          'Total in Escrow',
          formatCurrency(stats.totalHeld, 'USD'),
          <DollarSign size={24} color={Colors.primary} />,
          Colors.primary
        )}
        {renderStatsCard(
          'Held Transactions',
          stats.heldCount.toString(),
          <Clock size={24} color={Colors.warning} />,
          Colors.warning
        )}
        {renderStatsCard(
          'Disputed',
          stats.disputedCount.toString(),
          <AlertTriangle size={24} color={Colors.error} />,
          Colors.error
        )}
        {renderStatsCard(
          'Commission Earned',
          formatCurrency(stats.totalCommission, 'USD'),
          <TrendingUp size={24} color={Colors.success} />,
          Colors.success
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {[
          { key: 'all', label: 'All' },
          { key: 'held', label: 'Held' },
          { key: 'disputed', label: 'Disputed' },
          { key: 'expired', label: 'Expired' }
        ].map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterTab,
              selectedFilter === filter.key && styles.activeFilterTab
            ]}
            onPress={() => setSelectedFilter(filter.key as any)}
          >
            <Text style={[
              styles.filterTabText,
              selectedFilter === filter.key && styles.activeFilterTabText
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Transactions List */}
      <View style={styles.transactionsContainer}>
        <Text style={styles.sectionTitle}>
          Escrow Transactions ({filteredTransactions.length})
        </Text>
        
        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Shield size={48} color={Colors.textLight} />
            <Text style={styles.emptyStateText}>No transactions found</Text>
          </View>
        ) : (
          filteredTransactions.map(renderTransactionCard)
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textLight,
  },
  statsContainer: {
    padding: 20,
    gap: 12,
  },
  statsCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsIcon: {
    marginRight: 16,
  },
  statsContent: {
    flex: 1,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  statsTitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  activeFilterTab: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTabText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '500',
  },
  activeFilterTabText: {
    color: Colors.white,
  },
  transactionsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  attentionCard: {
    borderWidth: 2,
    borderColor: Colors.warning,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  transactionId: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.white,
  },
  transactionDetails: {
    marginBottom: 12,
    gap: 4,
  },
  detailText: {
    fontSize: 14,
    color: Colors.textLight,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  releaseButton: {
    backgroundColor: Colors.success,
  },
  refundButton: {
    backgroundColor: Colors.error,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  warningText: {
    fontSize: 12,
    color: Colors.warning,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 12,
  },
  unauthorizedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  unauthorizedText: {
    fontSize: 18,
    color: Colors.error,
    marginTop: 16,
    fontWeight: '600',
  },
});