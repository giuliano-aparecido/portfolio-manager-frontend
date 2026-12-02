import type { Mock } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'

export function respondWithOk(apiFetchMock: Mock) {
  apiFetchMock.mockReset()
  apiFetchMock.mockResolvedValue({ ok: true } as Response)
}

export function sentBody(apiFetchMock: Mock) {
  const [, init] = apiFetchMock.mock.calls[0]
  return JSON.parse(init.body as string)
}

export function fillField(label: RegExp | string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

