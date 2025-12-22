import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { colors, shadows } from '../theme/colors';
import { Button } from './Button';

export const ProviderCard = ({ provider, category, city, onRequestService }) => {
  const openWhatsApp = () => {
    const phone = (provider.phone || '').replace(/\D/g, '');
    const message = encodeURIComponent(
      `Olá, vim pelo PRONTÔ. Preciso de um serviço de ${category} em ${city}. Podemos conversar?`
    );
    const url = phone
      ? `https://wa.me/${phone}?text=${message}`
      : `https://wa.me/?text=${message}`;
    Linking.openURL(url);
  };

  return (
    <View style={[styles.card, shadows.card]}>
      <Text style={styles.name}>{provider.name}</Text>
      
      <View style={styles.row}>
        <Text style={styles.label}>Categoria:</Text>
        <Text style={styles.value}>{provider.category}</Text>
      </View>
      
      <View style={styles.row}>
        <Text style={styles.label}>Cidade:</Text>
        <Text style={styles.value}>
          {provider.city || ''} - {provider.neighborhood || ''}
        </Text>
      </View>
      
      <View style={styles.row}>
        <Text style={styles.label}>Contato:</Text>
        <Text style={styles.value}>
          {provider.phone || 'WhatsApp disponível no botão'}
        </Text>
      </View>
      
      <View style={styles.row}>
        <Text style={styles.label}>Preço:</Text>
        <Text style={styles.value}>{provider.price_range || 'a combinar'}</Text>
      </View>

      <View style={styles.actions}>
        <Button
          title="Pedir serviço"
          onPress={onRequestService}
          style={styles.actionButton}
        />
        <Button
          title="WhatsApp"
          variant="success"
          onPress={openWhatsApp}
          style={styles.actionButton}
        />
      </View>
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
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 6,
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
  actions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
