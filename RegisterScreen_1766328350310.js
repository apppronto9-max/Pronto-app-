import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { Button, Input, Card } from '../components';
import { useAuth } from '../context/AuthContext';

export const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('cliente');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, name, role);
      Alert.alert('Sucesso', 'Conta criada! Faça login para continuar.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.logo}>PRONTÔ</Text>
        <Text style={styles.subtitle}>Crie sua conta</Text>
      </View>

      <Card>
        <Input
          label="Nome completo"
          value={name}
          onChangeText={setName}
          placeholder="Seu nome"
          autoCapitalize="words"
        />

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input
          label="Senha"
          value={password}
          onChangeText={setPassword}
          placeholder="Crie uma senha"
          secureTextEntry
        />

        <Text style={styles.roleLabel}>Eu sou:</Text>
        <View style={styles.roleContainer}>
          <TouchableOpacity
            style={[styles.roleButton, role === 'cliente' && styles.roleActive]}
            onPress={() => setRole('cliente')}
          >
            <Text style={[styles.roleText, role === 'cliente' && styles.roleTextActive]}>
              Cliente
            </Text>
            <Text style={styles.roleDesc}>Busco profissionais</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, role === 'prestador' && styles.roleActive]}
            onPress={() => setRole('prestador')}
          >
            <Text style={[styles.roleText, role === 'prestador' && styles.roleTextActive]}>
              Prestador
            </Text>
            <Text style={styles.roleDesc}>Ofereço serviços</Text>
          </TouchableOpacity>
        </View>

        <Button
          title="Criar conta"
          onPress={handleRegister}
          loading={loading}
          style={{ marginTop: 16 }}
        />
      </Card>

      <TouchableOpacity
        onPress={() => navigation.navigate('Login')}
        style={styles.linkContainer}
      >
        <Text style={styles.linkText}>
          Já tem conta? <Text style={styles.linkHighlight}>Fazer login</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 8,
  },
  roleLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.cardBorder,
    backgroundColor: colors.backgroundLight,
    alignItems: 'center',
  },
  roleActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDark + '20',
  },
  roleText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  roleTextActive: {
    color: colors.primary,
  },
  roleDesc: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  linkContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  linkText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  linkHighlight: {
    color: colors.primary,
    fontWeight: '600',
  },
});
