import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView,
  Modal,
  Image
} from 'react-native';
import { 
  Heart, 
  Calendar, 
  FileText, 
  Phone, 
  MapPin,
  ChevronDown,
  ChevronUp,
  Shield,
  X
} from 'lucide-react-native';
import { AnimalHealthRecord } from '@/types';
import { Colors } from '@/constants/colors';

interface HealthRecordCardProps {
  healthRecord: AnimalHealthRecord;
  editable?: boolean;
  onEdit?: () => void;
}

export const HealthRecordCard: React.FC<HealthRecordCardProps> = ({
  healthRecord,
  editable = false,
  onEdit,
}) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const [showCertificate, setShowCertificate] = useState<boolean>(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isVaccinationDue = (nextDue?: string) => {
    if (!nextDue) return false;
    const dueDate = new Date(nextDue);
    const now = new Date();
    const diffInDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffInDays <= 30;
  };

  const getVaccinationStatus = (nextDue?: string) => {
    if (!nextDue) return { text: 'Complete', color: Colors.success };
    
    const dueDate = new Date(nextDue);
    const now = new Date();
    const diffInDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 0) return { text: 'Overdue', color: Colors.error };
    if (diffInDays <= 30) return { text: 'Due Soon', color: Colors.warning };
    return { text: 'Up to Date', color: Colors.success };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Heart size={20} color={Colors.primary} />
          <Text style={styles.title}>Health Record</Text>
        </View>
        <TouchableOpacity
          onPress={() => setExpanded(!expanded)}
          style={styles.expandButton}
        >
          {expanded ? (
            <ChevronUp size={20} color={Colors.textLight} />
          ) : (
            <ChevronDown size={20} color={Colors.textLight} />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Calendar size={16} color={Colors.textLight} />
          <Text style={styles.summaryText}>
            Last checkup: {formatDate(healthRecord.lastCheckup)}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Shield size={16} color={Colors.textLight} />
          <Text style={styles.summaryText}>
            {healthRecord.vaccinations.length} vaccinations recorded
          </Text>
        </View>
      </View>

      {expanded && (
        <View style={styles.expandedContent}>
          {/* Vaccinations Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vaccinations</Text>
            {healthRecord.vaccinations.map((vaccination, index) => {
              const status = getVaccinationStatus(vaccination.nextDue);
              return (
                <View key={index} style={styles.vaccinationItem}>
                  <View style={styles.vaccinationHeader}>
                    <Text style={styles.vaccinationName}>{vaccination.name}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
                      <Text style={[styles.statusText, { color: status.color }]}>
                        {status.text}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.vaccinationDate}>
                    Given: {formatDate(vaccination.date)}
                  </Text>
                  {vaccination.nextDue && (
                    <Text style={styles.vaccinationDue}>
                      Next due: {formatDate(vaccination.nextDue)}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>

          {/* Medical History Section */}
          {healthRecord.medicalHistory.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Medical History</Text>
              {healthRecord.medicalHistory.map((record, index) => (
                <View key={index} style={styles.medicalItem}>
                  <View style={styles.medicalHeader}>
                    <Text style={styles.medicalCondition}>{record.condition}</Text>
                    <Text style={styles.medicalDate}>{formatDate(record.date)}</Text>
                  </View>
                  <Text style={styles.medicalTreatment}>{record.treatment}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Veterinarian Info Section */}
          {healthRecord.veterinarianInfo && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Veterinarian</Text>
              <View style={styles.vetInfo}>
                <Text style={styles.vetName}>{healthRecord.veterinarianInfo.name}</Text>
                <View style={styles.vetDetail}>
                  <MapPin size={14} color={Colors.textLight} />
                  <Text style={styles.vetText}>{healthRecord.veterinarianInfo.clinic}</Text>
                </View>
                <View style={styles.vetDetail}>
                  <Phone size={14} color={Colors.textLight} />
                  <Text style={styles.vetText}>{healthRecord.veterinarianInfo.phone}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Health Certificate */}
          {healthRecord.healthCertificate && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Health Certificate</Text>
              <TouchableOpacity
                style={styles.certificateButton}
                onPress={() => setShowCertificate(true)}
              >
                <FileText size={20} color={Colors.primary} />
                <Text style={styles.certificateText}>View Certificate</Text>
              </TouchableOpacity>
            </View>
          )}

          {editable && (
            <TouchableOpacity style={styles.editButton} onPress={onEdit}>
              <Text style={styles.editButtonText}>Edit Health Record</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Certificate Modal */}
      <Modal
        visible={showCertificate}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCertificate(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Health Certificate</Text>
            <TouchableOpacity
              onPress={() => setShowCertificate(false)}
              style={styles.closeButton}
            >
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            {healthRecord.healthCertificate && (
              <Image
                source={{ uri: healthRecord.healthCertificate }}
                style={styles.certificateImage}
                resizeMode="contain"
              />
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  expandButton: {
    padding: 4,
  },
  summary: {
    gap: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryText: {
    fontSize: 14,
    color: Colors.textLight,
  },
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  vaccinationItem: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  vaccinationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  vaccinationName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  vaccinationDate: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 2,
  },
  vaccinationDue: {
    fontSize: 12,
    color: Colors.textLight,
  },
  medicalItem: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  medicalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  medicalCondition: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  medicalDate: {
    fontSize: 12,
    color: Colors.textLight,
  },
  medicalTreatment: {
    fontSize: 12,
    color: Colors.textLight,
    lineHeight: 16,
  },
  vetInfo: {
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
  },
  vetName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
  },
  vetDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  vetText: {
    fontSize: 14,
    color: Colors.textLight,
  },
  certificateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryLight + '20',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  certificateText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  editButton: {
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  editButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  certificateImage: {
    width: '100%',
    height: 600,
  },
});