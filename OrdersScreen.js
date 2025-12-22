import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert, Modal, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Button, OrderCard } from '../components';
import { orders } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const OrdersScreen = () => {
  const { isClient, isProvider } = useAuth();
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmCode, setConfirmCode] = useState('');

  const loadOrders = async () => {
    try {
      const data = await orders.list();
      setOrderList(data);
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

  const handleAccept = async (orderId) => {
    try {
      await orders.accept(orderId);
      Alert.alert('Pedido aceito!', 'O codigo de conclusao foi gerado. Informe ao cliente quando terminar.');
      loadOrders();
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const handleOpenConfirm = (order) => {
    setSelectedOrder(order);
    setConfirmCode('');
    setConfirmModalVisible(true);
  };

  const handleConfirm = async () => {
    if (!confirmCode || confirmCode.length !== 4) {
      Alert.alert('Erro', 'Digite o codigo de 4 digitos.');
      return;
    }

    try {
      await orders.confirm(selectedOrder.id, confirmCode);
      setConfirmModalVisible(false);
      Alert.alert('Servico concluido!', 'Obrigado por usar o PRONTO.');
      loadOrders();
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const renderItem = ({ item }) => (
    <OrderCard
      order={item}
      isProvider={isProvider}
      onAccept={() => handleAccept(item.id)}
      onConfirm={() => handleOpenConfirm(item)}
    />
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>{isClient ? 'C' : 'B'}</Text>
      <Text style={styles.emptyText}>
        {isClient ? 'Voce ainda nao tem pedidos' : 'Nenhum pedido recebido'}
      </Text>
      <Text style={styles.emptySubtext}>
        {isClient 
          ? 'Busque profissionais e solicite um servico!' 
          : 'Complete seu perfil para aparecer nas buscas!'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.headerLogo}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.title}>
        {isClient ? 'Meus Pedidos' : 'Pedidos Recebidos'}
      </Text>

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

      <Modal
        animationType="slide"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Text style={styles.modalIconText}>#</Text>
            </View>
            <Text style={styles.modalTitle}>Confirmar conclusao</Text>
            <Text style={styles.modalDesc}>
              Digite o codigo que o prestador informou:
            </Text>

            <TextInput
              style={styles.codeInput}
              value={confirmCode}
              onChangeText={setConfirmCode}
              placeholder="0000"
              placeholderTextColor={colors.inputPlaceholder}
              keyboardType="numeric"
              maxLength={4}
              textAlign="center"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="secondary"
                onPress={() => setConfirmModalVisible(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Confirmar"
                onPress={handleConfirm}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  headerLogo: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    padding: 20,
    paddingBottom: 0,
  },
  list: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 16,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    color: colors.textMuted,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtext: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
  },
  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryDark + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIconText: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  codeInput: {
    backgroundColor: colors.inputBg,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    color: colors.text,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 12,
    width: 200,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
  },
});
