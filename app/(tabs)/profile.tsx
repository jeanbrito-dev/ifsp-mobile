
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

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

  const last = parts.length > 1
    ? parts[parts.length - 1].charAt(0)
    : '';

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
          <Text className="text-sm font-medium text-gray-800">
            {label}
          </Text>

          <TextInput
            {...inputProps}
            accessibilityLabel={label}
            value={String(field.value ?? '')}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            className={`min-h-12 rounded-xl border bg-white px-3 text-base text-gray-900 ${
              fieldState.error
                ? 'border-red-600'
                : 'border-gray-300'
            }`}
          />

          {fieldState.error ? (
            <Text
              accessibilityLiveRegion="polite"
              className="text-sm text-red-600"
            >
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
  danger = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-xl px-5 ${
        danger ? 'border border-red-600 bg-white' : 'bg-brand'
      } ${disabled ? 'opacity-60' : 'active:opacity-80'}`}
    >
      <Text
        className={`text-base font-semibold ${
          danger ? 'text-red-600' : 'text-white'
        }`}
      >
        {title}
      </Text>
    </Pressable>
  );
}

// ---------- Card ----------

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-4 rounded-2xl border border-gray-200 bg-white p-4">
      <Text
        accessibilityRole="header"
        className="text-lg font-bold text-brand"
      >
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

  const { control, handleSubmit, reset } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nome: user.nome,
      email: user.email,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsSaving(true);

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

      Alert.alert(
        'Perfil atualizado',
        'Suas informações foram salvas com sucesso.',
      );
    } catch (error) {
      Alert.alert(
        'Erro ao atualizar perfil',
        getApiErrorMessage(error),
      );
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <Card title="Informações pessoais">
      <Field
        control={control}
        name="nome"
        label="Nome completo"
        autoCapitalize="words"
      />

      <Field
        control={control}
        name="email"
        label="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
      />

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

      Alert.alert(
        'Senha alterada',
        'Sua senha foi atualizada com sucesso.',
      );
    } catch (error) {
      Alert.alert(
        'Erro ao alterar senha',
        getApiErrorMessage(error),
      );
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
  const { user, signOut, isLoading } = useAuth();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sair da conta',
      'Deseja realmente sair do IFSP Eventos?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            setIsLoggingOut(true);

            void signOut()
              .catch(() => {
                Alert.alert(
                  'Aviso',
                  'Não foi possível confirmar a limpeza da sessão.',
                );
              })
              .finally(() => {
                setIsLoggingOut(false);
              });
          },
        },
      ],
    );
  };

  if (isLoading || !user) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#005C3B" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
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

            <Text
              accessibilityRole="header"
              className="text-xl font-bold text-gray-900"
            >
              {user.nome}
            </Text>

            <Text className="text-base text-gray-500">
              {user.email}
            </Text>
          </View>

          <EditProfileCard user={user} />

          <ChangePasswordCard user={user} />

          <Button
            title={isLoggingOut ? 'Saindo...' : 'Sair da conta'}
            danger
            disabled={isLoggingOut}
            onPress={handleLogout}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
