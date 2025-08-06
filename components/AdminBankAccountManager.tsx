import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Switch
} from 'react-native';
import { 
  Building2, 
  Plus, 
  Edit3, 
  Trash2, 
  Shield, 
  CheckCircle,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { Colors } from '@/constants/colors';
import { CompanyBankAccount } from '@/types';

interface AdminBankAccountManagerProps {
  visible: boolean;
  onClose: () => void;
}

export function AdminBankAccountManager({
  visible,
  onClose
}: AdminBankAccountManagerProps) {
  const { user, hasPermission } = useAuth();
  
  const [bankAccounts, setBankAccounts] = useState<CompanyBankAccount[]>([
    {
      id: 'acc_1',
      accountName: 'AgriTrader Commission Account',
      accountNumber: '****1234',
      bankName: 'First National Bank',
      routingNumber: '123456789',
      swiftCode: 'FNBZAJJ',
      currency: 'ZAR',
      isActive: true,
      isDefault: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: 'superadmin@agritrader.com'
    },
    {
      id: 'acc_2',
      accountName: 'AgriTrader USD Account',
      accountNumber: '****5678',
      bankName: 'Standard Bank',
      routingNumber: '987654321',
      swiftCode: 'SBZAZAJJ',
      currency: 'USD',
      isActive: true,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: 'superadmin@agritrader.com'
    }
  ]);
  
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingAccount, setEditingAccount] = useState<CompanyBankAccount | null>(null);
  const [showAccountNumbers, setShowAccountNumbers] = useState<boolean>(false);
  
  // Form state
  const [formData, setFormData] = useState({
    accountName: '',
    accountNumber: '',
    bankName: '',
    routingNumber: '',
    swiftCode: '',
    currency: 'ZAR',
    isActive: true,
    isDefault: false
  });

  const canManageBankAccounts = hasPermission('banking', 'update') || user?.role === 'superadmin';

  const resetForm = () => {
    setFormData({
      accountName: '',
      accountNumber: '',
      bankName: '',
      routingNumber: '',
      swiftCode: '',
      currency: 'ZAR',
      isActive: true,
      isDefault: false
    });
  };

  const handleAddAccount = () => {
    if (!canManageBankAccounts) {
      Alert.alert('Access Denied', 'You do not have permission to manage bank accounts');
      return;
    }
    resetForm();
    setEditingAccount(null);
    setShowAddModal(true);
  };

  const handleEditAccount = (account: CompanyBankAccount) => {
    if (!canManageBankAccounts) {
      Alert.alert('Access Denied', 'You do not have permission to manage bank accounts');
      return;
    }
    
    setFormData({
      accountName: account.accountName,
      accountNumber: account.accountNumber.replace('****', ''),
      bankName: account.bankName,
      routingNumber: account.routingNumber || '',
      swiftCode: account.swiftCode || '',
      currency: account.currency,
      isActive: account.isActive,
      isDefault: account.isDefault
    });
    setEditingAccount(account);
    setShowAddModal(true);
  };

  const handleSaveAccount = () => {
    if (!formData.accountName.trim() || !formData.accountNumber.trim() || !formData.bankName.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const accountData: CompanyBankAccount = {
      id: editingAccount?.id || `acc_${Date.now()}`,
      accountName: formData.accountName.trim(),
      accountNumber: formData.accountNumber.trim(),
      bankName: formData.bankName.trim(),
      routingNumber: formData.routingNumber.trim() || undefined,
      swiftCode: formData.swiftCode.trim() || undefined,
      currency: formData.currency,
      isActive: formData.isActive,
      isDefault: formData.isDefault,
      createdAt: editingAccount?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: user?.email || 'unknown'
    };

    if (editingAccount) {
      // Update existing account
      setBankAccounts(prev => prev.map(acc => 
        acc.id === editingAccount.id ? accountData : acc
      ));
      Alert.alert('Success', 'Bank account updated successfully');
    } else {
      // Add new account
      setBankAccounts(prev => [...prev, accountData]);
      Alert.alert('Success', 'Bank account added successfully');
    }

    // If this is set as default, remove default from others
    if (formData.isDefault) {
      setBankAccounts(prev => prev.map(acc => 
        acc.id === accountData.id ? acc : { ...acc, isDefault: false }
      ));
    }

    setShowAddModal(false);
    resetForm();
    setEditingAccount(null);
  };

  const handleDeleteAccount = (account: CompanyBankAccount) => {
    if (!canManageBankAccounts) {
      Alert.alert('Access Denied', 'You do not have permission to manage bank accounts');
      return;
    }

    if (account.isDefault) {
      Alert.alert('Error', 'Cannot delete the default bank account. Please set another account as default first.');
      return;
    }

    Alert.alert(
      'Delete Bank Account',
      `Are you sure you want to delete "${account.accountName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setBankAccounts(prev => prev.filter(acc => acc.id !== account.id));
            Alert.alert('Success', 'Bank account deleted successfully');
          }
        }
      ]
    );
  };

  const handleSetDefault = (account: CompanyBankAccount) => {
    if (!canManageBankAccounts) {
      Alert.alert('Access Denied', 'You do not have permission to manage bank accounts');
      return;
    }

    setBankAccounts(prev => prev.map(acc => ({
      ...acc,
      isDefault: acc.id === account.id,
      updatedAt: acc.id === account.id ? new Date().toISOString() : acc.updatedAt,
      lastModifiedBy: acc.id === account.id ? (user?.email || 'unknown') : acc.lastModifiedBy
    })));

    Alert.alert('Success', `"${account.accountName}" is now the default commission account`);
  };

  const maskAccountNumber = (accountNumber: string) => {
    if (showAccountNumbers) return accountNumber;
    return `****${accountNumber.slice(-4)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!canManageBankAccounts) {
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Access Denied</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <XCircle size={24} color={Colors.textLight} />
            </TouchableOpacity>
          </View>
          <View style={styles.accessDenied}>
            <Shield size={48} color={Colors.error} />
            <Text style={styles.accessDeniedText}>
              You do not have permission to manage bank accounts
            </Text>
            <TouchableOpacity style={styles.backButton} onPress={onClose}>
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Building2 size={24} color={Colors.primary} />
            <Text style={styles.headerTitle}>Bank Account Management</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <XCircle size={24} color={Colors.textLight} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.securityNotice}>
            <Shield size={16} color={Colors.warning} />
            <Text style={styles.securityText}>
              🔒 Bank account information is encrypted and only accessible to authorized personnel
            </Text>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddAccount}
            >
              <Plus size={20} color={Colors.white} />
              <Text style={styles.addButtonText}>Add Bank Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toggleButton}
              onPress={() => setShowAccountNumbers(!showAccountNumbers)}
            >
              {showAccountNumbers ? (
                <EyeOff size={20} color={Colors.textLight} />
              ) : (
                <Eye size={20} color={Colors.textLight} />
              )}
              <Text style={styles.toggleButtonText}>
                {showAccountNumbers ? 'Hide' : 'Show'} Account Numbers
              </Text>
            </TouchableOpacity>
          </View>

          {bankAccounts.map((account) => (
            <View key={account.id} style={styles.accountCard}>
              <View style={styles.accountHeader}>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.accountName}</Text>
                  {account.isDefault && (
                    <View style={styles.defaultBadge}>
                      <CheckCircle size={12} color={Colors.success} />
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  )}
                </View>
                <View style={styles.accountActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditAccount(account)}
                  >
                    <Edit3 size={16} color={Colors.primary} />
                  </TouchableOpacity>
                  {!account.isDefault && (
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteAccount(account)}
                    >
                      <Trash2 size={16} color={Colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={styles.accountDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Bank:</Text>
                  <Text style={styles.detailValue}>{account.bankName}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Account:</Text>
                  <Text style={styles.detailValue}>{maskAccountNumber(account.accountNumber)}</Text>
                </View>
                {account.routingNumber && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Routing:</Text>
                    <Text style={styles.detailValue}>{account.routingNumber}</Text>
                  </View>
                )}
                {account.swiftCode && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>SWIFT:</Text>
                    <Text style={styles.detailValue}>{account.swiftCode}</Text>
                  </View>
                )}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Currency:</Text>
                  <Text style={styles.detailValue}>{account.currency}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Text style={[
                    styles.detailValue,
                    { color: account.isActive ? Colors.success : Colors.error }
                  ]}>
                    {account.isActive ? 'Active' : 'Inactive'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Last Modified:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(account.updatedAt)} by {account.lastModifiedBy}
                  </Text>
                </View>
              </View>

              {!account.isDefault && account.isActive && (
                <TouchableOpacity
                  style={styles.setDefaultButton}
                  onPress={() => handleSetDefault(account)}
                >
                  <Text style={styles.setDefaultButtonText}>Set as Default</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingAccount ? 'Edit Bank Account' : 'Add Bank Account'}
            </Text>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.accountName}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, accountName: text }))}
                  placeholder="e.g., AgriTrader Commission Account"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bank Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.bankName}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, bankName: text }))}
                  placeholder="e.g., First National Bank"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Account Number *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.accountNumber}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, accountNumber: text }))}
                  placeholder="Full account number"
                  secureTextEntry={!showAccountNumbers}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Routing Number</Text>
                <TextInput
                  style={styles.input}
                  value={formData.routingNumber}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, routingNumber: text }))}
                  placeholder="Bank routing number"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>SWIFT Code</Text>
                <TextInput
                  style={styles.input}
                  value={formData.swiftCode}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, swiftCode: text }))}
                  placeholder="International SWIFT code"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Currency</Text>
                <View style={styles.currencyButtons}>
                  {['ZAR', 'USD', 'EUR', 'GBP'].map((currency) => (
                    <TouchableOpacity
                      key={currency}
                      style={[
                        styles.currencyButton,
                        formData.currency === currency && styles.currencyButtonActive
                      ]}
                      onPress={() => setFormData(prev => ({ ...prev, currency }))}
                    >
                      <Text style={[
                        styles.currencyButtonText,
                        formData.currency === currency && styles.currencyButtonTextActive
                      ]}>
                        {currency}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.switchGroup}>
                <Text style={styles.switchLabel}>Active Account</Text>
                <Switch
                  value={formData.isActive}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, isActive: value }))}
                  trackColor={{ false: Colors.divider, true: Colors.primaryLight }}
                  thumbColor={formData.isActive ? Colors.primary : Colors.textLight}
                />
              </View>

              <View style={styles.switchGroup}>
                <Text style={styles.switchLabel}>Set as Default</Text>
                <Switch
                  value={formData.isDefault}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, isDefault: value }))}
                  trackColor={{ false: Colors.divider, true: Colors.success + '20' }}
                  thumbColor={formData.isDefault ? Colors.success : Colors.textLight}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveAccount}
              >
                <Text style={styles.saveButtonText}>
                  {editingAccount ? 'Update' : 'Add'} Account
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
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning + '20',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
  },
  securityText: {
    fontSize: 13,
    color: Colors.warning,
    marginLeft: 8,
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  toggleButton: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  toggleButtonText: {
    color: Colors.textLight,
    fontSize: 14,
    marginLeft: 8,
  },
  accountCard: {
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
  accountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success + '20',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  defaultText: {
    fontSize: 12,
    color: Colors.success,
    marginLeft: 4,
    fontWeight: '500',
  },
  accountActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  accountDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.textLight,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  setDefaultButton: {
    backgroundColor: Colors.success + '20',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  setDefaultButtonText: {
    color: Colors.success,
    fontSize: 14,
    fontWeight: '600',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  accessDeniedText: {
    fontSize: 16,
    color: Colors.error,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  modalContent: {
    padding: 20,
    maxHeight: 400,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
  },
  currencyButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  currencyButton: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  currencyButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  currencyButtonText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  currencyButtonTextActive: {
    color: Colors.white,
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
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
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});