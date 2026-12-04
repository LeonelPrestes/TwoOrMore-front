export const validationTasks = [
  { id: 'T01', title: 'Cadastro e entrada', goal: 'Crie uma conta de demonstração para uma pessoa fictícia e continue até escolher o tipo do perfil.', startPath: '/demo/cadastro', successCriteria: 'Compreender campos, erros e confirmação, corrigir um dado e continuar; reconhecer que a verificação de e-mail é fictícia.' },
  { id: 'T02', title: 'Perfil e identidade', goal: 'Mostre como apresentaria um casal, alteraria um atributo de cada pessoa e encontraria a área de fotos privadas.', startPath: '/onboarding/perfil', successCriteria: 'Compreender os tipos de perfil, a edição por pessoa, a identificação por cor e rótulo e o significado de acesso privado.' },
  { id: 'T03', title: 'Feed e publicação', goal: 'Publique um pequeno texto de teste e encontre o resultado no feed. Depois curta e salve uma publicação de exemplo.', startPath: '/app/feed', successCriteria: 'Encontrar a composição, perceber a confirmação e o retorno ao feed e compreender os estados das interações locais.' },
  { id: 'T04', title: 'Radar e descoberta', goal: 'Encontre um perfil próximo usando os filtros e abra suas informações. Explique o que a distância mostrada significa.', startPath: '/app/radar', successCriteria: 'Descobrir os filtros e a recuperação de lista vazia; compreender a localização aproximada e os perfis fictícios.' },
  { id: 'T05', title: 'Conversas e chat', goal: 'A partir de um perfil, abra uma conversa e envie um texto de teste. Em seguida, observe o exemplo de histórico bloqueado e explique como continuaria.', startPath: '/app/perfis/marina', successCriteria: 'Encontrar a ação de conversar, a composição e o retorno; compreender o bloqueio demonstrativo e a opção de conhecer planos.' },
  { id: 'T06', title: 'Eventos e presença', goal: 'Encontre um evento, veja quem irá e indique que pretende participar. Depois encontre o perfil de quem organiza.', startPath: '/app/eventos', successCriteria: 'Distinguir agenda, detalhe, presença e organizador; reconhecer que a confirmação é simulada.' },
  { id: 'T07', title: 'Planos e assinatura', goal: 'Compare o gratuito com o Premium, mostre como escolheria um plano e encontre onde reveria ou cancelaria a assinatura.', startPath: '/app/planos', successCriteria: 'Compreender a oferta, o limite de acesso e os valores ilustrativos; localizar confirmação e cancelamento sem inserir dados financeiros reais.' },
] as const

export const participantIds = ['P01', 'P02', 'P03', 'P04', 'P05'] as const
export type ParticipantId = typeof participantIds[number]
export type TaskOutcome = '' | 'success' | 'assisted' | 'failed'
export type Difficulty = '' | '1' | '2' | '3' | '4' | '5'

export interface TaskObservation {
  outcome: TaskOutcome
  seconds: string
  assistance: string
  difficulty: Difficulty
  notes: string
}

export interface ParticipantRecord {
  id: ParticipantId
  consent: boolean
  performed: boolean
  sessionDate: string
  device: '' | 'mobile' | 'desktop'
  feedback: string
  tasks: Record<string, TaskObservation>
}

export type ValidationStudy = { version: 1; participants: ParticipantRecord[] }

export const STORAGE_KEY = 'twoormore.prototype-validation.v1'
const MAX_TEXT_LENGTH = 2_000
const MAX_SCALAR_LENGTH = 64
// Comporta os textos no limite de todos os registros, inclusive escapes JSON de 6 caracteres.
const MAX_FILE_LENGTH = 1_000_000
const INVALID_DATA_MESSAGE = 'Dados de validação inválidos. Use um arquivo exportado por este projeto.'
const outcomes: readonly string[] = ['', 'success', 'assisted', 'failed']
const difficulties: readonly string[] = ['', '1', '2', '3', '4', '5']

export function createEmptyStudy(): ValidationStudy {
  return {
    version: 1,
    participants: participantIds.map(id => ({
      id, consent: false, performed: false, sessionDate: '', device: '', feedback: '',
      tasks: Object.fromEntries(validationTasks.map(task => [task.id, { outcome: '', seconds: '', assistance: '', difficulty: '', notes: '' }])),
    })),
  }
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const timestamp = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value
}

function isValidSeconds(value: string): boolean {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) <= 86_400
}

