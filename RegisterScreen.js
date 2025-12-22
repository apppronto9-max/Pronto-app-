import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Button, Input } from '../components';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';

export const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (!name || !email || !password) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }
    setStep(2);
  };

  const handleRegister = async (selectedRole) => {
    setLoading(true);
    try {
      await register(email, password, name, selectedRole);
    } catch (error) {
      Alert.alert('Erro', error.message);
      setLoading(false);
    }
  };

  if (step === 2) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logoSmall}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.question}>Como voce quer usar o PRONTO?</Text>

          <View style={styles.roleCards}>
            <TouchableOpacity
              style={styles.roleCard}
              onPress={() => handleRegister('cliente')}
              disabled={loading}
            >
              <View style={styles.roleIconContainer}>
                <Icon name="person" size={40} color={colors.primary} />
              </View>
              <Text style={styles.roleTitle}>Cliente</Text>
              <Text style={styles.roleDesc}>Busco profissionais para servicos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.roleCard}
              onPress={() => handleRegister('prestador')}
              disabled={loading}
            >
              <View style={[styles.roleIconContainer, { backgroundColor: colors.accentDark + '20' }]}>
                <Icon name="construct" size={40} color={colors.accent} />
              </View>
              <Text style={styles.roleTitle}>Prestador</Text>
              <Text style={styles.roleDesc}>Ofereco meus servicos profissionais</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setStep(1)} style={styles.backLink}>
            <Icon name="arrow-back" size={20} color={colors.textSecondary} />
            <Text style={styles.backText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Image
              source={require('../../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>PRONTO</Text>
          </View>

          <View style={styles.form}>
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

            <Button
              title="Cadastrar"
              onPress={handleNext}
              size="large"
            />
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={styles.linkContainer}
          >
            <Text style={styles.linkText}>
              Ja tem conta? <Text style={styles.linkHighlight}>Fazer login</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 12,
  },
  logoSmall: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 4,
  },
  form: {
    gap: 4,
  },
  question: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 32,
  },
  roleCards: {
    gap: 16,
  },
  roleCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.cardBorder,
  },
  roleIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryDark + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  roleTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  roleDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    gap: 8,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  linkContainer: {
    alignItems: 'center',
    marginTop: 32,
    paddingVertical: 12,
  },
  linkText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  linkHighlight: {
    color: colors.accent,
    fontWeight: '700',
  },
});
