import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Controller,
  useForm,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { z } from 'zod';

import { Header } from '../../src/components/Header';
import { useAuth } from '../../src/contexts/auth-context';
import { usersService } from '../../src/services/api/users.service';
import type { User } from '../../src/types/auth';

// ---------- Validações ----------

const profileSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome completo'),
  email: z.string().trim().email('Informe um e-mail válido'),
});

type ProfileForm = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe sua senha atual'),
    newPassword: z
      .string()
      .min(8, 'A senha deve ter no mínimo 8 caracteres')
      .max(72, 'A senha deve ter no máximo 72 caracteres')
      .regex(/[A-Z]/, 'Inclua ao menos uma letra maiúscula')
      .regex(/[0-9]/, 'Inclua ao menos um número'),
    confirmPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não coincidem',
  });

type PasswordForm = z.infer<typeof passwordSchema>;

// ---------- Utilitários ----------

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return '?';

  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';

  return (parts[0].charAt(0) + last).toUpperCase();
}

function getApiErrorMessage(error: unknown): string {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join('\n');
    }

    if (typeof message === 'string') {
      return message;
    }

    if (!error.response) {
      return 'Não foi possível conectar ao servidor.';
    }
  }

  return 'Não foi possível concluir a operação. Tente novamente.';
}

// ---------- Campos ----------

type FieldProps<T extends FieldValues> = Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur'
> & {
  control: Control<T>;
  name: Path<T>;
  label: string;
};

