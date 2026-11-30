/** Confirm a fresh side conversation before allocating a tab or Session. */
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots'
import { useEffect, useState } from 'react'

interface Preset {
  readonly id: string
  readonly name?: string
  readonly isDefault: boolean
  readonly broken?: string
}

export type LoadSideChatPresets = () => Promise<readonly Preset[]>

/** @param props - The owning guide’s localized actions and live preset roster. @returns The creation dialog. */
export function BlankSideChatDialog({
  t,
  load,
  create,
  close,
}: PropsLocale<'dshAnnotation'> & {
  load: LoadSideChatPresets
  create: (preset: string) => void
  close: () => void
}) {
  const [rows, setRows] = useState<readonly Preset[] | 'loading' | 'error'>('loading')
  const [selected, setSelected] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let current = true
    setRows('loading')
    setSelected('')
    void load().then(
      (roster) => {
        if (!current) return
        const usable = roster.filter((row) => row.broken === undefined)
        setRows(usable)
        setSelected((usable.find((row) => row.isDefault) ?? usable[0])?.id ?? '')
      },
      () => {
        if (current) setRows('error')
      },
    )
    return () => {
      current = false
    }
  }, [load, retry])
  return (
    <Modal
      open
      onClose={close}
      title={t('sideChat.newBlank')}
      description={t('sideChat.blankHint')}
      closeLabel={t('trash.close')}
      footer={
        <>
          <Button size="sm" onClick={close}>
            {t('editor.cancel')}
          </Button>
          <Button
            size="sm"
            variant="primary"
            disabled={!Array.isArray(rows) || !selected}
            onClick={() => create(selected)}
          >
            {t('sideChat.blankCreate')}
          </Button>
        </>
      }
    >
      {rows === 'loading' ? (
        <p role="status">{t('sideChat.loadingPresets')}</p>
      ) : rows === 'error' || !rows.length ? (
        <div>
          <p role="status">{t(rows === 'error' ? 'sideChat.presetsError' : 'sideChat.noPresets')}</p>
          <Button size="sm" onClick={() => setRetry((value) => value + 1)}>
            {t('sideChat.retry')}
          </Button>
        </div>
      ) : (
        <label className="dia-side-chat-preset-label">
          {t('sideChat.preset')}
          <select value={selected} onChange={(e) => setSelected(e.currentTarget.value)}>
            {rows.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name || row.id}
              </option>
            ))}
          </select>
        </label>
      )}
    </Modal>
  )
}
