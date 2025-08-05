import React from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions } from 'react-native';
import { 
  TrendingUp, 
  Eye, 
  Heart, 
  MessageCircle, 
  DollarSign,
  Users,
  Calendar,
  BarChart3
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';

interface AnalyticsData {
  totalViews: number;
  totalFavorites: number;
  totalMessages: number;
  totalEarnings: number;
  activeListings: number;
  soldListings: number;
  viewsThisWeek: number;
  viewsLastWeek: number;
  topPerformingListing: {
    title: string;
    views: number;
  };
  averageResponseTime: string;
}

interface AnalyticsDashboardProps {
  data: AnalyticsData;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const viewsGrowth = calculateGrowth(data.viewsThisWeek, data.viewsLastWeek);

  const StatCard = ({ 
    icon, 
    title, 
    value, 
    subtitle, 
    growth,
    color = Colors.primary 
  }: {
    icon: React.ReactNode;
    title: string;
    value: string | number;
    subtitle?: string;
    growth?: number;
    color?: string;
  }) => (
    <View style={[styles.statCard, { width: cardWidth }]}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        {React.cloneElement(icon as React.ReactElement<any>, { 
          color,
          size: 24
        })}
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && (
        <Text style={styles.statSubtitle}>{subtitle}</Text>
      )}
      {growth !== undefined && (
        <View style={styles.growthContainer}>
          <TrendingUp 
            size={12} 
            color={growth >= 0 ? Colors.success : Colors.error} 
          />
          <Text style={[
            styles.growthText,
            { color: growth >= 0 ? Colors.success : Colors.error }
          ]}>
            {growth >= 0 ? '+' : ''}{growth}%
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <BarChart3 size={24} color={Colors.primary} />
        <Text style={styles.title}>Analytics Overview</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          icon={<Eye />}
          title="Total Views"
          value={data.totalViews.toLocaleString()}
          growth={viewsGrowth}
          color={Colors.primary}
        />
        
        <StatCard
          icon={<Heart />}
          title="Favorites"
          value={data.totalFavorites.toLocaleString()}
          color={Colors.error}
        />
        
        <StatCard
          icon={<MessageCircle />}
          title="Messages"
          value={data.totalMessages.toLocaleString()}
          subtitle={`Avg response: ${data.averageResponseTime}`}
          color={Colors.info}
        />
        
        <StatCard
          icon={<DollarSign />}
          title="Earnings"
          value={`$${data.totalEarnings.toLocaleString()}`}
          color={Colors.success}
        />
        
        <StatCard
          icon={<Users />}
          title="Active Listings"
          value={data.activeListings}
          color={Colors.warning}
        />
        
        <StatCard
          icon={<Calendar />}
          title="Sold This Month"
          value={data.soldListings}
          color={Colors.purple}
        />
      </View>

      <View style={styles.insightsSection}>
        <Text style={styles.sectionTitle}>Key Insights</Text>
        
        <View style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <TrendingUp size={20} color={Colors.success} />
            <Text style={styles.insightTitle}>Top Performing Listing</Text>
          </View>
          <Text style={styles.insightValue}>
            {data.topPerformingListing.title}
          </Text>
          <Text style={styles.insightSubtitle}>
            {data.topPerformingListing.views.toLocaleString()} views
          </Text>
        </View>

        <View style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <Eye size={20} color={Colors.primary} />
            <Text style={styles.insightTitle}>Views This Week</Text>
          </View>
          <Text style={styles.insightValue}>
            {data.viewsThisWeek.toLocaleString()}
          </Text>
          <Text style={styles.insightSubtitle}>
            {viewsGrowth >= 0 ? '+' : ''}{viewsGrowth}% from last week
          </Text>
        </View>
      </View>

      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>Tips to Improve</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            📸 Add more high-quality photos to increase views by up to 40%
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            💬 Respond to messages within 2 hours to improve buyer confidence
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            🏷️ Update your prices regularly based on market trends
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginLeft: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 16,
  },
  statCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 8,
  },
  growthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  growthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  insightsSection: {
    padding: 20,
    paddingTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  insightCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  insightValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  insightSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
  },
  tipsSection: {
    padding: 20,
    paddingTop: 0,
  },
  tipCard: {
    backgroundColor: Colors.primaryLight + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  tipText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
});