function Field<T extends FieldValues>({
  control,
  name,
  label,
  ...inputProps
}: FieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View className="gap-1.5">
          <Text className="text-sm font-medium text-gray-800">{label}</Text>

          <TextInput
            {...inputProps}
            accessibilityLabel={label}
            value={String(field.value ?? '')}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            className={`min-h-12 rounded-xl border bg-white px-3 text-base text-gray-900 ${
              fieldState.error ? 'border-red-600' : 'border-gray-300'
            }`}
          />

          {fieldState.error ? (
            <Text accessibilityLiveRegion="polite" className="text-sm text-red-600">
              {fieldState.error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

// ---------- Botão ----------

function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
}) {
  const containerStyle =
    variant === 'danger'
      ? 'border border-red-600 bg-white'
      : variant === 'outline'
        ? 'border border-brand bg-white'
        : 'bg-brand';

  const textStyle =
    variant === 'danger'
      ? 'text-red-600'
      : variant === 'outline'
        ? 'text-brand'
        : 'text-white';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-xl px-5 ${containerStyle} ${
        disabled ? 'opacity-60' : 'active:opacity-80'
      }`}
    >
      <Text className={`text-base font-semibold ${textStyle}`}>{title}</Text>
    </Pressable>
  );
}

// ---------- Card ----------

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-4 rounded-2xl border border-gray-200 bg-white p-4">
      <Text accessibilityRole="header" className="text-lg font-bold text-brand">
        {title}
      </Text>

      {children}
    </View>
  );
}

// ---------- Informações pessoais ----------

function EditProfileCard({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { control, handleSubmit, reset } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nome: user.nome,
      email: user.email,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsSaving(true);
    setFeedback(null);

    try {
      const updatedUser = await usersService.updateProfile(user.id, {
        nome: values.nome.trim(),
        email: values.email.trim(),
      });

      await updateUser(updatedUser);

      reset({
        nome: updatedUser.nome,
        email: updatedUser.email,
      });

      setFeedback({
        type: 'success',
        message: 'Suas informações foram salvas com sucesso.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <Card title="Informações pessoais">
      <Field control={control} name="nome" label="Nome completo" autoCapitalize="words" />

      <Field
        control={control}
        name="email"
        label="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {feedback ? (
        <Text
          accessibilityLiveRegion="polite"
          className={
            feedback.type === 'success'
              ? 'text-sm font-medium text-green-700'
              : 'text-sm font-medium text-red-600'
          }
        >
          {feedback.message}
        </Text>
      ) : null}

      <Button
        title={isSaving ? 'Salvando...' : 'Salvar alterações'}
        disabled={isSaving}
        onPress={() => void onSubmit()}
      />
    </Card>
  );
}

// ---------- Alterar senha ----------

function ChangePasswordCard({ user }: { user: User }) {
  const { updateUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  const { control, handleSubmit, reset } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsSaving(true);

    try {
      const updatedUser = await usersService.updateProfile(user.id, {
        senhaAtual: values.currentPassword,
        senha: values.newPassword,
      });

      await updateUser(updatedUser);

      reset();

      Alert.alert('Senha alterada', 'Sua senha foi atualizada com sucesso.');
    } catch (error) {
      Alert.alert('Erro ao alterar senha', getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <Card title="Alterar senha">
      <Field
        control={control}
        name="currentPassword"
        label="Senha atual"
        secureTextEntry
        autoCapitalize="none"
      />

      <Field
        control={control}
        name="newPassword"
        label="Nova senha"
        secureTextEntry
        autoCapitalize="none"
      />

      <Field
        control={control}
        name="confirmPassword"
        label="Confirmar nova senha"
        secureTextEntry
        autoCapitalize="none"
      />

      <Button
        title={isSaving ? 'Alterando...' : 'Alterar senha'}
        disabled={isSaving}
        onPress={() => void onSubmit()}
      />
    </Card>
  );
}

// ---------- Tela principal ----------

export default function ProfileRoute() {
  const router = useRouter();
  const { user, signOut, isLoading } = useAuth();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = () => {
    setLogoutError(null);
    setShowLogoutConfirmation(true);
  };

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await signOut();
    } catch {
      setLogoutError('Não foi possível encerrar a sessão. Tente novamente.');
      setIsLoggingOut(false);
    }
  };

  if (isLoading || !user) {
    return (
      <View className="flex-1 bg-gray-50">
        <Header showSearch={false} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#005C3B" />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <Header showSearch={false} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-4 p-4 pb-10"
        >
          <View className="items-center gap-2 py-4">
            <View
              accessible
              accessibilityLabel={`Avatar de ${user.nome}`}
              className="h-24 w-24 items-center justify-center rounded-full bg-brand"
            >
              <Text className="text-3xl font-bold text-white">
                {getInitials(user.nome)}
              </Text>
            </View>

            <Text accessibilityRole="header" className="text-xl font-bold text-gray-900">
              {user.nome}
            </Text>

            <Text className="text-base text-gray-500">{user.email}</Text>

            <View className="mt-1 rounded-full bg-[#F9C800] px-3 py-0.5">
              <Text className="text-xs font-bold uppercase text-neutral-900">
                {user.cargo ?? 'USUARIO'}
              </Text>
            </View>
          </View>

          <EditProfileCard user={user} />

          <ChangePasswordCard user={user} />

          <Card title="Instituições de Ensino">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Ionicons name="business" size={20} color="#005C3B" />
              </View>
              <Text className="flex-1 text-sm text-gray-600">
                Gerencie os câmpus e polos vinculados aos eventos do IFSP.
              </Text>
            </View>

            <Button
              title="Cadastrar nova instituição"
              onPress={() => router.push('/instituicoes/cadastro' as any)}
            />

            <Button
              title="Ver instituições cadastradas"
              variant="outline"
              onPress={() => router.push('/instituicoes' as any)}
            />
          </Card>

          {showLogoutConfirmation ? (
            <View className="gap-4 rounded-2xl border border-red-200 bg-white p-4">
              <Text
                accessibilityRole="header"
                className="text-lg font-bold text-gray-900"
              >
                Confirmar saída
              </Text>

              <Text className="text-base text-gray-600">
                Deseja realmente sair da sua conta do IFSP Eventos?
              </Text>

              {logoutError ? (
                <Text
                  accessibilityLiveRegion="polite"
                  className="text-sm font-medium text-red-600"
                >
                  {logoutError}
                </Text>
              ) : null}

              <View className="flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  disabled={isLoggingOut}
                  onPress={() => setShowLogoutConfirmation(false)}
                  className="min-h-12 flex-1 items-center justify-center rounded-xl border border-gray-300 bg-white px-3 disabled:opacity-60"
                >
                  <Text className="font-semibold text-gray-700">Cancelar</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{
                    disabled: isLoggingOut,
                    busy: isLoggingOut,
                  }}
                  disabled={isLoggingOut}
                  onPress={() => void confirmLogout()}
                  className="min-h-12 flex-1 items-center justify-center rounded-xl bg-red-600 px-3 disabled:opacity-60"
                >
                  <Text className="font-semibold text-white">
                    {isLoggingOut ? 'Saindo...' : 'Confirmar saída'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Button title="Sair da conta" variant="danger" onPress={handleLogout} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
