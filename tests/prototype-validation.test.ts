import { describe, expect, it } from 'vitest'
import { screenCatalog } from '../src/demo/catalog'
import {
  createEmptyStudy, getParticipantIssues, isParticipantComplete, parseStudy,
  participantIds, serializeStudy, STORAGE_KEY, validationTasks,
  type ParticipantRecord, type ValidationStudy,
} from '../src/validation/prototype-validation'

function completeParticipant(): ParticipantRecord {
  const record = createEmptyStudy().participants[0]!
  record.consent = true
  record.performed = true
  record.sessionDate = '2026-12-03'
  record.device = 'desktop'
  record.feedback = 'A pessoa compreendeu as tarefas; registrar ajustes observados na sessão.'
  for (const task of validationTasks) {
    record.tasks[task.id] = { outcome: 'success', seconds: '30', assistance: '', difficulty: '2', notes: '' }
  }
  return record
}

function firstTask(record: ParticipantRecord) { return record.tasks[validationTasks[0]!.id]! }

describe('roteiro e registros de validação com pessoas reais', () => {
  it('oferece sete tarefas com metas e destinos existentes na demonstração', () => {
    expect(validationTasks.map(task => task.id)).toEqual(['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07'])
    const paths = new Set(screenCatalog.map(screen => screen.path))
    for (const task of validationTasks) {
      expect(task.title.trim(), task.id).not.toBe('')
      expect(task.goal.trim(), task.id).not.toBe('')
      expect(task.successCriteria.trim(), task.id).not.toBe('')
      expect(paths.has(task.startPath), task.startPath).toBe(true)
      expect(['/entrar', '/criar-conta', '/conta']).not.toContain(task.startPath)
    }
  })

  it('inicia cinco registros vazios, sem consentimento ou realização presumidos', () => {
    const study = createEmptyStudy()
    expect(study.version).toBe(1)
    expect(study.participants.map(record => record.id)).toEqual(['P01', 'P02', 'P03', 'P04', 'P05'])
    expect(study.participants.map(record => record.id)).toEqual([...participantIds])
    for (const record of study.participants) {
      expect(record.consent).toBe(false)
      expect(record.performed).toBe(false)
      expect([record.sessionDate, record.device, record.feedback]).toEqual(['', '', ''])
      expect(Object.keys(record.tasks)).toEqual(validationTasks.map(task => task.id))
      expect(Object.values(record.tasks).every(task => Object.values(task).every(value => value === ''))).toBe(true)
      expect(isParticipantComplete(record)).toBe(false)
      expect(getParticipantIssues(record).length).toBeGreaterThan(0)
    }
  })

  it('mantém observações e participantes independentes entre si e entre novos estudos', () => {
    const first = createEmptyStudy()
    firstTask(first.participants[0]!).notes = 'Observação de P01'
    expect(firstTask(first.participants[1]!).notes).toBe('')
    expect(first.participants[0]!.tasks[validationTasks[1]!.id]!.notes).toBe('')
    expect(firstTask(createEmptyStudy().participants[0]!).notes).toBe('')
  })

  it('aceita uma sessão integralmente registrada', () => {
    const record = completeParticipant()
    expect(getParticipantIssues(record)).toEqual([])
    expect(isParticipantComplete(record)).toBe(true)
  })

  it('uma tarefa com falha também é resultado válido de uma sessão realizada', () => {
    const record = completeParticipant()
    firstTask(record).outcome = 'failed'
    firstTask(record).notes = 'A pessoa não encontrou a ação e desistiu.'
    expect(isParticipantComplete(record)).toBe(true)
  })

  it('resultado com ajuda exige descrever a assistência recebida', () => {
    const record = completeParticipant()
    firstTask(record).outcome = 'assisted'
    firstTask(record).assistance = '   '
    expect(isParticipantComplete(record)).toBe(false)
    firstTask(record).assistance = 'O observador indicou onde está a ação de continuar.'
    expect(isParticipantComplete(record)).toBe(true)
  })

  it.each(['consent', 'performed'] as const)('não conclui sessão sem confirmação de %s', field => {
    const record = completeParticipant()
    record[field] = false
    expect(isParticipantComplete(record)).toBe(false)
  })

  it.each(['', '2025-02-29', '2026-02-31', '2026-13-01', '2026-2-01', '2026-12-03T10:00:00Z', 'ontem'])('detecta data incompleta ou inválida: %s', date => {
    const record = completeParticipant()
    record.sessionDate = date
    expect(isParticipantComplete(record)).toBe(false)
  })

  it('reconhece data válida de ano bissexto', () => {
    const record = completeParticipant()
    record.sessionDate = '2024-02-29'
    expect(isParticipantComplete(record)).toBe(true)
  })

  it.each(['0', '86400'])('aceita o limite de duração %s segundos', seconds => {
    const record = completeParticipant()
    firstTask(record).seconds = seconds
    expect(isParticipantComplete(record)).toBe(true)
  })

  it.each(['', '-1', '86401', '1.5', '1e2', 'abc', 'Infinity'])('detecta duração inválida: %s', seconds => {
    const record = completeParticipant()
    firstTask(record).seconds = seconds
    expect(isParticipantComplete(record)).toBe(false)
  })

  it.each(['device', 'feedback', 'outcome', 'difficulty'] as const)('detecta campo obrigatório vazio: %s', field => {
    const record = completeParticipant()
    if (field === 'device' || field === 'feedback') record[field] = ''
    else firstTask(record)[field] = ''
    expect(isParticipantComplete(record)).toBe(false)
  })

  it.each(['feedback', 'notes', 'assistance'] as const)('limita o texto de %s a 2000 caracteres', field => {
    const record = completeParticipant()
    if (field === 'feedback') record.feedback = 'x'.repeat(2001)
    else firstTask(record)[field] = 'x'.repeat(2001)
    expect(isParticipantComplete(record)).toBe(false)
  })
})

