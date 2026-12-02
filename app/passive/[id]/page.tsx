'use client'

import { useParams } from 'next/navigation'
import { useInvestmentDetail } from '@/lib/passive/useInvestmentDetail'
import { useDetailPanels } from '@/lib/passive/useDetailPanels'
import BackLinkScreen from '@/components/passive/BackLinkScreen'
import InvestmentDetailView from '@/components/passive/InvestmentDetailView'

export default function PassiveInvestmentDetailPage() {
  const params = useParams<{ id: string }>()
  const detail = useInvestmentDetail(Number(params.id))
  const panels = useDetailPanels(detail.reload)

  if (detail.isLoading && !detail.data) {
    return (
      <BackLinkScreen>
        <p className="text-gray-500 mt-4">Loading…</p>
      </BackLinkScreen>
    )
  }
  if (detail.error && !detail.data) {
    return (
      <BackLinkScreen>
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">{detail.error}</div>
      </BackLinkScreen>
    )
  }
  if (!detail.data) return null
  return <InvestmentDetailView investment={detail.data} error={detail.error} panels={panels} actions={detail} />
}
