/**
 * Agenda attachments use the shared upload rules.
 *
 * The allow-list and the size ceilings live in `common/upload-file` because the
 * project documents tab accepts the same files; these aliases keep the agenda
 * call sites and their tests reading in agenda terms.
 */
export {
  UPLOAD_MAX_BYTES as AGENDA_FILE_MAX_BYTES,
  UPLOAD_MAX_COUNT as AGENDA_FILE_MAX_COUNT,
  UPLOAD_MAX_TOTAL_BYTES as AGENDA_FILE_MAX_TOTAL_BYTES,
  detectFile as detectAgendaFile,
  fileRejection,
  safeFilename,
} from '../../common/upload-file';
export type { DetectedFile as DetectedAgendaFile } from '../../common/upload-file';
