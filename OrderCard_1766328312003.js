import { View, Text, StyleSheet } from 'react-native';
import { colors, shadows } from '../theme/colors';
import { Button } from './Button';

export const OrderCard = ({ 
  order, 
  isProvider = false,
  onUpdateStatus,
  onUpdatePayment,
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'aceito':
        return { bg: colors.successBg, text: colors.success };
      case 'em_andamento':
        return { bg: '#1a3a2a', text: '#88ccff' };
      case 'concluido':
        return { bg: colors.successBg, text: colors.success };
      default:
        return { bg: colors.warningBg, text: colors.warning };
    }
  };

  const getPaymentColor = (status) => {
    return status === 'pago'
      ? { bg: colors.successBg, text: colors.success }
      : { bg: colors.warningBg, text: colors.warning };
  };

  const statusColor = getStatusColor(order.status);
  const paymentColor = getPaymentColor(order.payment_status);

  return (
    <View style={[styles.card, shadows.card]}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isProvider ? order.client_name : order.provider_name}
        </Text>
        <View style={[styles.badge, { backgroundColor: statusColor.bg }]}>
          <Text style={[styles.badgeText, { color: statusColor.text }]}>
            {order.status}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Categoria:</Text>
        <Text style={styles.value}>{order.category}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Pagamento:</Text>
        <Text style={styles.value}>
          {order.payment_method || 'não informado'}
        </Text>
        <View style={[styles.smallBadge, { backgroundColor: paymentColor.bg }]}>
          <Text style={[styles.smallBadgeText, { color: paymentColor.text }]}>
            {order.payment_status || 'pendente'}
          </Text>
        </View>
      </View>

      {order.description && (
        <View style={styles.row}>
          <Text style={styles.label}>Descrição:</Text>
          <Text style={styles.value}>{order.description}</Text>
        </View>
      )}

      <Text style={styles.location}>
        Cidade: {order.city || ''} - {order.neighborhood || ''}
      </Text>

      {isProvider && (
        <View style={styles.actions}>
          <Button
            title="Aceitar"
            variant="success"
            onPress={() => onUpdateStatus(order.id, 'aceito')}
            style={styles.smallBtn}
          />
          <Button
            title="Andamento"
            variant="secondary"
            onPress={() => onUpdateStatus(order.id, 'em_andamento')}
            style={styles.smallBtn}
          />
          <Button
            title="Concluir"
            variant="primary"
            onPress={() => onUpdateStatus(order.id, 'concluido')}
            style={styles.smallBtn}
          />
          <Button
            title={order.payment_status === 'pago' ? 'Pendente' : 'Pago'}
            variant={order.payment_status === 'pago' ? 'outline' : 'success'}
            onPress={() => onUpdatePayment(order.id, order.payment_status === 'pago' ? 'pendente' : 'pago')}
            style={styles.smallBtn}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  value: {
    color: colors.text,
    fontSize: 14,
    flex: 1,
  },
  smallBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  smallBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  location: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  smallBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 36,
  },
});
