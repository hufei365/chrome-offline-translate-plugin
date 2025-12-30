/**
 * i18n Translation Quality Patch
 * Manual translations for key terms to ensure accuracy
 * 
 * This file provides hand-crafted translations for terms that are frequently
 * mistranslated by automatic translation APIs (e.g., "Korean" → "韩国人" instead of "韩语")
 */

// Manual translations for critical terms that need accuracy
const MANUAL_TRANSLATIONS = {
  // ==================== Chinese (中文) ====================
  'zh': {
    // Language names - Most critical to get right
    'lang.english': '英语',
    'lang.chinese': '中文',
    'lang.japanese': '日语',
    'lang.korean': '韩语',        // Fixed: Not "韩国人"
    'lang.spanish': '西班牙语',
    'lang.french': '法语',         // Fixed: Not "法国人"
    'lang.german': '德语',         // Fixed: Not "德国人"
    'lang.russian': '俄语',        // Fixed: Not "俄国人"
    
    // Header
    'header.title': '离线 AI 翻译器',
    
    // Status
    'status.apiStatus': 'API 状态：',
    'status.ready': '就绪',
    'status.notAvailable': '不可用',
    'status.checking': '检查中...',
    'status.available': '可用',
    'status.downloadable': '可下载',
    'status.downloading': '下载中',
    'status.unavailable': '不可用',
    
    // Controls
    'controls.offlineMode': '强制离线模式',
    
    // Model Management
    'models.title': '模型管理',
    'models.loading': '加载模型中...',
    'models.empty': '无可用模型',
    
    // Actions
    'action.download': '下载模型',
    'action.delete': '删除模型',
    'action.cancel': '取消下载',
    'action.notSupported': '不支持',
    'action.retry': '重试下载',
    
    // Progress
    'progress.preparing': '准备下载...',
    'progress.downloading': '下载模型中...',
    'progress.processing': '处理模型中...',
    'progress.almostReady': '即将完成...',
    'progress.finalizing': '最终处理中...',
    
    // Storage
    'storage.used': '已使用',
    'storage.models': '个模型',
    'storage.model': '个模型',
    'storage.calculating': '计算中...',
    
    // Settings
    'settings.language': '界面语言：',
    'settings.uiLanguage': '界面语言',
    
    // Notifications
    'notify.downloadSuccess': '模型下载成功！',
    'notify.downloadFailed': '下载失败：',
    'notify.downloadCancelled': '下载已取消',
    'notify.deleteSuccess': '模型引用已移除。浏览器将管理清理。',
    'notify.deleteFailed': '错误：',
    
    // Confirmations
    'confirm.delete.title': '确定要删除此翻译模型吗？',
    'confirm.delete.message': '这将从您的设备中移除 {source} → {target} 模型并释放存储空间。',
    
    // Errors
    'error.apiNotFound': '未找到翻译器 API',
    'error.enableFlags': '请启用 Chrome AI 标志：',
    'error.insufficientResources': '设备可能电量不足或磁盘空间不足',
    
    // Footer
    'footer.poweredBy': '由 Chrome 内置 AI 驱动',
    'footer.privacyNote': '所有翻译均在您的设备上进行',
    
    // Tooltips
    'tooltip.unavailable': '设备可能电量不足或磁盘空间不足'
  },
  
  // ==================== Japanese (日本語) ====================
  'ja': {
    // Language names
    'lang.english': '英語',
    'lang.chinese': '中国語',
    'lang.japanese': '日本語',
    'lang.korean': '韓国語',
    'lang.spanish': 'スペイン語',
    'lang.french': 'フランス語',
    'lang.german': 'ドイツ語',
    'lang.russian': 'ロシア語',
    
    // Header
    'header.title': 'オフライン AI 翻訳',
    
    // Status
    'status.apiStatus': 'API ステータス：',
    'status.ready': '準備完了',
    'status.notAvailable': '利用不可',
    'status.checking': '確認中...',
    'status.available': '利用可能',
    'status.downloadable': 'ダウンロード可能',
    'status.downloading': 'ダウンロード中',
    'status.unavailable': '利用不可',
    
    // Controls
    'controls.offlineMode': 'オフラインモードを強制',
    
    // Model Management
    'models.title': 'モデル管理',
    'models.loading': 'モデル読み込み中...',
    'models.empty': '利用可能なモデルがありません',
    
    // Actions
    'action.download': 'モデルをダウンロード',
    'action.delete': 'モデルを削除',
    'action.cancel': 'ダウンロードをキャンセル',
    'action.notSupported': 'サポートされていません',
    'action.retry': 'ダウンロードを再試行',
    
    // Storage
    'storage.used': '使用中',
    'storage.models': 'モデル',
    'storage.model': 'モデル',
    
    // Settings
    'settings.uiLanguage': 'UI 言語',
    
    // Footer
    'footer.poweredBy': 'Chrome 組み込み AI を使用',
    'footer.privacyNote': 'すべての翻訳はデバイス上で行われます'
  },
  
  // ==================== Korean (한국어) ====================
  'ko': {
    // Language names
    'lang.english': '영어',
    'lang.chinese': '중국어',
    'lang.japanese': '일본어',
    'lang.korean': '한국어',
    'lang.spanish': '스페인어',
    'lang.french': '프랑스어',
    'lang.german': '독일어',
    'lang.russian': '러시아어',
    
    // Header
    'header.title': '오프라인 AI 번역기',
    
    // Status
    'status.apiStatus': 'API 상태:',
    'status.ready': '준비 완료',
    'status.notAvailable': '사용 불가',
    'status.checking': '확인 중...',
    'status.available': '사용 가능',
    'status.downloadable': '다운로드 가능',
    'status.downloading': '다운로드 중',
    'status.unavailable': '사용 불가',
    
    // Controls
    'controls.offlineMode': '오프라인 모드 강제',
    
    // Model Management
    'models.title': '모델 관리',
    'models.loading': '모델 로딩 중...',
    'models.empty': '사용 가능한 모델 없음',
    
    // Actions
    'action.download': '모델 다운로드',
    'action.delete': '모델 삭제',
    'action.cancel': '다운로드 취소',
    'action.notSupported': '지원되지 않음',
    'action.retry': '다운로드 재시도',
    
    // Storage
    'storage.used': '사용 중',
    'storage.models': '개 모델',
    'storage.model': '개 모델',
    
    // Settings
    'settings.uiLanguage': 'UI 언어',
    
    // Footer
    'footer.poweredBy': 'Chrome 내장 AI 기반',
    'footer.privacyNote': '모든 번역은 기기에서 이루어집니다'
  },
  
  // ==================== Spanish (Español) ====================
  'es': {
    // Language names
    'lang.english': 'Inglés',
    'lang.chinese': 'Chino',
    'lang.japanese': 'Japonés',
    'lang.korean': 'Coreano',
    'lang.spanish': 'Español',
    'lang.french': 'Francés',
    'lang.german': 'Alemán',
    'lang.russian': 'Ruso',
    
    // Header
    'header.title': 'Traductor IA sin conexión',
    
    // Status
    'status.apiStatus': 'Estado de API:',
    'status.ready': 'Listo',
    'status.notAvailable': 'No disponible',
    'status.checking': 'Comprobando...',
    'status.available': 'Disponible',
    'status.downloadable': 'Descargable',
    'status.downloading': 'Descargando',
    'status.unavailable': 'No disponible',
    
    // Controls
    'controls.offlineMode': 'Forzar modo sin conexión',
    
    // Model Management
    'models.title': 'Gestión de modelos',
    'models.loading': 'Cargando modelos...',
    'models.empty': 'No hay modelos disponibles',
    
    // Actions
    'action.download': 'Descargar modelo',
    'action.delete': 'Eliminar modelo',
    'action.cancel': 'Cancelar descarga',
    'action.notSupported': 'No compatible',
    'action.retry': 'Reintentar descarga',
    
    // Storage
    'storage.used': 'usado por',
    'storage.models': 'modelos',
    'storage.model': 'modelo',
    
    // Settings
    'settings.uiLanguage': 'Idioma de interfaz',
    
    // Footer
    'footer.poweredBy': 'Desarrollado con IA integrada de Chrome',
    'footer.privacyNote': 'Toda la traducción ocurre en tu dispositivo'
  },
  
  // ==================== French (Français) ====================
  'fr': {
    // Language names
    'lang.english': 'Anglais',
    'lang.chinese': 'Chinois',
    'lang.japanese': 'Japonais',
    'lang.korean': 'Coréen',
    'lang.spanish': 'Espagnol',
    'lang.french': 'Français',
    'lang.german': 'Allemand',
    'lang.russian': 'Russe',
    
    // Header
    'header.title': 'Traducteur IA hors ligne',
    
    // Status
    'status.apiStatus': 'État de l\'API :',
    'status.ready': 'Prêt',
    'status.notAvailable': 'Non disponible',
    'status.checking': 'Vérification...',
    'status.available': 'Disponible',
    'status.downloadable': 'Téléchargeable',
    'status.downloading': 'Téléchargement',
    'status.unavailable': 'Indisponible',
    
    // Controls
    'controls.offlineMode': 'Forcer le mode hors ligne',
    
    // Model Management
    'models.title': 'Gestion des modèles',
    'models.loading': 'Chargement des modèles...',
    'models.empty': 'Aucun modèle disponible',
    
    // Actions
    'action.download': 'Télécharger le modèle',
    'action.delete': 'Supprimer le modèle',
    'action.cancel': 'Annuler le téléchargement',
    'action.notSupported': 'Non pris en charge',
    'action.retry': 'Réessayer le téléchargement',
    
    // Storage
    'storage.used': 'utilisé par',
    'storage.models': 'modèles',
    'storage.model': 'modèle',
    
    // Settings
    'settings.uiLanguage': 'Langue de l\'interface',
    
    // Footer
    'footer.poweredBy': 'Propulsé par l\'IA intégrée de Chrome',
    'footer.privacyNote': 'Toute la traduction se fait sur votre appareil'
  },
  
  // ==================== German (Deutsch) ====================
  'de': {
    // Language names
    'lang.english': 'Englisch',
    'lang.chinese': 'Chinesisch',
    'lang.japanese': 'Japanisch',
    'lang.korean': 'Koreanisch',
    'lang.spanish': 'Spanisch',
    'lang.french': 'Französisch',
    'lang.german': 'Deutsch',
    'lang.russian': 'Russisch',
    
    // Header
    'header.title': 'Offline KI-Übersetzer',
    
    // Status
    'status.apiStatus': 'API-Status:',
    'status.ready': 'Bereit',
    'status.notAvailable': 'Nicht verfügbar',
    'status.checking': 'Überprüfung...',
    'status.available': 'Verfügbar',
    'status.downloadable': 'Herunterladbar',
    'status.downloading': 'Wird heruntergeladen',
    'status.unavailable': 'Nicht verfügbar',
    
    // Controls
    'controls.offlineMode': 'Offline-Modus erzwingen',
    
    // Model Management
    'models.title': 'Modellverwaltung',
    'models.loading': 'Modelle werden geladen...',
    'models.empty': 'Keine Modelle verfügbar',
    
    // Actions
    'action.download': 'Modell herunterladen',
    'action.delete': 'Modell löschen',
    'action.cancel': 'Download abbrechen',
    'action.notSupported': 'Nicht unterstützt',
    'action.retry': 'Download wiederholen',
    
    // Storage
    'storage.used': 'verwendet von',
    'storage.models': 'Modellen',
    'storage.model': 'Modell',
    
    // Settings
    'settings.uiLanguage': 'UI-Sprache',
    
    // Footer
    'footer.poweredBy': 'Bereitgestellt von Chrome Built-in AI',
    'footer.privacyNote': 'Alle Übersetzungen erfolgen auf Ihrem Gerät'
  },
  
  // ==================== Russian (Русский) ====================
  'ru': {
    // Language names
    'lang.english': 'Английский',
    'lang.chinese': 'Китайский',
    'lang.japanese': 'Японский',
    'lang.korean': 'Корейский',
    'lang.spanish': 'Испанский',
    'lang.french': 'Французский',
    'lang.german': 'Немецкий',
    'lang.russian': 'Русский',
    
    // Header
    'header.title': 'Офлайн ИИ-переводчик',
    
    // Status
    'status.apiStatus': 'Статус API:',
    'status.ready': 'Готов',
    'status.notAvailable': 'Недоступно',
    'status.checking': 'Проверка...',
    'status.available': 'Доступно',
    'status.downloadable': 'Доступно для загрузки',
    'status.downloading': 'Загрузка',
    'status.unavailable': 'Недоступно',
    
    // Controls
    'controls.offlineMode': 'Принудительный автономный режим',
    
    // Model Management
    'models.title': 'Управление моделями',
    'models.loading': 'Загрузка моделей...',
    'models.empty': 'Нет доступных моделей',
    
    // Actions
    'action.download': 'Загрузить модель',
    'action.delete': 'Удалить модель',
    'action.cancel': 'Отменить загрузку',
    'action.notSupported': 'Не поддерживается',
    'action.retry': 'Повторить загрузку',
    
    // Storage
    'storage.used': 'используется',
    'storage.models': 'моделями',
    'storage.model': 'моделью',
    
    // Settings
    'settings.uiLanguage': 'Язык интерфейса',
    
    // Footer
    'footer.poweredBy': 'На базе встроенного ИИ Chrome',
    'footer.privacyNote': 'Все переводы выполняются на вашем устройстве'
  }
};

// Export for use in i18n.js
window.MANUAL_TRANSLATIONS = MANUAL_TRANSLATIONS;

// Log loaded manual translations
console.log('[i18n-patch] Manual translations loaded for:', Object.keys(MANUAL_TRANSLATIONS).join(', '));