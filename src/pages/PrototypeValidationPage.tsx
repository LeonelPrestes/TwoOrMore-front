import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardCheck, Download, ExternalLink, FileUp, Save, Trash2, Users } from 'lucide-react'
import { Button, ButtonLink } from '../components/ui'
import { Modal, PageHeading } from '../demo/ui'
import { createEmptyStudy, getParticipantIssues, isParticipantComplete, parseStudy, participantIds, serializeStudy, STORAGE_KEY, validationTasks, type Difficulty, type ParticipantId, type ParticipantRecord, type TaskObservation, type TaskOutcome, type ValidationStudy } from '../validation/prototype-validation'
import '../styles/prototype-validation.css'

const outcomes: { value: TaskOutcome; label: string }[] = [
  { value: '', label: 'Ainda não avaliada' }, { value: 'success', label: 'Concluiu sem ajuda' },
  { value: 'assisted', label: 'Concluiu com ajuda' }, { value: 'failed', label: 'Não concluiu' },
]

export function PrototypeValidationPage() {
  const [study, setStudy] = useState<ValidationStudy>(createEmptyStudy)
  const [participantId, setParticipantId] = useState<ParticipantId>('P01')
  const [ready, setReady] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null)
  const [showIssues, setShowIssues] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [pendingImport, setPendingImport] = useState<ValidationStudy | null>(null)
  const importInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored !== null) {
        setStudy(parseStudy(stored))
        setNotice({ text: 'Rascunho recuperado deste navegador.', error: false })
      }
    } catch {
      setStorageBlocked(true)
      setNotice({ text: 'Não foi possível recuperar os registros deste navegador. Os dados salvos foram preservados. Você pode importar uma cópia ou limpar os registros para recomeçar.', error: true })
    } finally { setReady(true) }
  }, [])

  useEffect(() => {
    if (!dirty) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [dirty])

  const participant = study.participants.find(item => item.id === participantId)!
  const completeCount = study.participants.filter(isParticipantComplete).length
  const issues = getParticipantIssues(participant)

  function updateParticipant(patch: Partial<ParticipantRecord>) {
    setStudy(current => ({ ...current, participants: current.participants.map(item => item.id === participantId ? { ...item, ...patch } : item) }))
    setDirty(true)
  }
  function updateTask(taskId: string, patch: Partial<TaskObservation>) {
    updateParticipant({ tasks: { ...participant.tasks, [taskId]: { ...participant.tasks[taskId]!, ...patch } } })
  }
  function saveDraft() {
    if (!ready || storageBlocked) return
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeStudy(study))
      setDirty(false)
      setNotice({ text: 'Rascunho salvo neste navegador. Guarde uma cópia exportada para usar em outro dispositivo.', error: false })
    } catch { setNotice({ text: 'Não foi possível salvar neste navegador. Exporte o JSON para guardar os dados preenchidos.', error: true }) }
  }
  function exportStudy() {
    try {
      const url = URL.createObjectURL(new Blob([serializeStudy(study)], { type: 'application/json' }))
      const anchor = document.createElement('a')
      anchor.href = url; anchor.download = 'twoormore-validacao-prototipo-v1.json'
      document.body.append(anchor); anchor.click(); anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setNotice({ text: 'Exportação preparada com os registros atuais, incluindo rascunhos. O arquivo não representa aprovação do protótipo.', error: false })
    } catch { setNotice({ text: 'Não foi possível preparar a exportação. Confira os campos e tente novamente.', error: true }) }
  }
  async function readImport(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget, file = input.files?.[0]
    if (!file) return
    try {
      if (file.size > 4_000_000) throw new Error('Arquivo grande')
      setPendingImport(parseStudy(await file.text()))
    } catch { setNotice({ text: 'Arquivo inválido ou incompatível. Importe um JSON exportado por esta página; os registros atuais foram preservados.', error: true }) }
    finally { input.value = '' }
  }
  function confirmImport() {
    if (!pendingImport) return
    setStudy(pendingImport); setPendingImport(null); setDirty(true); setStorageBlocked(false); setShowIssues(false)
    setNotice({ text: 'Arquivo carregado. Revise os registros e salve o rascunho para guardá-lo neste navegador.', error: false })
  }
  function clearStudy() {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
      setStudy(createEmptyStudy()); setDirty(false); setStorageBlocked(false); setShowIssues(false); setResetOpen(false)
      setNotice({ text: 'Registros deste navegador removidos. As cópias exportadas permanecem nos seus arquivos.', error: false })
    } catch { setResetOpen(false); setNotice({ text: 'Não foi possível remover os registros salvos. Os dados atuais foram mantidos.', error: true }) }
  }

  return <div className="prototype-validation-page">
    <PageHeading eyebrow="Mês 1 · Semana 3" title="Validação do protótipo" description="Registre a observação de cinco pessoas do público-alvo. Use as telas existentes para avaliar caminhos, compreensão e dificuldades." actions={<ButtonLink to="/mapa-do-projeto" variant="secondary" target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" />Ver mapa e fluxos</ButtonLink>} />
    <section className="validation-intro" aria-labelledby="validation-protocol-title"><div><ClipboardCheck aria-hidden="true" /><h2 id="validation-protocol-title">Preparar, observar, registrar.</h2><p>Convide cinco adultos do público-alvo, explique a participação voluntária e use dados fictícios. Acompanhe cada tarefa sem orientar o caminho; registre a ajuda quando ela for necessária.</p><p>Identifique as sessões apenas como P01 a P05. Registre comportamentos e dificuldades, evitando nomes, contatos, documentos ou outros dados pessoais.</p></div><div className="validation-progress"><strong>{completeCount}<span> / 5</span></strong><span>Sessões completas registradas</span><progress max={5} value={completeCount} aria-label="Sessões completas registradas" /><p>O preenchimento dos registros permite revisar os achados. A aprovação do protótipo é uma decisão posterior do responsável pelo projeto.</p></div></section>
    <div className="validation-actions" aria-label="Guardar registros"><Button onClick={saveDraft} disabled={!ready || storageBlocked}><Save aria-hidden="true" />Salvar rascunho</Button><Button variant="secondary" onClick={exportStudy} disabled={!ready}><Download aria-hidden="true" />Exportar JSON</Button><Button variant="secondary" onClick={() => importInput.current?.click()} disabled={!ready}><FileUp aria-hidden="true" />Importar JSON</Button><Button variant="ghost" onClick={() => setResetOpen(true)} disabled={!ready}><Trash2 aria-hidden="true" />Limpar registros</Button><input ref={importInput} type="file" accept=".json,application/json" hidden onChange={readImport} /><span className="demo-muted" aria-live="polite">{!ready ? 'Carregando registros…' : dirty ? 'Há alterações ainda não salvas.' : 'As alterações são salvas pelo botão Salvar rascunho.'}</span></div>
    {notice && <p className={`validation-notice${notice.error ? ' validation-notice--error' : ''}`} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    <nav className="validation-participants" aria-label="Escolher participante">{participantIds.map(id => {
      const complete = isParticipantComplete(study.participants.find(item => item.id === id)!)
      return <button key={id} type="button" aria-pressed={participantId === id} onClick={() => { setParticipantId(id); setShowIssues(false) }}><Users aria-hidden="true" /><strong>{id}</strong><span>{complete ? 'Registro completo' : 'A preencher'}</span>{complete && <CheckCircle2 aria-hidden="true" />}</button>
    })}</nav>
    <form className="validation-form" aria-label={`Registro da sessão ${participantId}`} noValidate onSubmit={event => { event.preventDefault(); saveDraft() }}>
      <fieldset className="validation-session"><legend>Sessão {participantId}</legend><div className="validation-session-fields"><label>Data da sessão<input className="demo-input" type="date" value={participant.sessionDate} onChange={event => updateParticipant({ sessionDate: event.target.value })} /></label><label>Dispositivo observado<select className="demo-select" value={participant.device} onChange={event => updateParticipant({ device: event.target.value as ParticipantRecord['device'] })}><option value="">Selecione o dispositivo</option><option value="mobile">Celular</option><option value="desktop">Computador</option></select></label></div><label className="validation-check"><input type="checkbox" checked={participant.performed} onChange={event => updateParticipant({ performed: event.target.checked })} /><span>Confirmo que esta sessão foi realizada com uma pessoa adulta do público-alvo.</span></label><label className="validation-check"><input type="checkbox" checked={participant.consent} onChange={event => updateParticipant({ consent: event.target.checked })} /><span>A pessoa concordou com a participação voluntária e com o registro anônimo das observações.</span></label></fieldset>
      <div className="validation-task-list">{validationTasks.map(task => {
        const observation = participant.tasks[task.id]!, fieldPrefix = `${participantId}-${task.id}`
        return <fieldset className="validation-task" key={task.id}><legend>{task.id} · {task.title}</legend><div className="validation-task-heading"><p>{task.goal}</p><Link to={task.startPath} target="_blank" rel="noopener noreferrer" className="demo-link"><ExternalLink aria-hidden="true" />Abrir tarefa</Link></div><details><summary>O que observar</summary><p>{task.successCriteria}</p></details><div className="validation-task-fields"><label htmlFor={`${fieldPrefix}-outcome`}>Resultado<select className="demo-select" id={`${fieldPrefix}-outcome`} value={observation.outcome} onChange={event => updateTask(task.id, { outcome: event.target.value as TaskOutcome })}>{outcomes.map(outcome => <option key={outcome.value} value={outcome.value}>{outcome.label}</option>)}</select></label><label htmlFor={`${fieldPrefix}-seconds`}>Tempo observado (segundos)<input className="demo-input" id={`${fieldPrefix}-seconds`} type="number" min="0" max="86400" step="1" inputMode="numeric" value={observation.seconds} onChange={event => updateTask(task.id, { seconds: event.target.value })} /></label><label htmlFor={`${fieldPrefix}-difficulty`}>Dificuldade percebida<select className="demo-select" id={`${fieldPrefix}-difficulty`} value={observation.difficulty} onChange={event => updateTask(task.id, { difficulty: event.target.value as Difficulty })}><option value="">Ainda não avaliada</option>{['1', '2', '3', '4', '5'].map(value => <option key={value} value={value}>{value} · {({ '1': 'Muito fácil', '2': 'Fácil', '3': 'Moderada', '4': 'Difícil', '5': 'Muito difícil' } as Record<string, string>)[value]}</option>)}</select></label></div><div className="validation-note-fields"><label htmlFor={`${fieldPrefix}-assistance`}>Ajuda recebida{observation.outcome === 'assisted' ? ' (necessária neste resultado)' : ' (se houver)'}<textarea className="demo-textarea" id={`${fieldPrefix}-assistance`} maxLength={2000} value={observation.assistance} onChange={event => updateTask(task.id, { assistance: event.target.value })} /></label><label htmlFor={`${fieldPrefix}-notes`}>Observações da tarefa<textarea className="demo-textarea" id={`${fieldPrefix}-notes`} maxLength={2000} value={observation.notes} onChange={event => updateTask(task.id, { notes: event.target.value })} /></label></div></fieldset>
      })}</div>
      <section className="validation-feedback" aria-labelledby="validation-feedback-title"><h2 id="validation-feedback-title">Conversa ao final</h2><p>O que foi fácil? Onde a pessoa hesitou? O que mudaria para entender melhor o produto?</p><label htmlFor="validation-feedback">Resumo do feedback<textarea className="demo-textarea" id="validation-feedback" maxLength={2000} value={participant.feedback} onChange={event => updateParticipant({ feedback: event.target.value })} /></label><Button type="button" variant="secondary" onClick={() => setShowIssues(true)}>Conferir preenchimento de {participantId}</Button>{showIssues && (issues.length ? <div className="validation-issues" role="alert"><h3>Campos a completar no registro</h3><ul>{issues.map(issue => <li key={issue}>{issue}</li>)}</ul></div> : <p className="validation-notice" role="status">Registro completo para revisão. Considere também as falhas e a ajuda observadas ao decidir os próximos ajustes.</p>)}</section>
      <footer className="validation-footer"><p>Depois das cinco sessões, consolide os problemas encontrados, registre os ajustes e submeta o protótipo à aprovação do responsável. Os resultados podem revelar mudanças necessárias.</p><Button type="submit" disabled={!ready || storageBlocked}><Save aria-hidden="true" />Salvar rascunho</Button></footer>
    </form>
    {resetOpen && <Modal title="Limpar os registros deste navegador?" onClose={() => setResetOpen(false)} footer={<><Button variant="secondary" onClick={() => setResetOpen(false)}>Manter registros</Button><Button onClick={clearStudy}>Limpar registros</Button></>}><p>Os cinco registros e as alterações atuais serão removidos. Exporte uma cópia antes de continuar se precisar guardá-los.</p></Modal>}
    {pendingImport && <Modal title="Usar os registros do arquivo?" onClose={() => setPendingImport(null)} footer={<><Button variant="secondary" onClick={() => setPendingImport(null)}>Cancelar importação</Button><Button onClick={confirmImport}>Usar arquivo</Button></>}><p>O arquivo substituirá os cinco registros na tela. Para guardá-lo neste navegador, use Salvar rascunho depois da importação. Exporte o rascunho atual se precisar preservá-lo.</p></Modal>}
  </div>
}