export function getParticipantIssues(record: ParticipantRecord): string[] {
  const issues: string[] = []
  if (!participantIds.includes(record.id)) issues.push('Identificação do participante inválida.')
  if (record.consent !== true) issues.push('Confirme a participação voluntária de uma pessoa adulta do público-alvo.')
  if (record.performed !== true) issues.push('Confirme que a sessão foi realmente realizada e observada.')
  if (typeof record.sessionDate !== 'string' || !isIsoDate(record.sessionDate)) issues.push('Informe uma data válida para a sessão no formato ano-mês-dia.')
  if (record.device !== 'mobile' && record.device !== 'desktop') issues.push('Informe o dispositivo usado na sessão.')
  if (typeof record.feedback !== 'string' || !record.feedback.trim()) issues.push('Registre o feedback final do participante.')
  else if (record.feedback.length > MAX_TEXT_LENGTH) issues.push('O feedback final deve ter no máximo 2.000 caracteres.')

  for (const task of validationTasks) {
    const observation = record.tasks?.[task.id]
    if (!observation) { issues.push(`${task.id}: registre a observação da tarefa.`); continue }
    if (!observation.outcome || !outcomes.includes(observation.outcome)) issues.push(`${task.id}: informe se a tarefa foi concluída, teve ajuda ou não foi concluída.`)
    if (typeof observation.seconds !== 'string' || !isValidSeconds(observation.seconds)) issues.push(`${task.id}: informe o tempo em segundos inteiros, de 0 a 86.400.`)
    if (!observation.difficulty || !difficulties.includes(observation.difficulty)) issues.push(`${task.id}: registre a dificuldade de 1 a 5.`)
    if (observation.outcome === 'assisted' && (typeof observation.assistance !== 'string' || !observation.assistance.trim())) issues.push(`${task.id}: descreva a ajuda oferecida.`)
    if (typeof observation.assistance !== 'string' || observation.assistance.length > MAX_TEXT_LENGTH) issues.push(`${task.id}: o registro de ajuda deve ter no máximo 2.000 caracteres.`)
    if (typeof observation.notes !== 'string' || observation.notes.length > MAX_TEXT_LENGTH) issues.push(`${task.id}: as observações devem ter no máximo 2.000 caracteres.`)
  }
  return issues
}

export function isParticipantComplete(record: ParticipantRecord): boolean {
  return getParticipantIssues(record).length === 0
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Reflect.ownKeys(value)
  return actual.length === keys.length && keys.every(key => Object.hasOwn(value, key)) && actual.every(key => typeof key === 'string' && keys.includes(key))
}

function isBoundedString(value: unknown, length: number): value is string {
  return typeof value === 'string' && value.length <= length
}

function isObservation(value: unknown): value is TaskObservation {
  if (!isRecord(value) || !hasExactKeys(value, ['outcome', 'seconds', 'assistance', 'difficulty', 'notes'])) return false
  return typeof value.outcome === 'string' && outcomes.includes(value.outcome)
    && isBoundedString(value.seconds, MAX_SCALAR_LENGTH)
    && isBoundedString(value.assistance, MAX_TEXT_LENGTH)
    && typeof value.difficulty === 'string' && difficulties.includes(value.difficulty)
    && isBoundedString(value.notes, MAX_TEXT_LENGTH)
}

function isParticipant(value: unknown): value is ParticipantRecord {
  if (!isRecord(value) || !hasExactKeys(value, ['id', 'consent', 'performed', 'sessionDate', 'device', 'feedback', 'tasks'])) return false
  if (typeof value.id !== 'string' || !(participantIds as readonly string[]).includes(value.id)) return false
  if (typeof value.consent !== 'boolean' || typeof value.performed !== 'boolean') return false
  if (!isBoundedString(value.sessionDate, MAX_SCALAR_LENGTH) || !isBoundedString(value.feedback, MAX_TEXT_LENGTH)) return false
  if (value.device !== '' && value.device !== 'mobile' && value.device !== 'desktop') return false
  const tasks = value.tasks
  if (!isRecord(tasks) || !hasExactKeys(tasks, validationTasks.map(task => task.id))) return false
  return validationTasks.every(task => isObservation(tasks[task.id]))
}

function isStudy(value: unknown): value is ValidationStudy {
  if (!isRecord(value) || !hasExactKeys(value, ['version', 'participants']) || value.version !== 1) return false
  if (!Array.isArray(value.participants) || value.participants.length !== participantIds.length || !value.participants.every(isParticipant)) return false
  return new Set(value.participants.map(participant => participant.id)).size === participantIds.length
}

function copyStudy(study: ValidationStudy): ValidationStudy {
  return {
    version: 1,
    participants: participantIds.map(id => {
      const participant = study.participants.find(record => record.id === id)!
      return { ...participant, tasks: Object.fromEntries(validationTasks.map(task => [task.id, { ...participant.tasks[task.id]! }])) }
    }),
  }
}

export function parseStudy(raw: string): ValidationStudy {
  try {
    if (typeof raw !== 'string' || raw.length > MAX_FILE_LENGTH) throw new Error(INVALID_DATA_MESSAGE)
    const value: unknown = JSON.parse(raw)
    if (!isStudy(value)) throw new Error(INVALID_DATA_MESSAGE)
    return copyStudy(value)
  } catch {
    throw new Error(INVALID_DATA_MESSAGE)
  }
}

export function serializeStudy(study: ValidationStudy): string {
  try {
    if (!isStudy(study)) throw new Error(INVALID_DATA_MESSAGE)
    const serialized = JSON.stringify(copyStudy(study), null, 2)
    if (serialized.length > MAX_FILE_LENGTH) throw new Error(INVALID_DATA_MESSAGE)
    return serialized
  } catch {
    throw new Error(INVALID_DATA_MESSAGE)
  }
}
