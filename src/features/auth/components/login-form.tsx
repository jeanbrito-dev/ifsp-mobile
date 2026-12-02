import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { getErrorMessage } from '../../../utils/get-error-message';
import { loginSchema, LoginFormData } from '../validations/auth.schema';
import { useAuth } from '../hooks/use-auth';

export function LoginForm() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      senha: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setServerError(null);
      await signIn(data);
      // Auth layout guard redirects automatically upon authentication
    } catch (err) {
      setServerError(
        getErrorMessage(err, 'Falha na autenticação. Verifique seu e-mail e senha.'),
      );
    }
  };

  return (
    <View className="w-full">
      {serverError && (
        <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex-row items-center">
          <Ionicons name="alert-circle" size={20} color="#DC2626" />
          <Text className="text-red-700 text-xs font-medium ml-2 flex-1">
            {serverError}
          </Text>
        </View>
      )}

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="E-mail"
            placeholder="exemplo@ifsp.edu.br"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            leftIcon={<Ionicons name="mail-outline" size={18} color="#6B7280" />}
          />
        )}
      />

      <Controller
        control={control}
        name="senha"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Senha"
            placeholder="••••••••"
            isPassword
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.senha?.message}
            leftIcon={<Ionicons name="lock-closed-outline" size={18} color="#6B7280" />}
          />
        )}
      />

      <View className="items-end mb-6">
        <TouchableOpacity
          onPress={() => router.push('/(auth)/forgot-password')}
          accessibilityRole="button"
          accessibilityLabel="Esqueci minha senha"
        >
          <Text className="text-sm font-medium text-[#005C3B]">Esqueceu sua senha?</Text>
        </TouchableOpacity>
      </View>

      <Button
        title="Entrar"
        onPress={handleSubmit(onSubmit)}
        isLoading={isSubmitting}
        size="lg"
      />

      <View className="flex-row items-center justify-center mt-6">
        <Text className="text-sm text-neutral-600">Não tem uma conta? </Text>
        <TouchableOpacity
          onPress={() => router.push('/(auth)/register')}
          accessibilityRole="button"
        >
          <Text className="text-sm font-semibold text-[#005C3B]">Cadastre-se</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
