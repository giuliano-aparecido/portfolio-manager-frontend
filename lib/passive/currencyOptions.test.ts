import { describe, expect, it } from 'vitest'
import { CURRENCIES } from '@/lib/portfolio/validation'
import { currencyOptionsIncluding } from './currencyOptions'

describe('currencyOptionsIncluding', () => {
  it('is the supported currencies when the value is supported', () => {
    expect(currencyOptionsIncluding('CHF')).toEqual([...CURRENCIES])
  })

  it('appends an unlisted value so the select can display it', () => {
    expect(currencyOptionsIncluding('JPY')).toEqual([...CURRENCIES, 'JPY'])
  })
})
