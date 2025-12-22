import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { colors } from '../theme/colors';
import { OrderCard } from '../components';
import { orders } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const ProviderOrdersScreen = () => {
  const { user } = useAuth();
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = async () => {
    try {
      const data = await orders.list();
      const providerOrders = data.filter((o) => o.provider_id === user.id);
      setOrderList(providerOrders);
    } catch (error) {
      console.log('Error loading orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await orders.updateStatus(orderId, status);
      loadOrders();
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const handleUpdatePayment = async (orderId, paymentStatus) => {
    try {
      await orders.updatePayment(orderId, paymentStatus);
      loadOrders();
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const renderItem = ({ item }) => (
    <OrderCard
      order={item}
      isProvider={true}
      onUpdateStatus={handleUpdateStatus}
      onUpdatePayment={handleUpdatePayment}
    />
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>Nenhum pedido recebido ainda.</Text>
      <Text style={styles.emptySubtext}>
        Complete seu perfil para receber pedidos de clientes!
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos recebidos</Text>

      <FlatList
        data={orderList}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={!loading ? renderEmpty : null}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 20,
  },
  list: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
