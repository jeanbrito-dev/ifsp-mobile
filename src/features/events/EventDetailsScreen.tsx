import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { EventImage } from './components/EventImage';
import type { EventComment, EventDetails, EventUser } from './types';

const GREEN = '#259B4B';

interface EventDetailsScreenProps {
  event: EventDetails;
  comments: EventComment[];
  isFavorite: boolean;
  currentUser?: EventUser;
  commentsLoading?: boolean;

  commentsError?: string | null;
  onRetryComments?: () => void;

  onBack: () => void;
  onToggleFavorite: () => void | Promise<void>;
  onSubmitComment: (message: string) => void | Promise<void>;
  onEditComment?: (commentId: string, message: string) => void | Promise<void>;
  onDeleteComment?: (commentId: string) => void | Promise<void>;
  onShare?: () => void;
}

export function EventDetailsScreen({
  event,
  comments,
  isFavorite,
  currentUser,
  commentsLoading = false,

  commentsError,
  onRetryComments,

  onToggleFavorite,
  onSubmitComment,
  onEditComment,
  onDeleteComment,
  onShare,
}: EventDetailsScreenProps) {
  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const submitComment = async () => {
    const message = draft.trim();
    if (!message || submitting) return;

    setSubmitting(true);
    setFeedback('');
    try {
      await onSubmitComment(message);
      setDraft('');
    } catch {
      setFeedback('Não foi possível publicar seu comentário. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (comment: EventComment) => {
    setFeedback('');
    setDeletingCommentId(null);
    setEditingCommentId(comment.id);
    setEditingDraft(comment.message);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditingDraft('');
  };

  const saveEdit = async (commentId: string) => {
    const message = editingDraft.trim();
    if (!message || !onEditComment || actionBusyId) return;

    setActionBusyId(commentId);
    setFeedback('');
    try {
      await onEditComment(commentId, message);
      setEditingCommentId(null);
      setEditingDraft('');
    } catch {
      setFeedback('Não foi possível editar o comentário. Tente novamente.');
    } finally {
      setActionBusyId(null);
    }
  };

  const requestDelete = (commentId: string) => {
    if (!onDeleteComment || actionBusyId) return;
    setFeedback('');
    setEditingCommentId(null);
    setDeletingCommentId(commentId);
  };

  const cancelDelete = () => {
    setDeletingCommentId(null);
  };

  const executeDelete = async (commentId: string) => {
    if (!onDeleteComment || actionBusyId) return;

    setActionBusyId(commentId);
    setFeedback('');
    try {
      await onDeleteComment(commentId);
      setDeletingCommentId(null);
    } catch {
      setFeedback('Não foi possível excluir o comentário. Tente novamente.');
    } finally {
      setActionBusyId(null);
    }
  };

  const toggleFavorite = async () => {
    if (favoriteBusy) return;
    setFavoriteBusy(true);
    setFeedback('');
    try {
      await onToggleFavorite();
    } catch {
      setFeedback('Não foi possível atualizar seus favoritos. Tente novamente.');
    } finally {
      setFavoriteBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <EventImage uri={event.imageUrl} style={styles.heroImage} />

        <View style={styles.socialActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Compartilhar evento"
            onPress={onShare}
            disabled={!onShare}
            style={styles.socialButton}
          >
            <Feather name="share-2" size={19} color={GREEN} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
            }
            accessibilityState={{ selected: isFavorite, disabled: favoriteBusy }}
            onPress={toggleFavorite}
            disabled={favoriteBusy}
            style={styles.socialButton}
          >
            {favoriteBusy ? (
              <ActivityIndicator size="small" color={GREEN} />
            ) : (
              <MaterialCommunityIcons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={21}
                color={isFavorite ? '#E53935' : GREEN}
              />
            )}
          </Pressable>
        </View>

        <View style={styles.titleBar}>
          <Text style={styles.eventTitle}>{event.title}</Text>
        </View>

        <View style={styles.eventInfo}>
          <View style={styles.descriptionColumn}>
            <Text style={styles.description}>{event.description}</Text>
          </View>
          <View style={styles.metadataColumn}>
            <Text style={styles.metadataLabel}>Data</Text>
            <Text style={styles.metadataValue}>{event.dateLabel}</Text>
            <Text style={[styles.metadataLabel, styles.metadataGap]}>Instituição:</Text>
            <Text style={styles.metadataValue}>{event.institution}</Text>
            <Text style={[styles.metadataLabel, styles.metadataGap]}>Local:</Text>
            <Text style={styles.metadataValue}>{event.location}</Text>
          </View>
        </View>

        <View style={styles.commentsHeader}>
          <Text style={styles.commentsTitle}>Comentários</Text>
          <Text style={styles.commentCount}>{comments.length}</Text>
        </View>

        {commentsLoading ? (
          <View style={styles.loadingComments}>
            <ActivityIndicator color={GREEN} />
          </View>
        ) : commentsError ? (
          <View style={styles.commentsErrorContainer}>
            <Text style={styles.commentsErrorText}>{commentsError}</Text>

            {onRetryComments && (
              <Pressable onPress={onRetryComments} style={styles.retryCommentsButton}>
                <Text style={styles.retryCommentsText}>Tentar novamente</Text>
              </Pressable>
            )}
          </View>
        ) : comments.length === 0 ? (
          <Text style={styles.noComments}>
            Seja a primeira pessoa a comentar sobre este evento.
          </Text>
        ) : (
          <View style={styles.commentsList}>
            {comments.map((comment) => {
              const isOwner =
                Boolean(currentUser?.id) &&
                Boolean(comment.authorId) &&
                currentUser?.id === comment.authorId;

              return (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  isOwner={isOwner}
                  isEditing={editingCommentId === comment.id}
                  isConfirmingDelete={deletingCommentId === comment.id}
                  editingText={editingDraft}
                  isBusy={actionBusyId === comment.id}
                  onChangeEditingText={setEditingDraft}
                  onStartEdit={() => startEditing(comment)}
                  onCancelEdit={cancelEditing}
                  onSaveEdit={() => void saveEdit(comment.id)}
                  onRequestDelete={() => requestDelete(comment.id)}
                  onCancelDelete={cancelDelete}
                  onConfirmDelete={() => void executeDelete(comment.id)}
                />
              );
            })}
          </View>
        )}

        {feedback.length > 0 && (
          <Text accessibilityRole="alert" style={styles.feedback}>
            {feedback}
          </Text>
        )}

        <View style={styles.commentComposer}>
          <TextInput
            accessibilityLabel="Escreva um comentário"
            value={draft}
            onChangeText={setDraft}
            placeholder="Escreva um comentário..."
            placeholderTextColor="#8B8B8B"
            multiline
            maxLength={1000}
            editable={!submitting}
            style={styles.commentInput}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar comentário"
            onPress={submitComment}
            disabled={!draft.trim() || submitting}
            style={[
              styles.sendButton,
              (!draft.trim() || submitting) && styles.sendButtonDisabled,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Feather name="send" size={17} color="#FFFFFF" />
            )}
          </Pressable>
        </View>
        <Text style={styles.userHint}>
          Comentando como {currentUser?.name ?? 'usuário'}
        </Text>
      </ScrollView>
    </View>
  );
}

interface CommentItemProps {
  comment: EventComment;
  isOwner: boolean;
  isEditing: boolean;
  isConfirmingDelete: boolean;
  editingText: string;
  isBusy: boolean;
  onChangeEditingText: (text: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

function CommentItem({
  comment,
  isOwner,
  isEditing,
  isConfirmingDelete,
  editingText,
  isBusy,
  onChangeEditingText,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: CommentItemProps) {
  const initials = comment.authorName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('pt-BR') ?? '')
    .join('');

  return (
    <View style={styles.commentCard}>
      {comment.avatarUrl ? (
        <Image
          source={{ uri: comment.avatarUrl }}
          accessibilityLabel={`Foto de ${comment.authorName}`}
          style={styles.avatarImage}
        />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarInitials}>{initials || '?'}</Text>
        </View>
      )}
      <View style={styles.commentBody}>
        <View style={styles.commentAuthorRow}>
          <Text numberOfLines={1} style={styles.commentAuthor}>
            {comment.authorName}
          </Text>

          <View style={styles.commentMetaRight}>
            <Text style={styles.commentDate}>{comment.createdAtLabel}</Text>

            {isOwner && !isEditing && !isConfirmingDelete && (
              <View style={styles.ownerActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Editar comentário"
                  onPress={onStartEdit}
                  disabled={isBusy}
                  hitSlop={6}
                  style={styles.ownerActionBtn}
                >
                  <Feather name="edit-2" size={14} color={GREEN} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Excluir comentário"
                  onPress={onRequestDelete}
                  disabled={isBusy}
                  hitSlop={6}
                  style={styles.ownerActionBtn}
                >
                  <Feather name="trash-2" size={14} color="#E53935" />
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {isEditing ? (
          <View style={styles.editContainer}>
            <TextInput
              value={editingText}
              onChangeText={onChangeEditingText}
              multiline
              maxLength={1000}
              editable={!isBusy}
              style={styles.editInput}
            />
            <View style={styles.editActions}>
              <Pressable
                onPress={onCancelEdit}
                disabled={isBusy}
                style={styles.cancelEditBtn}
              >
                <Text style={styles.cancelEditText}>Cancelar</Text>
              </Pressable>

              <Pressable
                onPress={onSaveEdit}
                disabled={!editingText.trim() || isBusy}
                style={[
                  styles.saveEditBtn,
                  (!editingText.trim() || isBusy) && styles.sendButtonDisabled,
                ]}
              >
                {isBusy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveEditText}>Salvar</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : (
          <Text style={styles.commentMessage}>{comment.message}</Text>
        )}

        {isConfirmingDelete && (
          <View style={styles.deleteConfirmBox}>
            <Text style={styles.deleteConfirmText}>Deseja excluir este comentário?</Text>
            <View style={styles.editActions}>
              <Pressable
                accessibilityRole="button"
                onPress={onCancelDelete}
                disabled={isBusy}
                style={styles.cancelEditBtn}
              >
                <Text style={styles.cancelEditText}>Cancelar</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={onConfirmDelete}
                disabled={isBusy}
                style={[styles.confirmDeleteBtn, isBusy && styles.sendButtonDisabled]}
              >
                {isBusy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveEditText}>Excluir</Text>
                )}
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 35,
  },

  heroImage: {
    height: 205,
    width: '100%',
    alignSelf: 'center',
    borderRadius: 10,
    marginTop: 10,
  },

  socialActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
  },

  socialButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },

  titleBar: {
    minHeight: 52,
    backgroundColor: GREEN,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },

  eventTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '700',
    textAlign: 'center',
  },

  eventInfo: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 12,
    marginBottom: 17,
    gap: 10,
  },

  descriptionColumn: {
    flex: 1,
    paddingTop: 3,
  },

  description: {
    color: '#3D3D3D',
    fontSize: 13,
    lineHeight: 19,
  },

  metadataColumn: {
    width: '43%',
    minHeight: 145,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },

  metadataLabel: {
    color: GREEN,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },

  metadataValue: {
    color: GREEN,
    fontSize: 12,
    lineHeight: 17,
  },

  metadataGap: {
    marginTop: 10,
  },

  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 7,
    marginBottom: 12,
  },

  commentsTitle: {
    color: '#252525',
    fontSize: 19,
    fontWeight: '700',
  },

  commentCount: {
    color: GREEN,
    fontSize: 14,
    fontWeight: '600',
  },

  loadingComments: {
    paddingVertical: 25,
  },

  noComments: {
    paddingVertical: 16,
    color: '#777777',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },

  commentsList: {
    gap: 10,
  },

  commentCard: {
    minHeight: 62,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 9,
    borderLeftWidth: 3,
    borderLeftColor: GREEN,
    backgroundColor: '#F7F7F7',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },

  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D8EBDD',
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D8EBDD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInitials: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '700',
  },

  commentBody: {
    flex: 1,
  },

  commentAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  commentAuthor: {
    flex: 1,
    color: GREEN,
    fontSize: 13,
    fontWeight: '700',
  },

  commentMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  commentDate: {
    color: '#8A8A8A',
    fontSize: 10,
  },

  ownerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  ownerActionBtn: {
    padding: 2,
  },

  commentMessage: {
    color: '#353535',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 3,
  },

  editContainer: {
    marginTop: 6,
    gap: 8,
  },

  editInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: '#252525',
    minHeight: 40,
  },

  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },

  cancelEditBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    backgroundColor: '#FFFFFF',
  },

  cancelEditText: {
    fontSize: 12,
    color: '#555555',
    fontWeight: '600',
  },

  saveEditBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmDeleteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveEditText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  deleteConfirmBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  deleteConfirmText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#353535',
  },

  feedback: {
    color: '#B3261E',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 9,
  },

  commentComposer: {
    marginTop: 15,
    minHeight: 54,
    borderWidth: 1,
    borderColor: '#D8D8D8',
    borderRadius: 11,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  commentInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 90,
    color: '#252525',
    fontSize: 14,
    paddingVertical: 5,
  },

  sendButton: {
    width: 41,
    height: 41,
    borderRadius: 9,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendButtonDisabled: {
    opacity: 0.45,
  },

  userHint: {
    color: '#888888',
    fontSize: 12,
    marginTop: 7,
    marginLeft: 3,
  },

  commentsErrorContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 10,
  },

  commentsErrorText: {
    color: '#B3261E',
    fontSize: 13,
    textAlign: 'center',
  },

  retryCommentsButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: GREEN,
  },

  retryCommentsText: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '600',
  },
});
