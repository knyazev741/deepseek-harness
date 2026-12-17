/** Fork workspace-overlay dictionaries. */

/** Locale namespace registered by the client plugin. */
export const NS = 'fork.workspaceOverlay' as const

/** Simplified Chinese copy is the locale key source of truth. */
export const zh = {
  background: '后台',
  copySessionId: '复制会话 ID',
  copySessionIdAria: '复制会话 ID',
  copiedSessionId: '已复制会话 ID',
  clipboardRejected: '无法访问剪贴板',
  pinConflict: '置顶状态已更新，请再次点击',
  markUnread: '标为未读',
  markedUnread: '已标为未读',
  pin: '置顶',
  unpin: '取消置顶',
  pinSessionAria: '置顶会话',
  unpinSessionAria: '取消置顶会话',
  githubActions: 'GitHub Actions',
} satisfies Record<string, string>

/** Locale key union. */
export type WorkspaceOverlayLocaleKey = keyof typeof zh

/** English dictionary, kept complete with the Chinese key set. */
export const en = {
  background: 'Background',
  copySessionId: 'Copy session ID',
  copySessionIdAria: 'Copy session ID',
  copiedSessionId: 'Session ID copied',
  clipboardRejected: 'Clipboard access was denied',
  pinConflict: 'Pin state changed; click again to apply',
  markUnread: 'Mark unread',
  markedUnread: 'Marked unread',
  pin: 'Pin',
  unpin: 'Unpin',
  pinSessionAria: 'Pin session',
  unpinSessionAria: 'Unpin session',
  githubActions: 'GitHub Actions',
} satisfies Record<WorkspaceOverlayLocaleKey, string>

/** Japanese dictionary, kept complete with the Chinese key set. */
export const ja: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'バックグラウンド',
  copySessionId: 'セッション ID をコピー',
  copySessionIdAria: 'セッション ID をコピー',
  copiedSessionId: 'セッション ID をコピーしました',
  clipboardRejected: 'クリップボードへのアクセスが拒否されました',
  pinConflict: 'ピンの状態が変更されました。もう一度クリックしてください',
  markUnread: '未読にする',
  markedUnread: '未読にしました',
  pin: 'ピン',
  unpin: 'ピンを外す',
  pinSessionAria: 'セッションをピン',
  unpinSessionAria: 'セッションのピンを外す',
  githubActions: 'GitHub Actions',
}

/** Spanish dictionary, kept complete with the Chinese key set. */
export const es: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'Segundo plano',
  copySessionId: 'Copiar ID de sesión',
  copySessionIdAria: 'Copiar ID de sesión',
  copiedSessionId: 'ID de sesión copiado',
  clipboardRejected: 'Se denegó el acceso al portapapeles',
  pinConflict: 'El estado de anclaje cambió; haz clic de nuevo para aplicar',
  markUnread: 'Marcar como no leída',
  markedUnread: 'Marcada como no leída',
  pin: 'Anclar',
  unpin: 'Desanclar',
  pinSessionAria: 'Anclar sesión',
  unpinSessionAria: 'Desanclar sesión',
  githubActions: 'GitHub Actions',
}

/** French dictionary, kept complete with the Chinese key set. */
export const fr: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'Arrière-plan',
  copySessionId: 'Copier l’ID de session',
  copySessionIdAria: 'Copier l’ID de session',
  copiedSessionId: 'ID de session copié',
  clipboardRejected: 'L’accès au presse-papiers a été refusé',
  pinConflict: 'L’état de l’épingle a changé ; cliquez à nouveau pour appliquer',
  markUnread: 'Marquer comme non lu',
  markedUnread: 'Marqué comme non lu',
  pin: 'Épingler',
  unpin: 'Désépingler',
  pinSessionAria: 'Épingler la session',
  unpinSessionAria: 'Désépingler la session',
  githubActions: 'GitHub Actions',
}

/** German dictionary, kept complete with the Chinese key set. */
export const de: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'Hintergrund',
  copySessionId: 'Sitzungs-ID kopieren',
  copySessionIdAria: 'Sitzungs-ID kopieren',
  copiedSessionId: 'Sitzungs-ID kopiert',
  clipboardRejected: 'Zugriff auf die Zwischenablage wurde verweigert',
  pinConflict: 'Der Anheftstatus hat sich geändert; klicke erneut, um anzuwenden',
  markUnread: 'Als ungelesen markieren',
  markedUnread: 'Als ungelesen markiert',
  pin: 'Anheften',
  unpin: 'Lösen',
  pinSessionAria: 'Sitzung anheften',
  unpinSessionAria: 'Sitzung lösen',
  githubActions: 'GitHub Actions',
}

/** Russian dictionary, kept complete with the Chinese key set. */
export const ru: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'Фон',
  copySessionId: 'Копировать ID сессии',
  copySessionIdAria: 'Копировать ID сессии',
  copiedSessionId: 'ID сессии скопирован',
  clipboardRejected: 'Доступ к буферу обмена отклонён',
  pinConflict: 'Состояние закрепления изменилось; нажмите ещё раз, чтобы применить',
  markUnread: 'Отметить как непрочитанную',
  markedUnread: 'Отмечено как непрочитанное',
  pin: 'Закрепить',
  unpin: 'Открепить',
  pinSessionAria: 'Закрепить сессию',
  unpinSessionAria: 'Открепить сессию',
  githubActions: 'GitHub Actions',
}

/** Portuguese dictionary, kept complete with the Chinese key set. */
export const pt: Record<WorkspaceOverlayLocaleKey, string> = {
  background: 'Segundo plano',
  copySessionId: 'Copiar ID da sessão',
  copySessionIdAria: 'Copiar ID da sessão',
  copiedSessionId: 'ID da sessão copiado',
  clipboardRejected: 'O acesso à área de transferência foi negado',
  pinConflict: 'O estado de fixação mudou; clique novamente para aplicar',
  markUnread: 'Marcar como não lida',
  markedUnread: 'Marcada como não lida',
  pin: 'Fixar',
  unpin: 'Desafixar',
  pinSessionAria: 'Fixar sessão',
  unpinSessionAria: 'Desafixar sessão',
  githubActions: 'GitHub Actions',
}