describe('codec dos registros locais de validação', () => {
  it('usa uma chave de armazenamento específica e versionada', () => {
    expect(STORAGE_KEY).toBe('twoormore.prototype-validation.v1')
  })

  it('preserva rascunhos incompletos sem declará-los realizados', () => {
    const study = createEmptyStudy()
    study.participants[0]!.feedback = 'Anotação ainda incompleta'
    firstTask(study.participants[0]!).seconds = 'rascunho'
    expect(parseStudy(serializeStudy(study))).toEqual(study)
    expect(parseStudy(serializeStudy(study)).participants.some(isParticipantComplete)).toBe(false)
  })

  it('preserva uma sessão completa sem alterar os demais registros vazios', () => {
    const study = createEmptyStudy()
    study.participants[0] = completeParticipant()
    const parsed = parseStudy(serializeStudy(study))
    expect(parsed).toEqual(study)
    expect(parsed.participants.filter(isParticipantComplete).map(record => record.id)).toEqual(['P01'])
  })

  it.each(['', '{', 'null', '[]', 'true', '"texto"'])('rejeita JSON malformado ou estrutura inválida: %s', raw => {
    expect(() => parseStudy(raw)).toThrow()
  })

  const malformedCases: [string, (study: ValidationStudy) => void][] = [
    ['versão desconhecida', study => { Reflect.set(study, 'version', 2) }],
    ['campo extra na raiz', study => { Reflect.set(study, 'extra', 'conteúdo adicional') }],
    ['participante ausente', study => { study.participants.pop() }],
    ['participante adicional', study => { study.participants.push(structuredClone(study.participants[0]!)) }],
    ['identificador duplicado', study => { study.participants[1]!.id = study.participants[0]!.id }],
    ['identificador desconhecido', study => { Reflect.set(study.participants[0]!, 'id', 'P06') }],
    ['campo extra no participante', study => { Reflect.set(study.participants[0]!, 'name', 'Nome pessoal') }],
    ['consentimento com tipo incorreto', study => { Reflect.set(study.participants[0]!, 'consent', 'true') }],
    ['realização com tipo incorreto', study => { Reflect.set(study.participants[0]!, 'performed', 1) }],
    ['data com tipo incorreto', study => { Reflect.set(study.participants[0]!, 'sessionDate', []) }],
    ['dispositivo desconhecido', study => { Reflect.set(study.participants[0]!, 'device', 'tablet') }],
    ['campo obrigatório ausente', study => { Reflect.deleteProperty(study.participants[0]!, 'consent') }],
    ['tarefa ausente', study => { delete study.participants[0]!.tasks[validationTasks[0]!.id] }],
    ['tarefa desconhecida', study => { study.participants[0]!.tasks.T99 = structuredClone(firstTask(study.participants[0]!)) }],
    ['campo extra na observação', study => { Reflect.set(firstTask(study.participants[0]!), 'extra', true) }],
    ['resultado desconhecido', study => { Reflect.set(firstTask(study.participants[0]!), 'outcome', 'approved') }],
    ['dificuldade fora da escala', study => { Reflect.set(firstTask(study.participants[0]!), 'difficulty', '6') }],
    ['tempo com tipo incorreto', study => { Reflect.set(firstTask(study.participants[0]!), 'seconds', 30) }],
    ['notas com tipo incorreto', study => { Reflect.set(firstTask(study.participants[0]!), 'notes', null) }],
    ['texto excessivo', study => { study.participants[0]!.feedback = 'x'.repeat(2001) }],
    ['data excessiva', study => { study.participants[0]!.sessionDate = 'x'.repeat(65) }],
    ['duração excessiva', study => { firstTask(study.participants[0]!).seconds = 'x'.repeat(65) }],
  ]

  it.each(malformedCases)('rejeita esquema inválido no parse e na serialização: %s', (_label, mutate) => {
    const study = createEmptyStudy()
    mutate(study)
    expect(() => parseStudy(JSON.stringify(study))).toThrow()
    expect(() => serializeStudy(study)).toThrow()
  })

  it('rejeita chaves de contaminação de protótipo e não altera objetos globais', () => {
    const raw = serializeStudy(createEmptyStudy()).replace('{', '{"__proto__":{"studyPolluted":true},')
    expect(() => parseStudy(raw)).toThrow()
    expect(Reflect.get({}, 'studyPolluted')).toBeUndefined()
  })

  it('trata anotações como texto e mantém seu conteúdo no roundtrip', () => {
    const study = createEmptyStudy()
    firstTask(study.participants[0]!).notes = '<img src=x onerror=alert(1)> & <script>texto</script>'
    expect(parseStudy(serializeStudy(study))).toEqual(study)
  })

  it.each(['texto comum', 'caracteres escapados'])('preserva todos os campos de texto no limite com %s', kind => {
    const study = createEmptyStudy()
    const text = (kind === 'caracteres escapados' ? '\u0000' : 'n').repeat(2000)
    for (const record of study.participants) {
      record.feedback = text
      for (const task of Object.values(record.tasks)) {
        task.notes = text
        task.assistance = text
      }
    }
    const raw = serializeStudy(study)
    expect(raw.length).toBeGreaterThan(100_000)
    expect(parseStudy(raw)).toEqual(study)
    expect(parseStudy(raw).participants.some(isParticipantComplete)).toBe(false)
  })

  it('recusa um arquivo acima de um milhão de caracteres mesmo com JSON válido', () => {
    const raw = ' '.repeat(1_000_000) + serializeStudy(createEmptyStudy())
    expect(() => parseStudy(raw)).toThrow()
  })
})
